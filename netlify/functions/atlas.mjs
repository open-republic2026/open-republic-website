// Policy Atlas API, used by the portal at /atlas/ (src/components/atlas/). Every address is under /api/atlas/:
//   POST sign-in    { email, next }                 emails a sign-in link to anyone with access (same answer either way);
//                                                    the link opens the page the person was on (next, after the #)
//   POST sign-up    { email, organisation, kind, person }  emails a link to confirm; confirming sets up the
//                                                    organisation on its free plan, or joins colleagues already on it
//   GET  verify?t=  (the email link)                starts a 30-day session and opens the portal
//   POST sign-out
//   GET  data                                       everything the portal needs: matters, news, events, requests
//   GET  matter?slug=                               one policy matter in full, with its news and requests
//   GET  record?country=                            the record of a country or regional body the client follows: every
//                                                    policy matter with its whole timeline
//   GET  coverage                                   how many policy matters and developments are tracked in each place
//   POST setup      { about, sectors, dpi, names, watch, topics, countries, blocs, finish }  what the client tracks
//   POST people     { add: { email, name } } | { remove: key }             colleagues who can sign in
//   POST emails     { matters, news, weekday, monthday }   the signed-in person's emails: policy matter emails on or
//                                                    off, and the news roundup (off, daily, weekly, 2weeks, 3weeks,
//                                                    4weeks, monthly) with its weekday (1 Monday to 7) or date
//   GET  news       ?from=&to=                      policy news between two dates (YYYY-MM-DD; either may be left out)
//   GET  events     ?from=&to=                      events between two dates
//   POST request    { kind, matter, message }       a deep dive, policy response, introduction, question or upgrade
//   GET  reports    ?from=&to=                      the client's weekly policy reports that have gone out, by the day sent
//   GET  report?id=                                 one report in full (the team: any report, sent or not)
//   POST report-day { day }                         the day of the week (1 Monday to 7) the organisation gets its report
//   GET  file?id=                                   a delivered PDF
// Open Republic's team (an address at open-republic.co) see everything, can look at the portal as any client (?as=<id>)
// and can change clients and requests:
//   POST staff/org      { id, plan, active, subregions, countryLimit, planStart, accessUntil, domains, notes, name }
//   POST staff/request  { id, status, title, summary, update, notify }
//   POST staff/upload?id=<request>&name=<file name>   (the PDF as the body) delivers the request
// and run Policy Atlas Studio, where they manage the content itself (Toch, 20 December 2026: everything from Policy
// Atlas, not the Sanity Studio; see netlify/lib/atlas-studio.mjs):
//   GET  staff/review                               drafts waiting for review: new policy matters and changes
//   POST staff/approve  { id }                      publishes a draft as it stands
//   POST staff/discard  { id }                      throws a draft away
//   GET  staff/doc?kind=&id=                        a policy matter, news story or event to edit (its draft if any)
//   POST staff/save     { kind, id?, ...fields }    adds or changes one, published at once (kind: matter, news, event)
//   POST staff/delete   { kind, id }
//   GET  experts                                     the Open Republic team and Senior Advisors, by country (netlify/lib/atlas-experts.mjs)
//   GET  staff/record?country=                       the past policy matters waiting for approval in one place
//   POST staff/approve-record { country, ids }      publishes them (ids: the ones the team had on screen)
//   GET  staff/review also lists how much of the back record waits, by country, and the weekly reports waiting for approval (netlify/lib/atlas-reports.mjs)
//   POST staff/report   { id, soWhat?, actions?, approve?, refresh? }   edit, approve or refresh a weekly report
import {
  configured, validEmail, isStaff, orgForEmail, orgForDomain, whoIs, query, mutate, uploadFile, db, today, now, newKey,
  newId, linkToken, joinToken, readToken, sessionToken, sessionCookie, clearCookie, sendEmail, signInEmail, joinEmail,
  requestEmail, teamNoticeEmail, clientUpdateEmail, teamEmail, signInLink, safeNext,
} from '../lib/atlas.mjs';
import {
  buildData, buildMatter, setupPatch, newOrgDoc, requestDoc, canAsk, staffOrgPatch, staffRequestPatch, scopeOf,
  REQUEST_FIELDS, ORG_FIELDS, alertBaseline, emailsPatch, buildNews, buildEvents, dayAdd, regionsPatch,
  buildRecord, buildCoverage,
} from '../lib/atlas-core.mjs';
import {
  reviewList, docFor, saveDoc, approveDraft, discardDraft, deleteDoc, KINDS, recordWaiting, recordDrafts, approveRecord,
} from '../lib/atlas-studio.mjs';
import { buildReports, buildReport, staffReports, reportPatch, refreshReport, setReportDay } from '../lib/atlas-reports.mjs';
import { loadExperts, expertsFor } from '../lib/atlas-experts.mjs';
import { isFreeMail, jurisdictionsFor, countriesOf, REQUEST_KINDS, hasReport, rulesFor, regionsOf, subregionName, SUBREGIONS } from '../../src/lib/atlas/taxonomy.js';

const json = (status, body, headers = {}) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
});
const redirect = (to, headers = {}) => new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store', ...headers } });
const MAX_PDF = 4_500_000; // Netlify takes request bodies up to about 6 MB

async function body(req) {
  try { return await req.json(); } catch { return {}; }
}
const sendFailed = () => json(503, { error: 'We could not send the email just now. Please try again in a few minutes.' });

// POST sign-in: always the same answer, so the form never tells anyone who has access
async function signIn(req, origin) {
  const data = await body(req);
  if (data.website) return json(200, { ok: true }); // honeypot
  const email = String(data.email || '').trim().toLowerCase();
  if (!validEmail(email)) return json(400, { error: 'Enter a valid email address.' });
  if (isStaff(email) || (await orgForEmail(email))) {
    const r = await sendEmail({ to: { email }, ...signInEmail(signInLink(origin, email, data.next)) });
    if (!r.ok) return sendFailed();
  }
  return json(200, { ok: true });
}

// POST sign-up: a work email, the organisation and the person. People already on Policy Atlas get a sign-in link
// instead, and people whose organisation is already on it are offered to join it. The answer is the same in every case.
async function signUp(req, origin) {
  const data = await body(req);
  if (data.website) return json(200, { ok: true });
  const email = String(data.email || '').trim().toLowerCase();
  const organisation = String(data.organisation || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const person = String(data.person || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  const kind = data.kind === 'association' ? 'association' : 'company';
  if (!validEmail(email)) return json(400, { error: 'Enter a valid email address.' });
  if (isFreeMail(email)) return json(400, { error: 'Please use your work email, so that your colleagues can join the same account.' });
  if (!organisation) return json(400, { error: 'Enter the name of your organisation.' });
  let message;
  if (isStaff(email) || (await orgForEmail(email))) {
    message = signInEmail(`${origin}/api/atlas/verify?t=${linkToken(email)}`);
  } else {
    const existing = await orgForDomain(email);
    message = joinEmail(`${origin}/api/atlas/verify?j=${joinToken({ email, organisation, kind, person })}`, { organisation, existing: existing?.name });
  }
  const r = await sendEmail({ to: { email, name: person || undefined }, ...message });
  return r.ok ? json(200, { ok: true }) : sendFailed();
}

// GET verify: a sign-in link (t) starts a session; a sign-up link (j) first adds the person to their organisation,
// or creates it on its free plan, and opens the set-up steps
async function verify(url, origin) {
  const signIn = readToken(url.searchParams.get('t'), 'link');
  const next = safeNext(url.searchParams.get('n') || '');
  if (signIn) return redirect(next ? `/atlas/#${next}` : '/atlas/', { 'set-cookie': sessionCookie(sessionToken(signIn.e)) });
  const join = readToken(url.searchParams.get('j'), 'join');
  if (!join) return redirect('/atlas/?signin=expired');
  const email = join.e;
  const session = { 'set-cookie': sessionCookie(sessionToken(email)) };
  if (isStaff(email) || (await orgForEmail(email))) return redirect('/atlas/', session); // the link was used before
  const stamp = now();
  const member = { _key: newKey(), _type: 'member', name: join.m || email, email, addedAt: stamp };
  const existing = await orgForDomain(email);
  if (existing) {
    await mutate([{ patch: { id: existing._id, setIfMissing: { members: [] }, insert: { after: 'members[-1]', items: [member] } } }]);
    return redirect('/atlas/', session);
  }
  const id = newId('atlas-org');
  const doc = newOrgDoc({ id, key: member._key, name: join.o, kind: join.k, email, person: join.m, today: today(), now: stamp });
  await mutate([{ create: doc }]);
  await sendEmail({ to: { email: teamEmail() }, replyTo: { email, name: join.m || email }, ...teamNoticeEmail({ what: 'sign-up', org: doc, person: join.m, email, origin }) });
  return redirect('/atlas/#/welcome', session);
}

// POST setup: what the organisation does and what it tracks (the set-up steps and the settings page)
async function setup(req, viewer, origin) {
  if (!viewer.org) return json(400, { error: 'Choose a client first.' });
  const data = await body(req);
  const first = data.finish && !viewer.org.onboardedAt;
  const { set, error } = setupPatch(viewer.org, data, now());
  if (error) return json(400, { error });
  if (Object.keys(set).length) {
    // what it tracks changed: what is already there counts as told, so alerts carry only what is new from now on
    const tracking = ['topics', 'countries', 'blocs', 'names', 'watch', 'sectors'].some((k) => k in set) || set.onboardedAt;
    if (tracking) set.alerted = await alertBaseline(db, { ...viewer.org, ...set }, today());
    await mutate([{ patch: { id: viewer.org._id, set } }]);
  }
  if (first && !viewer.staff) {
    const org = { ...viewer.org, ...set };
    const covered = new Set(await query('array::unique(*[_type == "atlasIssue" && jurisdiction in $j].jurisdiction)', { j: jurisdictionsFor(org) }));
    const building = jurisdictionsFor(org).filter((c) => !covered.has(c) && c !== 'AFRICA');
    await sendEmail({ to: { email: teamEmail() }, replyTo: { email: viewer.email }, ...teamNoticeEmail({ what: 'setup', org, person: viewer.name, email: viewer.email, origin, choices: { countries: countriesOf(org), blocs: set.blocs || org.blocs || [], topics: org.topics }, building }) });
  }
  return json(200, { ok: true });
}

// POST people: add a colleague (they get a sign-in link) or take one off
async function people(req, viewer, origin) {
  const org = viewer.org;
  if (!org) return json(400, { error: 'Choose a client first.' });
  const data = await body(req);
  if (data.add) {
    const email = String(data.add.email || '').trim().toLowerCase();
    const name = String(data.add.name || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!validEmail(email)) return json(400, { error: 'Enter a valid email address.' });
    if (isStaff(email)) return json(400, { error: 'Open Republic staff already see every client.' });
    if ((org.members || []).some((m) => m.email.toLowerCase() === email)) return json(400, { error: 'That person can already sign in.' });
    if ((org.members || []).length >= 25) return json(400, { error: 'Your account has 25 people already. Write to us to add more.' });
    const other = await orgForEmail(email);
    if (other) return json(400, { error: 'That address already signs in for another organisation. Write to us and we will move it.' });
    await mutate([{ patch: { id: org._id, setIfMissing: { members: [] }, insert: { after: 'members[-1]', items: [{ _key: newKey(), _type: 'member', name: name || email, email, addedAt: now() }] } } }]);
    const r = await sendEmail({ to: { email, name: name || undefined }, ...signInEmail(`${origin}/api/atlas/verify?t=${linkToken(email)}`), subject: `${viewer.name || viewer.email} added you to ${org.name} on Policy Atlas` });
    return json(200, { ok: true, emailed: r.ok });
  }
  if (data.remove) {
    const key = String(data.remove);
    const target = (org.members || []).find((m) => m._key === key);
    if (!target) return json(404, { error: 'That person is not on your account.' });
    if ((org.members || []).length <= 1) return json(400, { error: 'Your account needs at least one person.' });
    await mutate([{ patch: { id: org._id, unset: [`members[_key == "${key}"]`] } }]);
    return json(200, { ok: true, self: !viewer.staff && target.email.toLowerCase() === viewer.email });
  }
  return json(400, { error: 'Nothing to change.' });
}

// POST request: checked against the plan, saved for the team (who update it in the portal) and emailed to them
async function request(req, viewer, origin) {
  const data = await body(req);
  const kind = data.region ? 'upgrade' : REQUEST_KINDS.some((k) => k[0] === data.kind) ? data.kind : 'question';
  const message = String(data.message || '').trim().slice(0, 4000);
  if (!viewer.org) return json(400, { error: 'Open the portal as a client to send a request for them.' });
  const requests = await query(`*[_type == "atlasDeepDive" && organisation._ref == $o]{ kind, status, date, requestedAt, deliveredAt, region }`, { o: viewer.org._id });
  // Adding a region (Toch, 20 December 2026: on Policy Engagement, from Policy Atlas, at the same price as the first)
  const region = data.region ? String(data.region) : '';
  if (region) {
    if (!rulesFor(viewer.org.plan).addRegions) return json(403, { error: 'Adding regions comes with Policy Engagement.' });
    if (!SUBREGIONS.some((s) => s[0] === region)) return json(400, { error: 'Choose a region.' });
    if (regionsOf(viewer.org).includes(region)) return json(400, { error: `${subregionName(region)} is already in your Policy Atlas.` });
    if (requests.some((r) => r.kind === 'upgrade' && r.region === region && !['delivered', 'closed'].includes(r.status))) return json(400, { error: `You have already asked to add ${subregionName(region)}. We will be in touch.` });
  }
  const allowed = region ? { ok: true } : canAsk(viewer.org, kind, requests, today());
  if (!allowed.ok) return json(403, { error: allowed.why });
  let matter = null;
  const slug = data.matter || data.issue;
  if (slug) {
    const scope = scopeOf(viewer);
    matter = await query(`*[_type == "atlasIssue" && slug.current == $slug${scope.all ? '' : ' && jurisdiction in $j'}][0]{ _id, title, jurisdiction }`, { slug: String(slug), j: scope.jurisdictions });
  }
  // Asking one of our experts to lead it (Toch, 20 December 2026): the expert must be based in one of the client's
  // countries, and the request says what it is about: a policy matter, a recent policy news story, or something else
  let lead = null;
  let story = null;
  let about = '';
  if (data.lead) {
    if (kind === 'upgrade') return json(400, { error: 'Choose what you would like them to lead.' });
    const mine = new Set(countriesOf(viewer.org));
    let expert;
    try { expert = (await loadExperts(db)).find((e) => e.slug === String(data.lead) && mine.has(e.code)); } catch { expert = null; }
    if (!expert) return json(400, { error: 'Choose one of our experts in your countries.' });
    lead = { slug: expert.slug, name: expert.name, title: expert.title, country: expert.country };
    if (data.news) {
      const scope = scopeOf(viewer);
      story = await query(`*[_type == "atlasNews" && _id == $id && date >= $since${scope.all ? '' : ' && jurisdiction in $j'}][0]{ _id, title, date, jurisdiction }`,
        { id: String(data.news), since: dayAdd(today(), -31), j: scope.jurisdictions });
      if (!story) return json(400, { error: 'Choose a policy news story from the last two weeks.' });
    } else if (!matter) {
      about = String(data.about || '').trim().slice(0, 300);
      if (!about) return json(400, { error: 'Say which policy matter or news it is about, or what else it is.' });
    }
  }
  if (!message && !matter && !region) return json(400, { error: 'Tell us what you need.' });
  if (lead && !message) return json(400, { error: 'Tell us what you need.' });
  const doc = requestDoc({ id: newId('atlas-request'), viewer, kind, matter, message, today: today(), now: now(), lead, story, about, region });
  await mutate([{ create: doc }]);
  const r = await sendEmail({
    to: { email: teamEmail() },
    replyTo: { email: viewer.email, name: viewer.name || viewer.email },
    ...requestEmail({ kind, viewer, matter, message, origin, price: doc.price, requestId: doc._id, toPlan: doc.toPlan, now: doc.requestedAt, lead, story, about, region }),
  });
  if (!r.ok) console.error('atlas request email failed', doc._id);
  return json(200, { ok: true, id: doc._id, price: doc.price || '' });
}

// GET file: streams the PDF, after checking that the request is the viewer's
async function file(viewer, id) {
  const item = await query('*[_type == "atlasDeepDive" && _id == $id][0]{ title, "org": organisation._ref, "url": file.asset->url, "name": file.asset->originalFilename }', { id });
  if (!item || !item.url) return json(404, { error: 'Not found' });
  if (!viewer.staff && item.org !== viewer.org?._id) return json(404, { error: 'Not found' });
  const res = await fetch(item.url, { headers: { authorization: `Bearer ${process.env.ATLAS_SANITY_TOKEN}` } });
  if (!res.ok) return json(502, { error: 'The file could not be fetched' });
  const name = (item.name || item.title || 'policy-atlas').replace(/[^\w.\- ]+/g, '').slice(0, 120) || 'policy-atlas';
  return new Response(res.body, {
    status: 200,
    headers: {
      'content-type': res.headers.get('content-type') || 'application/pdf',
      'content-disposition': `attachment; filename="${name.endsWith('.pdf') ? name : name + '.pdf'}"`,
      'cache-control': 'private, no-store',
    },
  });
}

// ---- The team ----
async function staffOrg(req) {
  const data = await body(req);
  const org = await query(`*[_type == "atlasOrganisation" && _id == $id][0]{ ${ORG_FIELDS} }`, { id: String(data.id || '') });
  if (!org) return json(404, { error: 'No such client.' });
  const { set, unset } = staffOrgPatch(data, org, today());
  const patch = { id: org._id };
  if (Object.keys(set).length) patch.set = set;
  if (unset.length) patch.unset = unset;
  if (patch.set || patch.unset) await mutate([{ patch }]);
  return json(200, { ok: true });
}

// Who hears about a request: the person who asked, or everyone on the account if they have left
const recipients = (item) => {
  const people = item.members || [];
  const asker = people.find((m) => m.email.toLowerCase() === String(item.requestedBy || '').toLowerCase());
  return (asker ? [asker] : people).map((m) => ({ email: m.email, name: m.name || undefined }));
};
const REQUEST_FOR_STAFF = `${REQUEST_FIELDS}, requestedBy, "members": organisation->members[]{ name, email }`;

async function tellClient(item, { text, status, origin }) {
  for (const to of recipients(item)) {
    await sendEmail({ to, replyTo: { email: teamEmail(), name: 'Open Republic' }, ...clientUpdateEmail({ request: item, text, status, origin }) });
  }
}

async function staffRequest(req, origin) {
  const data = await body(req);
  const item = await query(`*[_type == "atlasDeepDive" && _id == $id][0]{ ${REQUEST_FOR_STAFF} }`, { id: String(data.id || '') });
  if (!item) return json(404, { error: 'No such request.' });
  const { set, insert } = staffRequestPatch(data, { today: today(), key: newKey() });
  const patch = { id: item._id };
  if (Object.keys(set).length) patch.set = set;
  if (insert.length) { patch.setIfMissing = { updates: [] }; patch.insert = { after: 'updates[-1]', items: insert }; }
  if (!patch.set && !patch.insert) return json(400, { error: 'Nothing to change.' });
  await mutate([{ patch }]);
  const changedStatus = set.status && set.status !== item.status ? set.status : '';
  // a request to add a region, once done, adds it to the client, with its countries and regional bodies
  if (changedStatus === 'delivered' && item.kind === 'upgrade' && item.region && item.orgId) {
    const org = await query(`*[_type == "atlasOrganisation" && _id == $id][0]{ ${ORG_FIELDS} }`, { id: item.orgId });
    if (org && !(org.subregions || []).includes(item.region)) await mutate([{ patch: { id: org._id, set: regionsPatch(org, [...(org.subregions || []), item.region]) } }]);
  }
  if (data.notify !== false && (insert.length || changedStatus)) await tellClient({ ...item, ...set }, { text: insert[0]?.text, status: changedStatus, origin });
  return json(200, { ok: true });
}

// The team uploads what they wrote (a PDF). The request is then delivered, and the client told.
async function staffUpload(req, url, origin) {
  const id = url.searchParams.get('id') || '';
  const item = await query(`*[_type == "atlasDeepDive" && _id == $id][0]{ ${REQUEST_FOR_STAFF} }`, { id });
  if (!item) return json(404, { error: 'No such request.' });
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (!bytes.length) return json(400, { error: 'Choose a PDF to upload.' });
  if (bytes.length > MAX_PDF) return json(413, { error: 'The PDF is over 4.5 MB. Compress it, or attach it in the Studio.' });
  if (String.fromCharCode(...bytes.slice(0, 5)) !== '%PDF-') return json(400, { error: 'That file is not a PDF.' });
  const name = (url.searchParams.get('name') || item.title || 'policy-atlas').replace(/[^\w.\- ]+/g, '').slice(0, 120) || 'policy-atlas';
  const asset = await uploadFile(bytes, name.endsWith('.pdf') ? name : name + '.pdf');
  const set = { file: { _type: 'file', asset: { _type: 'reference', _ref: asset } }, status: 'delivered', deliveredAt: today() };
  await mutate([{ patch: { id: item._id, set } }]);
  if (url.searchParams.get('notify') !== 'false') await tellClient({ ...item, ...set }, { status: 'delivered', origin });
  return json(200, { ok: true });
}

// The dates a client chose to look at (News, Events): YYYY-MM-DD, or nothing for no limit on that side
const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const range = (url) => ({ from: isDay(url.searchParams.get('from')) ? url.searchParams.get('from') : '', to: isDay(url.searchParams.get('to')) ? url.searchParams.get('to') : '' });

export default async (req) => {
  const url = new URL(req.url);
  const origin = url.origin;
  const op = url.pathname.replace(/^\/api\/atlas\/?/, '').replace(/\/+$/, '');
  if (!configured()) return json(503, { error: 'Policy Atlas is not switched on yet.', setup: true });
  const post = req.method === 'POST';
  try {
    if (op === 'sign-in' && post) return await signIn(req, origin);
    if (op === 'sign-up' && post) return await signUp(req, origin);
    if (op === 'verify' && req.method === 'GET') return await verify(url, origin);
    if (op === 'sign-out') return json(200, { ok: true }, { 'set-cookie': clearCookie() });

    // whoIs ignores "as" for everyone but staff
    const viewer = await whoIs(req, url.searchParams.get('as') || '');
    if (!viewer) return json(401, { error: 'Please sign in.' }, { 'set-cookie': clearCookie() });
    if (op === 'data' && req.method === 'GET') return json(200, await buildData(db, viewer, today()));
    if (op === 'news' && req.method === 'GET') return json(200, await buildNews(db, viewer, range(url), today()));
    if (op === 'events' && req.method === 'GET') return json(200, await buildEvents(db, viewer, range(url), today()));
    if ((op === 'matter' || op === 'issue') && req.method === 'GET') {
      const found = await buildMatter(db, viewer, url.searchParams.get('slug') || '', today());
      return found ? json(200, found) : json(404, { error: 'This matter is not in your markets, or it has moved.' });
    }
    if (op === 'coverage' && req.method === 'GET') return json(200, await buildCoverage(db));
    if (op === 'record' && req.method === 'GET') {
      const found = await buildRecord(db, viewer, String(url.searchParams.get('country') || '').toUpperCase().slice(0, 12), today());
      return found ? json(200, found) : json(404, { error: 'You do not follow this country or regional body.' });
    }
    if (op === 'setup' && post) return await setup(req, viewer, origin);
    if (op === 'people' && post) return await people(req, viewer, origin);
    if (op === 'emails' && post) {
      if (!viewer.org || !(viewer.org.members || []).some((m) => m.email.toLowerCase() === viewer.email)) return json(400, { error: 'Each person on the account chooses their own emails.' });
      const data = await body(req);
      const patch = emailsPatch(viewer.org, viewer.email, data);
      await mutate([{ patch: { id: viewer.org._id, ...patch } }]);
      return json(200, { ok: true, emails: patch.set.emailPrefs.find((p) => p.email === viewer.email) });
    }
    if (op === 'experts' && req.method === 'GET') {
      try {
        return json(200, { experts: expertsFor(await loadExperts(db), viewer.org ? countriesOf(viewer.org) : viewer.staff ? null : []) });
      } catch (e) {
        console.error('experts', e);
        return json(502, { error: 'Our experts could not load just now. Please try again in a moment.' });
      }
    }
    if (op === 'reports' && req.method === 'GET') return json(200, { reports: viewer.org ? await buildReports(db, viewer.org._id, range(url)) : [] });
    if (op === 'report' && req.method === 'GET') {
      const found = await buildReport(db, url.searchParams.get('id') || '', { orgId: viewer.org?._id || '', staff: viewer.staff });
      return found ? json(200, found) : json(404, { error: 'This report was not found.' });
    }
    if (op === 'report-day' && post) {
      if (!viewer.org) return json(400, { error: 'Open the portal as a client to change their report day.' });
      if (!hasReport(viewer.org.plan)) return json(403, { error: 'The weekly policy report comes with Policy Advisory, Policy Engagement and the Association Policy Desk retainer.' });
      const r = await setReportDay(db, viewer.org, (await body(req)).day, today());
      return r.error ? json(400, r) : json(200, r);
    }
    if (op === 'request' && post) return await request(req, viewer, origin);
    if (op === 'file' && req.method === 'GET') return await file(viewer, url.searchParams.get('id') || '');
    if (op.startsWith('staff/')) {
      if (!viewer.staff) return json(403, { error: 'Only Open Republic staff can do that.' });
      if (op === 'staff/org' && post) return await staffOrg(req);
      if (op === 'staff/request' && post) return await staffRequest(req, origin);
      if (op === 'staff/upload' && post) return await staffUpload(req, url, origin);
      if (op === 'staff/review' && req.method === 'GET') {
        const [items, reports, record] = await Promise.all([reviewList(db), staffReports(db, today()), recordWaiting(db)]);
        return json(200, { items, reports, record });
      }
      if (op === 'staff/record' && req.method === 'GET') {
        const code = String(url.searchParams.get('country') || '').slice(0, 12);
        return json(200, { code, items: await recordDrafts(db, code) });
      }
      if (op === 'staff/approve-record' && post) {
        const data = await body(req);
        const r = await approveRecord(db, String(data.country || '').slice(0, 12), data.ids, { newKey });
        return r.error ? json(400, r) : json(200, r);
      }
      if (op === 'staff/report' && post) {
        const data = await body(req);
        const id = String(data.id || '').slice(0, 200);
        const cur = await buildReport(db, id, { staff: true });
        if (!cur) return json(404, { error: 'This report was not found.' });
        if (data.refresh) {
          const r = await refreshReport(db, id, now());
          if (r.error) return json(400, r);
        } else {
          if (cur.status === 'sent') return json(400, { error: 'This report has gone out, so it stays as it was sent.' });
          const set = reportPatch(data, { staff: viewer.email, now: now() });
          if (set.status === 'approved' && !String(set.soWhat ?? cur.soWhat ?? '').trim()) return json(400, { error: 'Write what it means for them before you approve it.' });
          if (Object.keys(set).length) await mutate([{ patch: { id, set } }]);
        }
        return json(200, { ok: true, report: await buildReport(db, id, { staff: true }) });
      }
      if (op === 'staff/doc' && req.method === 'GET') {
        const found = await docFor(db, url.searchParams.get('kind') || '', url.searchParams.get('id') || '');
        return found ? json(200, found) : json(404, { error: 'It was not found. It may have been deleted.' });
      }
      if (['staff/save', 'staff/approve', 'staff/discard', 'staff/delete'].includes(op) && post) {
        const data = await body(req);
        const id = String(data.id || '').slice(0, 200);
        const kind = KINDS[data.kind] ? data.kind : '';
        const r = op === 'staff/save' ? await saveDoc(db, kind, data, { newKey })
          : op === 'staff/approve' ? await approveDraft(db, id, { newKey })
            : op === 'staff/discard' ? await discardDraft(db, id) : await deleteDoc(db, kind, id);
        return r.error ? json(400, { error: r.error }) : json(200, r);
      }
    }
    return json(404, { error: 'Not found' });
  } catch (err) {
    console.error('atlas', op, err);
    return json(500, { error: 'Something went wrong on our side. Please try again.' });
  }
};

export const config = { path: '/api/atlas/*' };
