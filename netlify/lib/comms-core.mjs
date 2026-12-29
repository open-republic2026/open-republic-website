// Open Republic Comms: what the team can see and do. Shared by the Netlify function (netlify/functions/comms.mjs,
// with Sanity and Brevo from comms.mjs) and the clickable demo (with stand-ins), so both behave the same.
//
// The four weekly newsletter tasks (newsletter kit) leave each issue in two places: a draft page in Sanity
// (drafts.newsletter-<area>-<Monday>) and a draft email campaign in Brevo for the newsletter's list. Comms shows them
// together, lets people with the right role edit them (one edit changes both), and on the final approval publishes the
// page and sends or schedules the email. Nothing is published or sent without an approval in Comms (Toch, 22 December
// 2026), and since 29 December 2026 everything needs two: the lead's, then the comms manager's (src/lib/comms/steps.js).
//
// ctx: { store, brevo, send, now, origin }. Each person's role is on the team list (comms.team); owners (COMMS_OWNERS)
// always have full access.
import { ROLES, aRole } from '../../src/lib/comms/roles.js';
import { PRACTICES } from '../../src/lib/taxonomy.js';
import { approvalSteps, approvalRights, approvalView, stageText, namesWithRoles, withStandIns } from '../../src/lib/comms/steps.js';
import {
  AREAS, AREA_KEYS, renderEmail, websiteDoc, fromCampaign, fromBody, checks, periodLabel, addDays, titleOf, sameHtml,
  LEADS, authorOf, authorFrom, senderOf,
  urlFromAssetId, subjectOf, e as esc,
} from '../../src/lib/comms/newsletter.js';

// ---- Roles ----
// Each practice has a lead (below), who approves what is written for their practice first and leads its newsletter,
// whatever their role. A comms manager (stored as 'approver') then gives everything its final approval and publishes it;
// an owner does while there is none, or when they are away (steps.js), unless someone stands in for them
// (comms-standin.mjs). Writers write their own blogs, reports and news.
export { ROLES };
export const can = (role, what) => (ROLES[role]?.rank || 0) >= { view: 1, comment: 1, write: 2, edit: 3, approve: 4, people: 5 }[what];
export const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 254;
export const key = () => Math.random().toString(16).slice(2, 14).padEnd(12, '0');
export const clean = (s, n = 2000) => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);

// The people with access: the team list, with the owners always on it, and who stands in for the comms manager today
export async function teamOf(ctx) {
  const doc = (await ctx.store.team()) || { members: [] };
  const members = (doc.members || []).filter((m) => m && m.email).map((m) => ({ ...m, email: m.email.toLowerCase() }));
  for (const o of ctx.owners) {
    const m = members.find((x) => x.email === o);
    if (m) m.role = 'owner';
    else members.unshift({ _key: key(), email: o, name: '', role: 'owner', addedBy: 'COMMS_OWNERS', addedAt: '' });
  }
  // people added without a name get the one the website has for them
  const people = await peopleOf(ctx);
  for (const m of members) if (!m.name) m.name = people.find((p) => p.email === m.email)?.name || '';
  return { doc, members: withStandIns(members, doc.standIns, kenyaDate(ctx.now)) };
}
export async function memberOf(ctx, email) {
  const { members } = await teamOf(ctx);
  return members.find((m) => m.email === String(email || '').toLowerCase()) || null;
}
// role: what they can do today, so a stand-in's is the comms manager's
export function viewerOf(m) {
  if (!m) return null;
  const role = m.standsInFor && m.role !== 'owner' ? 'approver' : m.role;
  return {
    email: m.email, name: m.name || '', role, roleName: m.standsInFor ? 'Stand-in comms manager' : ROLES[role]?.name || role,
    can: { write: can(role, 'write'), edit: can(role, 'edit'), approve: can(role, 'approve'), people: can(role, 'people') },
    ...(m.standsInFor ? { standsInFor: m.standsInFor } : {}), ...(m.away ? { away: m.away } : {}),
  };
}

// ---- Practice leads, who also lead their practice's newsletter ----
// Toch, 22 Dec 2026: each newsletter goes out from the lead of its practice, who writes, reviews and approves it;
// if they are away, Toch or a comms manager approves. Toch, 29 Dec 2026: a blog goes "to the practice lead for
// approval". Leads are the people on the website (Sanity person documents). An owner changes a practice's lead on the
// Team page (comms.team: practiceLeads, and leads for the newsletter, which the weekly tasks read), and an owner or
// comms manager can give one newsletter issue its own lead.
export const DEFAULT_PRACTICE_LEADS = { pay: 'person-judith-mwangoe', dfs: 'person-chinonso-ezebuiro', egov: 'person-tochukwu-egesi', id: 'person-ashish-chakrabarti', oe: 'person-monica-fluke' };
export const AREA_PRACTICE = { payments: 'pay', identity: 'id', egov: 'egov', openeconomy: 'oe' };
export const PRACTICE_AREA = Object.fromEntries(Object.entries(AREA_PRACTICE).map(([a, p]) => [p, a]));
export const DEFAULT_LEADS = Object.fromEntries(Object.entries(AREA_PRACTICE).map(([a, p]) => [a, DEFAULT_PRACTICE_LEADS[p]]));
// everyone's work address is their first name at open-republic.co, unless the website has another (as src/lib/content.js)
const workEmail = (p) => (p.email || `${String(p.name || '').trim().split(/\s+/)[0].toLowerCase()}@open-republic.co`).toLowerCase();
export function peopleOf(ctx) {
  if (!ctx.peopleCache) {
    ctx.peopleCache = Promise.resolve(ctx.store.people ? ctx.store.people() : []).catch(() => []).then((list) => (list || [])
      .filter((p) => p && p._id && p.name)
      .map((p) => ({ id: p._id, name: p.name, title: p.title || '', photo: p.photo || '', email: workEmail(p),
        raw: { _id: p._id, name: p.name, title: p.title || '', photo: p.photoRef || '', email: p.email || '', bookingUrl: p.bookingUrl || '', slug: p.slug || '' } })));
  }
  return ctx.peopleCache;
}
// Each practice's lead: as chosen on the Team page, else a newsletter lead chosen before practices had leads, else the default
export function practiceLeadIds(doc) {
  const out = { ...DEFAULT_PRACTICE_LEADS };
  for (const l of doc?.leads || []) if (l && AREA_PRACTICE[l.area] && typeof l.person === 'string') out[AREA_PRACTICE[l.area]] = l.person;
  for (const l of doc?.practiceLeads || []) if (l && l.practice in DEFAULT_PRACTICE_LEADS && typeof l.person === 'string') out[l.practice] = l.person;
  return out;
}
// Each newsletter's lead: its practice's
export function leadIdsOf(doc) {
  const p = practiceLeadIds(doc);
  return Object.fromEntries(Object.entries(AREA_PRACTICE).map(([a, k]) => [a, p[k] || '']));
}
// The issue's lead: its own if one was chosen for it, else the newsletter's. null when there is none.
async function leadOf(ctx, area, rec, team) {
  const { doc } = team || await teamOf(ctx);
  const own = typeof rec?.lead === 'string' && rec.lead ? rec.lead : '';
  const main = leadIdsOf(doc)[area] || '';
  const id = own || main;
  const p = id ? (await peopleOf(ctx)).find((x) => x.id === id) : null;
  return p ? { ...p, own: !!own && own !== main, leadsNewsletter: id === main } : null;
}
// How the lead signs the issue (name, title, photo, book a call) and sends it: newsletter.js's author. The four
// practice leads sign as the kit has them (LEADS); anyone else from their website profile, naming the practice
// only when they lead the newsletter.
function authorForLead(lead, area) {
  if (!lead) return null;
  if (lead.leadsNewsletter && LEADS[area]?.person === lead.id) return { ...LEADS[area] };
  return authorFrom(lead.raw || { _id: lead.id, name: lead.name, title: lead.title, email: lead.email }, area, lead.leadsNewsletter);
}
// Its two approvals: the lead's (which counts for the lead who gave it), then the comms manager's. The weekly task
// prepares the issue, so nobody has written it.
const stepsOf = (lead, rec, team) => approvalSteps({ lead, approved: lead && rec?.leadApproved?.by === lead.email ? rec.leadApproved : null }, team.members);
// What the viewer may do with one issue: the lead edits it and approves it first, whatever their role. reviews: may set
// it aside and bring it back, whichever step it is at
async function rightsOn(ctx, viewer, L, team) {
  team = team || await teamOf(ctx);
  const lead = await leadOf(ctx, L.meta.area, L.rec, team);
  const S = stepsOf(lead, L.rec, team);
  const R = approvalRights(S, viewer);
  return { ...R, S, lead, mine: R.isLead, edit: can(viewer.role, 'edit') || R.isLead, reviews: can(viewer.role, 'approve') || R.isLead };
}
// The lead approved the words they read: a change by an editor after that goes back to them; one by the lead, or by
// whoever gives the final approval, does not
const undoes = (may, viewer) => !!may.S.leadDone && !may.isLead && !can(viewer.role, 'approve');
const NO_APPROVE = 'Only this newsletter\'s lead, a comms manager or an owner can do that.';
const NO_FINAL = 'Only a comms manager or an owner can do that.';
const LATER = 'Its lead has approved it. It is waiting for the final approval now.';

// ---- Newsletters ----
const ID_RE = /^newsletter-(payments|identity|egov|openeconomy)-(\d{4}-\d{2}-\d{2}|pilot)$/;
export function parseId(id) {
  const m = ID_RE.exec(String(id || ''));
  if (!m) return null;
  const area = m[1];
  const weekly = m[2] !== 'pilot';
  return { id, area, weekly, week_start: weekly ? m[2] : null, week_end: weekly ? addDays(m[2], 6) : null };
}
const issueNumberOf = (doc, campaign) => {
  const b0 = (doc?.body || [])[0];
  const t = (b0?.children || []).map((c) => c.text).join('');
  const m = /^Issue (\d+),/.exec(t) || /\| Issue (\d+) \|/.exec(campaign?.name || '');
  return m ? Number(m[1]) : null;
};

// The email draft for an issue: the newsletter's list, named for its week ("Moving Money | Issue 2 | 14 to 20 December 2026")
export function matchCampaign(campaigns, meta, recordId) {
  if (recordId) {
    const c = campaigns.find((x) => x.id === recordId);
    if (c) return c;
  }
  const a = AREAS[meta.area];
  if (!meta.weekly) return campaigns.find((c) => c.name.includes(a.name) && /Pilot/.test(c.name)) || null;
  const label = periodLabel(meta);
  return campaigns.find((c) => c.listIds.includes(a.list) && c.name.includes(`${a.name} |`) && c.name.includes(label))
    || campaigns.find((c) => c.name.startsWith(`${a.name} |`) && c.name.includes(label)) || null;
}

// The state of an issue, from its page, its record in Comms and its email
export function stateOf({ draft, published, rec, campaign }) {
  const email = campaign?.status || '';
  if (rec?.status === 'aside') return 'aside';
  if (draft && rec?.status === 'changes') return 'changes';
  if (draft) return 'review';
  if (email === 'sent') return 'sent';
  if (email === 'queued' || email === 'inProcess') return 'scheduled';
  if (rec?.emailError) return 'email-failed';
  if (published && rec?.status === 'approved') return 'website';
  return 'published';
}
export const STATE_TEXT = {
  review: 'Waiting for approval', changes: 'Changes asked for', aside: 'Set aside', sent: 'Sent', scheduled: 'Email scheduled',
  'email-failed': 'Published; email not sent', website: 'On the website only', published: 'Published',
};
export const WAITING = ['review', 'changes'];

function row({ id, draft, published, rec, campaign, S }) {
  const meta = parseId(id);
  const a = AREAS[meta.area];
  const doc = draft || published;
  const state = stateOf({ draft, published, rec, campaign });
  return {
    type: 'newsletter', id, area: meta.area, name: a.name, colour: a.colour, day: a.dayName, weekly: meta.weekly,
    week_start: meta.week_start, period: meta.weekly ? periodLabel(meta) : 'Pilot',
    issue: issueNumberOf(doc, campaign), title: doc?.title || '', summary: doc?.summary || '', date: doc?.date || '',
    state, stateText: state === 'review' ? stageText(S) : STATE_TEXT[state], stage: S.stage, leadDone: state === 'review' ? S.leadDone?.name || '' : '', hasDraft: !!draft, published: !!published,
    edited: !!rec?.issueJson, comments: (rec?.history || []).filter((h) => h.what === 'comment').length,
    approvedBy: rec?.approvedBy || '', approvedAt: rec?.approvedAt || '',
    email: campaign ? { id: campaign.id, status: campaign.status, scheduledAt: campaign.scheduledAt, sentDate: campaign.sentDate, stats: campaign.stats } : null,
    updatedAt: rec?.updatedAt || doc?._updatedAt || '',
  };
}

export async function listItems(ctx, viewer) {
  const [nls, recs, campaigns, team] = await Promise.all([ctx.store.newsletters(), ctx.store.records(), ctx.brevo.campaigns().catch(() => []), teamOf(ctx)]);
  const recOf = new Map((recs || []).map((r) => [r.doc, r]));
  const rows = await Promise.all(nls.filter((n) => parseId(n.id)).map(async (n) => {
    const rec = recOf.get(n.id);
    const lead = await leadOf(ctx, parseId(n.id).area, rec, team);
    const S = stepsOf(lead, rec, team);
    return {
      ...row({ ...n, rec, S, campaign: matchCampaign(campaigns, parseId(n.id), rec?.campaignId) }),
      lead: lead ? { name: lead.name, photo: lead.photo, email: lead.email, access: S.leadCanSignIn } : null,
      asked: S.asked, final: S.final,
      yours: !!lead && !!viewer && lead.email === viewer.email,
    };
  }));
  const order = (r) => `${r.week_start || '0000'}${9 - AREA_KEYS.indexOf(r.area)}`;
  rows.sort((p, q) => (order(p) < order(q) ? 1 : -1));
  // for you: it waits for you to approve it, or you lead it and changes were asked for
  for (const x of rows) x.forYou = !!viewer && ((x.state === 'review' && x.asked.some((p) => p.email === viewer.email)) || (x.state === 'changes' && x.yours));
  return {
    waiting: rows.filter((r) => WAITING.includes(r.state)),
    done: rows.filter((r) => !WAITING.includes(r.state) && r.state !== 'aside'),
    aside: rows.filter((r) => r.state === 'aside'),
  };
}

// The issue in the kit's shape: as last edited in Comms, else read from the email draft, else from the page
export function issueOf({ meta, rec, draft, published, campaign, asset }) {
  const doc = draft || published;
  if (rec?.issueJson) {
    try { return { ...JSON.parse(rec.issueJson), area: meta.area }; } catch { /* fall through */ }
  }
  let x = campaign?.html ? fromCampaign(campaign.html, meta.area) : null;
  const fromPage = doc ? fromBody(doc, meta.area) : null;
  if (!x) x = fromPage || { area: meta.area, pitch: [], items: [], projects: [], events: [], headline_lead: '', headline_rest: '', preheader: '' };
  x.issue = issueNumberOf(doc, campaign) ?? fromPage?.issue ?? 1;
  if (meta.weekly) { x.week_start = meta.week_start; x.week_end = meta.week_end; }
  else x.period = fromPage?.period || 'November 2026 (pilot)';
  if (!x.preheader && doc?.summary) x.preheader = doc.summary;
  const ref = doc?.image?.asset?._ref;
  if (ref && (!x.photo || x.photo.asset !== ref)) {
    const hot = doc.image.hotspot;
    x.photo = { url: asset?.url || urlFromAssetId(ref), asset: ref, alt: asset?.description || x.photo?.alt || '', credit: asset?.creditLine || x.photo?.credit || 'Pexels', ...(hot ? { focus: [hot.x, hot.y] } : {}) };
  } else if (x.photo && ref && doc.image.hotspot && !x.photo.focus) x.photo.focus = [doc.image.hotspot.x, doc.image.hotspot.y];
  return x;
}

async function load(ctx, id) {
  const meta = parseId(id);
  if (!meta) return null;
  const [nl, rec, campaigns] = await Promise.all([ctx.store.newsletter(id), ctx.store.record(id), ctx.brevo.campaigns().catch(() => [])]);
  if (!nl.draft && !nl.published) return null;
  const light = matchCampaign(campaigns, meta, rec?.campaignId);
  const campaign = light ? await ctx.brevo.campaign(light.id).catch(() => light) : null;
  if (campaign && light) campaign.stats = campaign.stats || light.stats;
  const doc = nl.draft || nl.published;
  const asset = doc?.image?.asset?._ref ? await ctx.store.asset(doc.image.asset._ref).catch(() => null) : null;
  return { meta, rec, campaign, asset, ...nl };
}

// "Wednesday 23 December, 09:00" in Kenya time, and today's date there
const KENYA = 'Africa/Nairobi';
export const kenyaDate = (iso) => new Intl.DateTimeFormat('en-CA', { timeZone: KENYA, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
export const kenyaTime = (iso) => new Intl.DateTimeFormat('en-GB', { timeZone: KENYA, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

// The next time the newsletter usually goes: its day, 09:00 Kenya time (06:00 GMT)
export function nextSlot(area, nowIso) {
  const day = AREAS[area].day;
  const t = new Date(nowIso);
  for (let i = 0; i < 8; i++) {
    const c = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + i, 6, 0, 0));
    const wd = c.getUTCDay() === 0 ? 7 : c.getUTCDay();
    if (wd === day && c.getTime() > t.getTime() + 15 * 60000) return c.toISOString();
  }
  return new Date(t.getTime() + 86400000).toISOString();
}

export async function itemDetail(ctx, id, viewer) {
  const L = await load(ctx, id);
  if (!L) return null;
  const { meta, rec, campaign, draft, published, asset } = L;
  const team = await teamOf(ctx);
  const may = await rightsOn(ctx, viewer, L, team);
  const lead = may.lead;
  const r = row({ id, draft, published, rec, campaign, S: may.S });
  const x = issueOf(L);
  const rendered = renderEmail(x);
  const doc = draft || published;
  const listSize = campaign?.listIds?.[0] ? await ctx.brevo.listSize(campaign.listIds[0]).catch(() => null) : null;
  const today = kenyaDate(ctx.now);
  const waiting = WAITING.includes(r.state);
  const list = checks(x, { campaign: campaign ? { listId: campaign.listIds?.[0] } : null, sendDate: today, listSize });
  if (waiting && !campaign) list.push({ level: 'warn', text: 'No email draft was found in Brevo for this week, so approving publishes the page only.' });
  if (waiting && campaign && campaign.status !== 'draft') list.push({ level: 'warn', text: `The email in Brevo is already ${campaign.status === 'queued' ? 'scheduled' : campaign.status}.` });
  if (waiting && meta.weekly && addDays(meta.week_end, 8) < today) list.push({ level: 'warn', text: `This covers ${periodLabel(meta)}, more than a week ago: the news may be old by now.` });
  const exact = campaign?.html ? sameHtml(rendered.html, campaign.html) : true;
  // the person who signs it should be the one who leads it
  const signer = authorOf(x);
  if (waiting && may.lead && signer.person !== may.lead.id) list.push({ level: 'warn', text: `The email is signed by ${signer.name || 'someone else'}, but ${may.lead.name} leads this issue. Saving it in the editor signs it from ${may.lead.name.split(' ')[0]}.` });
  const stop = list.some((c) => c.level === 'stop');
  const page = doc ? { title: doc.title, summary: doc.summary, date: doc.date, slug: doc.slug?.current || '', body: doc.body || [],
    image: doc.image?.asset?._ref ? { url: asset?.url || urlFromAssetId(doc.image.asset._ref), alt: asset?.description || '', credit: asset?.creditLine || '', hotspot: doc.image.hotspot || null } : null,
    label: doc.label || AREAS[meta.area].name } : null;
  return {
    ...r, rev: doc?._rev || '', issueData: x, subject: campaign?.subject || rendered.subject, preheader: campaign?.previewText || x.preheader,
    emailHtml: campaign?.html || rendered.html, emailFromBrevo: !!campaign?.html, exact,
    campaign: campaign ? { id: campaign.id, name: campaign.name, status: campaign.status, sender: campaign.sender || null, replyTo: campaign.replyTo || '', scheduledAt: campaign.scheduledAt, sentDate: campaign.sentDate, listId: campaign.listIds?.[0] || null, listSize, stats: campaign.stats } : null,
    page, checks: list, history: [...(rec?.history || [])].reverse(),
    nextSlot: nextSlot(meta.area, ctx.now), today,
    lead: lead ? { id: lead.id, name: lead.name, title: lead.title, photo: lead.photo, email: lead.email, own: lead.own, access: may.S.leadCanSignIn } : null,
    newsletterLead: (await leadOf(ctx, meta.area, null, team))?.name || '',
    approval: { ...approvalView(may.S, viewer), newsletter: true, leads: lead?.own ? 'this issue' : AREAS[meta.area].name, none: `${AREAS[meta.area].name} has no lead`,
      lead: lead ? { name: lead.name, title: lead.title, photo: lead.photo, access: may.S.leadCanSignIn, author: false, you: may.isLead } : null },
    approvedBy: [rec?.approvedLead, rec?.approvedName || rec?.approvedBy].filter(Boolean).join(' and '),
    yours: may.mine,
    // its lead has approved it, and a change by this person would send it back to them (saveIssue)
    undoes: undoes(may, viewer),
    allow: {
      edit: waiting && !!draft && may.edit,
      approve: waiting && !!draft && may.approve && !stop,
      approveBlocked: waiting && !!draft && may.approve && stop,
      send: !waiting && !!campaign && ['draft', 'suspended'].includes(campaign.status) && can(viewer.role, 'approve') && r.state !== 'aside',
      unschedule: r.state === 'scheduled' && may.reviews,
      aside: waiting && may.reviews,
      restore: r.state === 'aside' && may.reviews,
      lead: r.state !== 'sent' && can(viewer.role, 'approve'),
      changes: waiting && (rec?.leadApproved ? may.edit : can(viewer.role, 'comment')),
      test: !!campaign && r.state !== 'sent',
    },
  };
}

// ---- Changing an issue ----
const ensureRecord = (L, viewer) => ({ doc: L.meta.id, kind: 'newsletter', status: 'review', history: [], ...(L.rec || {}), campaignId: L.campaign?.id || L.rec?.campaignId || null });
export const log = (rec, viewer, what, note = '', at) => { rec.history = [...(rec.history || []), { _key: key(), at, by: viewer.email, name: viewer.name || '', what, note: clean(note, 2000) }].slice(-200); rec.updatedAt = at; };

// Only the fields an issue has, cleaned, with the area and week kept as they were
export function cleanIssue(input, base) {
  const s = (v, n = 400) => clean(v, n);
  const md = (v) => clean(v, 4000).replace(/\s*\n\s*/g, ' ');
  const date = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '');
  const x = {
    area: base.area, issue: base.issue, ...(base.period ? { period: base.period } : { week_start: base.week_start, week_end: base.week_end }),
    headline_lead: s(input.headline_lead, 160), headline_rest: s(input.headline_rest, 200), preheader: s(input.preheader, 320),
    photo: input.photo === null ? null : choosePhoto(input.photo, base.photo),
    pitch: (Array.isArray(input.pitch) ? input.pitch : []).slice(0, 6).map(md).filter(Boolean),
    items: (Array.isArray(input.items) ? input.items : []).slice(0, 80).map((it) => ({ category: s(it.category, 80) || 'Other', date: date(it.date), title: s(it.title, 300), source: s(it.source, 120), url: s(it.url, 1000) })).filter((it) => it.title),
    projects: (Array.isArray(input.projects) ? input.projects : []).slice(0, 20).map((p) => ({ name: s(p.name, 200), client: s(p.client, 200) || null, country: s(p.country, 100) || null, status: s(p.status, 60) || null, update: md(p.update) })).filter((p) => p.name && p.update),
    events: (Array.isArray(input.events) ? input.events : []).slice(0, 40).map((v) => ({ name: s(v.name, 200), url: s(v.url, 1000), start: date(v.start), end: date(v.end) || null, organiser: s(v.organiser, 300) || null, location: s(v.location, 300) || null, format: s(v.format, 40) || null, ours: !!v.ours, note: md(v.note) || null })).filter((v) => v.name),
  };
  if (input.subject && s(input.subject, 200) !== `${AREAS[base.area].name} | ${x.headline_lead} ${x.headline_rest}`) x.subject = s(input.subject, 200);
  // who signs it is not edited here: it follows the issue's lead (saveIssue, setIssueLead)
  if (base.author) x.author = { ...base.author };
  return x;
}

// The issue's photo: one already in the website's Sanity picture library (uploaded through Comms, or chosen there),
// with its description, credit and the point that stays in view when it is cropped. Anything else keeps the old photo.
const ASSET_RE = /^image-[0-9a-f]{40}-\d{2,5}x\d{2,5}-(jpg|jpeg|png|webp)$/;
function choosePhoto(p, base) {
  if (!p || typeof p !== 'object') return base ? { ...base } : null;
  const ref = String(p.asset || base?.asset || '');
  if (!ASSET_RE.test(ref)) return base ? { ...base } : null;
  const same = base?.asset === ref;
  const focus = Array.isArray(p.focus) && p.focus.length === 2 && p.focus.every((n) => typeof n === 'number' && n >= 0 && n <= 1)
    ? [Math.round(p.focus[0] * 1000) / 1000, Math.round(p.focus[1] * 1000) / 1000] : same && base.focus ? base.focus : null;
  return {
    url: same && base.url ? base.url : urlFromAssetId(ref), asset: ref,
    alt: clean(p.alt, 300) || (same ? base.alt : ''), credit: clean(p.credit, 120) || (same ? base.credit : '') || 'Pexels',
    ...(focus && !(focus[0] === 0.5 && focus[1] === 0.5) ? { focus } : {}),
  };
}

// What an edit changed, in a few words for the activity list
const AUTHOR_KEYS = ['person', 'name', 'title', 'practice', 'photo', 'email', 'booking'];
const sameAuthor = (a, b) => AUTHOR_KEYS.every((k) => (a?.[k] || '') === (b?.[k] || ''));
function changedParts(p, q) {
  const parts = [];
  if (!sameAuthor(authorOf(p), authorOf(q))) parts.push('sign-off');
  if (p.headline_lead !== q.headline_lead || p.headline_rest !== q.headline_rest) parts.push('headline');
  if (subjectOf(p) !== subjectOf(q)) parts.push('subject');
  if (p.preheader !== q.preheader) parts.push('preview text');
  if (JSON.stringify(p.pitch) !== JSON.stringify(q.pitch)) parts.push('story');
  if (JSON.stringify(p.items) !== JSON.stringify(q.items)) parts.push(`news (${q.items.length} items)`);
  if (JSON.stringify(p.projects || []) !== JSON.stringify(q.projects || [])) parts.push("what we're working on");
  if (JSON.stringify(p.events || []) !== JSON.stringify(q.events || [])) parts.push(`events (${q.events.length})`);
  if (JSON.stringify(p.photo) !== JSON.stringify(q.photo)) parts.push('photo');
  return parts;
}

// Makes the issue again from x: the Brevo email (HTML, subject, preview line, and its sender and reply-to, the
// author) and the website draft (title, summary, body, photo, author) together
async function rewrite(ctx, L, x) {
  const email = renderEmail(x);
  if (L.campaign) await ctx.brevo.update(L.campaign.id, { htmlContent: email.html, subject: email.subject, previewText: x.preheader, ...senderOf(x) });
  const web = websiteDoc(x, L.draft.date || kenyaDate(ctx.now));
  const set = { title: web.title, summary: web.summary, body: web.body };
  if (web.authors) set.authors = web.authors;
  if (web.image) set.image = web.image;
  await ctx.store.patchDraft(L.meta.id, set, web.image ? [] : ['image']);
}
// After a change of lead: a waiting issue is signed and sent by its new lead
async function resign(ctx, L, rec) {
  if (!L.draft || !WAITING.includes(stateOf({ ...L, rec }))) return false;
  const x = issueOf({ ...L, rec });
  const au = authorForLead(await leadOf(ctx, L.meta.area, rec), L.meta.area);
  if (!au || sameAuthor(authorOf(x), au)) return false;
  x.author = au;
  await rewrite(ctx, L, x);
  rec.issueJson = JSON.stringify(x);
  return true;
}

// rev: the version the person opened; over: save theirs although someone else has saved since (see savePiece)
export async function saveIssue(ctx, id, input, viewer, { rev = '', over = false } = {}) {
  const L = await load(ctx, id);
  if (!L || !L.draft) return { status: 404, error: 'This issue is no longer a draft, so it cannot be edited here.' };
  const may = await rightsOn(ctx, viewer, L);
  if (!may.edit) return { status: 403, error: 'Your role can read and comment, but not edit.' };
  const rec = ensureRecord(L, viewer);
  if (!WAITING.includes(stateOf({ ...L, rec }))) return { status: 400, error: 'This issue has been approved, so it stays as it is.' };
  if (rev && rev !== L.draft._rev && !over) {
    const last = (rec.history || []).filter((h) => ['edited', 'lead'].includes(h.what)).at(-1);
    const own = last?.by === viewer.email;
    const by = last && !own ? last.name || last.by : '';
    return { status: 409, conflict: true, by, own, at: last?.at || '', error: own ? 'You saved another version since you opened this one, so nothing was saved yet.' : `${by || 'Someone'} changed it while you were editing, so nothing was saved yet.` };
  }
  const read = issueOf(L);
  const before = cleanIssue(read, read);
  const x = cleanIssue(input || {}, read);
  const au = authorForLead(may.lead, L.meta.area);
  if (au) x.author = au;
  if (!x.headline_lead) return { status: 400, error: 'The headline needs its first part (shown in blue).' };
  if (titleOf(x).length > 120) return { status: 400, error: `The headline is ${titleOf(x).length} characters; the website allows 120.` };
  if (!x.pitch.length) return { status: 400, error: 'The story needs at least one paragraph.' };
  if (x.events.some((v) => !v.start)) return { status: 400, error: 'Every event needs a start date.' };
  if (x.items.some((it) => !it.date)) return { status: 400, error: 'Every news item needs a date.' };
  if (x.photo && x.photo.asset !== before.photo?.asset) {
    // a new photo must be in the website's picture library, or Sanity would refuse the page
    const a = await ctx.store.asset(x.photo.asset).catch(() => null);
    if (!a) return { status: 400, error: 'That photo is not in the website\'s picture library. Choose it again or upload it.' };
    if (a.url) x.photo.url = a.url;
  }
  const parts = changedParts(before, x);
  if (!parts.length) return { status: 200, ok: true, unchanged: true };
  await rewrite(ctx, L, x);
  // the website shows the photo's description and credit from the picture itself, so they are kept there too
  if (x.photo?.asset && (x.photo.asset !== before.photo?.asset || x.photo.alt !== before.photo?.alt || x.photo.credit !== before.photo?.credit)) {
    await ctx.store.patchAsset(x.photo.asset, { description: x.photo.alt, creditLine: x.photo.credit }).catch(() => null);
  }
  rec.issueJson = JSON.stringify(x);
  if (rec.status === 'changes') rec.status = 'review';
  const again = undoes(may, viewer);
  if (again) delete rec.leadApproved;
  log(rec, viewer, 'edited', `Changed the ${parts.join(', ')}${L.campaign ? ', in the email and on the page' : ' on the page'}.${again ? ` ${may.lead.name} had approved it before this change, so it goes back to them to approve.` : ''}`, ctx.now);
  await ctx.store.putRecord(rec);
  if (again) await tellAbout(ctx, L, viewer, [{ email: may.lead.email, name: may.lead.name }], againEmail);
  return { status: 200, ok: true, parts, again, to: again ? [may.lead.name] : [] };
}

export async function addNote(ctx, id, viewer, { what, note }) {
  const L = await load(ctx, id);
  if (!L) return { status: 404, error: 'This issue was not found.' };
  const rec = ensureRecord(L, viewer);
  const state = stateOf({ ...L, rec });
  const text = clean(note, 2000);
  let tell = async () => {}; // the email, once the record is kept
  if (what === 'comment') {
    if (!text) return { status: 400, error: 'Write a comment first.' };
    log(rec, viewer, 'comment', text, ctx.now);
    // while it waits: its lead, whoever it waits for, and the others who have commented on it
    if (WAITING.includes(state)) {
      const { S, lead } = await rightsOn(ctx, viewer, L);
      const hear = [...(lead ? [lead] : []), ...S.asked, ...(L.rec?.history || []).filter((h) => ['comment', 'changes'].includes(h.what)).map((h) => ({ email: h.by, name: h.name }))];
      tell = () => tellAbout(ctx, L, viewer, hear.filter((p, i) => hear.findIndex((q) => q.email === p.email) === i), commentEmail, { note: text });
    }
  } else if (what === 'changes') {
    if (!WAITING.includes(state)) return { status: 400, error: 'This issue is no longer waiting for approval.' };
    if (!text) return { status: 400, error: 'Say what should change.' };
    const may = await rightsOn(ctx, viewer, L);
    if (rec.leadApproved && !may.edit) return { status: 403, error: LATER };
    // the lead makes them, or someone who edits, and the lead approves it again
    rec.status = 'changes';
    delete rec.leadApproved;
    log(rec, viewer, 'changes', text, ctx.now);
    if (may.lead && !may.isLead) tell = () => tellAbout(ctx, L, viewer, [{ email: may.lead.email, name: may.lead.name }], changesEmail, { note: text });
  } else if (what === 'aside') {
    if (!(await rightsOn(ctx, viewer, L)).reviews) return { status: 403, error: NO_APPROVE };
    if (!WAITING.includes(state)) return { status: 400, error: 'Only an issue waiting for approval can be set aside.' };
    rec.status = 'aside';
    delete rec.leadApproved;
    log(rec, viewer, 'aside', text, ctx.now);
  } else if (what === 'restore') {
    if (!(await rightsOn(ctx, viewer, L)).reviews) return { status: 403, error: NO_APPROVE };
    if (state !== 'aside') return { status: 400, error: 'This issue is not set aside.' };
    rec.status = 'review';
    log(rec, viewer, 'restore', text, ctx.now);
  } else return { status: 400, error: 'Unknown action' };
  await ctx.store.putRecord(rec);
  await tell();
  return { status: 200, ok: true };
}

// Email people who can sign in, other than whoever did this, about one issue. mail: (about, origin) => the email
async function tellAbout(ctx, L, viewer, to, mail, more = {}) {
  const { members } = await teamOf(ctx);
  const doc = L.draft || L.published;
  const about = { id: L.meta.id, name: `${AREAS[L.meta.area].name}, issue ${issueNumberOf(doc, L.campaign)} (${L.meta.weekly ? periodLabel(L.meta) : 'pilot'})`, title: doc?.title || '', by: viewer.name || viewer.email, ...more };
  let sent = 0;
  for (const p of to) {
    if (p.email === viewer.email || !members.some((m) => m.email === p.email)) continue;
    const r = await ctx.send({ to: { email: p.email, name: p.name || undefined }, ...mail(about, ctx.origin) }).catch(() => ({ ok: false }));
    if (r.ok) sent++;
  }
  return sent;
}

// The final approval always publishes the page; email: "now", "schedule" (at, an ISO time) or "none" (the page only, for now)
async function sendOrSchedule(ctx, L, rec, viewer, email, at) {
  const c = L.campaign;
  // it goes out from whoever signs it, even if Brevo still has an older sender
  const from = senderOf(issueOf({ ...L, rec }));
  const fromChanged = c.sender?.name !== from.sender.name || c.sender?.email !== from.sender.email || (c.replyTo || '') !== from.replyTo;
  if (email === 'now') {
    if (fromChanged) await ctx.brevo.update(c.id, from);
    await ctx.brevo.sendNow(c.id);
    const size = c.listIds?.[0] ? await ctx.brevo.listSize(c.listIds[0]).catch(() => null) : null;
    log(rec, viewer, 'sent', `Sent the email to ${size === null ? 'the' : size} ${AREAS[L.meta.area].name} ${size === 1 ? 'subscriber' : 'subscribers'}.`, ctx.now);
    rec.emailSentAt = ctx.now;
  } else {
    await ctx.brevo.update(c.id, { ...(fromChanged ? from : {}), scheduledAt: at });
    const after = await ctx.brevo.campaign(c.id).catch(() => null);
    if (after && after.status !== 'queued' && !after.scheduledAt) throw new Error('Brevo did not take the schedule');
    log(rec, viewer, 'scheduled', `Scheduled the email for ${kenyaTime(at)} (Kenya time).`, ctx.now);
    rec.emailScheduledAt = at;
  }
  delete rec.emailError;
}

// What the activity says about a final approval: whom it was given for, and without
export const approvedNote = (viewer, skips) => [viewer.standsInFor ? `Standing in for ${viewer.standsInFor.name} as comms manager.` : '', skips.length ? `It went ahead without ${namesWithRoles(skips)}.` : ''].filter(Boolean).join(' ');

// Step 1, the lead's approval, hands the issue to the comms manager: nothing is published or sent. Step 2, theirs, does
// both. instead: they know someone who normally approves it has not (steps.js skips). note: from the lead to them.
export async function approve(ctx, id, viewer, { email = 'now', at = '', rev = '', instead = false, note = '' } = {}) {
  const L = await load(ctx, id);
  const may = L ? await rightsOn(ctx, viewer, L) : null;
  if (!may?.approve) return { status: 403, error: may?.isLead ? LATER : NO_APPROVE };
  if (!L.draft) return { status: 400, error: 'There is no draft of this issue waiting for approval.' };
  if (rev && rev !== L.draft._rev) return { status: 409, conflict: true, error: 'It has changed since you opened it, so nothing was published or sent. Read it again, then approve it.' };
  const rec = ensureRecord(L, viewer);
  if (!WAITING.includes(stateOf({ ...L, rec }))) return { status: 400, error: 'This issue is not waiting for approval.' };
  const x = issueOf(L);
  const stops = checks(x, {}).filter((c) => c.level === 'stop');
  if (stops.length) return { status: 400, error: `Fix this first: ${stops[0].text}` };
  if (may.skips.length && instead !== true) return { status: 400, skips: true, error: `${namesWithRoles(may.skips)} ${may.skips.length > 1 ? 'have' : 'has'} not approved it. Say that it should go ahead without them.` };
  if (!may.publishes) {
    rec.status = 'review';
    rec.leadApproved = { by: viewer.email, name: viewer.name || '', at: ctx.now };
    const text = clean(note, 1000);
    log(rec, viewer, 'leadok', [text, `Sent to ${namesWithRoles(may.S.final)} for the final approval.`].filter(Boolean).join(' '), ctx.now);
    await ctx.store.putRecord(rec);
    const sent = await tellAbout(ctx, L, viewer, may.S.final, finalEmail, { note: text });
    return { status: 200, ok: true, passed: true, to: may.S.final.map((p) => p.name), sent };
  }
  if (!['now', 'schedule', 'none'].includes(email)) return { status: 400, error: 'Choose when the email goes.' };
  if (email !== 'none' && !L.campaign) return { status: 400, error: 'There is no email draft in Brevo for this issue. Approve it for the website only.' };
  if (email !== 'none' && L.campaign.status !== 'draft') return { status: 400, error: `The email in Brevo is already ${L.campaign.status}.` };
  if (email === 'schedule') {
    const t = new Date(at).getTime();
    if (!t || t < new Date(ctx.now).getTime() + 10 * 60000) return { status: 400, error: 'Choose a time at least 10 minutes from now.' };
    at = new Date(t).toISOString();
  }
  rec.status = 'approved';
  rec.approvedBy = viewer.email;
  rec.approvedName = viewer.name || '';
  rec.approvedAt = ctx.now;
  rec.email = email;
  if (may.S.leadDone && !may.isLead) rec.approvedLead = may.S.leadDone.name || may.S.leadDone.by; else delete rec.approvedLead;
  delete rec.leadApproved;
  log(rec, viewer, 'approved', approvedNote(viewer, may.skips), ctx.now);
  const p = await ctx.store.publish(id);
  if (p.error) return { status: 400, error: p.error };
  rec.websitePublishedAt = ctx.now;
  log(rec, viewer, 'published', 'Published the page on the website. It shows once the website has rebuilt, in a few minutes.', ctx.now);
  let warning = '';
  if (email !== 'none') {
    try { await sendOrSchedule(ctx, L, rec, viewer, email, at); } catch (err) {
      rec.emailError = String(err.message || err).slice(0, 300);
      warning = `The page is published, but the email did not go: ${rec.emailError}. Try again from this page.`;
      log(rec, viewer, 'email-failed', rec.emailError, ctx.now);
    }
  }
  // the page now lives at its published id; the issue as approved is kept
  rec.issueJson = rec.issueJson || JSON.stringify(x);
  await ctx.store.putRecord(rec);
  // the lead, and anyone it went ahead without
  const hear = [...(may.lead ? [may.lead] : []), ...may.skips].filter((p, i, all) => all.findIndex((q) => q.email === p.email) === i);
  await tellAbout(ctx, L, viewer, hear, approvedEmail, { without: may.skips.length ? namesWithRoles(may.skips) : '', email: warning ? 'failed' : email, at });
  return { status: 200, ok: true, warning };
}

// After approval: send or schedule an email that did not go (or was held back), publish a page held back, or stop a schedule
export async function sendLater(ctx, id, viewer, { email = 'now', at = '' } = {}) {
  const L = await load(ctx, id);
  if (!L || !can(viewer.role, 'approve')) return { status: 403, error: NO_FINAL };
  if (!L.campaign) return { status: 400, error: 'There is no email draft in Brevo for this issue.' };
  const rec = ensureRecord(L, viewer);
  if (rec.status !== 'approved') return { status: 400, error: 'Approve the issue first.' };
  if (!['draft', 'suspended'].includes(L.campaign.status)) return { status: 400, error: `The email in Brevo is ${L.campaign.status}.` };
  if (email === 'schedule') {
    const t = new Date(at).getTime();
    if (!t || t < new Date(ctx.now).getTime() + 10 * 60000) return { status: 400, error: 'Choose a time at least 10 minutes from now.' };
    at = new Date(t).toISOString();
  }
  try { await sendOrSchedule(ctx, L, rec, viewer, email === 'schedule' ? 'schedule' : 'now', at); } catch (err) {
    rec.emailError = String(err.message || err).slice(0, 300);
    log(rec, viewer, 'email-failed', rec.emailError, ctx.now);
    await ctx.store.putRecord(rec);
    return { status: 502, error: `The email did not go: ${rec.emailError}` };
  }
  await ctx.store.putRecord(rec);
  return { status: 200, ok: true };
}

export async function unschedule(ctx, id, viewer) {
  const L = await load(ctx, id);
  if (!L || !(await rightsOn(ctx, viewer, L)).reviews) return { status: 403, error: NO_APPROVE };
  if (!L?.campaign || L.campaign.status !== 'queued') return { status: 400, error: 'The email is not scheduled.' };
  const rec = ensureRecord(L, viewer);
  try { await ctx.brevo.setStatus(L.campaign.id, 'draft'); } catch { await ctx.brevo.setStatus(L.campaign.id, 'suspended'); }
  delete rec.emailScheduledAt;
  log(rec, viewer, 'unscheduled', 'Stopped the scheduled email. It has not been sent.', ctx.now);
  await ctx.store.putRecord(rec);
  return { status: 200, ok: true };
}

export async function sendTest(ctx, id, viewer) {
  const L = await load(ctx, id);
  if (!L?.campaign) return { status: 400, error: 'There is no email draft in Brevo for this issue.' };
  try { await ctx.brevo.sendTest(L.campaign.id, [viewer.email]); } catch (err) {
    return { status: 502, error: /contact|exist/i.test(err.message) ? `Brevo sends tests only to addresses it knows as contacts. Add ${viewer.email} in Brevo (Contacts), then try again.` : `Brevo did not send the test: ${err.message}` };
  }
  return { status: 200, ok: true, to: viewer.email };
}

// ---- Photos ----
const PHOTO_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
// a publication's logo may also be an SVG (media coverage)
const LOGO_TYPES = { ...PHOTO_TYPES, 'image/svg+xml': 'svg' };
// Netlify takes request bodies up to 6 MB, and a picture travels as base64 (a third larger), so 4 MB is the most
export const PHOTO_MAX = 4 * 1024 * 1024;
export async function uploadPhoto(ctx, viewer, { bytes, type, name, logo = false }) {
  if (!can(viewer.role, 'write')) return { status: 403, error: 'Your role can read and comment, but not add pictures.' };
  const ext = (logo ? LOGO_TYPES : PHOTO_TYPES)[String(type || '').split(';')[0].trim()];
  if (!ext) return { status: 400, error: logo ? 'Use an SVG, PNG, JPEG or WebP file for the logo.' : 'Use a JPEG, PNG or WebP picture.' };
  if (!bytes || !bytes.byteLength) return { status: 400, error: 'The picture is empty.' };
  if (bytes.byteLength > PHOTO_MAX) return { status: 413, error: 'The picture is too large: keep it under 4 MB.' };
  const base = String(name || 'newsletter-photo').replace(/\.[a-z0-9]+$/i, '').replace(/[^\w-]+/g, '-').slice(0, 60) || 'newsletter-photo';
  const a = await ctx.store.uploadImage(bytes, { filename: `${base}.${ext}`, contentType: type });
  return { status: 200, ok: true, photo: { asset: a._id, url: a.url, w: a.w, h: a.h } };
}
export async function photoLibrary(ctx) {
  const list = (await ctx.store.photos()) || [];
  return list.map((p) => ({ asset: p._id, url: p.url, alt: p.description || '', credit: p.creditLine || '', w: p.w, h: p.h, newsletter: !!p.newsletter }));
}

// ---- Leads: one issue's, and each newsletter's ----
export async function setIssueLead(ctx, id, viewer, { person }) {
  if (!can(viewer.role, 'approve')) return { status: 403, error: 'Only a comms manager or an owner can change who leads an issue.' };
  const L = await load(ctx, id);
  if (!L) return { status: 404, error: 'This issue was not found.' };
  const rec = ensureRecord(L, viewer);
  const waiting = WAITING.includes(stateOf({ ...L, rec }));
  if (stateOf({ ...L, rec }) === 'sent') return { status: 400, error: 'This issue has gone out, so its lead stays as it was.' };
  const pid = String(person || '');
  const people = await peopleOf(ctx);
  if (pid && !people.some((p) => p.id === pid)) return { status: 400, error: 'Choose someone from the Open Republic team.' };
  if ((rec.lead || '') === pid) return { status: 200, ok: true, unchanged: true };
  if (pid) rec.lead = pid; else delete rec.lead;
  const lead = await leadOf(ctx, L.meta.area, rec);
  const signed = await resign(ctx, L, rec);
  log(rec, viewer, 'lead', (pid ? `Made ${lead?.name || pid} the lead for this issue.` : `This issue is led by the newsletter's lead again${lead ? `, ${lead.name}` : ''}.`)
    + (signed ? ` The email and the page are now signed by ${lead.name}, and the email comes from them.` : ''), ctx.now);
  await ctx.store.putRecord(rec);
  // it is theirs to approve first now
  if (waiting && L.draft && lead) await tellAbout(ctx, L, viewer, [lead], handedEmail);
  return { status: 200, ok: true, signed };
}
// The practices with their leads (and newsletters, for the four that have one), for the Team page
export async function leadsList(ctx) {
  const team = await teamOf(ctx);
  const ids = practiceLeadIds(team.doc);
  const people = await peopleOf(ctx);
  return {
    practices: PRACTICES.map((pr) => {
      const p = people.find((x) => x.id === ids[pr.key]) || null;
      const m = p ? team.members.find((x) => x.email === p.email) : null;
      const area = PRACTICE_AREA[pr.key];
      return {
        practice: pr.key, name: pr.title, person: p, access: m ? ROLES[m.role].name : '',
        newsletter: area ? { area, name: AREAS[area].name, colour: AREAS[area].colour, day: AREAS[area].dayName } : null,
      };
    }),
    people,
  };
}
// Owners choose who leads a practice: they approve what is written for it and lead its newsletter. Kept in comms.team
// as practiceLeads and, for a practice with a newsletter, in leads too, which the weekly newsletter tasks read.
export async function setPracticeLead(ctx, viewer, { practice, area, person: chosen }) {
  if (!can(viewer.role, 'people')) return { status: 403, error: 'Only owners can choose who leads each practice.' };
  const pr = practice || AREA_PRACTICE[area];
  if (!(pr in DEFAULT_PRACTICE_LEADS)) return { status: 400, error: 'Choose a practice.' };
  const pid = String(chosen || '');
  const people = await peopleOf(ctx);
  if (pid && !people.some((p) => p.id === pid)) return { status: 400, error: 'Choose someone from the Open Republic team.' };
  const { doc } = await teamOf(ctx);
  const practiceLeads = (doc.practiceLeads || []).filter((l) => l && l.practice !== pr);
  practiceLeads.push({ _key: key(), practice: pr, person: pid, setBy: viewer.email, setAt: ctx.now });
  const nl = PRACTICE_AREA[pr];
  const leads = (doc.leads || []).filter((l) => l && l.area !== nl);
  if (nl) leads.push({ _key: key(), area: nl, person: pid, setBy: viewer.email, setAt: ctx.now });
  await ctx.store.putTeam({ ...doc, practiceLeads, leads });
  // the issues of this practice's newsletter still waiting, unless one has its own lead, are now signed by the new lead
  const person = people.find((p) => p.id === pid) || null;
  let resigned = 0;
  if (nl) {
    for (const n of await ctx.store.newsletters()) {
      const meta = parseId(n.id);
      if (!meta || meta.area !== nl || !n.draft) continue;
      const L = await load(ctx, n.id);
      if (!L) continue;
      const rec = ensureRecord(L, viewer);
      if (rec.lead) continue;
      if (await resign(ctx, L, rec)) {
        log(rec, viewer, 'lead', `${person ? person.name : 'Nobody'} now leads ${AREAS[nl].name}, so this issue is signed by them and the email comes from them.`, ctx.now);
        await ctx.store.putRecord(rec);
        resigned++;
      }
    }
  }
  return { status: 200, ok: true, person, resigned };
}
export const setNewsletterLead = (ctx, viewer, { area, person }) => setPracticeLead(ctx, viewer, { area, person });

// ---- People ----
export async function teamList(ctx) {
  const { members } = await teamOf(ctx);
  const people = await peopleOf(ctx);
  return members.map((m) => ({ email: m.email, name: m.name || people.find((p) => p.email === m.email)?.name || '', role: m.role, roleName: ROLES[m.role]?.name || m.role, addedAt: m.addedAt || '', addedBy: m.addedBy || '', lastSignIn: m.lastSignIn || '', fixed: ctx.owners.includes(m.email),
    ...(m.standsInFor ? { standsInFor: m.standsInFor } : {}), ...(m.away ? { away: m.away } : {}) }));
}
export async function changeTeam(ctx, viewer, { op, email, name, role }) {
  if (!can(viewer.role, 'people')) return { status: 403, error: 'Only owners can change who has access.' };
  const addr = String(email || '').trim().toLowerCase();
  if (!validEmail(addr)) return { status: 400, error: 'Enter a valid email address.' };
  const { doc } = await teamOf(ctx);
  const members = [...(doc.members || [])];
  const i = members.findIndex((m) => m.email?.toLowerCase() === addr);
  if (ctx.owners.includes(addr) && op !== 'add') return { status: 400, error: `${addr} is a permanent owner (set in Netlify as COMMS_OWNERS).` };
  if (op === 'add') {
    if (!ROLES[role]) return { status: 400, error: 'Choose a role.' };
    if (i > -1 || ctx.owners.includes(addr)) return { status: 400, error: `${addr} already has access.` };
    members.push({ _key: key(), email: addr, name: clean(name, 120), role, addedBy: viewer.email, addedAt: ctx.now });
  } else if (op === 'role') {
    if (i < 0) return { status: 404, error: 'That person does not have access.' };
    if (!ROLES[role]) return { status: 400, error: 'Choose a role.' };
    members[i] = { ...members[i], role };
  } else if (op === 'remove') {
    if (i < 0) return { status: 404, error: 'That person does not have access.' };
    if (addr === viewer.email) return { status: 400, error: 'You cannot remove yourself.' };
    members.splice(i, 1);
  } else return { status: 400, error: 'Unknown change' };
  // standing in ends when the comms manager or their stand-in goes, or the comms manager gets another role
  const left = (doc.standIns || []).filter((s) => !(op === 'remove' && s.person === addr) && !(s.manager === addr && (op === 'remove' || (op === 'role' && role !== 'approver'))));
  await ctx.store.putTeam({ ...doc, members, ...(doc.standIns ? { standIns: left } : {}) });
  // someone who leads a practice is told so in their invitation
  const lead = op === 'add' ? (await peopleOf(ctx)).find((p) => p.email === addr)?.id : '';
  const leads = lead ? PRACTICES.filter((p) => practiceLeadIds(doc)[p.key] === lead).map((p) => p.title) : [];
  return { status: 200, ok: true, added: op === 'add' ? addr : '', leads };
}
export async function touchSignIn(ctx, email) {
  const { doc } = await teamOf(ctx);
  const members = [...(doc.members || [])];
  const i = members.findIndex((m) => m.email?.toLowerCase() === email);
  if (i > -1) members[i] = { ...members[i], lastSignIn: ctx.now };
  else members.push({ _key: key(), email, name: '', role: 'owner', addedBy: 'COMMS_OWNERS', addedAt: ctx.now, lastSignIn: ctx.now });
  await ctx.store.putTeam({ ...doc, members });
}

// ---- Comms' emails: sign-in, invitations, and "ready for you to approve" ----
export function card(lines, button, link, foot) {
  const html = `<div style="background:#F4F8FB;padding:32px 16px;font-family:Montserrat,Arial,Helvetica,sans-serif">
<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:540px;margin:0 auto;background:#ffffff;border-top:4px solid #1A97D4;width:100%">
<tr><td style="background:#092847;padding:20px 28px;color:#ffffff;font-size:18px;font-weight:700">Comms <span style="color:#C9D6E3;font-weight:400;font-size:14px">&nbsp;Open Republic</span></td></tr>
<tr><td style="padding:28px;color:#404041;font-size:16px;line-height:1.55">
${lines.map((l) => `<p style="margin:0 0 16px">${esc(l)}</p>`).join('')}
<p style="margin:0 0 24px"><a href="${esc(link)}" style="display:inline-block;background:#092847;color:#ffffff;text-decoration:none;font-weight:700;padding:14px 22px">${esc(button)}</a></p>
${foot ? `<p style="margin:0 0 8px;font-size:14px;color:#4F5B66">${esc(foot)}</p>` : ''}
</td></tr></table></div>`;
  return { html, text: `${lines.join('\n\n')}\n\n${button}: ${link}${foot ? '\n\n' + foot : ''}` };
}
export const signInEmail = (link, minutes) => ({ subject: 'Your sign-in link for Open Republic Comms', ...card(['Here is your link to sign in to Open Republic Comms.'], 'Sign in to Comms', link, `The link works for ${minutes} minutes. If you did not ask for it, you can ignore this email.`) });
export const inviteEmail = (link, { by, role, leads = [] }) => ({
  subject: `${by} gave you access to Open Republic Comms`,
  ...card([`${by} added you to Open Republic Comms, where we write what goes on our website, and approve it and the newsletters before they go out.`,
    `You are ${aRole(role)}, so you can ${ROLES[role].you}.`,
    ...(leads.length ? [`You lead ${leads.join(' and ')}: what is written for ${leads.length > 1 ? 'them' : 'it'} comes to you to approve first, and we email you when something is waiting.`] : [])],
    'Sign in to Comms', link, 'The link works for 7 days. After that, sign in with your email address on the Comms page. A short guide is there too, under Guide.'),
});
// New issues, to whoever approves them first: the lead (yours), or the comms manager when there is no lead who can sign in
export function readyEmail(rows, origin) {
  const one = rows.length === 1 ? rows[0] : null;
  const next = (r) => (r.stage === 'lead' && !r.final.some((p) => p.email === r.lead?.email) ? r.final : []);
  const led = (r) => (r.yours ? ' You lead it.' : r.lead ? ` ${r.lead.name} leads it but cannot sign in to Comms yet, so it comes straight to you.` : '');
  const after = one && next(one).length ? [`When you approve it, it goes to ${namesWithRoles(next(one), 'or')} for the final approval, and then it is published and sent.`]
    : rows.some((r) => next(r).length) ? ['When you approve one, it goes to the comms manager for the final approval, and then it is published and sent.'] : [];
  const lines = one
    ? [`${one.name}, issue ${one.issue} (${one.period}), is ready for you to approve: "${one.title}".${led(one)}`]
    : [`${rows.length} newsletter issues are ready for you to approve:`, ...rows.map((r) => `${r.name}, issue ${r.issue} (${r.period}): ${r.title}.${led(r)}`)];
  lines.push(...after, 'Nothing is published or emailed until it has the final approval in Comms.');
  const why = rows.every((r) => r.yours) ? 'You get this email because you lead this newsletter in Open Republic Comms.' : 'You get this email because you give the final approval in Open Republic Comms.';
  return { subject: one ? `To approve: ${one.name}, ${one.period}` : `${rows.length} newsletters to approve`, ...card(lines, one ? 'Review it in Comms' : 'Review them in Comms', one ? `${origin}/comms/#/item/${one.id}` : `${origin}/comms/`, why) };
}
const issueLink = (origin, id) => `${origin}/comms/#/item/${id}`;
const LEAD_FOOT = 'You get this email because you lead this newsletter in Open Republic Comms.';
// The lead has approved an issue: to the comms manager
const finalEmail = ({ id, name, title, by, note }, origin) => ({ subject: `For final approval: ${name}`, ...card([
  `${by} approved ${name}: “${title}”. It now needs your final approval.`, ...(note ? [`Their note: ${note}`] : []),
  'Approving it publishes the page and sends or schedules the email. Until then nothing goes out.'],
'Review it in Comms', issueLink(origin, id), 'You get this email because you give the final approval in Open Republic Comms.') });
// To the lead: changes asked for, a change after they approved it, and the final approval
const changesEmail = ({ id, name, by, note }, origin) => ({ subject: `Changes asked for: ${name}`, ...card([
  `${by} asked for changes to ${name}:`, note, 'Make the changes in Comms, then approve it again.'], 'Open it in Comms', issueLink(origin, id), LEAD_FOOT) });
const commentEmail = ({ id, name, title, by, note }, origin) => ({ subject: `Comment on ${name}`, ...card([`${by} commented on ${name}: “${title}”.`, note],
  'Open it in Comms', issueLink(origin, id), 'You get this email because you lead or approve this newsletter in Open Republic Comms, or commented on it.') });
const againEmail = ({ id, name, by }, origin) => ({ subject: `To approve again: ${name}`, ...card([
  `${by} changed ${name} after you approved it, so it is back with you to approve.`], 'Review it in Comms', issueLink(origin, id), LEAD_FOOT) });
const handedEmail = ({ id, name, title, by }, origin) => ({ subject: `To approve: ${name}`, ...card([
  `${by} made you the lead of ${name}: “${title}”. It is yours to approve first, and it is signed by you.`], 'Review it in Comms', issueLink(origin, id), LEAD_FOOT) });
const approvedEmail = ({ id, name, title, by, without, email, at }, origin) => ({ subject: `Published: ${name}`, ...card([
  `${by} gave ${name} the final approval: “${title}”.`, ...(without ? [`It went ahead without ${without}.`] : []),
  `The page will be on the website in a few minutes. ${{ now: 'The email has gone to its subscribers.', schedule: `The email goes ${at ? kenyaTime(at) : 'later'} (Kenya time).`, none: 'The email has not been sent yet.', failed: 'The email did not go: it can be tried again from its page.' }[email]}`],
'See it in Comms', issueLink(origin, id), 'You get this email because you approve this newsletter in Open Republic Comms.') });

// The hourly run: tells whoever approves them first about issues that arrived since the last run (once per issue)
export async function runDigest(ctx) {
  const { waiting } = await listItems(ctx, null);
  const recs = await ctx.store.records();
  const recOf = new Map((recs || []).map((r) => [r.doc, r]));
  const fresh = waiting.filter((r) => r.state === 'review' && !recOf.get(r.id)?.notifiedAt);
  if (!fresh.length) return { sent: 0 };
  // each issue goes to its lead; to the comms manager when it has no lead who can sign in
  const team = await teamOf(ctx);
  const byEmail = new Map();
  for (const r of fresh) {
    for (const m of team.members) {
      if (!r.asked.some((p) => p.email === m.email)) continue;
      const lead = r.lead?.email === m.email;
      if (!byEmail.has(m.email)) byEmail.set(m.email, { m, rows: [] });
      byEmail.get(m.email).rows.push({ ...r, yours: lead });
    }
  }
  let sent = 0;
  for (const { m, rows } of byEmail.values()) {
    const r = await ctx.send({ to: { email: m.email, name: m.name || undefined }, ...readyEmail(rows, ctx.origin) });
    if (r.ok) sent++;
  }
  for (const r of fresh) {
    const rec = { doc: r.id, kind: 'newsletter', status: 'review', history: [], ...(recOf.get(r.id) || {}), notifiedAt: ctx.now };
    await ctx.store.putRecord(rec);
  }
  return { sent, issues: fresh.length };
}
