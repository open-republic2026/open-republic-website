// Open Republic Comms: where the team reviews, edits and approves what Open Republic sends out (starting with the
// four weekly newsletters) before it is published on the website or emailed. Toch, 22 December 2026: "I need a place
// where I can log in, add other colleagues as well over time ... and give them access to view and approve things."
//
// This file connects Comms to the rest: sign-in (signed links and sessions), the people who have access and their
// roles, the website's Sanity project (the newsletter pages, and Comms' own records) and Brevo (the email drafts the
// weekly tasks make, and the sign-in emails). What Comms does with them is in comms-core.mjs, which the clickable
// demo runs in the browser with stand-ins for Sanity and Brevo.
//
// Environment variables (Netlify > Site configuration > Environment variables). Comms works with the ones Policy
// Atlas already has, so nothing new is needed to switch it on:
//   COMMS_SANITY_TOKEN     optional: a Sanity token with the Editor role; defaults to ATLAS_SANITY_TOKEN (the same
//                          project). It reads the newsletter drafts, publishes approved issues and keeps Comms' records.
//   COMMS_SESSION_SECRET   optional: signs sign-in links and sessions; defaults to ATLAS_SESSION_SECRET
//   COMMS_OWNERS           optional: comma-separated addresses that always have full access (default
//                          tochukwu@open-republic.co). Owners add and remove everyone else in Comms itself.
//   COMMS_NOTIFY           optional: "off" stops the hourly "ready for you to approve" emails
//   BREVO_API_KEY, CONTACT_SENDER_EMAIL: the Brevo settings the contact form uses
//   PUBLIC_SANITY_PROJECT_ID, PUBLIC_SANITY_DATASET: the website's Sanity project and dataset
//
// Comms' own records (who approved what, comments, the people with access) are Sanity documents whose ids start with
// "comms." in the website's dataset. Ids with a dot are private in Sanity: only signed-in requests with a token can
// read them, so none of it is public, though the dataset is. scripts/build-guard.mjs stops any website build they
// would start.
import { createHmac, timingSafeEqual, randomBytes } from 'node:crypto';

const env = () => process.env;
const API = 'v2025-02-19';
export const COOKIE = 'or_comms';
const SESSION_DAYS = 30;
export const LINK_MINUTES = 30;
export const INVITE_DAYS = 7;

const token = () => env().COMMS_SANITY_TOKEN || env().ATLAS_SANITY_TOKEN || '';
const secret = () => env().COMMS_SESSION_SECRET || env().ATLAS_SESSION_SECRET || '';
const project = () => env().PUBLIC_SANITY_PROJECT_ID || env().SANITY_PROJECT_ID;
const dataset = () => env().PUBLIC_SANITY_DATASET || env().SANITY_DATASET || 'production';
export const configured = () => !!(token() && secret() && project());
export const owners = () => String(env().COMMS_OWNERS || 'tochukwu@open-republic.co').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
export const notifyOn = () => String(env().COMMS_NOTIFY || '').toLowerCase() !== 'off';
export const now = () => new Date().toISOString();
export const newKey = () => randomBytes(6).toString('hex');

// ---- Signed links and sessions ----
const b64 = (buf) => Buffer.from(buf).toString('base64url');
const sign = (data) => createHmac('sha256', secret()).update(data).digest();
export function makeToken(purpose, email, minutes) {
  const body = b64(JSON.stringify({ p: purpose, e: email, x: Date.now() + minutes * 60000, n: b64(randomBytes(6)) }));
  return body + '.' + b64(sign(body));
}
export function readToken(t, purpose) {
  const [body, mac] = String(t || '').split('.');
  if (!body || !mac || !secret()) return null;
  const want = sign(body);
  const got = Buffer.from(mac, 'base64url');
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  let v;
  try { v = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')); } catch { return null; }
  return v.p === purpose && typeof v.e === 'string' && v.x > Date.now() ? v : null;
}
export const safeNext = (n) => (typeof n === 'string' && /^\/[\w\-/.%]{0,200}$/.test(n) ? n : '');
export const signInLink = (origin, email, next, minutes = LINK_MINUTES) => `${origin}/api/comms/verify?t=${makeToken('comms-link', email, minutes)}${safeNext(next) ? '&n=' + encodeURIComponent(safeNext(next)) : ''}`;
export const sessionToken = (email) => makeToken('comms-session', email, SESSION_DAYS * 24 * 60);
export const sessionCookie = (t) => `${COOKIE}=${t}; Path=/api/comms; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
export const clearCookie = () => `${COOKIE}=; Path=/api/comms; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
export function cookieValue(req, name) {
  for (const part of (req.headers.get('cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}

// ---- Sanity: the newsletter pages and Comms' records ----
const auth = () => ({ authorization: `Bearer ${token()}` });
async function raw(groq, params = {}) {
  const url = `https://${project()}.api.sanity.io/${API}/data/query/${dataset()}?perspective=raw`;
  const res = await fetch(url, { method: 'POST', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ query: groq, params }) });
  if (!res.ok) throw new Error(`Sanity ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json()).result;
}
async function mutate(mutations) {
  const url = `https://${project()}.api.sanity.io/${API}/data/mutate/${dataset()}?returnIds=true&visibility=sync`;
  const res = await fetch(url, { method: 'POST', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ mutations }) });
  if (!res.ok) throw new Error(`Sanity mutate ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}
const LIGHT = '_id, title, summary, date, "slug": slug.current, image, _updatedAt';
const strip = ({ _rev, _createdAt, _updatedAt, ...doc }) => doc;

export const store = {
  // every newsletter issue, drafts and published, newest first (light fields)
  async newsletters() {
    const docs = await raw(`*[_type == "insight" && kind == "newsletter"] | order(date desc)[0...300]{ ${LIGHT} }`);
    const by = new Map();
    for (const doc of docs || []) {
      const draft = doc._id.startsWith('drafts.');
      const id = draft ? doc._id.slice(7) : doc._id;
      const cur = by.get(id) || { id, draft: null, published: null };
      cur[draft ? 'draft' : 'published'] = doc;
      by.set(id, cur);
    }
    return [...by.values()];
  },
  async newsletter(id) {
    const docs = await raw('*[_id in [$id, $draft]]', { id, draft: 'drafts.' + id });
    return { id, draft: (docs || []).find((x) => x._id === 'drafts.' + id) || null, published: (docs || []).find((x) => x._id === id) || null };
  },
  asset: (ref) => raw('*[_id == $ref][0]{ _id, url, description, creditLine }', { ref }),
  records: () => raw('*[_type == "commsItem"]'),
  record: (id) => raw('*[_id == $id][0]', { id: 'comms.' + id }),
  putRecord: (rec) => mutate([{ createOrReplace: { ...strip(rec), _id: 'comms.' + rec.doc, _type: 'commsItem' } }]),
  team: () => raw('*[_id == "comms.team"][0]'),
  // the Open Republic team on the website, who can lead a newsletter
  people: () => raw('*[_type == "person" && !(_id in path("drafts.**"))] | order(order asc, name asc){ _id, name, title, email, bookingUrl, "slug": slug.current, "photoRef": photo.asset._ref, "photo": photo.asset->url }'),
  putTeam: (doc) => mutate([{ createOrReplace: { ...strip(doc), _id: 'comms.team', _type: 'commsTeam' } }]),
  patchDraft: (id, set, unset = []) => mutate([{ patch: { id: 'drafts.' + id, set, ...(unset.length ? { unset } : {}) } }]),
  // the photo's description (the website's alt text) and credit line ("Photo: ...")
  patchAsset: (id, set) => mutate([{ patch: { id, set } }]),
  // a new photo into the website's picture library (Sanity image assets)
  async uploadImage(bytes, { filename, contentType }) {
    const url = `https://${project()}.api.sanity.io/${API}/assets/images/${dataset()}?filename=${encodeURIComponent(filename)}`;
    const res = await fetch(url, { method: 'POST', headers: { ...auth(), 'content-type': contentType }, body: bytes });
    if (!res.ok) throw new Error(`Sanity upload ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const d = (await res.json()).document;
    return { _id: d._id, url: d.url, w: d.metadata?.dimensions?.width || null, h: d.metadata?.dimensions?.height || null };
  },
  // wide photos already in the library, newest first, for choosing a newsletter photo
  photos: () => raw(`*[_type == "sanity.imageAsset" && metadata.dimensions.width >= 1000 && metadata.dimensions.aspectRatio >= 1.25] | order(_createdAt desc)[0...60]{
    _id, url, description, creditLine, "w": metadata.dimensions.width, "h": metadata.dimensions.height,
    "newsletter": count(*[_type == "insight" && kind == "newsletter" && image.asset._ref == ^._id]) > 0 }`),
  // ---- Blogs, research, news, podcasts, events and media coverage (comms-pieces.mjs) ----
  // every piece, drafts and published (light fields)
  async pieces() {
    const docs = await raw(`*[(_type == "insight" && kind != "newsletter") || _type == "mediaMention"] | order(_updatedAt desc)[0...500]{
      _id, _type, kind, title, headline, outlet, summary, date, practice, label, show, "slug": slug.current,
      "authors": authors[]._ref, "people": people[]._ref, "hasImage": defined(image.asset) || defined(logo.asset), _updatedAt }`);
    const by = new Map();
    for (const doc of docs || []) {
      const draft = doc._id.startsWith('drafts.');
      const id = draft ? doc._id.slice(7) : doc._id;
      const cur = by.get(id) || { id, draft: null, published: null };
      cur[draft ? 'draft' : 'published'] = doc;
      by.set(id, cur);
    }
    return [...by.values()];
  },
  async piece(id) {
    const docs = await raw('*[_id in [$id, $draft]]', { id, draft: 'drafts.' + id });
    return { id, draft: (docs || []).find((x) => x._id === 'drafts.' + id) || null, published: (docs || []).find((x) => x._id === id) || null };
  },
  putDraft: (doc) => mutate([{ createOrReplace: { ...strip(doc), _id: 'drafts.' + doc._id.replace(/^drafts\./, '') } }]),
  deleteDraft: (id) => mutate([{ delete: { id: 'drafts.' + id } }]),
  deleteRecord: (id) => mutate([{ delete: { id: 'comms.' + id } }]),
  // another insight page with this web address (drafts included), other than this one
  slugTaken: (slug, id) => raw('count(*[_type == "insight" && slug.current == $slug && !(_id in [$id, $draft])]) > 0', { slug, id, draft: 'drafts.' + id }),
  fileAsset: (ref) => raw('*[_id == $ref][0]{ _id, url, originalFilename, size }', { ref }),
  // a report (PDF) into the website's file library (Sanity file assets)
  async uploadFile(bytes, { filename, contentType }) {
    const url = `https://${project()}.api.sanity.io/${API}/assets/files/${dataset()}?filename=${encodeURIComponent(filename)}`;
    const res = await fetch(url, { method: 'POST', headers: { ...auth(), 'content-type': contentType }, body: bytes });
    if (!res.ok) throw new Error(`Sanity upload ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const d = (await res.json()).document;
    return { _id: d._id, url: d.url, name: d.originalFilename || filename, size: d.size || bytes.byteLength };
  },
  // taking a page off the website: it goes back to being a draft (unless it already has one), so nothing is lost
  async unpublish(id) {
    const [pub, draft] = await Promise.all([raw('*[_id == $id][0]', { id }), raw('*[_id == $d][0]', { d: 'drafts.' + id })]);
    if (!pub) return { error: 'It is not on the website.' };
    await mutate([...(draft ? [] : [{ createOrReplace: { ...strip(pub), _id: 'drafts.' + id } }]), { delete: { id } }]);
    return { ok: true };
  },
  // publishing: the draft becomes the page (one website build, from the Sanity publish hook)
  async publish(id) {
    const d = await raw('*[_id == $id][0]', { id: 'drafts.' + id });
    if (!d) return { error: 'There is no draft of this issue to publish.' };
    await mutate([{ createOrReplace: { ...strip(d), _id: id } }, { delete: { id: 'drafts.' + id } }]);
    return { ok: true };
  },
};

// ---- Brevo: the email drafts, and Comms' own emails ----
const brevoKey = () => env().BREVO_API_KEY || '';
async function brevoCall(path, { method = 'GET', body } = {}) {
  if (!brevoKey()) throw new Error('Brevo is not configured (BREVO_API_KEY)');
  const res = await fetch(`https://api.brevo.com/v3${path}`, {
    method,
    headers: { 'api-key': brevoKey(), accept: 'application/json', ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const textBody = await res.text();
  let data = null;
  try { data = textBody ? JSON.parse(textBody) : null; } catch { data = null; }
  if (!res.ok) {
    const err = new Error(`Brevo ${res.status}: ${(data && data.message) || textBody.slice(0, 200)}`);
    err.status = res.status;
    err.brevo = data;
    throw err;
  }
  return data;
}
const campaignOf = (c) => ({
  id: c.id, name: c.name, subject: c.subject, previewText: c.previewText, status: c.status, scheduledAt: c.scheduledAt || '',
  sentDate: c.sentDate || '', listIds: c.recipients?.lists || [], stats: c.statistics?.globalStats || null, html: c.htmlContent || '',
  sender: c.sender ? { name: c.sender.name || '', email: c.sender.email || '' } : null, replyTo: c.replyTo || '',
});

export const brevo = {
  async campaigns() {
    const r = await brevoCall('/emailCampaigns?type=classic&limit=100&offset=0&sort=desc&excludeHtmlContent=true&statistics=globalStats');
    return (r?.campaigns || []).map(campaignOf);
  },
  async campaign(id) { return campaignOf(await brevoCall(`/emailCampaigns/${Number(id)}`)); },
  update: (id, fields) => brevoCall(`/emailCampaigns/${Number(id)}`, { method: 'PUT', body: fields }),
  sendNow: (id) => brevoCall(`/emailCampaigns/${Number(id)}/sendNow`, { method: 'POST' }),
  sendTest: (id, emails) => brevoCall(`/emailCampaigns/${Number(id)}/sendTest`, { method: 'POST', body: { emailTo: emails } }),
  setStatus: (id, status) => brevoCall(`/emailCampaigns/${Number(id)}/status`, { method: 'PUT', body: { status } }),
  async listSize(listId) {
    const l = await brevoCall(`/contacts/lists/${Number(listId)}`);
    return Number(l?.uniqueSubscribers ?? l?.totalSubscribers ?? 0);
  },
};

export async function sendEmail({ to, subject, html, text }) {
  const e = env();
  if (!e.BREVO_API_KEY || !e.CONTACT_SENDER_EMAIL) return { ok: false, error: 'Email is not configured' };
  try {
    await brevoCall('/smtp/email', { method: 'POST', body: { sender: { email: e.CONTACT_SENDER_EMAIL, name: 'Open Republic Comms' }, to: [to], subject, htmlContent: html, textContent: text } });
    return { ok: true };
  } catch (err) {
    console.error('[comms] email', err.message);
    return { ok: false, error: 'Brevo refused the email' };
  }
}
