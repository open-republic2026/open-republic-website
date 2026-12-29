// Open Republic Comms API, used by the page at /comms/ (src/components/comms/). Every address is under /api/comms/:
//   POST sign-in   { email, next }       emails a sign-in link to people with access (the same answer either way)
//   GET  verify?t=                       (the email link) starts a 30-day session and opens Comms
//   POST sign-out
//   GET  me                              who is signed in, and their role
//   GET  items                           newsletters and pieces: waiting for approval, drafts, done, set aside
//   GET  item?id=                        one issue (the email as Brevo has it, the page, checks, activity) or one
//                                        piece (blog, research, news, podcast, event, media coverage)
//   POST save      { id, issue, rev, over }       edits the issue: the email in Brevo and the draft page in Sanity together
//   POST note      { id, what, note }    what: comment | changes (ask for changes) | aside | restore
//   POST approve   { id, rev, note }     step 1, the lead's approval: hands it to the comms manager
//   POST approve   { id, rev, email, at, instead }   step 2, the final one: publishes the page and sends the email
//                                        (email: now | schedule | none; instead: go ahead without someone who is away)
//   POST send      { id, email, at }     sends or schedules the email of an approved issue that has not gone
//   POST unschedule { id }               stops a scheduled email
//   POST test      { id }                sends the signed-in person a test of the email (Brevo test send)
//   POST lead      { id, person }        comms managers and owners: gives one issue its own lead ('' = the newsletter's)
//   POST photo?name=[&logo=1]  (bytes)   writers and up: adds a photo (or a publication's logo) to the picture library
//   GET  photos                          wide photos already in the library, to choose one
//   POST file?name=  (the PDF's bytes)   writers and up: adds a report to the website's file library
//   POST create    { kind, piece }       writers and up: starts a blog, research, news, podcast, event or media coverage
//   For a piece (id insight-... or mention-...), the same addresses as for an issue, and:
//   POST save { id, piece, rev, over } | submit { id, note } | approve { id, rev, today, instead, note } | note { id, what, note } |
//   delete { id } | unpublish { id }     rev: the version the person opened, so nobody saves over, or approves, words they
//                                        have not seen (409, conflict: true)
//   GET  team                            who has access, each practice's lead (and newsletter), and the website's people
//   POST leads     { practice, person }  owners only: who leads a practice (approves for it first and leads its newsletter)
//   POST team      { op, email, name, role }   owners only: op add (emails an invitation) | role | remove
//   POST standin   { manager, person, from, until } or { manager, end: true }   the comms manager who is away, or an
//                                        owner: who stands in for them, and when (netlify/lib/comms-standin.mjs)
// The rules are in netlify/lib/comms-core.mjs (newsletters, people) and comms-pieces.mjs
// (everything else on News and insights); sign-in, Sanity and Brevo in netlify/lib/comms.mjs.
import {
  configured, owners, now, store, brevo, sendEmail, readToken, sessionToken, sessionCookie, clearCookie, cookieValue,
  signInLink, safeNext, COOKIE, LINK_MINUTES, INVITE_DAYS,
} from '../lib/comms.mjs';
import {
  memberOf, viewerOf, listItems, itemDetail, saveIssue, addNote, approve, sendLater, unschedule, sendTest, teamList,
  changeTeam, touchSignIn, signInEmail, inviteEmail, validEmail, parseId, uploadPhoto, photoLibrary, PHOTO_MAX, leadsList, setPracticeLead, setIssueLead,
} from '../lib/comms-core.mjs';
import {
  listAll, pieceDetail, createPiece, savePiece, submitPiece, approvePiece, notePiece, deletePiece, unpublishPiece, uploadReport, isPieceId, FILE_MAX,
} from '../lib/comms-pieces.mjs';
import { standInList, setStandIn } from '../lib/comms-standin.mjs';

const json = (status, data, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });
const redirect = (to, headers = {}) => new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store', ...headers } });
async function body(req) { try { return await req.json(); } catch { return {}; } }

export default async (req) => {
  const url = new URL(req.url);
  const origin = url.origin;
  const op = url.pathname.replace(/^\/api\/comms\/?/, '').replace(/\/$/, '');
  if (!configured()) return json(503, { error: 'Comms is not switched on yet.' });
  const post = req.method === 'POST';
  // a change can only come from Comms' own page
  if (post && req.headers.get('origin') && req.headers.get('origin') !== origin) return json(403, { error: 'Not allowed' });
  const ctx = { store, brevo, send: sendEmail, now: now(), origin, owners: owners() };
  try {
    if (op === 'sign-in' && post) {
      const data = await body(req);
      if (data.website) return json(200, { ok: true });
      const email = String(data.email || '').trim().toLowerCase();
      if (!validEmail(email)) return json(400, { error: 'Enter a valid email address.' });
      if (await memberOf(ctx, email)) {
        const r = await sendEmail({ to: { email }, ...signInEmail(signInLink(origin, email, data.next), LINK_MINUTES) });
        if (!r.ok) return json(503, { error: 'We could not send the email just now. Please try again in a few minutes.' });
      }
      return json(200, { ok: true });
    }
    if (op === 'verify') {
      const t = readToken(url.searchParams.get('t'), 'comms-link');
      if (!t || !(await memberOf(ctx, t.e))) return redirect('/comms/?signin=expired');
      await touchSignIn(ctx, t.e);
      const next = safeNext(url.searchParams.get('n') || '');
      return redirect(`/comms/${next ? '#' + next : ''}`, { 'set-cookie': sessionCookie(sessionToken(t.e)) });
    }
    if (op === 'sign-out' && post) return json(200, { ok: true }, { 'set-cookie': clearCookie() });

    const s = readToken(cookieValue(req, COOKIE), 'comms-session');
    const member = s ? await memberOf(ctx, s.e) : null;
    const viewer = viewerOf(member);
    if (!viewer) return json(401, { error: 'Please sign in.' }, s ? { 'set-cookie': clearCookie() } : {});

    if (op === 'me') return json(200, { viewer });
    if (op === 'items') return json(200, await listAll(ctx, viewer, listItems));
    if (op === 'item' && req.method === 'GET') {
      const id = url.searchParams.get('id') || '';
      const item = isPieceId(id) ? await pieceDetail(ctx, id, viewer) : await itemDetail(ctx, id, viewer);
      return item ? json(200, item) : json(404, { error: 'This was not found.' });
    }
    if (op === 'photos' && req.method === 'GET') return json(200, { photos: await photoLibrary(ctx) });
    if (op === 'photo' && post) {
      if (Number(req.headers.get('content-length') || 0) > PHOTO_MAX) return json(413, { error: 'The picture is too large: keep it under 4 MB.' });
      const bytes = new Uint8Array(await req.arrayBuffer());
      const r = await uploadPhoto(ctx, viewer, { bytes, type: req.headers.get('content-type'), name: url.searchParams.get('name'), logo: url.searchParams.get('logo') === '1' });
      return json(r.status, r);
    }
    if (op === 'file' && post) {
      if (Number(req.headers.get('content-length') || 0) > FILE_MAX) return json(413, { error: 'The PDF is too large: keep it under 5.5 MB.' });
      const bytes = new Uint8Array(await req.arrayBuffer());
      const r = await uploadReport(ctx, viewer, { bytes, type: req.headers.get('content-type'), name: url.searchParams.get('name') });
      return json(r.status, r);
    }
    if (op === 'create' && post) { const r = await createPiece(ctx, viewer, await body(req)); return json(r.status, r); }
    if (op === 'team' && req.method === 'GET') return json(200, { members: await teamList(ctx), ...(await leadsList(ctx)), ...(await standInList(ctx)) });
    if (op === 'leads' && post) { const r = await setPracticeLead(ctx, viewer, await body(req)); return json(r.status, r); }
    if (op === 'standin' && post) { const r = await setStandIn(ctx, viewer, await body(req)); return json(r.status, r); }
    if (op === 'team' && post) {
      const data = await body(req);
      const r = await changeTeam(ctx, viewer, data);
      if (r.added) {
        const link = signInLink(origin, r.added, '', INVITE_DAYS * 24 * 60);
        const sent = await sendEmail({ to: { email: r.added }, ...inviteEmail(link, { by: viewer.name || viewer.email, role: data.role, leads: r.leads }) });
        r.invited = sent.ok;
      }
      return json(r.status, r);
    }
    if (post) {
      const data = await body(req);
      const id = String(data.id || '');
      if (isPieceId(id)) {
        const r = op === 'save' ? await savePiece(ctx, id, viewer, data)
          : op === 'submit' ? await submitPiece(ctx, id, viewer, data)
            : op === 'approve' ? await approvePiece(ctx, id, viewer, data)
              : op === 'note' ? await notePiece(ctx, id, viewer, data)
                : op === 'delete' ? await deletePiece(ctx, id, viewer)
                  : op === 'unpublish' ? await unpublishPiece(ctx, id, viewer) : { status: 404, error: 'Not found' };
        return json(r.status || 200, r);
      }
      if (!parseId(id)) return json(404, { error: 'This issue was not found.' });
      const r = op === 'save' ? await saveIssue(ctx, id, data.issue, viewer, data)
        : op === 'note' ? await addNote(ctx, id, viewer, data)
          : op === 'approve' ? await approve(ctx, id, viewer, data)
            : op === 'send' ? await sendLater(ctx, id, viewer, data)
              : op === 'unschedule' ? await unschedule(ctx, id, viewer)
                : op === 'test' ? await sendTest(ctx, id, viewer)
                  : op === 'lead' ? await setIssueLead(ctx, id, viewer, data) : { status: 404, error: 'Not found' };
      return json(r.status || 200, r);
    }
    return json(404, { error: 'Not found' });
  } catch (err) {
    console.error('comms', op, err);
    return json(500, { error: 'Something went wrong on our side. Please try again.' });
  }
};

export const config = { path: '/api/comms/*' };
