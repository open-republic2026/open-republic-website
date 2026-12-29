// Open Republic Comms: blogs, research, news, podcasts, events and media coverage, besides the newsletters (Toch,
// 29 December 2026: "set up that comms newsletter comms page to include all the variants of insights that we have
// laid out, so that we can control everything from there").
//
// How a piece goes out: someone with the writer role or above writes it (a Sanity draft, drafts.<id>), names its
// authors (several, from the people on the website) and the practice it speaks to, and sends it for review. The
// practice's lead approves it, which publishes the page; if the lead is one of its authors or away, a comms manager
// or an owner approves it. Nobody approves a piece they wrote or are named on (Toch: "one person writes a blog, but
// another person has to review it and be the practice lead for where that blog is speaking to").
//
// Each piece has a record next to the newsletters' (comms.<id>, kind "piece") with its state, who wrote it and what
// happened. Pieces written in the Sanity Studio show here too, as drafts with no writer.
import { teamOf, peopleOf, practiceLeadIds, can, clean, log, card, kenyaDate } from './comms-core.mjs';
import { AREA_KEYS } from '../../src/lib/comms/newsletter.js';
import {
  PIECE_KINDS, INSIGHT_PIECE_KINDS, isPieceId, newPieceId, kindOf, docToPiece, cleanPiece, pieceFields, pieceChecks, pagePreview,
  PRACTICE_NAME, slugify, pieceProblems, whoApproves, listWith, FILE_RE,
} from '../../src/lib/comms/pieces.js';

export { isPieceId };
export const PIECE_STATE_TEXT = {
  writing: 'Draft', review: 'Waiting for approval', changes: 'Changes asked for', aside: 'Set aside', published: 'On the website', hidden: 'Hidden on the website',
};
export const FILE_MAX = Math.floor(5.5 * 1024 * 1024);
const NO_APPROVE = 'Only the lead of its practice, a comms manager or an owner can approve it, and never one of its authors.';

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
  const A = whoApproves({ ...x, writer: rec?.writer, wrote: rec?.wrote }, { people, members: team.members, leads: practiceLeadIds(team.doc) });
  const mine = !!viewer && A.authorEmails.has(viewer.email);
  const isLead = !!viewer && !!A.lead && A.lead.email === viewer.email;
  return {
    ...A, team, people,
    may: viewer ? { mine, isLead, edit: mine || isLead || can(viewer.role, 'edit'), approve: !mine && (isLead || can(viewer.role, 'approve')) } : null,
  };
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
  const A = whoApproves({ kind, authors: doc.authors || [], practice: doc.practice, writer: rec?.writer, wrote: rec?.wrote }, { people, members: team.members, leads: practiceLeadIds(team.doc) });
  const mine = !!viewer && A.authorEmails.has(viewer.email);
  return {
    type: 'piece', id, kind, kindName: PIECE_KINDS[kind].name, title: (kind === 'mention' ? doc.headline : doc.title) || '', outlet: doc.outlet || '',
    summary: doc.summary || '', date: doc.date || '', practice: doc.practice || '', practiceName: PRACTICE_NAME[doc.practice] || '',
    state, stateText: PIECE_STATE_TEXT[state], live: !!published, hasDraft: !!draft, changesToLive: !!published && !!draft,
    authors: authors.map((p) => ({ name: p.name, photo: p.photo, you: !!viewer && p.email === viewer.email })), writer: rec?.writerName || rec?.writer || '', startedByYou: !!viewer && rec?.writer === viewer.email,
    lead: A.lead ? { name: A.lead.name, photo: A.lead.photo, author: A.leadIsAuthor, access: A.leadCanSignIn } : null,
    // for you: it waits for you to approve it (the lead; the comms managers and owners when the lead cannot), or it came
    // back to you, one of those who wrote it, with changes to make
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
    waiting: [...n.waiting, ...p.waiting].sort(by),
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
  const lead = A.lead ? { id: A.lead.id, name: A.lead.name, title: A.lead.title, photo: A.lead.photo, access: A.leadCanSignIn, author: A.leadIsAuthor, you: m.isLead } : null;
  return {
    type: 'piece', id, kind: x.kind, kindName: PIECE_KINDS[x.kind].name, site: PIECE_KINDS[x.kind].site,
    title: (x.kind === 'mention' ? x.headline : x.title) || '', state, stateText: PIECE_STATE_TEXT[state],
    rev: revOf(L), live, hasDraft: !!L.draft, changesToLive: live && !!L.draft,
    piece: x, page: pagePreview(x, A.people), checks: list, history: [...(rec.history || [])].reverse(),
    writer: rec.writer ? { email: rec.writer, name: rec.writerName || '' } : null,
    approvedBy: rec.approvedName || rec.approvedBy || '', approvedAt: rec.approvedAt || '',
    url: x.kind === 'mention' ? x.url : x.slug ? `/insights/${x.slug}/` : '',
    approval: { practice: x.practice, practiceName: PRACTICE_NAME[x.practice] || '', lead, backups: A.backups.map(({ name, role }) => ({ name, role })), nobody: A.nobody, asked: A.asked.map(({ name, role, email }) => ({ name, role, you: email === viewer.email })) },
    yours: m.mine,
    allow: {
      edit: m.edit && state !== 'aside',
      submit: m.edit && ['writing', 'changes'].includes(state) && !stop,
      submitBlocked: m.edit && ['writing', 'changes'].includes(state) && stop,
      approve: m.approve && state === 'review' && !stop,
      approveBlocked: m.approve && state === 'review' && stop,
      changes: state === 'review' && (m.approve || can(viewer.role, 'edit')),
      aside: working && (m.approve || can(viewer.role, 'approve')),
      restore: state === 'aside' && (m.approve || m.mine || can(viewer.role, 'approve')),
      delete: !live && !!L.draft && m.edit,
      discard: live && !!L.draft && m.edit,
      unpublish: live && !L.draft && (can(viewer.role, 'approve') || m.isLead),
      comment: can(viewer.role, 'comment'),
    },
  };
}

// ---- Writing ----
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
  if (!L.draft) {
    rec.status = 'writing';
    log(rec, viewer, 'edited', `Started changes to the page on the website (the ${listWith(parts, 'and')}). The website keeps the published version until the changes are approved.`, ctx.now);
  } else log(rec, viewer, 'edited', `Changed the ${listWith(parts, 'and')}.`, ctx.now);
  // a change of practice or authors while it waits can hand it to someone who has not heard of it
  let to = [];
  if (state === 'review') {
    const B = await approvalOf(ctx, x, rec, viewer, A.team);
    to = B.asked.filter((p) => !A.asked.some((q) => q.email === p.email) && p.email !== viewer.email);
    if (to.length) log(rec, viewer, 'submitted', `It now goes to ${listWith(to.map((p) => p.name), 'and')} to approve.`, ctx.now);
  }
  await ctx.store.putRecord(rec);
  await askToApprove(ctx, to, { id, x, viewer, live: !!L.published });
  return { status: 200, ok: true, parts, to: to.map((p) => p.name), rev: revOf(await ctx.store.piece(id)) };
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
  // the practice lead gets it; when they wrote it or cannot sign in, the comms managers and owners do
  log(rec, viewer, 'submitted', [clean(note, 1000), `Sent to ${listWith(A.asked.map((p) => p.name), 'and')} to approve.`].filter(Boolean).join(' '), ctx.now);
  await ctx.store.putRecord(rec);
  const sent = await askToApprove(ctx, A.asked, { id, x, viewer, live, note: clean(note, 1000) });
  return { status: 200, ok: true, to: A.asked.map((r) => r.name), sent };
}

// Email the people a piece now waits for
async function askToApprove(ctx, to, { id, x, viewer, live, note = '' }) {
  let sent = 0;
  for (const r of to) {
    const mail = reviewEmail({ id, title: titleOf(x), kind: x.kind, by: viewer.name || viewer.email, note, practice: PRACTICE_NAME[x.practice] || '', asLead: r.role === 'practice lead', live }, ctx.origin);
    const ok = await ctx.send({ to: { email: r.email, name: r.name }, ...mail }).catch(() => ({ ok: false }));
    if (ok.ok) sent++;
  }
  return sent;
}

// rev: the version the person read before approving. today: date the page the day it goes up, not the day it was started.
export async function approvePiece(ctx, id, viewer, { rev = '', today = false } = {}) {
  const L = await loadPiece(ctx, id);
  if (!L) return { status: 404, error: 'This was not found.' };
  const x = await pieceOf(ctx, L);
  const A = await approvalOf(ctx, x, L.rec, viewer);
  if (!A.may.approve) return { status: 403, error: NO_APPROVE };
  if (pieceState(L) !== 'review') return { status: 400, error: L.draft ? 'It is not waiting for approval: its authors send it for review first.' : 'It is already on the website.' };
  if (rev && rev !== revOf(L)) return { status: 409, conflict: true, error: 'It has changed since you opened it, so it was not published. Read it again, then approve it.' };
  const slugTaken = x.kind !== 'mention' && !L.published && x.slug ? await ctx.store.slugTaken(x.slug, id) : false;
  const stops = pieceChecks(x, { slugTaken, nobody: A.nobody }).filter((c) => c.level === 'stop');
  if (stops.length) return { status: 400, error: `Do this first: ${stops[0].text}` };
  const day = kenyaDate(ctx.now);
  const redate = today === true && x.kind !== 'mention' && !L.published && x.date !== day;
  if (redate) await ctx.store.patchDraft(id, { date: day });
  if (x.kind === 'mention' && L.draft.show === false) await ctx.store.patchDraft(id, { show: true });
  const p = await ctx.store.publish(id);
  if (p.error) return { status: 400, error: p.error };
  const rec = loadRec(L);
  rec.status = 'approved';
  rec.approvedBy = viewer.email;
  rec.approvedName = viewer.name || '';
  rec.approvedAt = ctx.now;
  log(rec, viewer, 'approved', '', ctx.now);
  log(rec, viewer, 'published', x.kind === 'mention' ? 'Put it on the website: it shows in News and insights once the website has rebuilt, in a few minutes.' : `Published the page on the website${redate ? ', dated today' : ''}. It shows once the website has rebuilt, in a few minutes.`, ctx.now);
  await ctx.store.putRecord(rec);
  await tellAuthors(ctx, A, viewer, approvedEmail({ id, title: titleOf(x), by: viewer.name || viewer.email, url: x.kind === 'mention' ? '' : `${ctx.origin}/insights/${x.slug}/` }, ctx.origin));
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
    const hear = new Set([...A.authorEmails, ...said, ...(state === 'review' ? A.asked.map((p) => p.email) : [])]);
    tell = () => tellMembers(ctx, A, viewer, hear, commentEmail(about, ctx.origin));
  } else if (what === 'changes') {
    if (!(A.may.approve || can(viewer.role, 'edit'))) return { status: 403, error: 'Only someone who reviews it can ask for changes.' };
    if (state !== 'review') return { status: 400, error: 'It is not waiting for approval.' };
    if (!text) return { status: 400, error: 'Say what should change.' };
    rec.status = 'changes';
    log(rec, viewer, 'changes', text, ctx.now);
    tell = () => tellAuthors(ctx, A, viewer, changesEmail(about, ctx.origin));
  } else if (what === 'aside') {
    if (!(A.may.approve || can(viewer.role, 'approve'))) return { status: 403, error: 'Only someone who approves it can set it aside.' };
    if (!['writing', 'review', 'changes'].includes(state)) return { status: 400, error: 'Only a draft can be set aside.' };
    rec.status = 'aside';
    log(rec, viewer, 'aside', text, ctx.now);
    tell = () => tellAuthors(ctx, A, viewer, asideEmail(about, ctx.origin));
  } else if (what === 'restore') {
    if (!(A.may.approve || A.may.mine || can(viewer.role, 'approve'))) return { status: 403, error: 'Only its authors or someone who approves it can bring it back.' };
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
  const A = await approvalOf(ctx, await pieceOf(ctx, L), L.rec, viewer);
  if (!(can(viewer.role, 'approve') || A.may.isLead)) return { status: 403, error: 'Only the lead of its practice, a comms manager or an owner can take it off the website.' };
  // Sanity keeps a page that another page points to (as "Read next", for example)
  const r = await ctx.store.unpublish(id).catch((err) => { if (/409|references?/i.test(err.message)) return { error: 'Another page on the website points to it, so it cannot be taken off yet. Take that link out in the Sanity Studio first.' }; throw err; });
  if (r.error) return { status: 400, error: r.error };
  const rec = loadRec(L);
  rec.status = 'writing';
  log(rec, viewer, 'unpublished', 'Took it off the website. It is a draft again, in Drafts, and goes back up once it is approved.', ctx.now);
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
export function reviewEmail({ id, title, kind, by, note, practice, asLead, live }, origin) {
  const lines = [
    live ? `${by} changed a page on the website, and the changes wait for you to approve them: “${title}”.` : `${by} sent ${PIECE_KINDS[kind].one} for you to approve: “${title}”.`,
    ...(note ? [`Their note: ${note}`] : []),
    asLead ? `It speaks to ${practice}, which you lead, so it comes to you.`
      : practice ? `It speaks to ${practice}. It comes to you, as a comms manager or owner, because the practice's lead wrote it or cannot sign in to Comms yet.`
        : 'No practice was chosen for it, so it comes to the comms managers and owners.',
    live ? 'The website keeps the page as it is until the changes are approved.' : 'It is not on the website until it is approved.',
  ];
  return { subject: `To approve: ${title}`, ...card(lines, 'Review it in Comms', linkTo(origin, id), 'You get this email because you approve in Open Republic Comms.') };
}
const AUTHOR_FOOT = 'You get this email because you wrote it, or are named as one of its authors, in Open Republic Comms.';
export function changesEmail({ id, title, by, note }, origin) {
  return { subject: `Changes asked for: ${title}`, ...card([`${by} asked for changes to “${title}”:`, note, 'Make the changes in Comms, then send it for review again.'], 'Open it in Comms', linkTo(origin, id), AUTHOR_FOOT) };
}
export function commentEmail({ id, title, by, note }, origin) {
  return { subject: `Comment on: ${title}`, ...card([`${by} commented on “${title}”:`, note], 'Open it in Comms', linkTo(origin, id), 'You get this email because you wrote it, approve it or commented on it in Open Republic Comms.') };
}
export function asideEmail({ id, title, by, note }, origin) {
  return { subject: `Set aside: ${title}`, ...card([`${by} set “${title}” aside, so it will not be published for now.`, ...(note ? [`Their note: ${note}`] : []), 'Nothing is lost. You can bring it back from its page.'], 'Open it in Comms', linkTo(origin, id), AUTHOR_FOOT) };
}
export function approvedEmail({ id, title, by, url }, origin) {
  return { subject: `Approved: ${title}`, ...card([`${by} approved “${title}”.`, url ? `It will be on the website in a few minutes: ${url}` : 'It will show in News and insights in a few minutes.'], 'See it in Comms', linkTo(origin, id), AUTHOR_FOOT) };
}
