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
import { teamOf, peopleOf, practiceLeadIds, can, ROLES, clean, log, card } from './comms-core.mjs';
import { AREA_KEYS } from '../../src/lib/comms/newsletter.js';
import {
  PIECE_KINDS, INSIGHT_PIECE_KINDS, isPieceId, newPieceId, kindOf, docToPiece, cleanPiece, pieceFields, pieceChecks, pagePreview,
  PRACTICE_NAME, slugify, pieceProblems, IMAGE_RE, FILE_RE,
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

const loadRec = (L, viewer) => ({ doc: L.id, kind: 'piece', type: (L.draft || L.published)._type, status: 'writing', history: [], ...(L.rec || {}) });
const firstName = (n) => String(n || '').split(' ')[0];

// Who wrote it, who approves it, and what the viewer may do with it
async function approvalOf(ctx, x, rec, viewer, team) {
  team = team || await teamOf(ctx);
  const people = await peopleOf(ctx);
  const emailOf = (id) => people.find((p) => p.id === id)?.email || '';
  const authorEmails = new Set([...(x.kind === 'mention' ? [] : x.authors.map(emailOf)), rec?.writer || ''].filter(Boolean));
  const leadId = x.practice ? practiceLeadIds(team.doc)[x.practice] : '';
  const lead = leadId ? people.find((p) => p.id === leadId) || null : null;
  const leadMember = lead ? team.members.find((m) => m.email === lead.email) : null;
  const leadIsAuthor = !!lead && authorEmails.has(lead.email);
  const backups = team.members.filter((m) => can(m.role, 'approve') && !authorEmails.has(m.email) && m.email !== lead?.email)
    .map((m) => ({ email: m.email, name: m.name || people.find((p) => p.email === m.email)?.name || m.email, role: ROLES[m.role].name.toLowerCase() }));
  const eligible = [...(lead && !leadIsAuthor && leadMember ? [{ email: lead.email, name: lead.name, role: 'practice lead' }] : []), ...backups];
  const mine = !!viewer && authorEmails.has(viewer.email);
  const isLead = !!viewer && !!lead && lead.email === viewer.email;
  return {
    team, people, authorEmails, lead, leadMember, leadIsAuthor, backups, eligible, nobody: !eligible.length,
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
  const authorEmails = new Set([...authors.map((p) => p.email), rec?.writer || ''].filter(Boolean));
  const leadId = doc.practice ? practiceLeadIds(team.doc)[doc.practice] : '';
  const lead = leadId ? byId(leadId) : null;
  const mine = !!viewer && authorEmails.has(viewer.email);
  const isLead = !!viewer && !!lead && lead.email === viewer.email;
  const mayApprove = !!viewer && !mine && (isLead || can(viewer.role, 'approve'));
  // it waits for the lead; for the comms managers and owners when the lead wrote it, cannot sign in, or there is none
  const leadCan = !!lead && !authorEmails.has(lead.email) && team.members.some((m) => m.email === lead.email);
  return {
    type: 'piece', id, kind, kindName: PIECE_KINDS[kind].name, title: (kind === 'mention' ? doc.headline : doc.title) || '', outlet: doc.outlet || '',
    summary: doc.summary || '', date: doc.date || '', practice: doc.practice || '', practiceName: PRACTICE_NAME[doc.practice] || '',
    state, stateText: PIECE_STATE_TEXT[state], live: !!published, hasDraft: !!draft, changesToLive: !!published && !!draft,
    authors: authors.map((p) => ({ name: p.name, photo: p.photo })), writer: rec?.writerName || rec?.writer || '',
    lead: lead ? { name: lead.name, photo: lead.photo, author: authorEmails.has(lead.email) } : null,
    yours: mine, forYou: state === 'review' && mayApprove && (isLead || !leadCan),
    comments: (rec?.history || []).filter((h) => h.what === 'comment').length,
    updatedAt: rec?.updatedAt || doc._updatedAt || '',
  };
}

export async function listPieces(ctx, viewer) {
  const [all, recs, team, people] = await Promise.all([ctx.store.pieces ? ctx.store.pieces() : [], ctx.store.records(), teamOf(ctx), peopleOf(ctx)]);
  const recOf = new Map((recs || []).map((r) => [r.doc, r]));
  const rows = (all || []).filter((P) => isPieceId(P.id)).map((P) => pieceRow({ ...P, rec: recOf.get(P.id) }, people, team, viewer));
  return {
    waiting: rows.filter((r) => ['review', 'changes'].includes(r.state)),
    drafts: rows.filter((r) => r.state === 'writing'),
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
  const byUpdate = (a, b) => (String(a.updatedAt) < String(b.updatedAt) ? 1 : -1);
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
  const list = pieceChecks(x, { slugTaken, nobody: A.nobody });
  if (A.lead && !A.leadMember && !A.leadIsAuthor) list.push({ level: 'warn', text: `${A.lead.name} leads ${PRACTICE_NAME[x.practice]} but cannot sign in to Comms yet, so a comms manager or an owner approves it. An owner can give ${firstName(A.lead.name)} access on the Team page.` });
  if (!x.practice && x.kind !== 'blog') list.push({ level: 'ok', text: 'No practice chosen, so a comms manager or an owner approves it.' });
  const stop = list.some((c) => c.level === 'stop');
  const working = ['writing', 'review', 'changes'].includes(state);
  const m = A.may;
  const rec = L.rec || {};
  const lead = A.lead ? { id: A.lead.id, name: A.lead.name, title: A.lead.title, photo: A.lead.photo, access: !!A.leadMember, author: A.leadIsAuthor, you: m.isLead } : null;
  return {
    type: 'piece', id, kind: x.kind, kindName: PIECE_KINDS[x.kind].name, site: PIECE_KINDS[x.kind].site,
    title: (x.kind === 'mention' ? x.headline : x.title) || '', state, stateText: PIECE_STATE_TEXT[state],
    live, hasDraft: !!L.draft, changesToLive: live && !!L.draft,
    piece: x, page: pagePreview(x, A.people), checks: list, history: [...(rec.history || [])].reverse(),
    writer: rec.writer ? { email: rec.writer, name: rec.writerName || '' } : null,
    approvedBy: rec.approvedName || rec.approvedBy || '', approvedAt: rec.approvedAt || '',
    url: x.kind === 'mention' ? x.url : x.slug ? `/insights/${x.slug}/` : '',
    approval: { practice: x.practice, practiceName: PRACTICE_NAME[x.practice] || '', lead, backups: A.backups.map(({ name, role }) => ({ name, role })), nobody: A.nobody, eligible: A.eligible.map(({ name, role }) => ({ name, role })) },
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
  log(rec, viewer, 'created', `Started ${PIECE_KINDS[kind].name === 'Media coverage' ? 'this media coverage' : `this ${PIECE_KINDS[kind].name.toLowerCase()}`}.`, ctx.now);
  await ctx.store.putRecord(rec);
  return { status: 200, ok: true, id };
}

export async function savePiece(ctx, id, viewer, { piece }) {
  const L = await loadPiece(ctx, id);
  if (!L) return { status: 404, error: 'This was not found.' };
  const before = await pieceOf(ctx, L);
  const A = await approvalOf(ctx, before, L.rec, viewer);
  if (!A.may.edit) return { status: 403, error: 'Only its authors, the lead of its practice and editors can change it.' };
  const state = pieceState(L);
  if (state === 'aside') return { status: 400, error: 'It is set aside. Bring it back first.' };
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
  if (!parts.length && L.draft) return { status: 200, ok: true, unchanged: true };
  const { set, unset } = pieceFields(x);
  const { _rev, _createdAt, _updatedAt, ...keep } = base;
  const doc = { ...keep, ...set, _id: id };
  for (const k of unset) delete doc[k];
  await ctx.store.putDraft(doc);
  await keepPhotoWords(ctx, x, before);
  const rec = loadRec(L, viewer);
  if (!L.draft) {
    rec.status = 'writing';
    log(rec, viewer, 'edited', `Started changes to the page on the website${parts.length ? ` (the ${parts.join(', ')})` : ''}. The website keeps the published version until the changes are approved.`, ctx.now);
  } else log(rec, viewer, 'edited', `Changed the ${parts.join(', ')}.`, ctx.now);
  await ctx.store.putRecord(rec);
  return { status: 200, ok: true, parts };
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
  if (stops.length) return { status: 400, error: `Fix this first: ${stops[0].text}` };
  const rec = loadRec(L, viewer);
  rec.status = 'review';
  rec.submittedAt = ctx.now;
  rec.submittedBy = viewer.email;
  // the practice lead gets it; when they wrote it or cannot sign in, the comms managers and owners do
  const lead = A.eligible.find((p) => p.role === 'practice lead');
  const recipients = lead ? [lead] : A.eligible;
  const names = recipients.map((p) => p.name);
  const who = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
  log(rec, viewer, 'submitted', [clean(note, 1000), `Sent to ${who} to approve.`].filter(Boolean).join(' '), ctx.now);
  await ctx.store.putRecord(rec);
  const title = x.kind === 'mention' ? x.headline : x.title;
  let sent = 0;
  for (const r of recipients) {
    const ok = await ctx.send({ to: { email: r.email, name: r.name }, ...reviewEmail({ id, title, kind: x.kind, by: viewer.name || viewer.email, note: clean(note, 1000), practice: PRACTICE_NAME[x.practice] || '', asLead: r.role === 'practice lead', live }, ctx.origin) }).catch(() => ({ ok: false }));
    if (ok.ok) sent++;
  }
  return { status: 200, ok: true, to: recipients.map((r) => r.name), sent };
}

export async function approvePiece(ctx, id, viewer) {
  const L = await loadPiece(ctx, id);
  if (!L) return { status: 404, error: 'This was not found.' };
  const x = await pieceOf(ctx, L);
  const A = await approvalOf(ctx, x, L.rec, viewer);
  if (!A.may.approve) return { status: 403, error: NO_APPROVE };
  if (pieceState(L) !== 'review') return { status: 400, error: 'It is not waiting for approval: its authors send it for review first.' };
  const slugTaken = x.kind !== 'mention' && !L.published && x.slug ? await ctx.store.slugTaken(x.slug, id) : false;
  const stops = pieceChecks(x, { slugTaken, nobody: A.nobody }).filter((c) => c.level === 'stop');
  if (stops.length) return { status: 400, error: `Fix this first: ${stops[0].text}` };
  if (x.kind === 'mention' && L.draft.show === false) await ctx.store.putDraft({ ...L.draft, show: true });
  const p = await ctx.store.publish(id);
  if (p.error) return { status: 400, error: p.error };
  const rec = loadRec(L, viewer);
  rec.status = 'approved';
  rec.approvedBy = viewer.email;
  rec.approvedName = viewer.name || '';
  rec.approvedAt = ctx.now;
  log(rec, viewer, 'approved', '', ctx.now);
  log(rec, viewer, 'published', x.kind === 'mention' ? 'Put it on the website: it shows in News and insights once the website has rebuilt, in a few minutes.' : 'Published the page on the website. It shows once the website has rebuilt, in a few minutes.', ctx.now);
  await ctx.store.putRecord(rec);
  await tellAuthors(ctx, A, viewer, approvedEmail({ id, title: x.kind === 'mention' ? x.headline : x.title, by: viewer.name || viewer.email, url: x.kind === 'mention' ? '' : `${ctx.origin}/insights/${x.slug}/` }, ctx.origin));
  return { status: 200, ok: true };
}

// Tell the people who wrote it (who can sign in), except whoever did this
async function tellAuthors(ctx, A, viewer, email) {
  for (const m of A.team.members) {
    if (!A.authorEmails.has(m.email) || m.email === viewer.email) continue;
    await ctx.send({ to: { email: m.email, name: m.name || undefined }, ...email }).catch(() => null);
  }
}

export async function notePiece(ctx, id, viewer, { what, note }) {
  const L = await loadPiece(ctx, id);
  if (!L) return { status: 404, error: 'This was not found.' };
  const x = await pieceOf(ctx, L);
  const A = await approvalOf(ctx, x, L.rec, viewer);
  const rec = loadRec(L, viewer);
  const state = pieceState(L);
  const text = clean(note, 2000);
  if (what === 'comment') {
    if (!can(viewer.role, 'comment')) return { status: 403, error: 'Your role cannot comment.' };
    if (!text) return { status: 400, error: 'Write a comment first.' };
    log(rec, viewer, 'comment', text, ctx.now);
  } else if (what === 'changes') {
    if (!(A.may.approve || can(viewer.role, 'edit'))) return { status: 403, error: 'Only someone who reviews it can ask for changes.' };
    if (state !== 'review') return { status: 400, error: 'It is not waiting for approval.' };
    if (!text) return { status: 400, error: 'Say what should change.' };
    rec.status = 'changes';
    log(rec, viewer, 'changes', text, ctx.now);
    await tellAuthors(ctx, A, viewer, changesEmail({ id, title: x.kind === 'mention' ? x.headline : x.title, by: viewer.name || viewer.email, note: text }, ctx.origin));
  } else if (what === 'aside') {
    if (!(A.may.approve || can(viewer.role, 'approve'))) return { status: 403, error: 'Only someone who approves it can set it aside.' };
    if (!['writing', 'review', 'changes'].includes(state)) return { status: 400, error: 'Only a draft can be set aside.' };
    rec.status = 'aside';
    log(rec, viewer, 'aside', text, ctx.now);
  } else if (what === 'restore') {
    if (!(A.may.approve || A.may.mine || can(viewer.role, 'approve'))) return { status: 403, error: 'Only its authors or someone who approves it can bring it back.' };
    if (state !== 'aside') return { status: 400, error: 'It is not set aside.' };
    rec.status = 'writing';
    log(rec, viewer, 'restore', text, ctx.now);
  } else return { status: 400, error: 'Unknown action' };
  await ctx.store.putRecord(rec);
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
    const rec = loadRec(L, viewer);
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
  const r = await ctx.store.unpublish(id);
  if (r.error) return { status: 400, error: r.error };
  const rec = loadRec(L, viewer);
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
export { IMAGE_RE };

// ---- Emails ----
const linkTo = (origin, id) => `${origin}/comms/#/item/${id}`;
const what = (kind) => (kind === 'mention' ? 'Media coverage' : PIECE_KINDS[kind].name);
export function reviewEmail({ id, title, kind, by, note, practice, asLead, live }, origin) {
  const lines = [
    `${by} sent ${kind === 'mention' ? 'media coverage' : `a ${what(kind).toLowerCase()}`}${live ? ' (changes to a page already on the website)' : ''} for you to approve: "${title}".`,
    ...(note ? [`Their note: ${note}`] : []),
    asLead ? `It speaks to ${practice}, which you lead, so it comes to you.` : 'You can approve it as a comms manager or owner: the lead of its practice wrote it, cannot sign in yet, or none was chosen.',
    'Nothing is published until someone other than its authors approves it in Comms.',
  ];
  return { subject: `To approve: ${title}`, ...card(lines, 'Review it in Comms', linkTo(origin, id), 'You get this email because you approve in Open Republic Comms.') };
}
export function changesEmail({ id, title, by, note }, origin) {
  return { subject: `Changes asked for: ${title}`, ...card([`${by} asked for changes to "${title}":`, note, 'Make the changes in Comms and send it for review again.'], 'Open it in Comms', linkTo(origin, id), 'You get this email because you are one of its authors in Open Republic Comms.') };
}
export function approvedEmail({ id, title, by, url }, origin) {
  return { subject: `Approved: ${title}`, ...card([`${by} approved "${title}".`, url ? `It is on the website once the website has rebuilt, in a few minutes: ${url}` : 'It shows in News and insights once the website has rebuilt, in a few minutes.'], 'See it in Comms', linkTo(origin, id), 'You get this email because you are one of its authors in Open Republic Comms.') };
}
