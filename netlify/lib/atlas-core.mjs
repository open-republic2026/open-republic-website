// Policy Atlas: what each viewer sees, and the changes they can make. No network, no secrets and nothing Node-only,
// so the same code runs in the Netlify function (netlify/functions/atlas.mjs) and in the clickable demo. Everything
// reads and writes through a "db" with two methods:
//   db.query(groq, params)   a GROQ query on the private "atlas" dataset (published documents only)
//   db.mutate(mutations)     Sanity mutations (create, patch), applied at once and published
// Sanity types: atlasIssue is a policy matter (its name from before 20 December 2026), atlasNews a news item,
// atlasEvent an event policymakers attend, atlasOrganisation a client, atlasDeepDive a client's request and what the
// team delivers for it (deep dives, policy responses, answers).
import {
  countriesOf, blocsFor, jurisdictionsFor, rulesFor, planName, planKind, isAssociationPlan, areaName, topicName,
  sectorName, areasOfTopics, TOPICS, SECTORS, DPI, BLOCS, AFRICA, SUBREGIONS, REQUEST_KINDS,
  REQUEST_STATUS, PLANS, freePlanFor, emailDomain, NEWS_EVERY, EMAIL_DEFAULTS, UPGRADE_PLAN, hasReport, REPORT_DAY_DEFAULT,
  regionCount, regionsOf, regionCountries, subregionName, regionScope,
} from '../../src/lib/atlas/taxonomy.js';
import { COUNTRY_LIST } from '../../src/lib/country-list.js';

// ---- Dates ----
export const dayAdd = (date, days) => {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const daysBetween = (a, b) => (new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 86400000;

// ---- What the queries return ----
export const ORG_FIELDS = `_id, name, kind, plan, active, accessUntil, planStart, subregions, countries, blocs, countryLimit,
  topics, areas, sectors, dpi, about, names, watch, domains, onboardedAt, source, signedUpAt, _createdAt, emailPrefs, alerted,
  roundupSent, reportDay,
  "members": members[]{ _key, name, email, jobTitle, addedAt }`;

export const MATTER_LIST = `_id, "slug": slug.current, title, jurisdiction, authority, type, stage, scope, targets, topics,
  areas, sectors, importance, summary, announced, commentDeadline, effectiveDate,
  "latest": updates | order(date desc)[0]{ date, precision, headline, url },
  "updated": coalesce(updates | order(date desc)[0].date, announced, string::split(_updatedAt, "T")[0]),
  "updatedPrecision": updates | order(date desc)[0].precision,
  "updateCount": count(updates), backRecord`;

export const MATTER_FULL = `${MATTER_LIST}, whyItMatters, whatNext,
  "updates": updates | order(date desc){ _key, date, precision, headline, detail, stage, url },
  "sources": sources[]{ _key, title, url }`;

export const NEWS_FIELDS = `_id, title, date, publisher, url, jurisdiction, summary, topics, sectors, mentions, backRecord,
  "matters": matters[]._ref`;

// The back record (Toch, 30 December 2026: "track the 54 African countries from way back"): policy matters of the past
// years, written after the fact with their whole timeline, so a client who chooses a country sees everything tracked so
// far. It goes back to this day. A matter written this way carries backRecord, which keeps it out of the emails: it is
// history, not news. A date known only to the month or the year says so in its precision ("month" or "year").
export const RECORD_FROM = '2022-01-01';

export const EVENT_FIELDS = `_id, title, organiser, start, end, city, country, format, jurisdictions, topics,
  policymakers, summary, url, registration`;

export const REQUEST_FIELDS = `_id, kind, title, status, date, requestedAt, requestedBy, message, summary, price, fromPlan, toPlan, region,
  lead{ slug, name, title, country }, about, "story": story->{ _id, title, url, date },
  deliveredAt, "matters": issues[]._ref, "updates": updates | order(date desc){ _key, date, text },
  "hasFile": defined(file.asset), "org": organisation->name, "orgId": organisation._ref`;

// ---- Names: what a matter or a news item is aimed at ----
const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// The organisation's names (or the companies it watches) that appear among a matter's targets or a story's mentions
export function namesHit(names, targets) {
  const want = (names || []).map((n) => [n, norm(n)]).filter(([, n]) => n.length >= 3);
  const have = (targets || []).map(norm).filter(Boolean);
  return want.filter(([, n]) => have.some((t) => t === n || ` ${t} `.includes(` ${n} `) || ` ${n} `.includes(` ${t} `))).map(([orig]) => orig);
}

// The companies an organisation watches. Associations watch none, not even their members (Toch, 20 December 2026):
// only what names the association itself is aimed at it.
const watchOf = (org) => (org && (org.kind === 'association' || isAssociationPlan(org.plan)) ? [] : org?.watch || []);

// The topics an organisation follows, and the areas they fall in (organisations set up before topics had areas only)
const topicsOf = (org) => org?.topics || [];
const areasOf = (org) => (org?.topics?.length ? areasOfTopics(org.topics) : org?.areas || []);

const daysAgo = (date, today) => (date ? daysBetween(date, today) : 9999);

// Why Policy Atlas flags a matter to an organisation. Toch, 20 December 2026: split what is aimed at the client (its
// own names, or the companies it watches, among a matter's targets) from what affects the whole ecosystem.
export function flagsFor(m, org, today) {
  const reasons = [];
  let aimed = null;
  const open = m.stage === 'consultation' && m.commentDeadline && m.commentDeadline >= today;
  if (org) {
    const mine = namesHit(org.names, m.targets);
    if (mine.length) { aimed = 'you'; reasons.push({ kind: 'you', text: 'Aimed at ' + mine.join(', ') }); }
    const watched = namesHit(watchOf(org), m.targets);
    if (watched.length) { aimed = aimed || 'watch'; reasons.push({ kind: 'watch', text: 'Names a company you watch: ' + watched.join(', ') }); }
  }
  if (open) reasons.push({ kind: 'deadline', text: 'Open for comment' });
  if (m.importance === 'high') reasons.push({ kind: 'high', text: 'High importance' });
  let topicHit = false; let areaHit = false; let sectorHit = false;
  if (org) {
    (m.topics || []).filter((t) => topicsOf(org).includes(t)).forEach((t) => { topicHit = true; reasons.push({ kind: 'topic', text: topicName(t) }); });
    const orgAreas = areasOf(org);
    const matterAreas = m.topics?.length ? [...new Set([...(m.areas || []), ...areasOfTopics(m.topics)])] : m.areas || [];
    if (!topicHit) matterAreas.filter((a) => orgAreas.includes(a)).forEach((a) => reasons.push({ kind: 'area', text: areaName(a) }));
    areaHit = matterAreas.some((a) => orgAreas.includes(a));
    (m.sectors || []).filter((s) => (org.sectors || []).includes(s)).forEach((s) => { sectorHit = true; reasons.push({ kind: 'sector', text: sectorName(s) }); });
  }
  // history is not flagged: a rule in force for over six months, or a matter of the back record quiet for over a year
  const live = m.stage !== 'withdrawn' && !(m.stage === 'in-force' && daysAgo(m.updated, today) > 180)
    && !(m.backRecord && !open && daysAgo(m.updated, today) > 365);
  const chose = !!(topicsOf(org).length || areasOf(org).length || org?.sectors?.length);
  // What it takes: anything aimed at you; a matter in one of your topics (unless low importance); a high-importance
  // matter or an open consultation in your areas or your sector. Before an organisation chooses, high and open ones.
  const flagged = live && (!!aimed
    || (chose ? ((topicHit && m.importance !== 'low') || ((m.importance === 'high' || open) && (topicHit || areaHit || sectorHit)))
      : (m.importance === 'high' || open)));
  return { flagged: org ? flagged : false, aimed, scope: m.scope === 'targeted' ? 'targeted' : 'ecosystem', reasons };
}

// Whether a news item is for an organisation: it names them or a company they watch, it is on one of their topics,
// or it is about a matter flagged for them
export function newsFlags(n, org, flaggedMatters) {
  const reasons = [];
  let aimed = null;
  if (!org) return { forYou: false, aimed, reasons };
  const mine = namesHit(org.names, n.mentions);
  if (mine.length) { aimed = 'you'; reasons.push({ kind: 'you', text: 'Names ' + mine.join(', ') }); }
  const watched = namesHit(watchOf(org), n.mentions);
  if (watched.length) { aimed = aimed || 'watch'; reasons.push({ kind: 'watch', text: 'Names ' + watched.join(', ') }); }
  const topics = (n.topics || []).filter((t) => topicsOf(org).includes(t));
  topics.forEach((t) => reasons.push({ kind: 'topic', text: topicName(t) }));
  const onFlagged = (n.matters || []).some((id) => flaggedMatters.has(id));
  if (onFlagged) reasons.push({ kind: 'matter', text: 'On a matter flagged for you' });
  const chose = !!(topicsOf(org).length || areasOf(org).length);
  return { forYou: !!aimed || topics.length > 0 || onFlagged || !chose, aimed, reasons };
}

// Whether an event is for an organisation: in its markets (the query sees to that) and on one of its topics or areas
export function eventFlags(e, org) {
  if (!org) return { forYou: false, reasons: [] };
  const topics = (e.topics || []).filter((t) => topicsOf(org).includes(t));
  const areas = areasOfTopics(e.topics).filter((a) => areasOf(org).includes(a));
  const reasons = topics.length ? topics.map((t) => ({ kind: 'topic', text: topicName(t) })) : areas.map((a) => ({ kind: 'area', text: areaName(a) }));
  return { forYou: reasons.length > 0 || !(topicsOf(org).length || areasOf(org).length), reasons };
}

// ---- Policy Tracker's seven policy matters ----
// Policy Tracker sees at most seven policy matters (Toch, 20 December 2026): the ones that matter most to the client,
// first what is aimed at it, then what is open for comment, then the rest of what is flagged, then the most recently
// updated. The others are listed as locked: their country, stage and flag show, the rest is blurred until the client
// moves to Policy Advisory. A locked matter's title and text never leave the server.
const rank = (m) => {
  if (m.stage === 'withdrawn') return 9;
  if (m.aimed === 'you') return 0;
  if (m.aimed) return 1;
  if (m.flagged && m.reasons?.some((r) => r.kind === 'deadline')) return 2;
  if (m.flagged && m.importance === 'high') return 3;
  if (m.flagged) return 4;
  return m.importance === 'high' ? 5 : 6;
};
export function visibleIds(matters, limit) {
  if (!limit || matters.length <= limit) return new Set(matters.map((m) => m._id));
  const sorted = [...matters].sort((a, b) => rank(a) - rank(b) || String(b.updated || '').localeCompare(String(a.updated || '')));
  return new Set(sorted.slice(0, limit).map((m) => m._id));
}
export const lockedMatter = (m) => ({
  _id: m._id, locked: true, jurisdiction: m.jurisdiction, stage: m.stage, scope: m.scope, importance: m.importance,
  updated: m.updated, updatedPrecision: m.updatedPrecision, updateCount: m.updateCount, flagged: m.flagged, aimed: m.aimed, commentDeadline: m.commentDeadline,
  reasons: (m.reasons || []).filter((r) => ['you', 'watch', 'deadline', 'high'].includes(r.kind)),
});
const limitOf = (org) => (org ? rulesFor(org.plan).matterLimit || 0 : 0);

// ---- Plans and what has been used ----
// The start of the current plan year: the last anniversary of planStart, or 1 January
export function planYearStart(planStart, today) {
  if (!planStart) return today.slice(0, 4) + '-01-01';
  let y = Number(today.slice(0, 4));
  let start = `${y}${planStart.slice(4)}`;
  if (start > today) { y -= 1; start = `${y}${planStart.slice(4)}`; }
  return start;
}

const counts = (r) => !(r.status === 'closed' && !r.deliveredAt); // a request closed without delivery was cancelled
export function usage(org, requests, today) {
  const rules = rulesFor(org.plan);
  const since = (per) => (per === 'month' ? today.slice(0, 7) + '-01' : planYearStart(org.planStart, today));
  const used = (kind, per) => requests.filter((r) => r.kind === kind && counts(r) && (r.requestedAt || r.date || '') >= since(per)).length;
  const out = {};
  // deep dives are counted per region a client pays for (Toch, 20 December 2026: one account, regions counted)
  if (rules.deepDives) {
    const regions = regionCount(org);
    out.deepDives = { ...rules.deepDives, n: rules.deepDives.n * regions, perRegion: rules.deepDives.n, regions, used: used('deep-dive', rules.deepDives.per), since: since(rules.deepDives.per) };
  }
  if (rules.responses) out.responses = { ...rules.responses, used: used('policy-response', rules.responses.per), since: since(rules.responses.per) };
  if (rules.responsePrice) out.responsePrice = rules.responsePrice;
  return out;
}

// What the portal shows about an organisation, including everything its people can change on the settings page
export function describeOrg(org, requests = [], today = '') {
  if (!org) return null;
  const rules = rulesFor(org.plan);
  const countries = countriesOf(org);
  const kind = org.kind || planKind(org.plan);
  return {
    id: org._id, name: org.name, kind, plan: org.plan, planName: planName(org.plan),
    association: kind === 'association', rules,
    countries, subregions: org.subregions || [], blocs: blocsFor(org, countries), blocsChosen: Array.isArray(org.blocs),
    countryLimit: rules.countries === 'subregion' ? (org.subregions?.length ? 'subregion' : org.countryLimit || 1) : org.countryLimit || rules.countries,
    topics: org.topics || [], areas: areasOf(org), sectors: org.sectors || [], dpi: org.dpi || [],
    about: org.about || '', names: org.names || [], watch: watchOf(org), matterLimit: rules.matterLimit || 0,
    onboarded: !!org.onboardedAt || !!(org.topics?.length || org.areas?.length || org.sectors?.length),
    accessUntil: org.accessUntil || '', planStart: org.planStart || '', domains: org.domains || [],
    people: (org.members || []).map((m) => ({ key: m._key, name: m.name || '', email: m.email, jobTitle: m.jobTitle || '', emails: emailsOf(org, m.email) })),
    regions: regionsOf(org),
    usage: today ? usage(org, requests, today) : {},
    report: hasReport(org.plan), reportDay: org.reportDay >= 1 && org.reportDay <= 7 ? org.reportDay : REPORT_DAY_DEFAULT,
  };
}

// What a viewer may see: every jurisdiction for staff, otherwise the organisation's countries and the regional bodies
// it follows
export function scopeOf(viewer) {
  if (!viewer.org) return { all: true, jurisdictions: [] };
  return { all: false, jurisdictions: jurisdictionsFor(viewer.org) };
}

// ---- Reading ----
// The portal starts with the last 12 months of news and events; a client who chooses a longer or older range on the
// News or Events page gets it from buildNews or buildEvents (Toch, 20 December 2026: let the client decide the range
// of their view, rather than fixed windows of four or twelve months)
export const LOADED_DAYS = 365;
export const NEWS_CAP = 1000;

// Everything the portal needs to start, in one call
export async function buildData(db, viewer, today) {
  const scope = scopeOf(viewer);
  const j = scope.jurisdictions;
  const org = viewer.org;
  const inScope = scope.all ? '' : ' && jurisdiction in $j';
  const [matters, news, events, requests, orgs] = await Promise.all([
    db.query(`*[_type == "atlasIssue"${inScope}] | order(_updatedAt desc){ ${MATTER_LIST} }`, { j }),
    db.query(`*[_type == "atlasNews" && date >= $since${inScope}] | order(date desc)[0...${NEWS_CAP}]{ ${NEWS_FIELDS} }`, { j, since: dayAdd(today, -LOADED_DAYS) }),
    db.query(`*[_type == "atlasEvent" && coalesce(end, start) >= $since${scope.all ? '' : ' && count(jurisdictions[@ in $j]) > 0'}] | order(start asc){ ${EVENT_FIELDS} }`, { j, since: dayAdd(today, -LOADED_DAYS) }),
    org ? db.query(`*[_type == "atlasDeepDive" && organisation._ref == $o] | order(coalesce(requestedAt, date) desc){ ${REQUEST_FIELDS} }`, { o: org._id })
      : viewer.staff ? db.query(`*[_type == "atlasDeepDive"] | order(coalesce(requestedAt, date) desc){ ${REQUEST_FIELDS} }`) : [],
    viewer.staff ? db.query(`*[_type == "atlasOrganisation"] | order(name asc){ ${ORG_FIELDS}, notes }`) : [],
  ]);
  const flaggedMatters = matters.map((m) => ({ ...m, ...flagsFor(m, org, today) }));
  const flaggedIds = new Set(flaggedMatters.filter((m) => m.flagged).map((m) => m._id));
  const visible = visibleIds(flaggedMatters, limitOf(org));
  const covered = new Set(matters.map((m) => m.jurisdiction));
  return {
    user: { email: viewer.email, name: viewer.name, staff: viewer.staff },
    org: describeOrg(org, requests, today),
    today,
    orgs: orgs.map((o) => ({ ...describeOrg(o, requests.filter((r) => r.orgId === o._id), today), active: o.active !== false,
      source: o.source || 'team', joined: o.signedUpAt || (o._createdAt || '').slice(0, 10), notes: o.notes || '',
      open: requests.filter((r) => r.orgId === o._id && !['delivered', 'closed'].includes(r.status)).length })),
    matters: flaggedMatters.map((m) => (visible.has(m._id) ? m : lockedMatter(m))),
    locked: flaggedMatters.length - visible.size,
    news: news.map((n) => ({ ...n, ...newsFlags(n, org, flaggedIds) })),
    events: events.map((e) => ({ ...e, ...eventFlags(e, org) })),
    requests: requests.map(cleanRequest),
    // the markets Policy Atlas has no matters in yet, so the portal can say they are being added
    building: org ? j.filter((code) => !covered.has(code) && code !== 'AFRICA') : [],
    loaded: { from: dayAdd(today, -LOADED_DAYS), full: news.length >= NEWS_CAP },
  };
}

// How much Policy Atlas has tracked in each country and regional body: numbers only, so anyone signed in may see them
// while choosing what to follow
export async function buildCoverage(db) {
  const rows = await db.query('*[_type == "atlasIssue"]{ jurisdiction, "n": count(updates) }');
  const by = {};
  for (const r of rows) {
    if (!r.jurisdiction) continue;
    const c = (by[r.jurisdiction] = by[r.jurisdiction] || { matters: 0, developments: 0 });
    c.matters += 1;
    c.developments += r.n || 0;
  }
  return { from: RECORD_FROM, places: by };
}

// The record of one country or regional body: every policy matter tracked there with its whole timeline, for a viewer
// who follows it. Policy Tracker gets the matters it sees in full, and the number of the others.
export async function buildRecord(db, viewer, code, today) {
  const scope = scopeOf(viewer);
  if (!code || !(scope.all || scope.jurisdictions.includes(code))) return null;
  const org = viewer.org;
  const matters = await db.query(`*[_type == "atlasIssue" && jurisdiction == $code]{ ${MATTER_LIST},
    "updates": updates | order(date desc){ _key, date, precision, headline, stage, url } }`, { code });
  let visible = null;
  if (limitOf(org)) {
    // the seven are chosen across everything the client follows, as on every other page
    const all = await db.query(`*[_type == "atlasIssue" && jurisdiction in $j]{ ${MATTER_LIST} }`, { j: scope.jurisdictions });
    visible = visibleIds(all.map((m) => ({ ...m, ...flagsFor(m, org, today) })), limitOf(org));
  }
  const shown = visible ? matters.filter((m) => visible.has(m._id)) : matters;
  return {
    code, from: RECORD_FROM, today,
    matters: shown.map((m) => ({ ...m, ...flagsFor(m, org, today) })).sort((a, b) => String(b.updated || '').localeCompare(String(a.updated || ''))),
    locked: matters.length - shown.length,
  };
}

// Policy news between two dates (either may be empty), with the client's flags
export async function buildNews(db, viewer, { from, to }, today) {
  const scope = scopeOf(viewer);
  const j = scope.jurisdictions;
  const inScope = scope.all ? '' : ' && jurisdiction in $j';
  const when = `${from ? ' && date >= $from' : ''}${to ? ' && date <= $to' : ''}`;
  const [news, matters] = await Promise.all([
    db.query(`*[_type == "atlasNews"${when}${inScope}] | order(date desc)[0...${NEWS_CAP * 3}]{ ${NEWS_FIELDS} }`, { j, from, to }),
    viewer.org ? db.query(`*[_type == "atlasIssue"${inScope}]{ ${MATTER_LIST} }`, { j }) : [],
  ]);
  const flaggedIds = new Set(matters.map((m) => ({ ...m, ...flagsFor(m, viewer.org, today) })).filter((m) => m.flagged).map((m) => m._id));
  return { from, to, news: news.map((n) => ({ ...n, ...newsFlags(n, viewer.org, flaggedIds) })), full: news.length >= NEWS_CAP * 3 };
}

// Events between two dates (either may be empty)
export async function buildEvents(db, viewer, { from, to }, today) {
  const scope = scopeOf(viewer);
  const when = `${from ? ' && coalesce(end, start) >= $from' : ''}${to ? ' && start <= $to' : ''}`;
  const events = await db.query(`*[_type == "atlasEvent"${when}${scope.all ? '' : ' && count(jurisdictions[@ in $j]) > 0'}] | order(start asc){ ${EVENT_FIELDS} }`,
    { j: scope.jurisdictions, from, to });
  return { from, to, today, events: events.map((e) => ({ ...e, ...eventFlags(e, viewer.org) })) };
}

const LEGACY_STATUS = { requested: 'received', writing: 'drafting' };
const cleanRequest = (r) => ({ ...r, kind: r.kind || 'deep-dive', status: LEGACY_STATUS[r.status] || r.status || 'received', requestedAt: r.requestedAt || r.date || '' });

// One matter in full, with the news on it and the viewer's requests about it
export async function buildMatter(db, viewer, slug, today) {
  const scope = scopeOf(viewer);
  const inScope = scope.all ? '' : ' && jurisdiction in $j';
  const found = await db.query(`*[_type == "atlasIssue" && slug.current == $slug${inScope}][0]{ ${MATTER_FULL}${viewer.staff ? ', notes' : ''} }`, { slug, j: scope.jurisdictions });
  if (!found) return null;
  const org = viewer.org;
  if (limitOf(org)) {
    const all = await db.query(`*[_type == "atlasIssue" && jurisdiction in $j]{ ${MATTER_LIST} }`, { j: scope.jurisdictions });
    const flagged = all.map((m) => ({ ...m, ...flagsFor(m, org, today) }));
    if (!visibleIds(flagged, limitOf(org)).has(found._id)) return { locked: true, matter: lockedMatter({ ...found, ...flagsFor(found, org, today) }), news: [], requests: [] };
  }
  const [news, requests] = await Promise.all([
    db.query(`*[_type == "atlasNews" && $id in matters[]._ref] | order(date desc){ ${NEWS_FIELDS} }`, { id: found._id }),
    org ? db.query(`*[_type == "atlasDeepDive" && organisation._ref == $o && $id in issues[]._ref] | order(coalesce(requestedAt, date) desc){ ${REQUEST_FIELDS} }`, { o: org._id, id: found._id })
      : viewer.staff ? db.query(`*[_type == "atlasDeepDive" && $id in issues[]._ref] | order(coalesce(requestedAt, date) desc){ ${REQUEST_FIELDS} }`, { id: found._id }) : [],
  ]);
  const flags = flagsFor(found, org, today);
  const flaggedIds = new Set(flags.flagged ? [found._id] : []);
  return { matter: { ...found, ...flags }, news: news.map((n) => ({ ...n, ...newsFlags(n, org, flaggedIds) })), requests: requests.map(cleanRequest) };
}

// ---- Changing things ----
const clean = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const cleanList = (xs, max, each) => [...new Set((Array.isArray(xs) ? xs : String(xs || '').split(',')).map((x) => clean(x, each)).filter(Boolean))].slice(0, max);
const valid = (list) => new Set(list.map((x) => x[0]));
const TOPIC_KEYS = valid(TOPICS);
const SECTOR_KEYS = valid(SECTORS);
const DPI_KEYS = valid(DPI);
const COUNTRY_KEYS = valid(COUNTRY_LIST);

// The countries an organisation may pick itself: any African country, up to its plan's number, or any country in the
// subregions the team set for a paid plan
export function countryChoice(org) {
  const rules = rulesFor(org.plan);
  if (rules.countries === 'subregion' && org.subregions?.length) {
    const allowed = new Set(org.subregions.flatMap((k) => SUBREGIONS.find((s) => s[0] === k)?.[2] || []));
    return { allowed: [...allowed], limit: allowed.size };
  }
  return { allowed: AFRICA, limit: Number(org.countryLimit) || (typeof rules.countries === 'number' ? rules.countries : 1) };
}

// What the setup and settings pages save: the organisation, its topics, its countries and regional bodies. Only the
// parts sent are changed. Returns { set } for a Sanity patch, or { error }.
export function setupPatch(org, body, now) {
  const set = {};
  if ('name' in body) { const n = clean(body.name, 120); if (!n) return { error: 'Enter the name of your organisation.' }; set.name = n; }
  if ('about' in body) set.about = String(body.about ?? '').trim().slice(0, 1500);
  if ('sectors' in body) set.sectors = cleanList(body.sectors, 20, 40).filter((s) => SECTOR_KEYS.has(s));
  if ('dpi' in body) set.dpi = cleanList(body.dpi, 6, 40).filter((s) => DPI_KEYS.has(s));
  if ('names' in body) set.names = cleanList(body.names, 12, 80);
  if ('watch' in body) set.watch = org.kind === 'association' || isAssociationPlan(org.plan) ? [] : cleanList(body.watch, 40, 80);
  if ('topics' in body) {
    set.topics = cleanList(body.topics, TOPICS.length, 40).filter((t) => TOPIC_KEYS.has(t));
    if (!set.topics.length) return { error: 'Choose at least one topic to track.' };
    set.areas = areasOfTopics(set.topics);
  }
  if ('countries' in body) {
    const { allowed, limit } = countryChoice(org);
    const countries = cleanList(body.countries, 60, 3).map((c) => c.toUpperCase()).filter((c) => COUNTRY_KEYS.has(c));
    if (!countries.length) return { error: 'Choose a country to track.' };
    if (countries.some((c) => !allowed.includes(c))) return { error: 'One of those countries is outside your plan.' };
    if (countries.length > limit) return { error: limit === 1 ? 'Your plan covers one country. Choose one, or ask us about upgrading.' : `Your plan covers up to ${limit} countries.` };
    set.countries = countries;
  }
  if ('blocs' in body && rulesFor(org.plan).blocs === false) set.blocs = [];
  else if ('blocs' in body) {
    const countries = set.countries || countriesOf(org);
    const possible = new Set(BLOCS.filter(([, , members]) => members.some((c) => countries.includes(c))).map(([code]) => code));
    set.blocs = cleanList(body.blocs, BLOCS.length, 10).filter((b) => possible.has(b));
  }
  if (body.finish) set.onboardedAt = now;
  return { set };
}

// A new organisation from a self sign-up, on the free plan for its kind
export function newOrgDoc({ id, key, name, kind, email, person, today, now }) {
  return {
    _id: id, _type: 'atlasOrganisation', name: clean(name, 120), kind: kind === 'association' ? 'association' : 'company',
    plan: freePlanFor(kind), active: true, source: 'sign-up', signedUpAt: today, domains: [emailDomain(email)],
    members: [{ _key: key, _type: 'member', name: clean(person, 120) || email, email: email.toLowerCase(), addedAt: now }],
  };
}

// A request from the portal: a deep dive, a policy response, an introduction, a question or an upgrade
export function requestDoc({ id, viewer, kind, matter, message, today, now, lead = null, story = null, about = '', region = '' }) {
  const rules = rulesFor(viewer.org?.plan);
  const what = REQUEST_KINDS.find((k) => k[0] === kind)?.[1] || 'Question';
  // an upgrade records the plan the client was on and the one it asked for, so the team sees both at a glance; adding
  // a region keeps the plan and names the region
  const toPlan = kind === 'upgrade' ? (region ? viewer.org?.plan || '' : UPGRADE_PLAN[viewer.org?.plan] || '') : '';
  const title = region ? `Add ${subregionName(region)}` : toPlan ? `Upgrade to ${planName(toPlan)}`
    : matter ? `${what}: ${matter.title}` : story ? `${what}: ${story.title}` : about ? `${what}: ${clean(about, 90)}`
      : `${what}: ${clean(message, 90) || 'from the portal'}`;
  const doc = {
    _id: id, _type: 'atlasDeepDive', kind, title: title.slice(0, 160), status: 'received', date: today, requestedAt: now,
    requestedBy: viewer.email, message: String(message || '').slice(0, 4000),
  };
  if (viewer.org) doc.organisation = { _type: 'reference', _ref: viewer.org._id };
  if (matter) doc.issues = [{ _type: 'reference', _ref: matter._id, _key: matter._id.slice(-12) }];
  if (story) doc.story = { _type: 'reference', _ref: story._id };
  if (about) doc.about = about;
  if (lead) doc.lead = { _type: 'expert', ...lead }; // who the client asked to lead it, as they were when asked
  if (kind === 'policy-response' && rules.responsePrice) doc.price = rules.responsePrice;
  if (kind === 'upgrade' && viewer.org) { doc.fromPlan = viewer.org.plan || ''; doc.toPlan = toPlan; }
  if (kind === 'upgrade' && region) { doc.region = region; if (rules.regionPrice) doc.price = `${rules.regionPrice} a year`; }
  return doc;
}

// Which requests a plan allows, and why not when it does not
export function canAsk(org, kind, requests, today) {
  if (!org) return { ok: kind === 'question' };
  const rules = rulesFor(org.plan);
  if (!rules.asks.includes(kind)) {
    if (kind === 'deep-dive') return { ok: false, why: isAssociationPlan(org.plan) ? 'Deep dives come with the Association Policy Desk annual retainer.' : 'Deep dives come with Policy Advisory.' };
    if (kind === 'question') return { ok: false, why: 'Questions to our specialists come with Policy Advisory.' };
    if (kind === 'introduction') return { ok: false, why: 'Introductions to policymakers come with Policy Engagement.' };
    if (kind === 'policy-response') return { ok: false, why: 'Policy responses come with the Association Policy Desk.' };
    return { ok: false, why: 'That is not part of your plan.' };
  }
  return { ok: true, usage: usage(org, requests, today) };
}

// A client's regions change (the team ticks them, or a request to add one is done): the countries it picked and the
// regional bodies it chose follow, so a new region comes with all its countries and bodies, and a region taken away
// takes its own with it
export function regionsPatch(org, next) {
  const keys = [...new Set(next)].filter((k) => SUBREGIONS.some((s) => s[0] === k));
  const set = { subregions: keys };
  const before = org?.subregions || [];
  const added = keys.filter((k) => !before.includes(k));
  const inRegions = new Set(keys.flatMap(regionCountries));
  if (org?.countries?.length) {
    set.countries = [...new Set([...org.countries.filter((c) => inRegions.has(c)), ...added.flatMap(regionCountries)])];
  }
  if (Array.isArray(org?.blocs)) {
    const newBlocs = BLOCS.filter(([, , members]) => members.some((c) => added.flatMap(regionCountries).includes(c))).map(([code]) => code);
    set.blocs = [...new Set([...org.blocs.filter((b) => BLOCS.some(([code, , members]) => code === b && members.some((c) => inRegions.has(c)))), ...newBlocs])];
  }
  return set;
}

// What Open Republic's team can change on a client
export function staffOrgPatch(body, org, today) {
  const set = {};
  const unset = [];
  if ('name' in body && clean(body.name, 120)) set.name = clean(body.name, 120);
  if ('plan' in body && PLANS.some((p) => p[0] === body.plan) && body.plan !== org?.plan) {
    set.plan = body.plan; set.kind = planKind(body.plan);
    if (!('planStart' in body)) set.planStart = today; // a new plan starts its year today
  }
  if ('domains' in body) set.domains = cleanList(body.domains, 10, 80).map((d) => d.toLowerCase().replace(/^@/, '')).filter((d) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d));
  if ('active' in body) set.active = !!body.active;
  if ('subregions' in body) {
    const keys = cleanList(body.subregions, 5, 20).filter((k) => SUBREGIONS.some((s) => s[0] === k));
    if (keys.join() !== (org?.subregions || []).join()) Object.assign(set, regionsPatch(org, keys));
  }
  if ('countryLimit' in body) { const n = Number(body.countryLimit); if (n > 0 && n < 60) set.countryLimit = n; else unset.push('countryLimit'); }
  for (const f of ['planStart', 'accessUntil']) {
    if (f in body) { if (/^\d{4}-\d{2}-\d{2}$/.test(body[f] || '')) set[f] = body[f]; else unset.push(f); }
  }
  if ('notes' in body) set.notes = String(body.notes || '').slice(0, 4000);
  return { set, unset };
}

// What the team changes on a request: its status, title and summary, and an update the client reads
export function staffRequestPatch(body, { today, key }) {
  const set = {};
  const insert = [];
  if ('status' in body && REQUEST_STATUS.some((s) => s[0] === body.status)) {
    set.status = body.status;
    if (body.status === 'delivered') set.deliveredAt = today;
  }
  if ('title' in body && clean(body.title, 160)) set.title = clean(body.title, 160);
  if ('summary' in body) set.summary = String(body.summary || '').slice(0, 2000);
  const text = String(body.update || '').trim().slice(0, 2000);
  if (text) insert.push({ _key: key, _type: 'update', date: today, text });
  return { set, insert };
}

// ---- The emails a client's people get ----
// Toch, 20 December 2026: each person chooses in Settings. Policy matter emails come by themselves whenever a policy
// matter is added in the client's markets or moves to a new stage (opening for comment is a stage), and a story that
// names the client comes at once with them. Policy news comes as a roundup if the person wants it: every day, every
// week or every 2, 3 or 4 weeks on the weekday they pick, or every month on the date they pick. An hourly job
// (netlify/functions/atlas-alerts.mjs) sends both.
//
// Policy matter emails compare what there is now with what the organisation has already been told (its "alerted"
// keys), so nothing is sent twice. Setting up, or changing what it tracks, records everything already there, so a
// client hears only about what is new from then on.
//   new:<matter>   a policy matter in the client's markets      stage:<matter>:<stage>   the stage it was at when told
//   news:<story>   a story that names the client (or a company it watches)
export function emailsOf(org, email) {
  const e = String(email || '').toLowerCase();
  const saved = (org?.emailPrefs || []).find((p) => String(p.email || '').toLowerCase() === e) || {};
  const out = { ...EMAIL_DEFAULTS };
  if (typeof saved.matters === 'boolean') out.matters = saved.matters;
  if (NEWS_EVERY.some(([k]) => k === saved.news)) out.news = saved.news;
  if (saved.weekday >= 1 && saved.weekday <= 7) out.weekday = saved.weekday;
  if (saved.monthday >= 1 && saved.monthday <= 31) out.monthday = saved.monthday;
  if (typeof saved.report === 'boolean') out.report = saved.report;
  // the regions this person follows, of those the client pays for; none means all of them
  const mine = regionsOf(org);
  out.regions = Array.isArray(saved.regions) ? saved.regions.filter((k) => mine.includes(k)) : [];
  if (out.regions.length === mine.length) out.regions = [];
  return out;
}

// A person changes their own emails
export function emailsPatch(org, email, body) {
  const e = String(email || '').toLowerCase();
  const cur = emailsOf(org, e);
  const int = (v, lo, hi, fallback) => (Number.isInteger(Number(v)) && Number(v) >= lo && Number(v) <= hi ? Number(v) : fallback);
  const next = {
    matters: 'matters' in body ? body.matters !== false : cur.matters,
    news: NEWS_EVERY.some(([k]) => k === body.news) ? body.news : cur.news,
    weekday: 'weekday' in body ? int(body.weekday, 1, 7, cur.weekday) : cur.weekday,
    monthday: 'monthday' in body ? int(body.monthday, 1, 31, cur.monthday) : cur.monthday,
    report: 'report' in body ? body.report !== false : cur.report,
    regions: Array.isArray(body.regions) ? body.regions.map(String).filter((k) => regionsOf(org).includes(k)) : cur.regions,
  };
  const member = (org.members || []).find((m) => String(m.email || '').toLowerCase() === e);
  const rest = (org.emailPrefs || []).filter((p) => String(p.email || '').toLowerCase() !== e);
  return { set: { emailPrefs: [...rest, { _key: member?._key || e.replace(/[^a-z0-9]/g, '').slice(0, 24), _type: 'emailPrefs', email: e, ...next }] } };
}

export function alertItems(org, matters, news, today) {
  const flagged = matters.map((m) => ({ ...m, ...flagsFor(m, org, today) }));
  const visible = visibleIds(flagged, limitOf(org));
  const items = [];
  for (const m of flagged) {
    const locked = !visible.has(m._id);
    items.push({ key: `new:${m._id}`, what: 'new', matter: m, locked });
    items.push({ key: `stage:${m._id}:${m.stage || ''}`, what: 'stage', matter: m, locked });
  }
  for (const n of news) {
    const f = newsFlags(n, org, new Set());
    if (f.aimed) items.push({ key: `news:${n._id}`, what: 'news', news: { ...n, ...f } });
  }
  return items;
}

// What the organisation is told about, once sent: every key it has had, with only the latest stage of each matter
const ALERT_KEEP = 4000;
const toldKeys = (told, items) => [...new Set([...told.filter((k) => !k.startsWith('stage:')), ...items.map((i) => i.key)])].slice(-ALERT_KEEP);

async function alertSources(db, js, today) {
  const [matters, news] = await Promise.all([
    db.query(`*[_type == "atlasIssue"${js ? ' && jurisdiction in $j' : ''}]{ ${MATTER_LIST} }`, { j: js || [] }),
    db.query(`*[_type == "atlasNews" && date >= $since${js ? ' && jurisdiction in $j' : ''}]{ ${NEWS_FIELDS} }`, { j: js || [], since: dayAdd(today, -30) }),
  ]);
  return { matters, news };
}

// Everything an organisation would be told about today, recorded as already told (after set-up or a settings change)
export async function alertBaseline(db, org, today) {
  const { matters, news } = await alertSources(db, jurisdictionsFor(org), today);
  return toldKeys(org.alerted || [], alertItems(org, matters, news, today));
}

// What is new since the organisation was last told: new matters, matters that moved (with the stage they left) and
// stories that name it. A new matter is not also reported as having moved. What joins the back record is history: it
// counts as told without an email, and a later change to it is reported like any other.
export function freshItems(items, told) {
  const was = new Map();
  for (const k of told) if (k.startsWith('stage:')) { const [, id, stage] = k.split(':'); was.set(id, stage); }
  const fresh = items.filter((i) => !told.has(i.key));
  const isNew = new Set(fresh.filter((i) => i.what === 'new').map((i) => i.matter._id));
  return fresh.filter((i) => !(i.what === 'new' && i.matter.backRecord) && !(i.what === 'news' && i.news.backRecord))
    .filter((i) => i.what !== 'stage' || (!isNew.has(i.matter._id) && was.has(i.matter._id)))
    .map((i) => (i.what === 'stage' ? { ...i, from: was.get(i.matter._id) } : i));
}

// ---- The news roundup ----
// Roundups go out with the first hourly run from 06:00 GMT on the day they are due (09:00 in Nairobi, 07:00 in Lagos)
export const ROUNDUP_HOUR = 6;
const PERIOD_DAYS = { daily: 1, weekly: 7, '2weeks': 14, '3weeks': 21, '4weeks': 28, monthly: 31 };
const weekdayOf = (date) => ((new Date(date + 'T12:00:00Z').getUTCDay() + 6) % 7) + 1; // Monday 1 to Sunday 7
const monthDays = (date) => new Date(Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)), 0)).getUTCDate();

// Whether a person's roundup is due now (an ISO time), given when their last one went
export function roundupDue(pref, lastAt, now) {
  if (!pref || !PERIOD_DAYS[pref.news]) return false;
  const day = now.slice(0, 10);
  if (Number(now.slice(11, 13)) < ROUNDUP_HOUR) return false;
  const last = lastAt ? String(lastAt).slice(0, 10) : '';
  if (last === day) return false;
  if (pref.news === 'daily') return true;
  if (pref.news === 'monthly') return Number(day.slice(8, 10)) === Math.min(pref.monthday, monthDays(day));
  const weeks = pref.news === 'weekly' ? 1 : Number(pref.news[0]);
  return weekdayOf(day) === pref.weekday && (!last || daysBetween(last, day) >= weeks * 7 - 3);
}

// The stories a roundup covers: those added since the last one, and never more than one period back
export function roundupSince(pref, lastAt, now) {
  const floor = new Date(Date.parse(now) - (PERIOD_DAYS[pref.news] || 7) * 86400000).toISOString();
  return lastAt && lastAt > floor ? lastAt : floor;
}

// ---- The hourly run ----
// send(message) sends one email. compose({ org, person, items, origin }) writes a policy matter email and
// composeNews({ org, person, stories, pref, since, byId, origin }) a news roundup. now is an ISO time. forceRoundups
// sends every roundup now, whatever its day (for the demo, or to test one).
// Whether a policy matter or a story is in the regions a person follows (everything, when they chose none)
export function inTheirRegions(org, person, jurisdiction) {
  const regions = emailsOf(org, person.email).regions;
  if (!regions.length || !jurisdiction) return true;
  return regionScope(org, regions).jurisdictions.includes(jurisdiction);
}

export async function runAlerts(db, { now, origin, send, compose, composeNews, forceRoundups = false }) {
  const today = now.slice(0, 10);
  const orgs = await db.query(`*[_type == "atlasOrganisation" && active != false && defined(onboardedAt)
    && (!defined(accessUntil) || accessUntil >= $today)]{ ${ORG_FIELDS} }`, { today });
  const [{ matters, news }, added] = await Promise.all([
    alertSources(db, null, today),
    db.query(`*[_type == "atlasNews" && backRecord != true && coalesce(_createdAt, date) > $since] | order(date desc){ ${NEWS_FIELDS}, "added": coalesce(_createdAt, date) }`,
      { since: new Date(Date.parse(now) - 32 * 86400000).toISOString() }),
  ]);
  const report = [];
  for (const org of orgs) {
    const js = new Set(jurisdictionsFor(org));
    const mine = matters.filter((m) => js.has(m.jurisdiction));
    const people = (org.members || []).filter((p) => p.email);
    const set = {};

    // policy matter emails
    const items = alertItems(org, mine, news.filter((n) => js.has(n.jurisdiction)), today);
    if (!Array.isArray(org.alerted)) set.alerted = toldKeys([], items); // never told anything yet: record, send nothing
    else {
      const told = new Set(org.alerted);
      const fresh = freshItems(items, told);
      if (fresh.length) {
        const to = people.filter((p) => emailsOf(org, p.email).matters);
        let told = 0;
        for (const person of to) {
          // only what is in the regions this person follows
          const theirs = fresh.filter((i) => inTheirRegions(org, person, i.matter?.jurisdiction || i.news?.jurisdiction));
          if (!theirs.length) continue;
          await send({ to: { email: person.email, name: person.name || undefined }, ...compose({ org, person, items: theirs, origin }) });
          told++;
        }
        report.push({ org: org._id, what: 'matters', items: fresh.length, people: told });
      }
      if (fresh.length || items.some((i) => !told.has(i.key))) set.alerted = toldKeys(org.alerted, items);
    }

    // news roundups, each person on their own day
    const sent = org.roundupSent || [];
    const lastOf = (email) => sent.find((s) => s.email === email)?.at || '';
    const due = people.filter((p) => (forceRoundups ? emailsOf(org, p.email).news !== 'off' : roundupDue(emailsOf(org, p.email), lastOf(p.email), now)));
    if (due.length) {
      const flagged = mine.map((m) => ({ ...m, ...flagsFor(m, org, today) }));
      const visible = visibleIds(flagged, limitOf(org));
      const flaggedIds = new Set(flagged.filter((m) => m.flagged).map((m) => m._id));
      const byId = Object.fromEntries(flagged.filter((m) => visible.has(m._id)).map((m) => [m._id, m]));
      const inScope = added.filter((n) => js.has(n.jurisdiction)).map((n) => ({ ...n, ...newsFlags(n, org, flaggedIds) }));
      for (const person of due) {
        const pref = emailsOf(org, person.email);
        const since = roundupSince(pref, lastOf(person.email), now);
        const stories = inScope.filter((n) => n.added > since && inTheirRegions(org, person, n.jurisdiction)).sort((a, b) => (b.forYou - a.forYou) || String(b.date).localeCompare(String(a.date)));
        if (stories.length) await send({ to: { email: person.email, name: person.name || undefined }, ...composeNews({ org, person, stories, pref, since, byId, origin }) });
        report.push({ org: org._id, what: 'news', person: person.email, stories: stories.length });
      }
      // recorded even when there was nothing new, so the next roundup starts from here
      const keep = sent.filter((s) => !due.some((p) => p.email === s.email));
      set.roundupSent = [...keep, ...due.map((p) => ({ _key: p._key || p.email.replace(/[^a-z0-9]/gi, '').slice(0, 24), _type: 'roundupSent', email: p.email, at: now }))];
    }
    if (Object.keys(set).length) await db.mutate([{ patch: { id: org._id, set } }]);
  }
  return report;
}
