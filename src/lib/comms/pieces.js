// Open Republic Comms: everything on News and insights besides the newsletters (Toch, 29 December 2026: "expand it to
// also use it to draft our blogs ... we should be able to publish anything, like blogs or reports ... news from us, but
// also ... news that was released about us by a media company"). Shared by the server (netlify/lib/comms-pieces.mjs),
// the editor in the browser (src/components/comms/PieceEditor.jsx) and the demo, so all three read a piece the same way.
//
// A piece is one Sanity document: an "insight" (blog, research, news, podcast or event; the page at /insights/<slug>/)
// or a "mediaMention" (media coverage: the website links to the article). Comms writes only its draft
// (drafts.<id>); approving it publishes the draft, which rebuilds the website.
import { PRACTICES } from '../taxonomy.js';
import { COUNTRIES, REGIONS } from '../countries.js';

// What each kind is called in Comms, what the website calls it, and which Sanity type holds it. noun and one are the
// kind inside a sentence ("this report", "sent an event"); start is the heading of a new one.
export const PIECE_KINDS = {
  blog: { name: 'Blog', noun: 'blog', one: 'a blog', start: 'Write a blog', site: 'Blog', type: 'insight', what: 'An article by one or more of us, in our own voice.' },
  research: { name: 'Report or research', noun: 'report', one: 'a report', start: 'Add a report or research', site: 'Research', type: 'insight', what: 'A report or a piece of research, with its PDF to download.' },
  news: { name: 'News from us', noun: 'news story', one: 'a news story', start: 'Write a news story', site: 'News', type: 'insight', what: 'News we release ourselves: a launch, a partnership, a new office or an appointment.' },
  mention: { name: 'Media coverage', noun: 'media coverage', one: 'media coverage', start: 'Add media coverage', site: 'Media mention', type: 'mediaMention', what: 'An article about us that a newspaper or website published. Our website links to it.' },
  podcast: { name: 'Podcast', noun: 'podcast episode', one: 'a podcast episode', start: 'Add a podcast episode', site: 'Podcast', type: 'insight', what: 'An episode, with the links where people can listen.' },
  event: { name: 'Event', noun: 'event', one: 'an event', start: 'Add an event', site: 'Event', type: 'insight', what: 'An event we host or speak at, with its date and place.' },
};
export const PIECE_ORDER = ['blog', 'research', 'news', 'mention', 'podcast', 'event'];
export const INSIGHT_PIECE_KINDS = PIECE_ORDER.filter((k) => PIECE_KINDS[k].type === 'insight');
export const PRACTICE_NAME = Object.fromEntries(PRACTICES.map((p) => [p.key, p.title]));
export { PRACTICES };
export const PLACES = REGIONS.concat(COUNTRIES);
export const EVENT_FORMATS = ['In person', 'Online', 'In person and online'];

// The Sanity document id of a new piece, and the ids Comms accepts as pieces (newsletters have their own)
export const PIECE_ID_RE = /^(insight|mention)-[a-z0-9][a-z0-9-]{0,118}$/;
export const isPieceId = (id) => PIECE_ID_RE.test(String(id || '')) && !String(id).startsWith('newsletter-');
const hex = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join('');
export const newPieceId = (kind) => `${PIECE_KINDS[kind]?.type === 'mediaMention' ? 'mention' : 'insight'}-${hex(12)}`;
export const newKey = () => hex(12);

// Pictures and files in the website's library (Sanity assets)
export const IMAGE_RE = /^image-[0-9a-f]{40}-\d{1,5}x\d{1,5}-(jpg|jpeg|png|webp|svg|gif)$/;
export const FILE_RE = /^file-[0-9a-f]{40}-pdf$/;
export function assetUrl(id, project = 'y30kjbe0', dataset = 'production') {
  let m = /^image-([0-9a-f]+)-(\d+x\d+)-(\w+)$/.exec(id || '');
  if (m) return `https://cdn.sanity.io/images/${project}/${dataset}/${m[1]}-${m[2]}.${m[3]}`;
  m = /^file-([0-9a-f]+)-(\w+)$/.exec(id || '');
  return m ? `https://cdn.sanity.io/files/${project}/${dataset}/${m[1]}.${m[2]}` : '';
}

export function slugify(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90).replace(/-+$/, '');
}

const str = (v, n = 400) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const para = (v, n = 2000) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, n);
const day = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '');
export const goodUrl = (v, relative = false) => {
  const s = String(v || '').trim();
  if (relative && /^\/[^\s/][^\s]*$|^\/$/.test(s)) return s;
  return /^https?:\/\/[^\s/.]+\.[^\s]+$/i.test(s) && s.length <= 1000 ? s : '';
};

// ---- The article: Portable Text, as the website's insight schema allows it ----
const STYLES = ['normal', 'h2', 'h3', 'blockquote'];
const LISTS = ['bullet', 'number'];
const DECORATORS = ['strong', 'em'];

// Only what the website shows: paragraphs, two heading levels, quotes, bullets and numbers, bold, italic, links and
// pictures from the library with a description. Anything else is dropped; empty paragraphs go.
export function cleanBlocks(blocks) {
  const out = [];
  for (const b of Array.isArray(blocks) ? blocks.slice(0, 1500) : []) {
    if (!b || typeof b !== 'object') continue;
    if (b._type === 'figure') {
      const ref = b.asset?._ref || b.asset;
      if (typeof ref !== 'string' || !IMAGE_RE.test(ref)) continue;
      const f = { _type: 'figure', _key: str(b._key, 40) || newKey(), asset: { _type: 'reference', _ref: ref }, alt: str(b.alt, 300) };
      const cap = str(b.caption, 300);
      if (cap) f.caption = cap;
      out.push(f);
      continue;
    }
    if (b._type !== 'block') continue;
    const links = new Map();
    for (const m of Array.isArray(b.markDefs) ? b.markDefs : []) {
      const href = m && m._type === 'link' ? goodUrl(m.href, true) || (/^mailto:[^\s@]+@[^\s@]+$/.test(String(m.href || '')) ? String(m.href) : '') : '';
      if (href && m._key) links.set(String(m._key), href);
    }
    const children = [];
    for (const c of Array.isArray(b.children) ? b.children : []) {
      if (!c || c._type !== 'span' || typeof c.text !== 'string' || !c.text) continue;
      const marks = (Array.isArray(c.marks) ? c.marks : []).filter((k) => DECORATORS.includes(k) || links.has(k));
      const prev = children[children.length - 1];
      if (prev && prev.marks.join() === marks.join()) { prev.text += c.text; continue; }
      children.push({ _type: 'span', _key: str(c._key, 40) || newKey(), text: c.text.replace(/\u00a0/g, ' ').slice(0, 20000), marks });
    }
    if (!children.some((c) => c.text.trim())) continue;
    children[0].text = children[0].text.replace(/^\s+/, '');
    children[children.length - 1].text = children[children.length - 1].text.replace(/\s+$/, '');
    const used = new Set(children.flatMap((c) => c.marks));
    const blk = {
      _type: 'block', _key: str(b._key, 40) || newKey(), style: STYLES.includes(b.style) ? b.style : 'normal',
      markDefs: [...links].filter(([k]) => used.has(k)).map(([k, href]) => ({ _type: 'link', _key: k, href })),
      children: children.filter((c) => c.text),
    };
    if (LISTS.includes(b.listItem)) { blk.listItem = b.listItem; blk.level = Math.min(3, Math.max(1, Number(b.level) || 1)); blk.style = 'normal'; }
    out.push(blk);
  }
  return out;
}

export const blocksText = (blocks) => (blocks || []).filter((b) => b._type === 'block').map((b) => (b.children || []).map((c) => c.text).join('')).join('\n');
export const wordCount = (blocks) => (blocksText(blocks).match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// The article as HTML for the editor in the browser; pictures carry their asset, description and caption
export function blocksToHtml(blocks, imageUrl = (ref) => assetUrl(ref)) {
  let html = '';
  let open = [];
  const close = (to = 0) => { while (open.length > to) html += `</${open.pop()}>`; };
  for (const b of blocks || []) {
    if (b._type === 'figure') {
      close();
      const ref = b.asset?._ref || '';
      html += `<figure contenteditable="false" data-asset="${esc(ref)}" data-alt="${esc(b.alt || '')}" data-caption="${esc(b.caption || '')}" tabindex="0" role="button" aria-label="Picture: ${esc(b.alt || 'no description yet')}. Press Enter to change its description or take it out."><img src="${esc(imageUrl(ref, 1200))}" alt="${esc(b.alt || '')}"><figcaption>${esc(b.caption || b.alt || '')}</figcaption></figure>`;
      continue;
    }
    if (b._type !== 'block') continue;
    const defs = Object.fromEntries((b.markDefs || []).map((m) => [m._key, m.href]));
    const inner = (b.children || []).map((c) => {
      let t = esc(c.text).replace(/\n/g, '<br>');
      const marks = c.marks || [];
      if (marks.includes('em')) t = `<em>${t}</em>`;
      if (marks.includes('strong')) t = `<strong>${t}</strong>`;
      const href = marks.map((k) => defs[k]).find(Boolean);
      if (href) t = `<a href="${esc(href)}">${t}</a>`;
      return t;
    }).join('') || '<br>';
    if (b.listItem) {
      const tag = b.listItem === 'number' ? 'ol' : 'ul';
      const level = b.level || 1;
      while (open.length > level) close(open.length - 1);
      if (open.length === level && open[open.length - 1] !== tag) close(level - 1);
      while (open.length < level) { html += `<${tag}>`; open.push(tag); }
      html += `<li>${inner}</li>`;
      continue;
    }
    close();
    const tag = b.style === 'h2' ? 'h2' : b.style === 'h3' ? 'h3' : b.style === 'blockquote' ? 'blockquote' : 'p';
    html += `<${tag}>${inner}</${tag}>`;
  }
  close();
  return html;
}

// ---- A piece in the editor's shape, from its Sanity document and back ----
const refIds = (arr) => (Array.isArray(arr) ? arr.map((r) => r?._ref).filter((x) => typeof x === 'string') : []);
const refs = (ids) => ids.map((id) => ({ _type: 'reference', _key: newKey(), _ref: id }));

// kindOf: the Comms kind of a document ('mention' for media coverage)
export const kindOf = (doc) => (doc?._type === 'mediaMention' ? 'mention' : PIECE_KINDS[doc?.kind] ? doc.kind : 'news');

export function docToPiece(doc, { image, file, logo } = {}) {
  const kind = kindOf(doc);
  if (kind === 'mention') {
    const ref = doc.logo?.asset?._ref || '';
    return {
      kind, outlet: doc.outlet || '', headline: doc.headline || '', url: doc.url || '', date: doc.date || '', summary: doc.summary || '',
      people: refIds(doc.people), practice: doc.practice || '', countries: doc.countries || [],
      logo: ref ? { asset: ref, url: logo?.url || assetUrl(ref) } : null,
    };
  }
  const iref = doc.image?.asset?._ref || '';
  const hot = doc.image?.hotspot;
  const fref = doc.file?.asset?._ref || '';
  return {
    kind, title: doc.title || '', slug: doc.slug?.current || '', date: doc.date || '', label: doc.label || '', summary: doc.summary || '',
    keyPoints: doc.keyPoints || [], body: doc.body || [], authors: refIds(doc.authors), practice: doc.practice || '', countries: doc.countries || [],
    photo: iref ? { asset: iref, url: image?.url || assetUrl(iref), alt: image?.description || '', credit: image?.creditLine || '', ...(hot && typeof hot.x === 'number' ? { focus: [hot.x, hot.y] } : {}) } : null,
    file: fref ? { asset: fref, url: file?.url || assetUrl(fref), name: file?.originalFilename || 'Report.pdf' } : null,
    externalUrl: doc.externalUrl || '',
    episode: doc.episode || '', duration: doc.duration || '', guests: (doc.guests || []).map((g) => ({ name: g.name || '', role: g.role || '' })),
    listenLinks: (doc.listenLinks || []).map((l) => ({ label: l.label || '', url: l.url || '' })),
    eventDate: doc.eventDate || '', eventWhen: doc.eventWhen || '', eventTime: doc.eventTime || '', eventWhere: doc.eventWhere || '', eventFormat: doc.eventFormat || '',
  };
}

// "Tuesday 9 March 2027", as the website shows an event's day when nobody wrote one
export function longDay(d) {
  if (!d) return '';
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .formatToParts(new Date(d + 'T12:00:00Z')).map((x) => [x.type, x.value]));
  return `${parts.weekday} ${parts.day} ${parts.month} ${parts.year}`;
}

// What was typed that cannot be kept: an address that is not a web address. Saving stops with the first.
export function pieceProblems(x) {
  const out = [];
  if (x.kind === 'mention' && x.urlGiven && !x.url) out.push('The link to the article is not a web address: it must start with https://');
  if (x.externalGiven && !x.externalUrl) out.push(`${LINK_FIELD[x.kind]} is not a web address: it must start with https://`);
  if ((x.badLinks || 0) > 0) out.push('A listening link is not a web address: each must start with https://');
  return out;
}

// Only the fields a piece of this kind has, cleaned. people: the ids of the people on the website.
export function cleanPiece(input, kind, { people = [] } = {}) {
  const p = input || {};
  const person = (id) => people.includes(id);
  const uniq = (xs) => [...new Set(xs)];
  const practice = PRACTICE_NAME[p.practice] ? p.practice : '';
  const countries = uniq((Array.isArray(p.countries) ? p.countries : []).filter((c) => PLACES.includes(c))).slice(0, 30);
  if (kind === 'mention') {
    const ref = p.logo?.asset;
    return {
      kind, outlet: str(p.outlet, 120), headline: str(p.headline, 160), url: goodUrl(p.url), urlGiven: str(p.url, 1000), date: day(p.date), summary: str(p.summary, 200),
      people: uniq((Array.isArray(p.people) ? p.people : []).filter(person)).slice(0, 12), practice, countries,
      logo: typeof ref === 'string' && IMAGE_RE.test(ref) ? { asset: ref, url: p.logo.url || assetUrl(ref) } : null,
    };
  }
  const photo = p.photo && typeof p.photo === 'object' && IMAGE_RE.test(String(p.photo.asset || '')) ? {
    asset: p.photo.asset, url: p.photo.url || assetUrl(p.photo.asset), alt: str(p.photo.alt, 300), credit: str(p.photo.credit, 120),
    ...(Array.isArray(p.photo.focus) && p.photo.focus.length === 2 && p.photo.focus.every((n) => typeof n === 'number' && n >= 0 && n <= 1) ? { focus: p.photo.focus.map((n) => Math.round(n * 1000) / 1000) } : {}),
  } : null;
  const file = kind === 'research' && p.file && FILE_RE.test(String(p.file.asset || '')) ? { asset: p.file.asset, url: p.file.url || assetUrl(p.file.asset), name: str(p.file.name, 200) || 'Report.pdf' } : null;
  const x = {
    kind, title: str(p.title, 200), slug: slugify(p.slug), date: day(p.date), label: str(p.label, 80), summary: para(p.summary, 600).replace(/\s*\n\s*/g, ' '),
    keyPoints: (Array.isArray(p.keyPoints) ? p.keyPoints : []).map((k) => para(k, 400).replace(/\s*\n\s*/g, ' ')).filter(Boolean).slice(0, 5),
    body: cleanBlocks(p.body), authors: uniq((Array.isArray(p.authors) ? p.authors : []).filter(person)).slice(0, 12), practice, countries,
    photo, file, externalUrl: goodUrl(p.externalUrl), externalGiven: str(p.externalUrl, 1000),
  };
  if (kind === 'podcast') Object.assign(x, {
    episode: str(p.episode, 60), duration: str(p.duration, 60),
    guests: (Array.isArray(p.guests) ? p.guests : []).map((g) => ({ name: str(g?.name, 120), role: str(g?.role, 200) })).filter((g) => g.name).slice(0, 10),
    listenLinks: (Array.isArray(p.listenLinks) ? p.listenLinks : []).map((l) => ({ label: str(l?.label, 60), url: goodUrl(l?.url) })).filter((l) => l.label && l.url).slice(0, 8),
    badLinks: (Array.isArray(p.listenLinks) ? p.listenLinks : []).filter((l) => str(l?.url) && !goodUrl(l?.url)).length,
  });
  if (kind === 'event') Object.assign(x, {
    eventDate: day(p.eventDate), eventWhen: str(p.eventWhen, 120), eventTime: str(p.eventTime, 120), eventWhere: str(p.eventWhere, 200),
    eventFormat: EVENT_FORMATS.includes(p.eventFormat) ? p.eventFormat : '',
  });
  return x;
}

// The Sanity fields to set for a cleaned piece (and the ones to take off)
export function pieceFields(x) {
  if (x.kind === 'mention') {
    const set = { outlet: x.outlet, headline: x.headline, url: x.url, date: x.date, summary: x.summary, people: refs(x.people), practice: x.practice, countries: x.countries };
    if (x.logo) set.logo = { _type: 'image', asset: { _type: 'reference', _ref: x.logo.asset } };
    return { set, unset: x.logo ? [] : ['logo'] };
  }
  const set = {
    kind: x.kind, title: x.title, slug: { _type: 'slug', current: x.slug }, date: x.date, summary: x.summary, keyPoints: x.keyPoints,
    body: x.body, authors: refs(x.authors), practice: x.practice, countries: x.countries, externalUrl: x.externalUrl,
  };
  if (x.label) set.label = x.label;
  const unset = x.label ? [] : ['label'];
  if (x.photo) {
    set.image = { _type: 'image', asset: { _type: 'reference', _ref: x.photo.asset } };
    if (x.photo.focus) set.image.hotspot = { _type: 'sanity.imageHotspot', x: x.photo.focus[0], y: x.photo.focus[1], width: 0.6, height: 0.6 };
  } else unset.push('image');
  if (x.file) set.file = { _type: 'file', asset: { _type: 'reference', _ref: x.file.asset } };
  else unset.push('file');
  for (const k of ['episode', 'duration', 'guests', 'listenLinks', 'eventDate', 'eventWhen', 'eventTime', 'eventWhere', 'eventFormat']) {
    const v = x[k];
    if (v && (!Array.isArray(v) || v.length)) set[k] = Array.isArray(v) ? v.map((o) => ({ _key: newKey(), ...o })) : v;
    else unset.push(k);
  }
  if (x.kind === 'event' && x.eventDate && !x.eventWhen) set.eventWhen = longDay(x.eventDate);
  if (!x.externalUrl) { delete set.externalUrl; unset.push('externalUrl'); }
  return { set, unset };
}

// ---- Who approves a piece ----
// The lead of its practice, if they can sign in and did not write it; otherwise the comms managers and owners, who can
// also step in for a lead who is away. Nobody approves what they wrote: that is the people named as its authors, whoever
// started it (writer), and an author who took their own name off (wrote). The people media coverage quotes did not write
// it, so they do not count. people: the website's; members: who can sign in ({ email, name, role }); leads: { practice:
// person id }. Shared, so the editor says who will approve before anything is saved, and the server decides the same way.
const APPROVER_ROLES = { approver: 'comms manager', owner: 'owner' };
export function whoApproves({ kind, authors = [], practice = '', writer = '', wrote = [] }, { people = [], members = [], leads = {} }) {
  const emailOf = (id) => people.find((p) => p.id === id)?.email || '';
  const authorEmails = new Set([...(kind === 'mention' ? [] : authors.map(emailOf)), writer, ...wrote].filter(Boolean));
  const lead = (practice && people.find((p) => p.id === leads[practice])) || null;
  const leadCanSignIn = !!lead && members.some((m) => m.email === lead.email);
  const leadIsAuthor = !!lead && authorEmails.has(lead.email);
  const backups = members.filter((m) => APPROVER_ROLES[m.role] && !authorEmails.has(m.email) && m.email !== lead?.email)
    .map((m) => ({ email: m.email, name: m.name || people.find((p) => p.email === m.email)?.name || m.email, role: APPROVER_ROLES[m.role] }));
  const leads1 = lead && leadCanSignIn && !leadIsAuthor ? [{ email: lead.email, name: lead.name, role: 'practice lead' }] : [];
  return {
    authorEmails, lead, leadCanSignIn, leadIsAuthor, backups,
    // asked: who is emailed when it is sent; eligible: everyone who may approve it
    asked: leads1.length ? leads1 : backups, eligible: [...leads1, ...backups], nobody: !leads1.length && !backups.length,
  };
}
export const listWith = (xs, word) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} ${word} ${xs[xs.length - 1]}` : xs[0] || '');
const first = (n) => String(n || '').split(' ')[0];
// The same in a sentence or two. ap: { practice, practiceName, lead: { name, access, author }, backups: [{ name, role }], nobody }
export function approvalText(ap) {
  const l = ap.lead;
  const others = listWith((ap.backups || []).map((b) => `${b.name} (${b.role})`), 'or');
  if (ap.nobody) return `Nobody can approve it yet: ${l && !l.author && !l.access ? `${first(l.name)} leads the practice but cannot sign in to Comms, and ` : ''}every owner and comms manager wrote it. An owner can add a comms manager on the Team page.`;
  if (l?.author) return `${first(l.name)} leads ${ap.practiceName} but is one of its authors, so ${others} approves it.`;
  if (l && !l.access) return `${first(l.name)} leads ${ap.practiceName} but cannot sign in to Comms yet, so ${others} approves it. An owner can give ${first(l.name)} access on the Team page.`;
  if (l) return `${first(l.name)} leads ${ap.practiceName}, so ${first(l.name)} reviews and approves it.${others ? ` If ${first(l.name)} is away, ${others} can approve it instead.` : ''}`;
  return `${ap.practice ? `${ap.practiceName} has no lead` : 'No practice is chosen'}, so ${others} approves it.`;
}

// ---- What to look at before it goes out ----
// level: stop (it cannot go for review or be approved until this is done), warn, ok. todo: a stop that is only something
// not filled in yet, which the editor lists as still to do. at: the field it is about, for the editor to go to.
export function pieceChecks(x, { slugTaken = false, nobody = false, today = '' } = {}) {
  const out = [];
  const stop = (text, at) => out.push({ level: 'stop', text, at });
  const todo = (text, at) => out.push({ level: 'stop', todo: true, text, at });
  const warn = (text, at) => out.push({ level: 'warn', text, at });
  const ok = (text) => out.push({ level: 'ok', text });
  if (nobody) stop('Nobody else can approve this: every owner and comms manager wrote it. An owner can add a comms manager on the Team page.');
  if (x.kind === 'mention') {
    if (!x.outlet) todo('Add the name of the publication.', 'outlet');
    if (!x.headline) todo('Add the headline, as the publication wrote it.', 'headline');
    if (!x.url) (x.urlGiven ? stop : todo)(x.urlGiven ? 'The link to the article is not a web address: it must start with https://' : 'Add the link to the article.', 'url');
    if (!x.date) todo('Add the date the article was published.', 'date');
    else if (today && x.date > today) warn('The date is in the future. Is it the day the article was published?', 'date');
    if (!x.logo) warn('No logo: the website shows the publication\'s name in its place until one is added.', 'logo');
    if (!x.people.length) warn('No specialist is named: name the people it quotes or features, so it shows on their profiles.', 'people');
    if (x.outlet && x.headline && x.url) ok(`Links to the article on ${x.outlet}.`);
    return out;
  }
  if (!x.title) todo('Add a title.', 'title');
  else if (x.title.length > 120) stop(`The title is ${x.title.length} characters; the website allows 120.`, 'title');
  if (slugTaken) stop(`Another page already uses the web address /insights/${x.slug}/. Change the web address.`, 'slug');
  if (!x.summary) todo('Add the summary: one or two sentences that open the page and show when it is shared.', 'summary');
  else if (x.summary.length > 320) stop(`The summary is ${x.summary.length} characters; the website allows 320.`, 'summary');
  if (!x.date) todo('Add the date.', 'date');
  else if (today && x.date > today) warn('The date is in the future, but the page goes up as soon as it is approved, not on that day.', 'date');
  if (x.kind === 'blog' && !x.authors.length) todo('Name at least one author.', 'people');
  if (x.kind === 'blog' && !x.practice) todo('Choose the practice it speaks to: the lead of that practice reviews and approves it.', 'practice');
  const words = wordCount(x.body);
  if (['blog', 'news'].includes(x.kind) && !words) todo('Write the article, or paste it in.', 'body');
  if (x.kind === 'research' && !x.file && !x.externalUrl) warn('No report to download: add the PDF, or the link where the report is published.', 'file');
  if (x.kind === 'podcast' && !x.externalUrl && !(x.listenLinks || []).length) warn('No link to listen: add the episode\'s address on the podcast host, or the apps it is on.', 'link');
  if (x.kind === 'event' && !x.eventDate) warn('No event date: the page cannot tell when the event has passed.', 'eventDate');
  if (x.externalGiven && !x.externalUrl) stop(`${LINK_FIELD[x.kind]} is not a web address: it must start with https://`, 'link');
  if (x.photo && !x.photo.alt) stop('Describe the photo for screen readers.', 'photo');
  if (x.photo && !x.photo.credit) warn('The photo has no credit.', 'photo');
  if (!x.photo) warn('No photo: the page shows our motif, the cut marks, beside the title.', 'photo');
  const noAlt = (x.body || []).filter((b) => b._type === 'figure' && !b.alt).length;
  if (noAlt) stop(`${noAlt === 1 ? 'A picture' : `${noAlt} pictures`} in the article ${noAlt === 1 ? 'has' : 'have'} no description for screen readers. Click it to add one.`, 'body');
  if (words) ok(readingTime(words));
  if (x.authors.length) ok(AS_SHOWN[x.kind]?.(x.authors.length) || `${x.authors.length === 1 ? 'One author' : `${x.authors.length} authors`}, shown as “By …” under the title.`);
  return out;
}
// The people named, as each kind of page shows them (the website has no "By" line on podcasts and events)
const AS_SHOWN = {
  podcast: (n) => `${n === 1 ? 'One host' : `${n} hosts`}, shown under “Hosted by”.`,
  event: (n) => `${n === 1 ? 'One person' : `${n} people`} shown under “Who you will meet”.`,
};
// What the link elsewhere is called in the editor, by kind
export const LINK_FIELD = { blog: 'The link to the original', news: 'The link to the original', research: 'The link where the report is published', podcast: 'The episode\'s address on the podcast host', event: 'The event website' };
export const readingTime = (words) => { const m = Math.max(1, Math.round(words / 230)); return `${words.toLocaleString('en-GB')} ${words === 1 ? 'word' : 'words'}, about ${m} ${m === 1 ? 'minute' : 'minutes'} to read.`; };

// How the website will show it: the kicker ("Blog · Payments and transaction banking" when there is a label, as the
// website does), the names under the title and the details of an event
export function pagePreview(x, people = []) {
  const byId = Object.fromEntries(people.map((p) => [p.id, p]));
  if (x.kind === 'mention') {
    return { kind: 'mention', outlet: x.outlet, headline: x.headline, url: x.url, date: x.date, summary: x.summary, logo: x.logo?.url || '',
      people: x.people.map((id) => byId[id]).filter(Boolean).map((p) => ({ name: p.name, photo: p.photo })), kicker: `Media mention · ${x.outlet}` };
  }
  const k = PIECE_KINDS[x.kind];
  return {
    kind: x.kind, title: x.title, summary: x.summary, date: x.date, slug: x.slug, body: x.body, keyPoints: x.keyPoints,
    kicker: x.label ? `${k.site} · ${x.label}` : k.site,
    authors: x.authors.map((id) => byId[id]).filter(Boolean).map((p) => ({ name: p.name, photo: p.photo, title: p.title })),
    image: x.photo ? { url: x.photo.url, alt: x.photo.alt, credit: x.photo.credit, hotspot: x.photo.focus ? { x: x.photo.focus[0], y: x.photo.focus[1] } : null } : null,
    file: x.file, externalUrl: x.externalUrl, episode: x.episode, duration: x.duration, guests: x.guests, listenLinks: x.listenLinks,
    event: x.kind === 'event' ? [['When', x.eventWhen || longDay(x.eventDate)], ['Time', x.eventTime], ['Where', x.eventWhere], ['Format', x.eventFormat]].filter(([, v]) => v) : [],
  };
}

// An empty piece of a kind, for "Write something new"
export function blankPiece(kind, { date = '', authors = [], practice = '' } = {}) {
  if (kind === 'mention') return cleanPiece({ date, people: authors, practice }, 'mention', { people: authors });
  return cleanPiece({ date, authors, practice }, kind, { people: authors });
}
