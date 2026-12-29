// Stand-ins for Sanity and Brevo, for testing Comms without touching either (scripts/comms/test-api.mjs) and for the
// clickable demo, where the real Comms code runs in the browser. It answers the same HTTP calls netlify/lib/comms.mjs
// makes: Sanity queries (run with groq-js over an in-memory dataset, drafts included as with perspective=raw) and
// mutations, and Brevo's email campaign, list and transactional email endpoints. Emails land in an inbox array.
//
//   const b = createBackend({ groq, seed, clock })   groq: the groq-js module; seed: from seedFrom(); clock: () => ISO time
//   globalThis.fetch = b.fetch
//
// Like Brevo, it tidies the HTML it is given ("&amp;" becomes "&" outside image addresses) and only lets draft or
// scheduled campaigns change. b.fail.sendNow = 'message' makes the next send fail, to test what Comms does then.
import { AREAS, renderEmail, websiteDoc, urlFromAssetId, addDays, periodLabel, sha1 } from '../../src/lib/comms/newsletter.js';

const json = (status, data) => new Response(data === undefined ? null : JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
const tidy = (html) => String(html).replace(/(src="[^"]*")|&amp;/g, (m, src) => src || '&');
const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

export function createBackend({ groq, seed, clock = () => new Date().toISOString(), passthrough = null }) {
  const docs = new Map(seed.docs.map((d) => [d._id, { _createdAt: clock(), _updatedAt: clock(), _rev: 'r0', ...clone(d) }]));
  const campaigns = new Map(seed.campaigns.map((c) => [c.id, clone(c)]));
  const lists = { ...seed.lists };
  const contacts = new Set((seed.contacts || []).map((e) => e.toLowerCase()));
  const inbox = [];
  const fail = {};
  let rev = 0;
  const touch = (d) => ({ ...d, _updatedAt: clock(), _rev: 'r' + (++rev) });

  async function sanity(url, init) {
    if (!/Bearer \S+/.test(init?.headers?.authorization || '')) return json(401, { error: 'Unauthorized' });
    if (url.pathname.includes('/assets/images/')) return upload(url, init);
    if (url.pathname.includes('/assets/files/')) return uploadFile(url, init);
    const body = init?.body ? JSON.parse(init.body) : {};
    if (url.pathname.includes('/data/query/')) {
      const tree = groq.parse(body.query);
      const value = await groq.evaluate(tree, { dataset: [...docs.values()], params: body.params || {} });
      return json(200, { result: clone(await value.get()) ?? null });
    }
    if (url.pathname.includes('/data/mutate/')) {
      const results = [];
      for (const m of body.mutations || []) {
        if (m.createOrReplace) { docs.set(m.createOrReplace._id, touch({ _createdAt: docs.get(m.createOrReplace._id)?._createdAt || clock(), ...clone(m.createOrReplace) })); results.push({ id: m.createOrReplace._id, operation: 'createOrReplace' }); }
        else if (m.createIfNotExists) { if (!docs.has(m.createIfNotExists._id)) docs.set(m.createIfNotExists._id, touch(clone(m.createIfNotExists))); results.push({ id: m.createIfNotExists._id }); }
        else if (m.delete) { docs.delete(m.delete.id); results.push({ id: m.delete.id, operation: 'delete' }); }
        else if (m.patch) {
          const d = docs.get(m.patch.id);
          if (!d) return json(404, { error: { description: `Document "${m.patch.id}" not found` } });
          const next = { ...d, ...clone(m.patch.set || {}) };
          for (const k of m.patch.unset || []) delete next[k];
          docs.set(m.patch.id, touch(next));
          results.push({ id: m.patch.id, operation: 'update' });
        } else return json(400, { error: { description: 'Unknown mutation' } });
      }
      return json(200, { transactionId: 't' + rev, results });
    }
    return json(404, { error: 'Not found' });
  }

  // A picture into the library, named as Sanity names it: image-<sha1>-<width>x<height>-<ext>
  const uploads = new Map();
  function upload(url, init) {
    const bytes = new Uint8Array(init.body);
    const type = init.headers?.['content-type'] || '';
    const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/svg+xml': 'svg' }[type];
    if (!ext) return json(415, { error: { description: 'Unsupported image type' } });
    const [w, h] = sizeOf(bytes) || (ext === 'svg' ? [400, 120] : [1600, 1067]);
    const hash = sha1(binOf(bytes));
    const _id = `image-${hash}-${w}x${h}-${ext}`;
    const doc = { _id, _type: 'sanity.imageAsset', url: urlFromAssetId(_id), originalFilename: url.searchParams.get('filename') || '', mimeType: type, metadata: { dimensions: { width: w, height: h, aspectRatio: w / h } } };
    docs.set(_id, touch({ _createdAt: clock(), ...doc }));
    uploads.set(doc.url, { type, bytes });
    return json(200, { document: doc });
  }

  // A file (a report's PDF) into the library: file-<sha1>-<ext>
  function uploadFile(url, init) {
    const bytes = new Uint8Array(init.body);
    const type = init.headers?.['content-type'] || '';
    const ext = { 'application/pdf': 'pdf' }[type] || 'bin';
    const hash = sha1(binOf(bytes));
    const _id = `file-${hash}-${ext}`;
    const name = url.searchParams.get('filename') || `file.${ext}`;
    const doc = { _id, _type: 'sanity.fileAsset', url: `https://cdn.sanity.io/files/y30kjbe0/production/${hash}.${ext}`, originalFilename: name, mimeType: type, size: bytes.byteLength };
    docs.set(_id, touch({ _createdAt: clock(), ...doc }));
    uploads.set(doc.url, { type, bytes });
    return json(200, { document: doc });
  }

  const statsFor = (c) => {
    const n = lists[c.recipients?.lists?.[0]] || 0;
    return { delivered: n, uniqueViews: 0, uniqueClicks: 0, unsubscriptions: 0, sent: n };
  };
  const light = (c) => {
    const { htmlContent, ...rest } = c;
    return { ...rest, statistics: { globalStats: c.status === 'sent' ? statsFor(c) : { delivered: 0, uniqueViews: 0, uniqueClicks: 0, unsubscriptions: 0 } } };
  };

  async function brevo(url, init) {
    if (!init?.headers?.['api-key']) return json(401, { code: 'unauthorized', message: 'Key not found' });
    const method = (init?.method || 'GET').toUpperCase();
    const body = init?.body ? JSON.parse(init.body) : {};
    const p = url.pathname.replace(/^\/v3/, '');
    let m;
    if (p === '/emailCampaigns' && method === 'GET') {
      const all = [...campaigns.values()].sort((a, b) => b.id - a.id).map(light);
      return json(200, { campaigns: all, count: all.length });
    }
    if ((m = /^\/emailCampaigns\/(\d+)$/.exec(p))) {
      const c = campaigns.get(Number(m[1]));
      if (!c) return json(404, { code: 'document_not_found', message: 'Campaign ID does not exist' });
      if (method === 'GET') return json(200, { ...light(c), htmlContent: c.htmlContent });
      if (method === 'PUT') {
        if (!['draft', 'suspended', 'queued'].includes(c.status)) return json(400, { code: 'invalid_parameter', message: 'Only draft or scheduled campaigns can be modified' });
        if (body.htmlContent !== undefined) c.htmlContent = tidy(body.htmlContent);
        if (body.subject !== undefined) c.subject = body.subject;
        if (body.previewText !== undefined) c.previewText = body.previewText;
        if (body.sender) c.sender = { name: body.sender.name, email: body.sender.email };
        if (body.replyTo !== undefined) c.replyTo = body.replyTo;
        if (body.scheduledAt) {
          if (new Date(body.scheduledAt).getTime() < new Date(clock()).getTime()) return json(400, { code: 'invalid_parameter', message: 'scheduledAt is in the past' });
          c.scheduledAt = body.scheduledAt; c.status = 'queued';
        }
        c.modifiedAt = clock();
        return json(204);
      }
    }
    if ((m = /^\/emailCampaigns\/(\d+)\/sendNow$/.exec(p)) && method === 'POST') {
      const c = campaigns.get(Number(m[1]));
      if (!c) return json(404, { code: 'document_not_found', message: 'Campaign ID does not exist' });
      if (fail.sendNow) { const msg = fail.sendNow; delete fail.sendNow; return json(400, { code: 'not_enough_credits', message: msg }); }
      if (!['draft', 'suspended', 'queued'].includes(c.status)) return json(400, { code: 'invalid_parameter', message: 'Campaign already sent' });
      if (!c.recipients?.lists?.length) return json(400, { code: 'invalid_parameter', message: 'Campaign has no recipients' });
      c.status = 'sent'; c.sentDate = clock(); delete c.scheduledAt;
      for (const listId of c.recipients.lists) inbox.push({ at: clock(), kind: 'campaign', to: `list ${listId} (${lists[listId] || 0} subscribers)`, subject: c.subject, html: c.htmlContent });
      return json(204);
    }
    if ((m = /^\/emailCampaigns\/(\d+)\/sendTest$/.exec(p)) && method === 'POST') {
      const c = campaigns.get(Number(m[1]));
      if (!c) return json(404, { code: 'document_not_found', message: 'Campaign ID does not exist' });
      const missing = (body.emailTo || []).filter((e) => !contacts.has(String(e).toLowerCase()));
      if (missing.length) return json(400, { code: 'invalid_parameter', message: 'Email addresses do not exist in your contacts', unexistingEmails: missing });
      for (const to of body.emailTo) inbox.push({ at: clock(), kind: 'test', to, subject: `[Test] ${c.subject}`, html: c.htmlContent });
      return json(204);
    }
    if ((m = /^\/emailCampaigns\/(\d+)\/status$/.exec(p)) && method === 'PUT') {
      const c = campaigns.get(Number(m[1]));
      if (!c) return json(404, { code: 'document_not_found', message: 'Campaign ID does not exist' });
      if (c.status === 'sent') return json(400, { code: 'invalid_parameter', message: 'Campaign already sent' });
      c.status = body.status; if (body.status !== 'queued') delete c.scheduledAt;
      return json(204);
    }
    if ((m = /^\/contacts\/lists\/(\d+)$/.exec(p)) && method === 'GET') {
      const id = Number(m[1]);
      if (!(id in lists)) return json(404, { code: 'document_not_found', message: 'List ID does not exist' });
      return json(200, { id, name: `List ${id}`, uniqueSubscribers: lists[id], totalSubscribers: lists[id] });
    }
    if (p === '/smtp/email' && method === 'POST') {
      for (const to of body.to || []) inbox.push({ at: clock(), kind: 'transactional', to: to.email, from: body.sender?.email, subject: body.subject, html: body.htmlContent, text: body.textContent });
      return json(201, { messageId: '<' + inbox.length + '@fake>' });
    }
    return json(404, { code: 'not_found', message: `${method} ${p} is not in the stand-in` });
  }

  async function fetch(input, init = {}) {
    const url = new URL(typeof input === 'string' ? input : input.url);
    if (/\.api(cdn)?\.sanity\.io$/.test(url.hostname)) return sanity(url, init);
    if (url.hostname === 'api.brevo.com') return brevo(url, init);
    if (passthrough) return passthrough(input, init);
    throw new Error(`The stand-in has no answer for ${url.href}`);
  }

  return { fetch, docs, campaigns, lists, contacts, inbox, fail, uploads };
}

function binOf(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return bin;
}

// Width and height of a JPEG or PNG, as Sanity reads them
function sizeOf(b) {
  if (b[0] === 0x89 && b[1] === 0x50) return [(b[16] << 24) | (b[17] << 16) | (b[18] << 8) | b[19], (b[20] << 24) | (b[21] << 16) | (b[22] << 8) | b[23]];
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    const len = (b[i + 2] << 8) | b[i + 3];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [(b[i + 7] << 8) | b[i + 8], (b[i + 5] << 8) | b[i + 6]];
    i += 2 + len;
  }
  return null;
}

// A dataset from issue.json files, as the weekly tasks leave things: each week's issue as a draft page (kind
// newsletter) with a matching Brevo draft campaign; pilot issues published, with their TEST campaigns (no list).
export function seedFrom({ drafts = [], published = [], lists = {}, contacts = [], firstCampaignId = 5 }) {
  const docs = [];
  const campaigns = [];
  const assets = new Map();
  let id = firstCampaignId;
  const addAsset = (x) => {
    if (!x.photo?.asset || assets.has(x.photo.asset)) return;
    const [, w, h] = /-(\d+)x(\d+)-/.exec(x.photo.asset) || [0, 1600, 1067];
    assets.set(x.photo.asset, { _id: x.photo.asset, _type: 'sanity.imageAsset', url: x.photo.url || urlFromAssetId(x.photo.asset), description: x.photo.alt || '', creditLine: x.photo.credit || 'Pexels', metadata: { dimensions: { width: +w, height: +h, aspectRatio: w / h } } });
  };
  for (const x of published) {
    const a = AREAS[x.area];
    docs.push({ _type: 'insight', ...websiteDoc(x, x.publishedOn || '2026-11-28') });
    addAsset(x);
    const mail = renderEmail(x);
    campaigns.push({ id: id++, name: `TEST draft | ${a.name} | Pilot | November 2026`, subject: mail.subject, previewText: x.preheader, status: 'draft', type: 'classic', recipients: { lists: [] }, htmlContent: tidy(mail.html), sender: { email: 'hello@open-republic.co', name: 'Open Republic' } });
  }
  for (const x of drafts) {
    const a = AREAS[x.area];
    const sendDay = addDays(x.week_end, a.day);
    const doc = websiteDoc(x, sendDay);
    docs.push({ _type: 'insight', ...doc, _id: 'drafts.' + doc._id });
    addAsset(x);
    const mail = renderEmail(x);
    campaigns.push({ id: id++, name: `${a.name} | Issue ${x.issue} | ${periodLabel(x)}`, subject: mail.subject, previewText: x.preheader, status: 'draft', type: 'classic', recipients: { lists: [a.list] }, htmlContent: tidy(mail.html), sender: { email: 'hello@open-republic.co', name: 'Open Republic' } });
  }
  return { docs: [...docs, ...assets.values(), ...websitePeople()], campaigns, lists, contacts };
}

// The Open Republic team as the website has them (Sanity person documents and their photos, 22 Dec 2026)
const TEAM = [
  ['tochukwu-egesi', 'Tochukwu Egesi', 'Managing Partner', 'e6e12ff9fbd94a4d4f011a21475986cfdf492de9', 'tochukwu@open-republic.co'],
  ['judith-mwangoe', 'Judith Mwangoe', 'Principal', '368462df19be44a59280004f922d8c5f0a37ddf2'],
  ['betty-chiwayu', 'Betty Chiwayu', 'Partner', '4965fe492a6d50f14adcb35329ce50f177974692'],
  ['alexandra-essirard', 'Alexandra Essirard', 'Manager', 'e836c530d3c655ace3eb0cf8533337b8f22e8a87'],
  ['ashish-chakrabarti', 'Ashish Chakrabarti', 'Principal', 'b2c74caba63b23c90b5dd86c17f5ad949971c7f9'],
  ['monica-fluke', 'Monica Fluke', 'Manager', '5b3c96a34008e452177622743bdcffaca031f182'],
  ['chinonso-ezebuiro', 'Chinonso Ezebuiro', 'Senior Associate', 'abe280df0e38e3eb79a2f5a9f7e06ca254b044fd'],
];
export function websitePeople() {
  return TEAM.flatMap(([slug, name, title, hash, email], i) => {
    const asset = `image-${hash}-400x400-webp`;
    return [
      { _id: 'person-' + slug, _type: 'person', name, title, email: email || null, order: i + 1, slug: { current: slug }, photo: { _type: 'image', asset: { _type: 'reference', _ref: asset } } },
      { _id: asset, _type: 'sanity.imageAsset', url: urlFromAssetId(asset), description: name, metadata: { dimensions: { width: 400, height: 400, aspectRatio: 1 } } },
    ];
  });
}
