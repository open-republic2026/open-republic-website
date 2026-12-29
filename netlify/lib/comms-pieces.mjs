// Open Republic Comms: blogs, research, news, podcasts, events and media coverage, besides the newsletters (Toch,
// 29 December 2026: "set up that comms newsletter comms page to include all the variants of insights that we have
// laid out, so that we can control everything from there").
//
// How a piece goes out: someone with the writer role or above writes it (a Sanity draft, drafts.<id>), names its
// authors (several, from the people on the website) and the practice it speaks to, and sends it for review. It needs two
// approvals (src/lib/comms/steps.js; Toch, 29 December 2026): the practice's lead approves it first, then the comms
// manager gives the final approval, which publishes the page. Each can change it or ask for changes. When its authors
// change it after the lead approved it, or the comms manager asks for changes, it goes through the lead again; a change
// the comms manager makes does not.
//
// Each piece has a record next to the newsletters' (comms.<id>, kind "piece") with its state, who wrote it and what
// happened. Pieces written in the Sanity Studio show here too, as drafts with no writer.
import { teamOf, peopleOf, practiceLeadIds, can, clean, log, card, kenyaDate, approvedNote } from './comms-core.mjs';
import { AREA_KEYS } from '../../src/lib/comms/newsletter.js';
import {
  PIECE_KINDS, INSIGHT_PIECE_KINDS, isPieceId, newPieceId, kindOf, docToPiece, cleanPiece, pieceFields, pieceChecks, pagePreview,
  PRACTICE_NAME, slugify, pieceProblems, whoApproves, pieceApproval, listWith, FILE_RE,
} from '../../src/lib/comms/pieces.js';
import { approvalRights, stageText, namesWithRoles } from '../../src/lib/comms/steps.js';

export { isPieceId };
export const PIECE_STATE_TEXT = {
  writing: 'Draft', review: 'Waiting for approval', changes: 'Changes asked for', aside: 'Set aside', published: 'On the website', hidden: 'Hidden on the website',
};
export const FILE_MAX = Math.floor(5.5 * 1024 * 1024);
const NO_APPROVE = 'It is not yours to approve at this step: the lead of its practice approves it first, then a comms manager. Nobody approves their own writing on their own.';

// The state of a piece, from its draft, its page and its record
export function pieceState({ draft, published, rec }) {
  if (draft) {
    if (rec?.status === 'aside') return 'aside';
    if (rec?.status === 'review') return 'review';
    if (rec?.status === 'changes') return 'changes';
    return 'writing';
  }
  if (published) return published._type === 'mediaMention' && published.show === false ? 'hidden' : 'published';
  return 'gone';
}

const loadRec = (L) => ({ doc: L.id, kind: 'piece', type: (L.draft || L.published)._type, status: 'writing', history: [], ...(L.rec || {}) });
const titleOf = (x) => (x.kind === 'mention' ? x.headline : x.title);
// The version being worked on: the draft's, else the page's. The browser sends back the one it read, so nobody saves over
// someone else's changes, or approves words they have not seen, without knowing.
const revOf = (L) => (L.draft || L.published)?._rev || '';

// Who wrote it, who approves it (pieces.js whoApproves), and what the viewer may do with it
async function approvalOf(ctx, x, rec, viewer, team) {
  team = team || await teamOf(ctx);
  const people = await peopleOf(ctx);
  const A = whoApproves({ ...x, writer: rec?.writer, wrote: rec?.wrote, leadApproved: rec?.leadApproved }, { people, members: team.members, leads: practiceLeadIds(team.doc) });
  if (!viewer) return { ...A, team, people, may: null };
  const R = approvalRights(A, viewer);
  // reviews: may ask for changes, set it aside and bring it back, whichever step it is at
  return { ...A, team, people, may: { ...R, edit: R.mine || R.isLead || can(viewer.role, 'edit'), reviews: !R.mine && (R.isLead || can(viewer.role, 'approve')) } };
}

async function loadPiece(ctx, id) {
  if (!isPieceId(id)) return null;
  const [P, rec] = await Promise.all([ctx.store.piece(id), ctx.store.record(id)]);
  const doc = P.draft || P.published;
  if (!doc || !['insight', 'mediaMention'].includes(doc._type) || doc.kind === 'newsletter') return null;
  const iref = doc.image?.asset?._ref || doc.logo?.asset?._ref;
  const fref = doc.file?.asset?._ref;
  const [image, file] = await Promise.all([
    iref ? ctx.store.asset(iref).catch(() => null) : null,
    fref && ctx.store.fileAsset ? ctx.store.fileAsset(fref).catch(() => null) : null,
  ]);
  return { ...P, rec, image, file };
}
const pieceOf = async (ctx, L) => {
  const doc = L.draft || L.published;
  const people = (await peopleOf(ctx)).map((p) => p.id);
  return cleanPiece(docToPiece(doc, { image: L.image, file: L.file, logo: L.image }), kindOf(doc), { people });
};

// ---- The lists ----
function pieceRow({ id, draft, published, rec }, people, team, viewer) {
  const doc = draft || published;
  const kind = kindOf(doc);
  const state = pieceState({ draft, published, rec });
  const byId = (pid) => people.find((p) => p.id === pid);
  const authors = (kind === 'mention' ? [] : doc.authors || []).map(byId).filter(Boolean);
  const A = whoApproves({ kind, authors: doc.authors || [], practice: doc.practice, writer: rec?.writer, wrote: rec?.wrote, leadApproved: rec?.leadApproved }, { people, members: team.members, leads: practiceLeadIds(team.doc) });
  const mine = !!viewer && A.authorEmails.has(viewer.email);
  return {
    type: 'piece', id, kind, kindName: PIECE_KINDS[kind].name, title: (kind === 'mention' ? doc.headline : doc.title) || '', outlet: doc.outlet || '',
    summary: doc.summary || '', date: doc.date || '', practice: doc.practice || '', practiceName: PRACTICE_NAME[doc.practice] || '',
    state, stateText: state === 'review' ? stageText(A) : PIECE_STATE_TEXT[state], stage: A.stage, live: !!published, hasDraft: !!draft, changesToLive: !!published && !!draft,
    authors: authors.map((p) => ({ name: p.name, photo: p.photo, you: !!viewer && p.email === viewer.email })), writer: rec?.writerName || rec?.writer || '', startedByYou: !!viewer && rec?.writer === viewer.email,
    lead: A.lead ? { name: A.lead.name, photo: A.lead.photo, author: A.leadIsAuthor, access: A.leadCanSignIn } : null,
    leadDone: state === 'review' ? A.leadDone?.name || '' : '',
    // for you: it waits for you to approve it (the lead, then the comms manager), or it came back to you, one of those
    // who wrote it, with changes to make
    yours: mine, forYou: !!viewer && ((state === 'review' && A.asked.some((p) => p.email === viewer.email)) || (state === 'changes' && mine)),
    comments: (rec?.history || []).filter((h) => h.what === 'comment').length,
    updatedAt: rec?.updatedAt || doc._updatedAt || '', submittedAt: rec?.submittedAt || '',
  };
}

export async function listPieces(ctx, viewer) {
  const [all, recs, team, people] = await Promise.all([ctx.store.pieces ? ctx.store.pieces() : [], ctx.store.records(), teamOf(ctx), peopleOf(ctx)]);
  const recOf = new Map((recs || []).map((r) => [r.doc, r]));
  const rows = (all || []).filter((P) => isPieceId(P.id)).map((P) => pieceRow({ ...P, rec: recOf.get(P.id) }, people, team, viewer));
  return {
    waiting: rows.filter((r) => r.state === 'review'),
    drafts: rows.filter((r) => ['writing', 'changes'].includes(r.state)),
    done: rows.filter((r) => ['published', 'hidden'].includes(r.state)),
    aside: rows.filter((r) => r.state === 'aside'),
  };
}

// Newsletters and pieces together, newest first
export async function listAll(ctx, viewer, listNewsletters) {
  const [n, p] = await Promise.all([listNewsletters(ctx, viewer), listPieces(ctx, viewer)]);
  // a newsletter issue by the week it covers (and the newsletters in their order); a piece by its date
  const at = (r) => (r.type === 'newsletter' ? `${r.week_start || r.date || ''}|${9 - AREA_KEYS.indexOf(r.area)}` : `${r.date || ''}|${r.updatedAt || ''}`);
  const by = (a, b) => (at(a) < at(b) ? 1 : at(a) > at(b) ? -1 : 0);
  // drafts: those that came back to the viewer with changes to make, then the last worked on
  const byUpdate = (a, b) => (a.forYou !== b.forYou ? (a.forYou ? -1 : 1) : String(a.updatedAt) < String(b.updatedAt) ? 1 : -1);
  return {
    // what waits for the viewer comes first
    waiting: [...n.waiting, ...p.waiting].sort((a, b) => b.forYou - a.forYou || by(a, b)),
    drafts: p.drafts.sort(byUpdate),
    done: [...n.done, ...p.done].sort(by),
    aside: [...n.aside, ...p.aside].sort(by),
  };
}

// ---- One piece ----
export async function pieceDetail(ctx, id, viewer) {
  const L = await loadPiece(ctx, id);
  if (!L) return null;
  const x = await pieceOf(ctx, L);
  const A = await approvalOf(ctx, x, L.rec, viewer);
  const state = pieceState(L);
  const live = !!L.published;
  const slugTaken = x.kind !== 'mention' && !live && x.slug ? await ctx.store.slugTaken(x.slug, id).catch(() => false) : false;
  const list = pieceChecks(x, { slugTaken, nobody: A.nobody, today: live ? '' : kenyaDate(ctx.now) });
  const stop = list.some((c) => c.level === 'stop');
  const working = ['writing', 'review', 'changes'].includes(state);
  const m = A.may;
  const rec = L.rec || {};
  return {
    type: 'piece', id, kind: x.kind, kindName: PIECE_KINDS[x.kind].name, site: PIECE_KINDS[x.kind].site,
    title: (x.kind === 'mention' ? x.headline : x.title) || '', state, stateText: state === 'review' ? stageText(A) : PIECE_STATE_TEXT[state],
    rev: revOf(L), live, hasDraft: !!L.draft, changesToLive: live && !!L.draft,
    piece: x, page: pagePreview(x, A.people), checks: list, history: [...(rec.history || [])].reverse(),
    writer: rec.writer ? { email: rec.writer, name: rec.writerName || '' } : null,
    approvedBy: listWith([rec.approvedLead, rec.approvedName || rec.approvedBy].filter(Boolean), 'and'), approvedAt: rec.approvedAt || '',
    url: x.kind === 'mention' ? x.url : x.slug ? `/insights/${x.slug}/` : '',
    approval: pieceApproval(A, x.practice, viewer),
    wrote: rec.wrote || [], yours: m.mine,
    // the lead has approved it, and a change by this person would send it back to them
    undoes: undoes(A, m, viewer),
    allow: {
      edit: m.edit && state !== 'aside',
      submit: m.edit && ['writing', 'changes'].includes(state) && !stop,
      submitBlocked: m.edit && ['writing', 'changes'].includes(state) && stop,
      approve: m.approve && state === 'review' && !stop,
      approveBlocked: m.approve && state === 'review' && stop,
      changes: state === 'review' && (m.reviews || can(viewer.role, 'edit')),
      aside: working && (m.reviews || can(viewer.role, 'approve')),
      restore: state === 'aside' && (m.reviews || m.mine || can(viewer.role, 'approve')),
      delete: !live && !!L.draft && m.edit,
      discard: live && !!L.draft && m.edit,
      unpublish: live && !L.draft && can(viewer.role, 'approve'),
      comment: can(viewer.role, 'comment'),
    },
  };
}

// ---- Writing ----
// The lead approved the words they read. A change by the lead, or by whoever gives the final approval, keeps that; one by
// its authors or an editor does not (nor does another practice).
const undoes = (A, m, viewer) => !!A.leadDone && !(m.isLead || (can(viewer.role, 'approve') && !m.mine));
// What changed, in a few words for the activity list
function changedParts(p, q) {
  const parts = [];
  const same = (k) => JSON.stringify(p[k] ?? '') === JSON.stringify(q[k] ?? '');
  const names = { title: 'title', headline: 'headline', outlet: 'publication', url: 'link', summary: 'summary', date: 'date', body: 'article', keyPoints: 'key points', authors: 'authors', people: 'specialists', practice: 'practice', countries: 'countries', photo: 'photo', logo: 'logo', file: 'report PDF', externalUrl: 'link elsewhere', slug: 'web address', label: 'label', kind: 'type', episode: 'episode', duration: 'length', guests: 'guests', listenLinks: 'listening links', eventDate: 'event date', eventWhen: 'event day', eventTime: 'time', eventWhere: 'place', eventFormat: 'format' };
  for (const [k, n] of Object.entries(names)) if (k in q && !same(k)) parts.push(n);
  return parts;
}

// The web address: the one written, else one made from the title; a new page cannot take another page's address
async function slugFor(ctx, id, x, input, live) {
  if (live) return { slug: live };
  const typed = slugify(input?.slug);
  if (typed) return (await ctx.store.slugTaken(typed, id)) ? { error: `Another page already uses /insights/${typed}/. Choose another web address.` } : { slug: typed };
  const base = slugify(x.title);
  if (!base) return { error: 'Add a title first.' };
  for (let n = 1; n < 50; n++) {
    const s = n === 1 ? base : `${base}-${n}`;
    if (!(await ctx.store.slugTaken(s, id))) return { slug: s };
  }
  return { slug: `${base}-${Date.now().toString(36)}` };
}

// A new photo, logo or report must be in the website's library, or Sanity would refuse the page
async function checkAssets(ctx, x, before) {
  const pic = x.kind === 'mention' ? x.logo : x.photo;
  const old = before ? (x.kind === 'mention' ? before.logo : before.photo) : null;
  if (pic && pic.asset !== old?.asset) {
    const a = await ctx.store.asset(pic.asset).catch(() => null);
    if (!a) return `That ${x.kind === 'mention' ? 'logo' : 'photo'} is not in the website's picture library. Choose it again or upload it.`;
    if (a.url) pic.url = a.url;
  }
  if (x.file && x.file.asset !== before?.file?.asset) {
    const f = await ctx.store.fileAsset(x.file.asset).catch(() => null);
    if (!f) return 'That report is not in the website\'s file library. Upload it again.';
    if (f.url) x.file.url = f.url;
  }
  return '';
}
// The website shows the photo's description and credit from the picture itself, so they are kept there too
async function keepPhotoWords(ctx, x, before) {
  const ph = x.kind === 'mention' ? null : x.photo;
  if (ph && (ph.asset !== before?.photo?.asset || ph.alt !== before?.photo?.alt || ph.credit !== before?.photo?.credit)) {
    await ctx.store.patchAsset(ph.asset, { description: ph.alt, creditLine: ph.credit }).catch(() => null);
  }
}

export async function createPiece(ctx, viewer, { kind, piece }) {
  if (!can(viewer.role, 'write')) return { status: 403, error: 'Your role can read and comment. An owner can make you a writer.' };
  if (!PIECE_KINDS[kind]) return { status: 400, error: 'Choose what you are writing.' };
  const people = (await peopleOf(ctx)).map((p) => p.id);
  const x = cleanPiece(piece || {}, kind, { people });
  if (kind === 'mention' ? !x.headline : !x.title) return { status: 400, error: kind === 'mention' ? 'Add the headline first.' : 'Add a title first.' };
  if (pieceProblems(x).length) return { status: 400, error: pieceProblems(x)[0] };
  const id = newPieceId(kind);
  if (kind !== 'mention') {
    const s = await slugFor(ctx, id, x, piece, '');
    if (s.error) return { status: 400, error: s.error };
    x.slug = s.slug;
  }
  const bad = await checkAssets(ctx, x, null);
  if (bad) return { status: 400, error: bad };
  const { set } = pieceFields(x);
  const doc = { _id: id, _type: PIECE_KINDS[kind].type, ...set, ...(kind === 'mention' ? { show: true } : {}) };
  await ctx.store.putDraft(doc);
  await keepPhotoWords(ctx, x, null);
  const rec = { doc: id, kind: 'piece', type: doc._type, status: 'writing', writer: viewer.email, writerName: viewer.name || '', createdAt: ctx.now, history: [] };
  log(rec, viewer, 'created', `Started this ${PIECE_KINDS[kind].noun}.`, ctx.now);
  await ctx.store.putRecord(rec);
  return { status: 200, ok: true, id, rev: revOf(await ctx.store.piece(id)) };
}

// rev: the version the person opened. When someone else has saved since, nothing is saved and the answer says who, so
// they can look first; over: true saves theirs anyway.
export async function savePiece(ctx, id, viewer, { piece, rev = '', over = false }) {
  const L = await loadPiece(ctx, id);
  if (!L) return { status: 404, error: 'This was not found.' };
  const before = await pieceOf(ctx, L);
  const A = await approvalOf(ctx, before, L.rec, viewer);
  if (!A.may.edit) return { status: 403, error: 'Only its authors, the lead of its practice and editors can change it.' };
  const state = pieceState(L);
  if (state === 'aside') return { status: 400, error: 'It is set aside. Bring it back first.' };
  if (rev && rev !== revOf(L) && !over) {
    const last = (L.rec?.history || []).filter((h) => ['edited', 'published', 'discarded', 'unpublished'].includes(h.what)).at(-1);
    const own = last?.by === viewer.email;
    const by = last && !own ? last.name || last.by : '';
    return { status: 409, conflict: true, by, own, at: last?.at || '', error: own ? 'You saved another version since you opened this one, so nothing was saved yet.' : `${by || 'Someone'} changed it while you were writing, so nothing was saved yet.` };
  }
  const base = L.draft || L.published;
  let kind = kindOf(base);
  if (piece?.kind && piece.kind !== kind && kind !== 'mention' && INSIGHT_PIECE_KINDS.includes(piece.kind)) kind = piece.kind;
  const x = cleanPiece(piece || {}, kind, { people: A.people.map((p) => p.id) });
  if (kind === 'mention' ? !x.headline : !x.title) return { status: 400, error: kind === 'mention' ? 'The headline cannot be empty.' : 'The title cannot be empty.' };
  if (pieceProblems(x).length) return { status: 400, error: pieceProblems(x)[0] };
  if (kind !== 'mention') {
    const s = await slugFor(ctx, id, x, piece, L.published?.slug?.current || '');
    if (s.error) return { status: 400, error: s.error };
    x.slug = s.slug;
  }
  const bad = await checkAssets(ctx, x, before);
  if (bad) return { status: 400, error: bad };
  const parts = changedParts(before, x);
  if (!parts.length) return { status: 200, ok: true, unchanged: true, rev: revOf(L) };
  const { set, unset } = pieceFields(x);
  const { _rev, _createdAt, _updatedAt, ...keep } = base;
  const doc = { ...keep, ...set, _id: id };
  for (const k of unset) delete doc[k];
  await ctx.store.putDraft(doc);
  await keepPhotoWords(ctx, x, before);
  const rec = loadRec(L);
  // an author who takes their own name off still wrote it, so they still cannot approve it
  const me = A.people.find((p) => p.email === viewer.email)?.id;
  if (me && before.authors?.includes(me) && !x.authors?.includes(me)) rec.wrote = [...new Set([...(rec.wrote || []), viewer.email])];
  const undone = undoes(A, A.may, viewer);
  if (undone || !L.draft || rec.leadApproved?.practice !== x.practice) delete rec.leadApproved;
  if (!L.draft) {
    rec.status = 'writing';
    log(rec, viewer, 'edited', `Started changes to the page on the website (the ${listWith(parts, 'and')}). The website keeps the published version until the changes are approved.`, ctx.now);
  } else log(rec, viewer, 'edited', `Changed the ${listWith(parts, 'and')}.`, ctx.now);
  // while it waits, that can hand it back to its lead, or to someone who has not heard of it
  let to = [];
  let B = null;
  if (state === 'review') {
    B = await approvalOf(ctx, x, rec, viewer, A.team);
    to = B.asked.filter((p) => !A.asked.some((q) => q.email === p.email) && p.email !== viewer.email);
    if (to.length) log(rec, viewer, 'submitted', `${undone && B.stage === 'lead' ? `${A.leadDone.name} had approved it before this change, so it` : 'It now'} goes ${undone && B.stage === 'lead' ? 'back ' : ''}to ${listWith(to.map((p) => p.name), 'and')} to approve.`, ctx.now);
  }
  await ctx.store.putRecord(rec);
  await askToApprove(ctx, B, to, { id, x, viewer, live: !!L.published, again: undone && B?.stage === 'lead' && B.lead.email === A.leadDone.by });
  return { status: 200, ok: true, parts, to: to.map((p) => p.name), again: undone && !!to.length, rev: revOf(await ctx.store.piece(id)) };
}

// ---- Review and approval ----
export async function submitPiece(ctx, id, viewer, { note } = {}) {
  const L = await loadPiece(ctx, id);
  if (!L) return { status: 404, error: 'This was not found.' };
  const x = await pieceOf(ctx, L);
  const A = await approvalOf(ctx, x, L.rec, viewer);
  if (!A.may.edit) return { status: 403, error: 'Only its authors, the lead of its practice and editors can send it for review.' };
  const state = pieceState(L);
  if (!['writing', 'changes'].includes(state)) return { status: 400, error: state === 'review' ? 'It is already waiting for approval.' : 'There is no draft to send for review.' };
  const live = !!L.published;
  const slugTaken = x.kind !== 'mention' && !live && x.slug ? await ctx.store.slugTaken(x.slug, id) : false;
  const stops = pieceChecks(x, { slugTaken, nobody: A.nobody }).filter((c) => c.level === 'stop');
  if (stops.length) return { status: 400, error: `Do this first: ${stops[0].text}` };
  const rec = loadRec(L);
  rec.status = 'review';
  rec.submittedAt = ctx.now;
  rec.submittedBy = viewer.email;
  delete rec.leadApproved;
  // the practice lead gets it; when there is none, or they wrote it or cannot sign in, the comms manager does
  log(rec, viewer, 'submitted', [clean(note, 1000), `Sent to ${namesWithRoles(A.asked)}.`].filter(Boolean).join(' '), ctx.now);
  await ctx.store.putRecord(rec);
  const sent = await askToApprove(ctx, A, A.asked, { id, x, viewer, live, note: clean(note, 1000) });
  return { status: 200, ok: true, to: A.asked.map((r) => r.name), sent };
}

// Email the people a piece now waits for. A: its approval (approvalOf); again: its lead had approved it before a change
async function askToApprove(ctx, A, to, { id, x, viewer, live, note = '', again = false }) {
  let sent = 0;
  for (const r of to) {
    const about = { id, title: titleOf(x), kind: x.kind, by: viewer.name || viewer.email, note, practice: PRACTICE_NAME[x.practice] || '', live, again };
    const mail = A.stage === 'lead'
      ? leadEmail({ ...about, final: A.final.some((p) => p.email === r.email) ? [] : A.final }, ctx.origin)
      : finalEmail({ ...about, approved: !!A.leadDone && A.leadDone.by === viewer.email, lead: A.lead, leadIsAuthor: A.leadIsAuthor, leadDone: A.leadDone }, ctx.origin);
    const ok = await ctx.send({ to: { email: r.email, name: r.name }, ...mail }).catch(() => ({ ok: false }));
    if (ok.ok) sent++;
  }
  return sent;
}

// Step 1, the lead's approval, hands it to the comms manager; step 2, the final one, publishes it.
// rev: the version the person read before approving. today: date the page the day it goes up, not the day it was started.
// instead: they know someone who normally approves it has not (steps.js skips). note: from the lead to the comms manager.
export async function approvePiece(ctx, id, viewer, { rev = '', today = false, instead = false, note = '' } = {}) {
  const L = await loadPiece(ctx, id);
  if (!L) return { status: 404, error: 'This was not found.' };
  const x = await pieceOf(ctx, L);
  const A = await approvalOf(ctx, x, L.rec, viewer);
  const m = A.may;
  if (!m.approve) return { status: 403, error: NO_APPROVE };
  if (pieceState(L) !== 'review') return { status: 400, error: L.draft ? 'It is not waiting for approval: its authors send it for review first.' : 'It is already on the website.' };
  if (rev && rev !== revOf(L)) return { status: 409, conflict: true, error: `It has changed since you opened it, so it was not ${m.publishes ? 'published' : 'approved'}. Read it again, then approve it.` };
  const slugTaken = x.kind !== 'mention' && !L.published && x.slug ? await ctx.store.slugTaken(x.slug, id) : false;
  const stops = pieceChecks(x, { slugTaken, nobody: A.nobody }).filter((c) => c.level === 'stop');
  if (stops.length) return { status: 400, error: `Do this first: ${stops[0].text}` };
  if (m.skips.length && instead !== true) return { status: 400, skips: true, error: `${namesWithRoles(m.skips)} ${m.skips.length > 1 ? 'have' : 'has'} not approved it. Say that it should go ahead without them.` };
  const rec = loadRec(L);
  if (!m.publishes) {
    rec.leadApproved = { by: viewer.email, name: viewer.name || '', at: ctx.now, practice: x.practice };
    log(rec, viewer, 'leadok', [clean(note, 1000), `Sent to ${namesWithRoles(A.final)} for the final approval.`].filter(Boolean).join(' '), ctx.now);
    await ctx.store.putRecord(rec);
    const B = await approvalOf(ctx, x, rec, viewer, A.team);
    const sent = await askToApprove(ctx, B, B.asked, { id, x, viewer, live: !!L.published, note: clean(note, 1000) });
    const others = new Set([...A.authorEmails].filter((e) => !B.asked.some((p) => p.email === e)));
    await tellMembers(ctx, A, viewer, others, passedEmail({ id, title: titleOf(x), by: viewer.name || viewer.email, to: B.asked, live: !!L.published }, ctx.origin));
    return { status: 200, ok: true, passed: true, to: B.asked.map((p) => p.name), sent };
  }
  const day = kenyaDate(ctx.now);
  const redate = today === true && x.kind !== 'mention' && !L.published && x.date !== day;
  if (redate) await ctx.store.patchDraft(id, { date: day });
  if (x.kind === 'mention' && L.draft.show === false) await ctx.store.patchDraft(id, { show: true });
  const p = await ctx.store.publish(id);
  if (p.error) return { status: 400, error: p.error };
  rec.status = 'approved';
  rec.approvedBy = viewer.email;
  rec.approvedName = viewer.name || '';
  rec.approvedAt = ctx.now;
  if (A.leadDone && A.leadDone.by !== viewer.email) rec.approvedLead = A.leadDone.name || A.leadDone.by; else delete rec.approvedLead;
  delete rec.leadApproved;
  const without = m.skips.length ? `It went ahead without ${namesWithRoles(m.skips)}.` : '';
  log(rec, viewer, 'approved', approvedNote(viewer, m.skips), ctx.now);
  log(rec, viewer, 'published', x.kind === 'mention' ? 'Put it on the website: it shows in News and insights once the website has rebuilt, in a few minutes.' : `Published the page on the website${redate ? ', dated today' : ''}. It shows once the website has rebuilt, in a few minutes.`, ctx.now);
  await ctx.store.putRecord(rec);
  // its authors, the lead who approved it, and anyone it went ahead without
  const hear = new Set([...A.authorEmails, A.leadDone?.by, ...m.skips.map((p) => p.email)].filter(Boolean));
  await tellMembers(ctx, A, viewer, hear, approvedEmail({ id, title: titleOf(x), by: viewer.name || viewer.email, without, url: x.kind === 'mention' ? '' : `${ctx.origin}/insights/${x.slug}/` }, ctx.origin));
  return { status: 200, ok: true };
}

// Tell the people who wrote it (who can sign in), except whoever did this
const tellAuthors = (ctx, A, viewer, email) => tellMembers(ctx, A, viewer, A.authorEmails, email);
async function tellMembers(ctx, A, viewer, emails, email) {
  for (const m of A.team.members) {
    if (!emails.has(m.email) || m.email === viewer.email) continue;
    await ctx.send({ to: { email: m.email, name: m.name || undefined }, ...email }).catch(() => null);
  }
}

export async function notePiece(ctx, id, viewer, { what, note }) {
  const L = await loadPiece(ctx, id);
  if (!L) return { status: 404, error: 'This was not found.' };
  const x = await pieceOf(ctx, L);
  const A = await approvalOf(ctx, x, L.rec, viewer);
  const rec = loadRec(L);
  const state = pieceState(L);
  const text = clean(note, 2000);
  const about = { id, title: titleOf(x), by: viewer.name || viewer.email, note: text };
  let tell = async () => {}; // the emails, once the record is kept
  if (what === 'comment') {
    if (!can(viewer.role, 'comment')) return { status: 403, error: 'Your role cannot comment.' };
    if (!text) return { status: 400, error: 'Write a comment first.' };
    log(rec, viewer, 'comment', text, ctx.now);
    // the authors, the others who have commented on it, and (while it waits) whoever it waits for
    const said = (L.rec?.history || []).filter((h) => ['comment', 'changes'].includes(h.what)).map((h) => h.by);
    const hear = new Set([...A.authorEmails, A.leadDone?.by, ...said, ...(state === 'review' ? A.asked.map((p) => p.email) : [])].filter(Boolean));
    tell = () => tellMembers(ctx, A, viewer, hear, commentEmail(about, ctx.origin));
  } else if (what === 'changes') {
    if (!(A.may.reviews || can(viewer.role, 'edit'))) return { status: 403, error: 'Only someone who reviews it can ask for changes.' };
    if (state !== 'review') return { status: 400, error: 'It is not waiting for approval.' };
    if (!text) return { status: 400, error: 'Say what should change.' };
    // the lead reads it again once its authors have made them
    rec.status = 'changes';
    delete rec.leadApproved;
    log(rec, viewer, 'changes', text, ctx.now);
    tell = async () => {
      await tellAuthors(ctx, A, viewer, changesEmail(about, ctx.origin));
      if (A.leadDone) await tellMembers(ctx, A, viewer, new Set([A.leadDone.by]), changesLeadEmail(about, ctx.origin));
    };
  } else if (what === 'aside') {
    if (!(A.may.reviews || can(viewer.role, 'approve'))) return { status: 403, error: 'Only someone who approves it can set it aside.' };
    if (!['writing', 'review', 'changes'].includes(state)) return { status: 400, error: 'Only a draft can be set aside.' };
    rec.status = 'aside';
    delete rec.leadApproved;
    log(rec, viewer, 'aside', text, ctx.now);
    tell = () => tellMembers(ctx, A, viewer, new Set([...A.authorEmails, A.leadDone?.by].filter(Boolean)), asideEmail(about, ctx.origin));
  } else if (what === 'restore') {
    if (!(A.may.reviews || A.may.mine || can(viewer.role, 'approve'))) return { status: 403, error: 'Only its authors or someone who approves it can bring it back.' };
    if (state !== 'aside') return { status: 400, error: 'It is not set aside.' };
    rec.status = 'writing';
    log(rec, viewer, 'restore', text, ctx.now);
  } else return { status: 400, error: 'Unknown action' };
  await ctx.store.putRecord(rec);
  await tell();
  return { status: 200, ok: true };
}

// A draft that was never published can be deleted; changes to a published page can be thrown away
export async function deletePiece(ctx, id, viewer) {
  const L = await loadPiece(ctx, id);
  if (!L || !L.draft) return { status: 404, error: 'There is no draft to delete.' };
  const A = await approvalOf(ctx, await pieceOf(ctx, L), L.rec, viewer);
  if (!A.may.edit) return { status: 403, error: 'Only its authors, the lead of its practice and editors can delete it.' };
  await ctx.store.deleteDraft(id);
  if (L.published) {
    const rec = loadRec(L);
    rec.status = 'approved';
    log(rec, viewer, 'discarded', 'Threw away the changes. The website keeps the page as it was.', ctx.now);
    await ctx.store.putRecord(rec);
    return { status: 200, ok: true, kept: true };
  }
  if (L.rec) await ctx.store.deleteRecord(id).catch(() => null);
  return { status: 200, ok: true, deleted: true };
}

export async function unpublishPiece(ctx, id, viewer) {
  const L = await loadPiece(ctx, id);
  if (!L || !L.published) return { status: 404, error: 'It is not on the website.' };
  if (L.draft) return { status: 400, error: 'It has changes waiting. Approve or throw them away first.' };
  if (!can(viewer.role, 'approve')) return { status: 403, error: 'Only a comms manager or an owner can take it off the website.' };
  // Sanity keeps a page that another page points to (as "Read next", for example)
  const r = await ctx.store.unpublish(id).catch((err) => { if (/409|references?/i.test(err.message)) return { error: 'Another page on the website points to it, so it cannot be taken off yet. Take that link out in the Sanity Studio first.' }; throw err; });
  if (r.error) return { status: 400, error: r.error };
  const rec = loadRec(L);
  rec.status = 'writing';
  log(rec, viewer, 'unpublished', 'Took it off the website. It is a draft again, in Drafts, and goes back up once it is approved again.', ctx.now);
  await ctx.store.putRecord(rec);
  return { status: 200, ok: true };
}

// A report (PDF) into the website's file library
export async function uploadReport(ctx, viewer, { bytes, type, name }) {
  if (!can(viewer.role, 'write')) return { status: 403, error: 'Your role can read and comment, but not add files.' };
  if (String(type || '').split(';')[0].trim() !== 'application/pdf') return { status: 400, error: 'Use a PDF.' };
  if (!bytes || !bytes.byteLength) return { status: 400, error: 'The file is empty.' };
  if (bytes.byteLength > FILE_MAX) return { status: 413, error: 'The PDF is too large: keep it under 5.5 MB (save it as a smaller PDF, for example "reduced size" in Acrobat or Word).' };
  if (String.fromCharCode(...bytes.subarray(0, 5)) !== '%PDF-') return { status: 400, error: 'That file is not a PDF.' };
  const base = String(name || 'report').replace(/\.pdf$/i, '').replace(/[^\w-]+/g, '-').slice(0, 80) || 'report';
  const f = await ctx.store.uploadFile(bytes, { filename: `${base}.pdf`, contentType: 'application/pdf' });
  if (!FILE_RE.test(f._id)) return { status: 502, error: 'The file library did not take the PDF.' };
  return { status: 200, ok: true, file: { asset: f._id, url: f.url, name: f.name || `${base}.pdf`, size: f.size } };
}

// ---- Emails ----
const linkTo = (origin, id) => `${origin}/comms/#/item/${id}`;
// Step 1: to the lead of its practice. final: who gives the final approval after them; none when they do that too
export function leadEmail({ id, title, kind, by, note, practice, final, live, again }, origin) {
  const lines = [
    again ? `${by} changed “${title}” after you approved it, so it is back with you to approve.`
      : live ? `${by} changed a page on the website, and the changes wait for you to approve them: “${title}”.` : `${by} sent ${PIECE_KINDS[kind].one} for you to approve: “${title}”.`,
    ...(note ? [`Their note: ${note}`] : []),
    `It speaks to ${practice}, which you lead. Read it, change it or ask for changes, and approve it.`,
    final.length ? `It then goes to ${namesWithRoles(final, 'or')} for the final approval, which ${live ? 'puts the changes on the website' : 'publishes it'}.`
      : `You also give the final approval, so approving it ${live ? 'puts the changes on the website' : 'publishes it'}.`,
  ];
  return { subject: `To approve: ${title}`, ...card(lines, 'Review it in Comms', linkTo(origin, id), 'You get this email because you lead this practice in Open Republic Comms.') };
}
// Step 2: to the comms manager. approved: the lead has just approved it (by is the lead)
export function finalEmail({ id, title, kind, by, note, practice, approved, lead, leadIsAuthor, leadDone, live }, origin) {
  const why = leadDone ? `${leadDone.name || leadDone.by} approved it for ${practice}.`
    : !practice ? 'No practice was chosen for it, so it comes straight to you.'
      : !lead ? `It speaks to ${practice}, which has no lead, so it comes straight to you.`
        : `It speaks to ${practice}. ${lead.name} leads that practice ${leadIsAuthor ? 'and wrote it' : 'but cannot sign in to Comms yet'}, so it comes straight to you.`;
  const lines = [
    approved ? `${by} approved “${title}” for ${practice}. It now needs your final approval.`
      : live ? `${by} changed a page on the website, and the changes need your final approval: “${title}”.` : `${by} sent ${PIECE_KINDS[kind].one} for your final approval: “${title}”.`,
    ...(note ? [`Their note: ${note}`] : []),
    ...(approved ? [] : [why]),
    live ? 'Approving it puts the changes on the website. Until then the website keeps the page as it is.' : 'Approving it publishes it. Until then it is not on the website.',
  ];
  return { subject: `For final approval: ${title}`, ...card(lines, 'Review it in Comms', linkTo(origin, id), 'You get this email because you give the final approval in Open Republic Comms.') };
}
const AUTHOR_FOOT = 'You get this email because you wrote it, or are named as one of its authors, in Open Republic Comms.';
const PART_FOOT = 'You get this email because you wrote it or approve it in Open Republic Comms.';
// The lead has approved it: to its authors
export function passedEmail({ id, title, by, to, live }, origin) {
  return { subject: `Approved by ${by}: ${title}`, ...card([`${by} approved “${title}”.`, `It is now with ${namesWithRoles(to, 'or')} for the final approval, which ${live ? 'puts your changes on the website' : 'puts it on the website'}.`], 'See it in Comms', linkTo(origin, id), AUTHOR_FOOT) };
}
export function changesEmail({ id, title, by, note }, origin) {
  return { subject: `Changes asked for: ${title}`, ...card([`${by} asked for changes to “${title}”:`, note, 'Make the changes in Comms, then send it for review again.'], 'Open it in Comms', linkTo(origin, id), AUTHOR_FOOT) };
}
export function commentEmail({ id, title, by, note }, origin) {
  return { subject: `Comment on: ${title}`, ...card([`${by} commented on “${title}”:`, note], 'Open it in Comms', linkTo(origin, id), 'You get this email because you wrote it, approve it or commented on it in Open Republic Comms.') };
}
export function asideEmail({ id, title, by, note }, origin) {
  return { subject: `Set aside: ${title}`, ...card([`${by} set “${title}” aside, so it will not be published for now.`, ...(note ? [`Their note: ${note}`] : []), 'Nothing is lost. You can bring it back from its page.'], 'Open it in Comms', linkTo(origin, id), PART_FOOT) };
}
export function approvedEmail({ id, title, by, url, without }, origin) {
  return { subject: `Published: ${title}`, ...card([`${by} gave “${title}” the final approval.`, ...(without ? [without] : []), url ? `It will be on the website in a few minutes: ${url}` : 'It will show in News and insights in a few minutes.'], 'See it in Comms', linkTo(origin, id), PART_FOOT) };
}
// To the lead who had approved it, when the comms manager asks its authors for changes
export function changesLeadEmail({ id, title, by, note }, origin) {
  return { subject: `Changes asked for: ${title}`, ...card([`${by} asked for changes to “${title}”, which you approved:`, note, 'Its authors make them, and it then comes back to you to approve.'], 'Open it in Comms', linkTo(origin, id), 'You get this email because you lead this practice in Open Republic Comms.') };
}
