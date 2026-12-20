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
  REQUEST_STATUS, PLANS, freePlanFor, emailDomain,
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
  topics, areas, sectors, dpi, about, names, watch, domains, onboardedAt, source, signedUpAt, _createdAt,
  "members": members[]{ _key, name, email, jobTitle, addedAt }`;

export const MATTER_LIST = `_id, "slug": slug.current, title, jurisdiction, authority, type, stage, scope, targets, topics,
  areas, sectors, importance, summary, announced, commentDeadline, effectiveDate,
  "latest": updates | order(date desc)[0]{ date, headline },
  "updated": coalesce(updates | order(date desc)[0].date, announced, string::split(_updatedAt, "T")[0]),
  "updateCount": count(updates)`;

export const MATTER_FULL = `${MATTER_LIST}, whyItMatters, whatNext,
  "updates": updates | order(date desc){ _key, date, headline, detail, stage, url },
  "sources": sources[]{ _key, title, url }`;

export const NEWS_FIELDS = `_id, title, date, publisher, url, jurisdiction, summary, topics, sectors, mentions,
  "matters": matters[]._ref`;

export const EVENT_FIELDS = `_id, title, organiser, start, end, city, country, format, jurisdictions, topics,
  policymakers, summary, url, registration`;

export const REQUEST_FIELDS = `_id, kind, title, status, date, requestedAt, requestedBy, message, summary, price,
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
    const watched = namesHit(org.watch, m.targets);
    if (watched.length) { aimed = aimed || 'watch'; reasons.push({ kind: 'watch', text: (isAssociationPlan(org.plan) ? 'Names a member: ' : 'Names a company you watch: ') + watched.join(', ') }); }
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
  const live = m.stage !== 'withdrawn' && !(m.stage === 'in-force' && daysAgo(m.updated, today) > 180);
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
  const watched = namesHit(org.watch, n.mentions);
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
  if (rules.deepDives) out.deepDives = { ...rules.deepDives, used: used('deep-dive', rules.deepDives.per), since: since(rules.deepDives.per) };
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
    about: org.about || '', names: org.names || [], watch: org.watch || [],
    onboarded: !!org.onboardedAt || !!(org.topics?.length || org.areas?.length || org.sectors?.length),
    accessUntil: org.accessUntil || '', planStart: org.planStart || '', domains: org.domains || [],
    people: (org.members || []).map((m) => ({ key: m._key, name: m.name || '', email: m.email, jobTitle: m.jobTitle || '' })),
    usage: today ? usage(org, requests, today) : {},
  };
}

// What a viewer may see: every jurisdiction for staff, otherwise the organisation's countries and the regional bodies
// it follows
export function scopeOf(viewer) {
  if (!viewer.org) return { all: true, jurisdictions: [] };
  return { all: false, jurisdictions: jurisdictionsFor(viewer.org) };
}

// ---- Reading ----
// Everything the portal needs to start, in one call
export async function buildData(db, viewer, today) {
  const scope = scopeOf(viewer);
  const j = scope.jurisdictions;
  const org = viewer.org;
  const inScope = scope.all ? '' : ' && jurisdiction in $j';
  const [matters, news, events, requests, orgs] = await Promise.all([
    db.query(`*[_type == "atlasIssue"${inScope}] | order(_updatedAt desc){ ${MATTER_LIST} }`, { j }),
    db.query(`*[_type == "atlasNews" && date >= $since${inScope}] | order(date desc)[0...400]{ ${NEWS_FIELDS} }`, { j, since: dayAdd(today, -365) }),
    db.query(`*[_type == "atlasEvent" && coalesce(end, start) >= $since${scope.all ? '' : ' && count(jurisdictions[@ in $j]) > 0'}] | order(start asc){ ${EVENT_FIELDS} }`, { j, since: dayAdd(today, -120) }),
    org ? db.query(`*[_type == "atlasDeepDive" && organisation._ref == $o] | order(coalesce(requestedAt, date) desc){ ${REQUEST_FIELDS} }`, { o: org._id })
      : viewer.staff ? db.query(`*[_type == "atlasDeepDive"] | order(coalesce(requestedAt, date) desc){ ${REQUEST_FIELDS} }`) : [],
    viewer.staff ? db.query(`*[_type == "atlasOrganisation"] | order(name asc){ ${ORG_FIELDS}, notes }`) : [],
  ]);
  const flaggedMatters = matters.map((m) => ({ ...m, ...flagsFor(m, org, today) }));
  const flaggedIds = new Set(flaggedMatters.filter((m) => m.flagged).map((m) => m._id));
  const covered = new Set(matters.map((m) => m.jurisdiction));
  return {
    user: { email: viewer.email, name: viewer.name, staff: viewer.staff },
    org: describeOrg(org, requests, today),
    today,
    orgs: orgs.map((o) => ({ ...describeOrg(o, requests.filter((r) => r.orgId === o._id), today), active: o.active !== false,
      source: o.source || 'team', joined: o.signedUpAt || (o._createdAt || '').slice(0, 10), notes: o.notes || '',
      open: requests.filter((r) => r.orgId === o._id && !['delivered', 'closed'].includes(r.status)).length })),
    matters: flaggedMatters,
    news: news.map((n) => ({ ...n, ...newsFlags(n, org, flaggedIds) })),
    events: events.map((e) => ({ ...e, ...eventFlags(e, org) })),
    requests: requests.map(cleanRequest),
    // the markets Policy Atlas has no matters in yet, so the portal can say they are being added
    building: org ? j.filter((code) => !covered.has(code) && code !== 'AFRICA') : [],
  };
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
  if ('watch' in body) set.watch = cleanList(body.watch, 40, 80);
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
  if ('blocs' in body) {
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
export function requestDoc({ id, viewer, kind, matter, message, today, now }) {
  const rules = rulesFor(viewer.org?.plan);
  const what = REQUEST_KINDS.find((k) => k[0] === kind)?.[1] || 'Question';
  const title = matter ? `${what}: ${matter.title}` : `${what}: ${clean(message, 90) || 'from the portal'}`;
  const doc = {
    _id: id, _type: 'atlasDeepDive', kind, title: title.slice(0, 160), status: 'received', date: today, requestedAt: now,
    requestedBy: viewer.email, message: String(message || '').slice(0, 4000),
  };
  if (viewer.org) doc.organisation = { _type: 'reference', _ref: viewer.org._id };
  if (matter) doc.issues = [{ _type: 'reference', _ref: matter._id, _key: matter._id.slice(-12) }];
  if (kind === 'policy-response' && rules.responsePrice) doc.price = rules.responsePrice;
  return doc;
}

// Which requests a plan allows, and why not when it does not
export function canAsk(org, kind, requests, today) {
  if (!org) return { ok: kind === 'question' };
  const rules = rulesFor(org.plan);
  if (!rules.asks.includes(kind)) {
    if (kind === 'deep-dive') return { ok: false, why: isAssociationPlan(org.plan) ? 'Deep dives come with the Policy Desk annual retainer.' : 'Deep dives come with Policy Advisory, which you can try free for one month.' };
    if (kind === 'introduction') return { ok: false, why: 'Introductions to policymakers come with Policy Engagement.' };
    if (kind === 'policy-response') return { ok: false, why: 'Policy responses are for associations on the Policy Desk.' };
    return { ok: false, why: 'That is not part of your plan.' };
  }
  return { ok: true, usage: usage(org, requests, today) };
}

// What Open Republic's team can change on a client
export function staffOrgPatch(body, org, today) {
  const set = {};
  const unset = [];
  if ('name' in body && clean(body.name, 120)) set.name = clean(body.name, 120);
  if ('plan' in body && PLANS.some((p) => p[0] === body.plan) && body.plan !== org?.plan) {
    set.plan = body.plan; set.kind = planKind(body.plan);
    if (!('planStart' in body)) set.planStart = today; // a new plan starts its year (and a trial its month) today
  }
  if ('domains' in body) set.domains = cleanList(body.domains, 10, 80).map((d) => d.toLowerCase().replace(/^@/, '')).filter((d) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d));
  if ('active' in body) set.active = !!body.active;
  if ('subregions' in body) set.subregions = cleanList(body.subregions, 5, 20).filter((k) => SUBREGIONS.some((s) => s[0] === k));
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
