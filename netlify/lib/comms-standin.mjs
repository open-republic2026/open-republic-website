// Open Republic Comms: who stands in for the comms manager while they are away (Toch, 29 December 2026: "if the comms
// manager is away - the comms manager can designate or the owner can redesignate that role").
//
// The comms manager names someone with access to Comms, with a first day and, if they know it, a last one; an owner can
// do it for them, or choose someone else. On those days everything goes to the stand-in for the final approval, and
// they can do what a comms manager can (steps.js, viewerOf). It does not let them choose another stand-in. It is kept in
// comms.team as standIns: { manager, person, from, until, by, byName, at, told }. Days are Kenya's, as elsewhere in Comms.
import { teamOf, viewerOf, listItems, can, clean, key, card, kenyaDate } from './comms-core.mjs';
import { listAll } from './comms-pieces.mjs';
import { standInNow, standInOver, dayText, untilText } from '../../src/lib/comms/steps.js';

const nameOf = (m) => m?.name || m?.email || '';
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const isDay = (d) => DAY.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const lower = (s) => clean(s, 254).toLowerCase();
const overlap = (a, b) => (!a.until || a.until >= b.from) && (!b.until || b.until >= a.from);

// For the Team page: those that have started or will, and today's date
export async function standInList(ctx) {
  const { doc, members } = await teamOf(ctx);
  const today = kenyaDate(ctx.now);
  const find = (e) => members.find((m) => m.email === e);
  return {
    today,
    standIns: (doc.standIns || []).filter((s) => !standInOver(s, today) && find(s.manager)?.role === 'approver' && find(s.person))
      .map((s) => ({ manager: s.manager, person: s.person, name: nameOf(find(s.person)), from: s.from, until: s.until || '', now: standInNow(s, today), byName: s.byName || s.by, at: s.at })),
  };
}

export async function setStandIn(ctx, viewer, { manager, person, from, until, end } = {}) {
  const { doc, members } = await teamOf(ctx);
  const day = kenyaDate(ctx.now);
  const M = members.find((m) => m.email === lower(manager) && m.role === 'approver');
  const own = !!M && M.email === viewer.email;
  if (!own && !can(viewer.role, 'people')) return { status: 403, error: 'Only the comms manager or an owner can choose who stands in.' };
  if (!M) return { status: 400, error: 'Choose the comms manager who is away.' };
  const list = (doc.standIns || []).filter((s) => !standInOver(s, day));
  const prev = list.find((s) => s.manager === M.email) || null;
  const others = list.filter((s) => s !== prev);
  const was = prev && members.find((m) => m.email === prev.person);
  const me = nameOf(viewer);

  if (end === true) {
    if (!prev) return { status: 400, error: `Nobody stands in for ${nameOf(M)}.` };
    await ctx.store.putTeam({ ...doc, standIns: others });
    const started = standInNow(prev, day);
    if (was) await tell(ctx, viewer, was, overEmail({ manager: nameOf(M), by: me, started }, ctx.origin));
    await tell(ctx, viewer, M, backEmail({ person: nameOf(was), by: me, started, rows: started ? await waitingFor(ctx, M.email) : [] }, ctx.origin));
    return { status: 200, ok: true, ended: true };
  }

  const P = members.find((m) => m.email === lower(person));
  if (!P || P === M) return { status: 400, error: 'Choose someone else who can sign in to Comms.' };
  const next = { from: clean(from, 10) || day, until: clean(until, 10) };
  if (!isDay(next.from) || (next.until && !isDay(next.until))) return { status: 400, error: 'Choose the days from the calendar.' };
  if (next.from < day && next.from !== prev?.from) return { status: 400, error: 'The first day cannot be in the past.' };
  if (next.until && next.until < (next.from > day ? next.from : day)) return { status: 400, error: `The last day cannot be before ${next.from > day ? 'the first' : 'today'}.` };
  if (others.some((s) => s.manager === P.email && overlap(s, next))) return { status: 400, error: `${nameOf(P)} is away on some of those days too. Choose someone else.` };
  const same = prev?.person === P.email;
  if (same && prev.from === next.from && (prev.until || '') === next.until) return { status: 200, ok: true, unchanged: true };
  const now = standInNow(next, day);
  await ctx.store.putTeam({ ...doc, standIns: [...others, { _key: key(), manager: M.email, person: P.email, ...next, by: viewer.email, byName: viewer.name || '', at: ctx.now, told: now ? ctx.now : '' }] });

  // the stand-in, whoever they take over from, the comms manager when an owner chose, and the owners when they did not
  const about = { manager: nameOf(M), person: nameOf(P), by: me, own, ...next, now, changed: same };
  await tell(ctx, viewer, P, standInEmail({ ...about, rows: now ? await waitingFor(ctx, P.email) : [] }, ctx.origin));
  if (was && !same) await tell(ctx, viewer, was, overEmail({ manager: nameOf(M), by: me, started: standInNow(prev, day), instead: nameOf(P) }, ctx.origin));
  if (!own) await tell(ctx, viewer, M, awayEmail(about, ctx.origin));
  else for (const o of members) if (o.role === 'owner' && o !== P) await tell(ctx, viewer, o, ownerEmail(about, ctx.origin));
  return { status: 200, ok: true, now, name: nameOf(P) };
}

// The hourly run: tells a stand-in on the day they start, and both on the day after the last one
export async function runStandIns(ctx) {
  const { doc, members } = await teamOf(ctx);
  const all = doc.standIns || [];
  if (!all.length) return 0;
  const day = kenyaDate(ctx.now);
  const find = (e) => members.find((m) => m.email === e);
  const over = all.filter((s) => standInOver(s, day));
  const starts = all.filter((s) => standInNow(s, day) && !s.told);
  if (!over.length && !starts.length) return 0;
  await ctx.store.putTeam({ ...doc, standIns: all.filter((s) => !over.includes(s)).map((s) => (starts.includes(s) ? { ...s, told: ctx.now } : s)) });
  for (const s of over) {
    const [M, P] = [find(s.manager), find(s.person)];
    // someone else may have been named from today
    if (P) await tell(ctx, null, P, overEmail({ manager: nameOf(M) || s.manager, started: true }, ctx.origin));
    if (M?.role === 'approver' && !M.away) await tell(ctx, null, M, backEmail({ person: nameOf(P), started: true, rows: await waitingFor(ctx, M.email) }, ctx.origin));
  }
  for (const s of starts) {
    const [M, P] = [find(s.manager), find(s.person)];
    if (M?.role === 'approver' && P) await tell(ctx, null, P, standInEmail({ manager: nameOf(M), by: s.byName || s.by, own: s.by === s.manager, from: s.from, until: s.until, now: true, starts: true, rows: await waitingFor(ctx, P.email) }, ctx.origin));
  }
  return over.length + starts.length;
}

// What waits for someone to approve now
async function waitingFor(ctx, email) {
  const { members } = await teamOf(ctx);
  const { waiting } = await listAll(ctx, viewerOf(members.find((m) => m.email === email)), listItems);
  return waiting.filter((r) => r.forYou).map((r) => (r.type === 'newsletter' ? `${r.name}, issue ${r.issue}: ${r.title}` : `${r.kindName}: ${r.title || '(no title yet)'}`));
}
const tell = (ctx, viewer, m, mail) => (viewer && m.email === viewer.email ? null : ctx.send({ to: { email: m.email, name: m.name || undefined }, ...mail }).catch(() => null));

// ---- The emails ----
const teamLink = (origin) => `${origin}/comms/#/team`;
const waits = (rows) => (rows.length ? [`${rows.length === 1 ? 'This is' : 'These are'} waiting for you now:`, ...rows.slice(0, 8), ...(rows.length > 8 ? [`And ${rows.length - 8} more.`] : [])] : []);
const days = ({ from, until, now }) => `from ${now ? 'today' : dayText(from)}${untilText(until)}`;
const standInEmail = ({ manager, by, own, from, until, now, changed, starts, rows }, origin) => ({
  subject: starts ? `From today you stand in for ${manager}` : changed ? `New days: you stand in for ${manager}` : `You stand in for ${manager} in Open Republic Comms`,
  ...card([
    starts ? `From today${untilText(until)} you stand in for ${manager} as comms manager.`
      : changed ? `${by} changed the days. You stand in ${own ? 'for them' : `for ${manager}`} as comms manager ${days({ from, until, now })}.`
        : `${by} asked you to stand in ${own ? 'for them' : `for ${manager}`} as comms manager ${days({ from, until, now })}.`,
    'On those days everything comes to you for the final approval, once the practice lead has approved it. Read it, change it or ask for changes. When you approve it, it is published, and a newsletter is sent.',
    ...waits(rows)],
  'Open Comms', `${origin}/comms/`, 'If you cannot do it, tell the comms manager or an owner, who can choose someone else on the Team page.'),
});
const awayEmail = ({ person, by, from, until, now }, origin) => ({ subject: `${person} stands in for you in Open Republic Comms`, ...card([
  `${by} asked ${person} to stand in for you as comms manager ${days({ from, until, now })}. On those days, what needs the final approval goes to them, and not to you.`,
  'If you are back sooner, end it on the Team page.'], 'Open the Team page', teamLink(origin), 'You get this email because you are the comms manager in Open Republic Comms.') });
const ownerEmail = ({ manager, person, from, until, now }, origin) => ({ subject: `${person} stands in for ${manager}`, ...card([
  `${manager} asked ${person} to stand in as comms manager ${days({ from, until, now })}. On those days, ${person} gives everything the final approval.`,
  'You can choose someone else on the Team page.'], 'Open the Team page', teamLink(origin), 'You get this email because you are an owner of Open Republic Comms.') });
const overEmail = ({ manager, by, started, instead }, origin) => ({ subject: `You no longer stand in for ${manager}`, ...card([
  instead ? `${by} asked ${instead} to stand in for ${manager} as comms manager, so you ${started ? 'no longer do' : 'do not need to'}.`
    : started ? `${manager} is the comms manager again${by && by !== manager ? `, as ${by} set on the Team page` : ''}. What needs the final approval goes to them now.` : `You do not need to stand in for ${manager} after all.`,
  ...(started ? ['Thank you for standing in.'] : [])], 'Open Comms', `${origin}/comms/`, '') });
const backEmail = ({ person, by, started, rows }, origin) => ({ subject: started ? 'You are the comms manager again' : `${person || 'Your stand-in'} no longer stands in for you`, ...card([
  started ? `${person || 'Your stand-in'} no longer stands in for you${by ? `: ${by} ended it` : ''}. What needs the final approval comes to you again.` : `${by} took ${person || 'your stand-in'} off as your stand-in, so what needs the final approval keeps coming to you.`,
  ...waits(rows)], 'Open Comms', `${origin}/comms/`, 'You get this email because you are the comms manager in Open Republic Comms.') });
