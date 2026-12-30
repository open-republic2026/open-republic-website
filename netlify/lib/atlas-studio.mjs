// Policy Atlas Studio: what the Open Republic team does in Policy Atlas itself, instead of the Sanity Studio (Toch,
// 20 December 2026: "Let me do everything from the Atlas as an Open Republic studio manager"). The team reviews what
// the daily tracker found and left as drafts (approve, edit first, or discard), and adds, edits and deletes policy
// matters, news and events. Every save is published at once, and the hourly email run then tells the clients concerned.
// Pure, like atlas-core.mjs, so the clickable demo runs it too. It reads and writes through:
//   db.query(groq, params)   published documents only
//   db.raw(groq, params)     drafts too (a draft's id is "drafts.<id>")
//   db.mutate(mutations)
import {
  AREAS, TOPICS, TYPES, STAGES, SCOPES, SECTORS, IMPORTANCE, EVENT_FORMATS, JURISDICTIONS, areasOfTopics,
  jurisdictionName, stageName, typeName, topicName, areaName, sectorName, label, formatName,
} from '../../src/lib/atlas/taxonomy.js';
import { COUNTRY_LIST } from '../../src/lib/country-list.js';

export const KINDS = {
  matter: { type: 'atlasIssue', prefix: 'atlas-issue', name: 'policy matter' },
  news: { type: 'atlasNews', prefix: 'atlas-news', name: 'news story' },
  event: { type: 'atlasEvent', prefix: 'atlas-event', name: 'event' },
};
const TYPES_OF = Object.values(KINDS).map((k) => k.type);
export const kindOfType = (type) => Object.keys(KINDS).find((k) => KINDS[k].type === type) || '';

const DRAFT = 'drafts.';
const randomKey = () => Math.random().toString(36).slice(2, 14).padEnd(12, '0');
const SYSTEM = new Set(['_rev', '_createdAt', '_updatedAt']);
const strip = (doc) => Object.fromEntries(Object.entries(doc || {}).filter(([k]) => !SYSTEM.has(k)));

export const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '') || 'untitled';

// ---- Cleaning what the team typed ----
const line = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const text = (v, max) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const day = (v) => (isDay(v) ? v : '');
const link = (v) => line(v, 600);
const goodLink = (v) => !v || /^https?:\/\/[^\s/$.?#][^\s]*$/i.test(v);
const oneOf = (v, list) => (list.some((x) => x[0] === v) ? v : '');
const manyOf = (v, list) => { const ok = new Set(list.map((x) => x[0])); return [...new Set((Array.isArray(v) ? v : []).filter((x) => ok.has(x)))]; };
// How exact a timeline date is: nothing for the day itself, else only the month or only the year is known
export const PRECISION = [['month', 'Month only'], ['year', 'Year only']];
const names = (v, max = 40) => [...new Set((Array.isArray(v) ? v : String(v || '').split(',')).map((x) => line(x, 80)).filter(Boolean))].slice(0, max);

// Each returns { fields } or { error }. newKey makes the _key of a new timeline entry or source.
export function cleanMatter(b, newKey) {
  const f = {
    title: line(b.title, 140), jurisdiction: oneOf(b.jurisdiction, JURISDICTIONS), authority: line(b.authority, 160),
    type: oneOf(b.type, TYPES), stage: oneOf(b.stage, STAGES), scope: oneOf(b.scope, SCOPES) || 'ecosystem',
    targets: names(b.targets), topics: manyOf(b.topics, TOPICS), sectors: manyOf(b.sectors, SECTORS),
    importance: oneOf(b.importance, IMPORTANCE) || 'medium',
    summary: text(b.summary, 900), whyItMatters: text(b.whyItMatters, 900), whatNext: text(b.whatNext, 600),
    announced: day(b.announced), commentDeadline: day(b.commentDeadline), effectiveDate: day(b.effectiveDate),
    notes: text(b.notes, 4000),
  };
  f.areas = [...new Set([...manyOf(b.areas, AREAS), ...areasOfTopics(f.topics)])];
  if (!f.title) return { error: 'Give the policy matter a title.' };
  if (!f.jurisdiction) return { error: 'Choose the country or regional body.' };
  if (!f.type) return { error: 'Choose what kind of policy it is.' };
  if (!f.stage) return { error: 'Choose where it stands.' };
  if (!f.summary) return { error: 'Say what it is, in two to four sentences.' };
  if (!f.areas.length) return { error: 'Choose at least one topic or policy area.' };
  f.updates = [];
  for (const u of Array.isArray(b.updates) ? b.updates : []) {
    const e = { date: day(u.date), precision: oneOf(u.precision, PRECISION), headline: line(u.headline, 160), detail: text(u.detail, 1200), stage: oneOf(u.stage, STAGES), url: link(u.url) };
    if (!e.date && !e.headline && !e.detail && !e.url) continue;
    if (!e.date || !e.headline) return { error: 'Each timeline entry needs a date and what happened.' };
    if (!goodLink(e.url)) return { error: `The source of "${e.headline}" should be a full link, starting with https://.` };
    f.updates.push(Object.fromEntries(Object.entries({ _key: line(u._key, 40) || newKey(), _type: 'update', ...e }).filter(([, x]) => x)));
  }
  f.updates.sort((a, b2) => b2.date.localeCompare(a.date));
  f.sources = [];
  for (const s of Array.isArray(b.sources) ? b.sources : []) {
    const e = { title: line(s.title, 200), url: link(s.url) };
    if (!e.title && !e.url) continue;
    if (!e.title || !e.url || !goodLink(e.url)) return { error: 'Each source needs a title and a full link, starting with https://.' };
    f.sources.push({ _key: line(s._key, 40) || newKey(), _type: 'source', ...e });
  }
  return { fields: f };
}

export function cleanNews(b) {
  const f = {
    title: line(b.title, 180), date: day(b.date), jurisdiction: oneOf(b.jurisdiction, JURISDICTIONS), publisher: line(b.publisher, 120),
    url: link(b.url), summary: text(b.summary, 600), topics: manyOf(b.topics, TOPICS), sectors: manyOf(b.sectors, SECTORS),
    mentions: names(b.mentions),
  };
  if (!f.title) return { error: 'Give the story its headline.' };
  if (!f.date) return { error: 'Give the date of the story.' };
  if (!f.jurisdiction) return { error: 'Choose the country or regional body.' };
  if (!f.url || !goodLink(f.url)) return { error: 'Add the link to the story, starting with https://.' };
  return { fields: f, matterIds: [...new Set((Array.isArray(b.matters) ? b.matters : []).map((x) => line(x, 120)).filter(Boolean))].slice(0, 12) };
}

export function cleanEvent(b) {
  const f = {
    title: line(b.title, 160), organiser: line(b.organiser, 160), start: day(b.start), end: day(b.end), city: line(b.city, 80),
    country: oneOf(b.country, COUNTRY_LIST), format: oneOf(b.format, EVENT_FORMATS), jurisdictions: manyOf(b.jurisdictions, JURISDICTIONS),
    topics: manyOf(b.topics, TOPICS), policymakers: text(b.policymakers, 600), summary: text(b.summary, 600), url: link(b.url),
    registration: line(b.registration, 200),
  };
  if (!f.title) return { error: 'Give the event its name.' };
  if (!f.start) return { error: 'Give the date it starts.' };
  if (f.end && f.end < f.start) return { error: 'The event ends before it starts.' };
  if (!f.jurisdictions.length) return { error: 'Choose at least one market it matters to.' };
  if (!goodLink(f.url)) return { error: 'The event page should be a full link, starting with https://.' };
  return { fields: f };
}

// ---- What changed in a draft, for the review ----
const LABELS = {
  matter: { title: 'Title', jurisdiction: 'Country or regional body', authority: 'Authority', type: 'Type', stage: 'Where it stands',
    scope: 'Who it is aimed at', targets: 'Companies it names', topics: 'Topics', areas: 'Policy areas', sectors: 'Who it affects',
    importance: 'How much it could matter', summary: 'What it is', whyItMatters: 'Why it matters', whatNext: 'What happens next',
    announced: 'First announced', commentDeadline: 'Comments close', effectiveDate: 'Takes effect', updates: 'Timeline', sources: 'Sources', notes: 'Internal notes' },
  news: { title: 'Headline', date: 'Date', jurisdiction: 'Country or regional body', publisher: 'Source', url: 'Link', summary: 'In short',
    topics: 'Topics', sectors: 'Who it affects', mentions: 'Companies it names', matters: 'Policy matters it is about' },
  event: { title: 'Name', organiser: 'Organiser', start: 'Starts', end: 'Ends', city: 'City', country: 'Country', format: 'Kind of event',
    jurisdictions: 'Markets it matters to', topics: 'Topics', policymakers: 'Policymakers expected', summary: 'In short', url: 'Event page', registration: 'How to take part' },
};
const NAMERS = { jurisdiction: jurisdictionName, country: jurisdictionName, stage: stageName, type: typeName, topics: topicName, areas: areaName,
  sectors: sectorName, jurisdictions: jurisdictionName, format: formatName, scope: label, importance: label };
function shown(field, v) {
  if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return '';
  if (field === 'updates') return v.map((u) => `${u.date || ''}: ${u.headline || ''}`).join('\n');
  if (field === 'sources') return v.map((s) => s.title || s.url).join('\n');
  if (field === 'matters') return v.map((r) => r._ref).join(', ');
  const name = NAMERS[field] || ((x) => x);
  return Array.isArray(v) ? v.map(name).join(', ') : String(name(v));
}
const plainOf = (field, v) => JSON.stringify(Array.isArray(v) ? v.map((x) => (x && typeof x === 'object' ? strip({ ...x, _key: undefined }) : x)) : v ?? '');
export function changesOf(kind, before, after) {
  const out = [];
  for (const [field, name] of Object.entries(LABELS[kind] || {})) {
    if (plainOf(field, before[field]) === plainOf(field, after[field])) continue;
    if (field === 'updates') {
      const had = new Set((before.updates || []).map((u) => `${u.date}|${u.headline}`));
      const added = (after.updates || []).filter((u) => !had.has(`${u.date}|${u.headline}`));
      out.push({ field, label: name, before: '', after: added.length ? shown('updates', added) : shown('updates', after.updates), added: added.length > 0 });
      continue;
    }
    out.push({ field, label: name, before: shown(field, before[field]), after: shown(field, after[field]) });
  }
  return out;
}

// ---- Reading ----
// Everything waiting for the team: drafts the tracker (or anyone) left, new ones and changes to published ones. The
// back record has a page of its own (recordWaiting), so hundreds of past matters never bury today's finds here.
export async function reviewList(db) {
  const drafts = await db.raw('*[_id in path("drafts.**") && _type in $types] | order(_updatedAt desc)', { types: TYPES_OF });
  if (!drafts.length) return [];
  const ids = drafts.map((d) => d._id.slice(DRAFT.length));
  const published = await db.raw('*[_id in $ids]', { ids });
  const byId = Object.fromEntries(published.map((p) => [p._id, p]));
  return drafts.filter((d) => !(d.backRecord && !byId[d._id.slice(DRAFT.length)])).map((d) => {
    const id = d._id.slice(DRAFT.length);
    const p = byId[id];
    const kind = kindOfType(d._type);
    return {
      id, kind, isNew: !p, title: d.title || p?.title || 'Untitled', jurisdiction: d.jurisdiction || (d.jurisdictions || [])[0] || '',
      stage: d.stage || '', stageBefore: p?.stage || '', summary: d.summary || '', slug: (p || d).slug?.current || '',
      updatedAt: d._updatedAt || '', changes: p ? changesOf(kind, p, d) : [],
    };
  });
}

// ---- The back record ----
// Toch, 30 December 2026: past policy matters for all 54 countries, so a client who chooses a country sees what has been
// tracked so far. They are written as drafts with backRecord, and the team reads and approves them country by country.
const RECORD_DRAFTS = '_id in path("drafts.**") && _type == "atlasIssue" && backRecord == true';
const notPublished = async (db, drafts) => {
  if (!drafts.length) return [];
  const live = new Set(await db.raw('*[_id in $ids]._id', { ids: drafts.map((d) => d._id.slice(DRAFT.length)) }));
  return drafts.filter((d) => !live.has(d._id.slice(DRAFT.length)));
};

// How much waits in each country or regional body
export async function recordWaiting(db) {
  const drafts = await notPublished(db, await db.raw(`*[${RECORD_DRAFTS}]{ _id, jurisdiction, "n": count(updates) }`));
  const by = {};
  for (const d of drafts) {
    const c = (by[d.jurisdiction] = by[d.jurisdiction] || { code: d.jurisdiction, matters: 0, developments: 0 });
    c.matters += 1;
    c.developments += d.n || 0;
  }
  return Object.values(by).sort((a, b) => jurisdictionName(a.code).localeCompare(jurisdictionName(b.code)));
}

// One country's waiting matters in full, to read before approving: the latest first
export async function recordDrafts(db, code) {
  const drafts = await notPublished(db, await db.raw(`*[${RECORD_DRAFTS} && jurisdiction == $code]`, { code }));
  const latest = (d) => (d.updates || []).reduce((max, u) => (String(u.date) > max ? String(u.date) : max), String(d.announced || ''));
  return drafts.sort((a, b) => latest(b).localeCompare(latest(a))).map((d) => ({
    id: d._id.slice(DRAFT.length), title: d.title || 'Untitled', jurisdiction: d.jurisdiction, authority: d.authority || '', type: d.type || '',
    stage: d.stage || '', importance: d.importance || '', topics: d.topics || [], summary: d.summary || '', whyItMatters: d.whyItMatters || '',
    whatNext: d.whatNext || '', updatedAt: d._updatedAt || '',
    updates: [...(d.updates || [])].sort((a, b) => String(b.date).localeCompare(String(a.date))), sources: d.sources || [],
  }));
}

// What the short form of a tracker's draft leaves out, filled in when it is published: the policy areas (from its
// topics), whom it is aimed at, how much it could matter, and the _key and _type of each timeline entry and source
export function completeMatter(d, newKey) {
  const keyed = (list, type) => (Array.isArray(list) ? list.map((x) => ({ ...x, _key: x._key || newKey(), _type: x._type || type })) : list);
  const doc = Object.fromEntries(Object.entries(d).filter(([, v]) => v !== null && v !== '' && v !== undefined));
  doc.areas = [...new Set([...(d.areas || []), ...areasOfTopics(d.topics)])];
  if (!doc.areas.length) delete doc.areas;
  doc.scope = d.scope || 'ecosystem';
  doc.importance = d.importance || 'medium';
  if (d.updates) doc.updates = keyed(d.updates, 'update');
  if (d.sources) doc.sources = keyed(d.sources, 'source');
  if (d.slug?.current) doc.slug = { ...d.slug, _type: 'slug' };
  return doc;
}

// Approve a country's back record at once. ids limits it to what the team had on screen, so a matter that arrived
// since then is not published unread.
export async function approveRecord(db, code, ids, { newKey = randomKey } = {}) {
  const wanted = Array.isArray(ids) ? new Set(ids.map(String)) : null;
  const drafts = (await notPublished(db, await db.raw(`*[${RECORD_DRAFTS} && jurisdiction == $code]`, { code })))
    .filter((d) => !wanted || wanted.has(d._id.slice(DRAFT.length)));
  if (!drafts.length) return { error: 'Nothing of the back record is waiting there any more.' };
  const bad = drafts.find((d) => !d.title || !d.stage || !d.slug?.current);
  if (bad) return { error: `"${bad.title || bad._id}" is not complete. Open it, finish it, then approve the rest.` };
  const mutations = drafts.flatMap((d) => [{ createOrReplace: { ...completeMatter(strip(d), newKey), _id: d._id.slice(DRAFT.length) } }, { delete: { id: d._id } }]);
  await db.mutate(mutations);
  return { ok: true, published: drafts.length };
}

// One document to edit: the draft if there is one (what the tracker proposed), else what clients see
export async function docFor(db, kind, id) {
  const K = KINDS[kind];
  if (!K) return null;
  const [p, d] = await Promise.all([db.raw('*[_id == $id][0]', { id }), db.raw('*[_id == $id][0]', { id: DRAFT + id })]);
  const doc = d || p;
  if (!doc || doc._type !== K.type) return null;
  return { doc: { ...strip(doc), _id: id, matters: kind === 'news' ? (doc.matters || []).map((r) => r._ref) : undefined }, hasDraft: !!d, published: !!p };
}

// ---- Changing ----
async function freeId(db, prefix, base, type) {
  for (let n = 1; n < 50; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const id = `${prefix}-${slug}`;
    const taken = await db.raw('*[_id in [$id, $draft] || (_type == $type && slug.current == $slug)][0]._id', { id, draft: DRAFT + id, type, slug });
    if (!taken) return { id, slug };
  }
  throw new Error('no free id');
}

// Saves and publishes at once; a draft waiting for review is replaced by what was saved
export async function saveDoc(db, kind, body, { newKey }) {
  const K = KINDS[kind];
  if (!K) return { error: 'Choose what to save.' };
  const cleaned = kind === 'matter' ? cleanMatter(body, newKey) : kind === 'news' ? cleanNews(body) : cleanEvent(body);
  if (cleaned.error) return { error: cleaned.error };
  const fields = cleaned.fields;
  if (kind === 'news') {
    const found = cleaned.matterIds.length ? await db.query('*[_type == "atlasIssue" && _id in $ids]._id', { ids: cleaned.matterIds }) : [];
    fields.matters = cleaned.matterIds.filter((x) => found.includes(x)).map((ref) => ({ _key: newKey(), _type: 'reference', _ref: ref }));
  }
  let id = String(body.id || '');
  let base = null;
  let slug = '';
  if (id) {
    const [p, d] = await Promise.all([db.raw('*[_id == $id][0]', { id }), db.raw('*[_id == $id][0]', { id: DRAFT + id })]);
    base = p || d;
    if (!base || base._type !== K.type) return { error: `This ${K.name} was not found. It may have been deleted.` };
    slug = base.slug?.current || '';
  } else {
    const free = await freeId(db, K.prefix, slugify(kind === 'event' ? `${fields.title} ${(fields.start || '').slice(0, 4)}` : fields.title), K.type);
    id = free.id;
    slug = free.slug;
  }
  const doc = { ...strip(base), _id: id, _type: K.type };
  for (const [k, v] of Object.entries(fields)) {
    if (v === '' || (Array.isArray(v) && !v.length)) delete doc[k];
    else doc[k] = v;
  }
  if (kind === 'matter' && !doc.slug?.current) doc.slug = { _type: 'slug', current: slug || slugify(fields.title) };
  await db.mutate([{ createOrReplace: doc }, { delete: { id: DRAFT + id } }]);
  return { ok: true, id, slug: doc.slug?.current || '', created: !base };
}

// Approve: what the tracker proposed is published as it stands
export async function approveDraft(db, id, { newKey = randomKey } = {}) {
  const d = await db.raw('*[_id == $id][0]', { id: DRAFT + id });
  if (!d || !TYPES_OF.includes(d._type)) return { error: 'Nothing is waiting for review there any more.' };
  const doc = { ...(d._type === 'atlasIssue' ? completeMatter(strip(d), newKey) : strip(d)), _id: id };
  if (d._type === 'atlasIssue' && !doc.slug?.current) {
    const base = slugify(d.title);
    let slug = base;
    for (let n = 2; await db.raw('*[_type == "atlasIssue" && slug.current == $slug][0]._id', { slug }); n++) slug = `${base}-${n}`;
    doc.slug = { _type: 'slug', current: slug };
  }
  await db.mutate([{ createOrReplace: doc }, { delete: { id: DRAFT + id } }]);
  return { ok: true, id, kind: kindOfType(d._type), slug: doc.slug?.current || '' };
}

export async function discardDraft(db, id) {
  const d = await db.raw('*[_id == $id][0]{ _id, _type }', { id: DRAFT + id });
  if (!d) return { error: 'Nothing is waiting for review there any more.' };
  await db.mutate([{ delete: { id: DRAFT + id } }]);
  return { ok: true };
}

// Delete: a policy matter a client request is about stays (withdraw it instead); news stops linking to it
export async function deleteDoc(db, kind, id) {
  const K = KINDS[kind];
  const found = K ? await db.raw('*[_id in [$id, $draft]][0]{ _type }', { id, draft: DRAFT + id }) : null;
  if (!found || found._type !== K.type) return { error: 'It was not found. It may have been deleted already.' };
  const mutations = [];
  if (kind === 'matter') {
    const [news, requests] = await Promise.all([
      db.raw('*[_type == "atlasNews" && $id in matters[]._ref]{ _id }', { id }),
      db.raw('*[_type == "atlasDeepDive" && $id in issues[]._ref]{ _id }', { id }),
    ]);
    if (requests.length) return { error: 'A client request is about this policy matter, so it stays. Set it to Withdrawn instead.' };
    for (const n of news) mutations.push({ patch: { id: n._id, unset: [`matters[_ref == "${id}"]`] } });
  }
  mutations.push({ delete: { id } }, { delete: { id: DRAFT + id } });
  await db.mutate(mutations);
  return { ok: true };
}
