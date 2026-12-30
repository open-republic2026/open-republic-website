// Policy Atlas: the weekly policy report (Toch, 20 December 2026). Every client on Policy Advisory, Policy Engagement
// or the Association Policy Desk retainer gets one a week, on the day it picks in Settings (Monday unless it chose another), with:
// the week's news, the rest of the month's news, the policy matters still open, what changed on them that week, what it
// all means for the client, and what to watch that week. Two to three pages at most, so every list is capped.
//
// How a report is made (Toch, 20 December 2026: "we have the day of Monday to review it before it goes out at the end
// of day Monday"): early on the client's day (the first hourly run after midnight GMT), the hourly run
// (netlify/functions/atlas-alerts.mjs) takes a snapshot of the seven days before for the client and writes a first
// "what it means for you" from the facts. The daily tracker (scripts/atlas/tracker-brief.md) rewrites that part as
// analysis, and during the day the team reads, edits and approves the report in Policy Atlas Studio (Toch chose that
// every report waits for the team's approval). At the end of the day, from 16:00 GMT (19:00 Nairobi, 18:00
// Johannesburg, 17:00 Lagos), approved reports go to everyone at the client who has not turned them off, and stay on
// the client's Reports page. One approved after 16:00 goes within the hour. One nobody approved waits (at the end of a
// later day, once approved) and the Studio shows it as late, unless ATLAS_REPORTS_AUTO is "true", in which case it goes
// as it stands.
import {
  dayAdd, MATTER_LIST, NEWS_FIELDS, ORG_FIELDS, flagsFor, newsFlags, emailsOf,
} from './atlas-core.mjs';
import { hasReport, jurisdictionsFor, jurisdictionName, stageName, REPORT_DAY_DEFAULT, regionsOf, regionScope } from '../../src/lib/atlas/taxonomy.js';

// How much each part may hold, so a report stays within two to three pages
export const CAPS = { week: 10, month: 10, changes: 10, open: 12, actions: 6 };
// Reports go out at the end of the client's day, from this hour (GMT)
export const REPORT_SEND_HOUR = 16;
const OPEN_STAGES = ['announced', 'draft', 'consultation', 'adopted', 'paused'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// a date known only to the month or the year is shown as that, never as a day
export const fmtDay = (d, precision) => (!d ? '' : precision === 'year' ? d.slice(0, 4)
  : `${precision === 'month' ? '' : `${Number(d.slice(8, 10))} `}${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`);
const weekdayOf = (date) => ((new Date(date + 'T12:00:00Z').getUTCDay() + 6) % 7) + 1; // Monday 1 to Sunday 7
const cut = (t, n) => (t && t.length > n ? t.slice(0, n - 3).replace(/\s+\S*$/, '') + '…' : t || '');
const keyOf = (s, i) => `${String(s || 'k').replace(/[^a-zA-Z0-9]/g, '').slice(-14)}${i}`;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export const reportDayOf = (org) => (org?.reportDay >= 1 && org.reportDay <= 7 ? org.reportDay : REPORT_DAY_DEFAULT);
export const reportId = (orgId, sendOn, region = '') => `atlas-report-${String(orgId).replace(/^atlas-org-/, '')}-${sendOn}${region ? `-${region}` : ''}`;
// A client that pays for several regions gets one report per region, each two to three pages (Toch, 20 December 2026:
// one account, regions counted); '' is the one report of a client with a single region
export const reportRegions = (org) => { const r = regionsOf(org); return r.length > 1 ? r : ['']; };
// The client as one region's report sees it: that region's countries and regional bodies only
export const orgForRegion = (org, region) => (region ? { ...org, countries: regionScope(org, [region]).countries, subregions: [region] } : org);
// The seven days a report covers: the week up to the day before it goes
export const periodFor = (sendOn) => ({ from: dayAdd(sendOn, -7), to: dayAdd(sendOn, -1) });

// What the Studio list and the client's Reports page show of a report
export const REPORT_LIST = `_id, sendOn, from, to, region, status, createdAt, approvedAt, approvedBy, sentAt, sentTo, soWhat, soWhatBy,
  edited, counts, "orgId": organisation._ref, "org": organisation->name`;
export const REPORT_FULL = `${REPORT_LIST}, actions, week, month, changes, open, refreshedAt`;

// ---- What goes in a report ----
async function sources(db, org, { from, to }) {
  const j = jurisdictionsFor(org);
  const [matters, news] = await Promise.all([
    db.query(`*[_type == "atlasIssue" && jurisdiction in $j]{ ${MATTER_LIST},
      "changes": updates[date >= $from && date <= $to] | order(date desc){ date, headline, stage, url } }`, { j, from, to }),
    db.query(`*[_type == "atlasNews" && jurisdiction in $j && date >= $since && date <= $to] | order(date desc){ ${NEWS_FIELDS} }`,
      { j, since: dayAdd(to, -29), to }),
  ]);
  return { matters, news };
}

// The snapshot: pure, so the tests and the demo can check it
export function reportContent(org, matters, news, { from, to, sendOn }) {
  const flagged = matters.map((m) => ({ ...m, ...flagsFor(m, org, sendOn) }));
  const byId = Object.fromEntries(flagged.map((m) => [m._id, m]));
  const flaggedIds = new Set(flagged.filter((m) => m.flagged).map((m) => m._id));
  const stories = news.map((n) => ({ ...n, ...newsFlags(n, org, flaggedIds) }));
  const mine = (m) => (m.aimed ? 0 : m.flagged ? 1 : 2);
  const storyRank = (a, b) => (b.aimed ? 1 : 0) - (a.aimed ? 1 : 0) || (b.forYou ? 1 : 0) - (a.forYou ? 1 : 0) || String(b.date).localeCompare(String(a.date));
  const matterOf = (n) => (n.matters || []).map((id) => byId[id]).find(Boolean);
  // Where to read a change at its source (Toch, 20 December 2026: "wherever possible ... hyperlink something so that
  // the reader can click and view the source"): the update's own link, or else a story on that matter that day
  const sourceOf = (m, u) => (u?.url || (u?.date && news.find((n) => n.url && n.date === u.date && (n.matters || []).includes(m._id))?.url) || '');

  const weekAll = stories.filter((n) => n.date >= from && n.date <= to).sort(storyRank);
  const week = weekAll.slice(0, CAPS.week).map((n, i) => {
    const m = matterOf(n);
    return { _key: keyOf(n._id, i), id: n._id, title: n.title, date: n.date, publisher: n.publisher || '', url: n.url || '', jurisdiction: n.jurisdiction,
      summary: cut(n.summary, 280), forYou: !!n.forYou, aimed: n.aimed || '', ...(m ? { matterTitle: m.title, matterSlug: m.slug } : {}) };
  });
  const monthAll = stories.filter((n) => n.date < from).sort(storyRank);
  const month = monthAll.slice(0, CAPS.month).map((n, i) => ({ _key: keyOf(n._id, i), id: n._id, title: n.title, date: n.date,
    publisher: n.publisher || '', url: n.url || '', jurisdiction: n.jurisdiction, forYou: !!n.forYou }));

  const changesAll = flagged.filter((m) => (m.changes || []).length && (m.flagged || m.aimed))
    .flatMap((m) => m.changes.map((c) => ({ m, c })))
    .sort((a, b) => mine(a.m) - mine(b.m) || String(b.c.date).localeCompare(String(a.c.date)));
  const changes = changesAll.slice(0, CAPS.changes).map(({ m, c }, i) => ({ _key: keyOf(m._id, i), id: m._id, slug: m.slug, title: m.title,
    jurisdiction: m.jurisdiction, date: c.date, headline: c.headline || '', stage: c.stage || '', aimed: m.aimed || '', url: sourceOf(m, c) }));

  const openAll = flagged.filter((m) => OPEN_STAGES.includes(m.stage));
  const openRank = (a, b) => mine(a) - mine(b)
    || (a.stage === 'consultation' && a.commentDeadline >= sendOn ? 0 : 1) - (b.stage === 'consultation' && b.commentDeadline >= sendOn ? 0 : 1)
    || String(a.commentDeadline || '9999').localeCompare(String(b.commentDeadline || '9999'))
    || (a.importance === 'high' ? 0 : 1) - (b.importance === 'high' ? 0 : 1)
    || String(b.updated || '').localeCompare(String(a.updated || ''));
  const openFor = openAll.filter((m) => m.flagged || m.aimed).sort(openRank);
  const open = openFor.slice(0, CAPS.open).map((m, i) => ({ _key: keyOf(m._id, i), id: m._id, slug: m.slug, title: m.title,
    jurisdiction: m.jurisdiction, stage: m.stage, commentDeadline: m.commentDeadline || '', effectiveDate: m.effectiveDate || '',
    aimed: m.aimed || '', latest: m.latest ? `${fmtDay(m.latest.date, m.latest.precision)}: ${m.latest.headline}` : '',
    latestDate: m.latest?.date || '', latestPrecision: m.latest?.precision || '', latestHeadline: m.latest?.headline || '', latestUrl: m.latest ? sourceOf(m, m.latest) : '' }));

  // what to watch this week: comment deadlines in the next three weeks, what names the client, rules about to apply,
  // and new policy matters
  const acts = [];
  const place = (code) => jurisdictionName(code);
  const soon = (d, days) => d && d >= sendOn && d <= dayAdd(sendOn, days);
  openAll.filter((m) => m.stage === 'consultation' && soon(m.commentDeadline, 21) && (m.flagged || m.aimed))
    .sort((a, b) => a.commentDeadline.localeCompare(b.commentDeadline))
    .forEach((m) => acts.push(`Comments on ${m.title} (${place(m.jurisdiction)}) close on ${fmtDay(m.commentDeadline)}.`));
  flagged.filter((m) => m.aimed && (m.changes || []).length)
    .forEach((m) => acts.push(`${m.title} ${m.aimed === 'you' ? 'is aimed at you' : 'names a company you watch'}: ${m.changes[0].headline || 'it changed this week'}.`));
  flagged.filter((m) => (m.flagged || m.aimed) && soon(m.effectiveDate, 30) && m.stage !== 'withdrawn')
    .forEach((m) => acts.push(`${m.title} (${place(m.jurisdiction)}) comes into force on ${fmtDay(m.effectiveDate)}.`));
  flagged.filter((m) => m.flagged && m.announced >= from && m.announced <= to)
    .forEach((m) => acts.push(`New in ${place(m.jurisdiction)}: ${m.title}.`));
  const actions = [...new Set(acts)].slice(0, CAPS.actions).map((text, i) => ({ _key: `a${i}`, text }));

  const counts = { week: weekAll.length, weekForYou: weekAll.filter((n) => n.forYou).length, month: monthAll.length,
    changes: changesAll.length, open: openFor.length, openTotal: openAll.length };
  return { week, month, changes, open, actions, counts, soWhat: firstSoWhat(org, { counts, changes, openFor, actions, sendOn }) };
}

// A first "what it means for you", from the facts alone. The tracker or the team replaces it with real analysis.
function firstSoWhat(org, { counts, changes, openFor, sendOn }) {
  const s = [];
  s.push(counts.week
    ? `This week Policy Atlas found ${plural(counts.week, 'story', 'stories')} in your markets${counts.weekForYou ? `, ${counts.weekForYou} of them on your topics or about you` : ''}.`
    : 'Policy Atlas found no new stories in your markets this week.');
  const moved = [...new Map(changes.map((c) => [c.id, c])).values()];
  if (moved.length) {
    const named = moved.slice(0, 2).map((c) => (c.stage ? `${c.title} (now ${stageName(c.stage).toLowerCase()})` : c.title));
    s.push(`${plural(moved.length, 'policy matter you follow', 'policy matters you follow')} changed, including ${named.join(' and ')}.`);
  }
  const closing = openFor.filter((m) => m.stage === 'consultation' && m.commentDeadline >= sendOn).sort((a, b) => a.commentDeadline.localeCompare(b.commentDeadline))[0];
  const aimed = openFor.find((m) => m.aimed);
  if (closing) s.push(`The most pressing is ${closing.title}: comments close on ${fmtDay(closing.commentDeadline)}.`);
  else if (aimed) s.push(`The one to watch is ${aimed.title}: it ${aimed.aimed === 'you' ? 'is aimed at you directly' : 'names a company you watch'}, and it is still open.`);
  else s.push('Nothing this week calls for action from you. The open policy matters below are the ones to keep an eye on.');
  return s.join(' ');
}

// ---- Making, refreshing, approving and sending ----
export async function makeReport(db, org, sendOn, now, region = '') {
  const period = periodFor(sendOn);
  const scoped = orgForRegion(org, region);
  const { matters, news } = await sources(db, scoped, period);
  const c = reportContent(scoped, matters, news, { ...period, sendOn });
  const doc = { _id: reportId(org._id, sendOn, region), _type: 'atlasReport', organisation: { _type: 'reference', _ref: org._id },
    sendOn, ...period, ...(region ? { region } : {}), status: 'draft', createdAt: now, soWhatBy: 'auto', ...c };
  await db.mutate([{ createIfNotExists: doc }]);
  return doc;
}

// Takes a new snapshot (the news that came in since). Text the team or the tracker wrote is kept.
export async function refreshReport(db, id, now) {
  const r = await db.query(`*[_type == "atlasReport" && _id == $id][0]{ _id, sendOn, from, to, region, status, soWhatBy, edited, "org": organisation->{ ${ORG_FIELDS} } }`, { id });
  if (!r || !r.org) return { error: 'This report was not found.' };
  if (r.status === 'sent') return { error: 'This report has gone out, so it stays as it was sent.' };
  const scoped = orgForRegion(r.org, r.region || '');
  const { matters, news } = await sources(db, scoped, { from: r.from, to: r.to });
  const c = reportContent(scoped, matters, news, { from: r.from, to: r.to, sendOn: r.sendOn });
  const set = { week: c.week, month: c.month, changes: c.changes, open: c.open, counts: c.counts, refreshedAt: now };
  if (r.soWhatBy === 'auto' && !r.edited) { set.soWhat = c.soWhat; set.actions = c.actions; }
  await db.mutate([{ patch: { id, set } }]);
  return { ok: true };
}

// What the team changes on a report, and approving it
export function reportPatch(body, { staff, now }) {
  const set = {};
  if ('soWhat' in body) { set.soWhat = String(body.soWhat || '').trim().slice(0, 3000); set.soWhatBy = 'team'; set.edited = true; }
  if ('actions' in body) {
    set.actions = (Array.isArray(body.actions) ? body.actions : []).map((t) => String(t || '').trim().slice(0, 400)).filter(Boolean)
      .slice(0, CAPS.actions + 2).map((text, i) => ({ _key: `t${i}`, text }));
    set.edited = true;
  }
  if (body.approve === true) { set.status = 'approved'; set.approvedAt = now; set.approvedBy = staff; }
  if (body.approve === false) set.status = 'draft';
  return set;
}

// The hourly run: makes today's reports with the first run of the day, and sends them at the end of the day (from
// 16:00 GMT) once approved. send(message) sends one email; compose({ org, person, report, origin }) writes it. auto
// sends reports nobody approved. force makes a report for every paid client today, whatever its day, and sends
// approved ones whatever the hour (for the demo and the tests).
export async function runReports(db, { now, origin, send, compose, auto = false, force = false }) {
  const today = now.slice(0, 10);
  const report = [];
  const orgs = (await db.query(`*[_type == "atlasOrganisation" && active != false && defined(onboardedAt)
    && (!defined(accessUntil) || accessUntil >= $today)]{ ${ORG_FIELDS} }`, { today })).filter((o) => hasReport(o.plan));
  const byId = new Map(orgs.map((o) => [o._id, o]));

  // today's reports, first thing, so the team has the day to read them
  const want = orgs.filter((o) => force || weekdayOf(today) === reportDayOf(o));
  if (want.length) {
    const todo = want.flatMap((o) => reportRegions(o).map((region) => ({ org: o, region, id: reportId(o._id, today, region) })));
    const have = new Set(await db.query('*[_type == "atlasReport" && _id in $ids]._id', { ids: todo.map((t) => t.id) }));
    for (const { org, region, id } of todo.filter((t) => !have.has(t.id))) {
      await makeReport(db, org, today, now, region);
      report.push({ org: org._id, what: 'report made', sendOn: today, ...(region ? { region } : {}) });
    }
  }

  // only at the end of the day: today's approved reports, and any approved late (never in the morning)
  if (!force && Number(now.slice(11, 13)) < REPORT_SEND_HOUR) return report;
  const due = await db.query(`*[_type == "atlasReport" && status in ["draft", "approved"] && sendOn <= $today]{ ${REPORT_FULL} }`, { today });
  return [...report, ...(await sendAll(db, due, byId, { now, origin, send, compose, auto }))];
}

async function sendAll(db, list, byId, { now, origin, send, compose, auto }) {
  const out = [];
  for (const r of list) {
    const org = byId.get(r.orgId);
    if (!org || (r.status !== 'approved' && !auto)) continue;
    // everyone who wants the report, and, for one region's report, follows that region (no choice means all regions)
    const people = (org.members || []).filter((p) => {
      const e = p.email ? emailsOf(org, p.email) : null;
      return e && e.report !== false && (!r.region || !e.regions.length || e.regions.includes(r.region));
    });
    let sent = 0;
    for (const person of people) {
      try {
        const res = await send({ to: { email: person.email, name: person.name || undefined }, ...compose({ org, person, report: r, origin }) });
        if (res?.ok === false) console.error('report email', r._id, res.error); else sent++;
      } catch (e) {
        console.error('report email', r._id, e.message);
      }
    }
    // if nobody could be emailed (the email service is down), try again next hour; it stays on the client's Reports
    // page either way once sent
    if (people.length && !sent) { out.push({ org: org._id, what: 'report not sent', id: r._id }); continue; }
    await db.mutate([{ patch: { id: r._id, set: { status: 'sent', sentAt: now, sentTo: sent } } }]);
    out.push({ org: org._id, what: 'report sent', id: r._id, people: sent });
  }
  return out;
}

// ---- Reading ----
// The client's reports between two dates (by the day they went), newest first. Only reports that have gone out.
export async function buildReports(db, orgId, { from, to }) {
  const when = `${from ? ' && sendOn >= $from' : ''}${to ? ' && sendOn <= $to' : ''}`;
  return db.query(`*[_type == "atlasReport" && organisation._ref == $o && status == "sent"${when}] | order(sendOn desc)[0...200]{ ${REPORT_LIST} }`, { o: orgId, from, to });
}

export async function buildReport(db, id, { orgId, staff }) {
  const r = await db.query(`*[_type == "atlasReport" && _id == $id][0]{ ${REPORT_FULL} }`, { id });
  if (!r) return null;
  if (staff && !orgId) return r;
  if (r.orgId !== orgId || r.status !== 'sent') return null;
  return r;
}

// For the Studio: reports not yet sent, and those sent in the last two weeks
export async function staffReports(db, today) {
  return db.query(`*[_type == "atlasReport" && (status != "sent" || sendOn >= $since)] | order(sendOn asc){ ${REPORT_LIST} }`, { since: dayAdd(today, -14) });
}

// A client changes its report day: reports not yet sent for another day are dropped, and the next one is made early on
// the new day
export async function setReportDay(db, org, day, today) {
  const d = Number(day);
  if (!(d >= 1 && d <= 7)) return { error: 'Choose a day of the week.' };
  const stale = await db.query('*[_type == "atlasReport" && organisation._ref == $o && status != "sent" && sendOn >= $today]{ _id, sendOn }', { o: org._id, today });
  const drop = stale.filter((r) => weekdayOf(r.sendOn) !== d).map((r) => ({ delete: { id: r._id } }));
  await db.mutate([{ patch: { id: org._id, set: { reportDay: d } } }, ...drop]);
  return { ok: true, reportDay: d };
}
