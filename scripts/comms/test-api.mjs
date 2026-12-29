// End-to-end test of the Comms API (netlify/functions/comms.mjs and the hourly comms-digest.mjs) with the real code
// for sign-in, Sanity and Brevo calls (netlify/lib/comms.mjs), against the stand-ins in fake-backend.mjs.
//
//   node scripts/comms/test-api.mjs [path to a node_modules folder that has groq-js]
//
// groq-js comes with the sanity package, so after `npm ci` in the website repo no argument is needed.
// Uses this week's two drafts (fixtures/) and, if given in COMMS_PILOTS (a folder of issue.json files), the pilots.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createBackend, seedFrom } from './fake-backend.mjs';

const here = new URL('./', import.meta.url).pathname;
const deps = process.argv[2] || here + '../../node_modules';
const require = createRequire(deps.replace(/\/?$/, '/') + 'x.js');
const groq = await import(require.resolve('groq-js'));

const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const drafts = ['payments-2026-12-14.json', 'identity-2026-12-14.json'].map((f) => read(here + 'fixtures/' + f));
const pilotDir = process.env.COMMS_PILOTS || '';
const published = pilotDir && existsSync(pilotDir) ? readdirSync(pilotDir).filter((f) => f.endsWith('.json')).map((f) => read(pilotDir + '/' + f)) : [];
const seed = seedFrom({ drafts, published, lists: { 8: 412, 9: 268, 10: 197, 11: 154 }, contacts: ['tochukwu@open-republic.co'] });

Object.assign(process.env, {
  COMMS_SANITY_TOKEN: 'test-token', COMMS_SESSION_SECRET: 'test-secret-0123456789', PUBLIC_SANITY_PROJECT_ID: 'y30kjbe0',
  PUBLIC_SANITY_DATASET: 'production', BREVO_API_KEY: 'test-key', CONTACT_SENDER_EMAIL: 'hello@open-republic.co',
  COMMS_OWNERS: 'tochukwu@open-republic.co', URL: 'https://open-republic.co',
});
const B = createBackend({ groq, seed });
globalThis.fetch = B.fetch;
const handler = (await import('../../netlify/functions/comms.mjs')).default;
const digest = (await import('../../netlify/functions/comms-digest.mjs')).default;

let passed = 0;
let failed = 0;
const ok = (cond, what, extra) => { if (cond) passed++; else { failed++; console.log('FAIL', what, extra === undefined ? '' : JSON.stringify(extra).slice(0, 400)); } };

const ORIGIN = 'https://open-republic.co';
async function call(method, path, { body, cookie, origin = ORIGIN, raw, type } = {}) {
  const headers = { ...(cookie ? { cookie } : {}), ...(body ? { 'content-type': 'application/json' } : {}), ...(raw ? { 'content-type': type } : {}), ...(method === 'POST' && origin ? { origin } : {}) };
  const res = await handler(new Request(ORIGIN + '/api/comms/' + path, { method, headers, body: raw || (body ? JSON.stringify(body) : undefined) }));
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  return { status: res.status, data, cookie: (res.headers.get('set-cookie') || '').split(';')[0], location: res.headers.get('location') || '' };
}
const lastTo = (email) => [...B.inbox].reverse().find((m) => m.to === email);
async function signIn(email) {
  const before = B.inbox.length;
  const r = await call('POST', 'sign-in', { body: { email } });
  const mail = B.inbox.slice(before).find((m) => m.to === email);
  if (!mail) return { r, cookie: '' };
  const link = /href="([^"]+\/api\/comms\/verify\?[^"]+)"/.exec(mail.html)[1].replace(/&amp;/g, '&');
  const v = await call('GET', link.replace(ORIGIN + '/api/comms/', ''));
  return { r, v, cookie: v.cookie };
}
const MM = 'newsletter-payments-2026-12-14';
const ITW = 'newsletter-identity-2026-12-14';
const inHours = (h) => new Date(Date.now() + h * 3600000).toISOString();

// ---- Signing in ----
ok((await call('GET', 'me')).status === 401, 'me needs a session');
let r = await call('POST', 'sign-in', { body: { email: 'stranger@example.org' } });
ok(r.status === 200 && !lastTo('stranger@example.org'), 'a stranger gets the same answer and no email');
ok((await call('POST', 'sign-in', { body: { email: 'not an email' } })).status === 400, 'a bad address is refused');
ok((await call('POST', 'sign-in', { body: { email: 'tochukwu@open-republic.co', website: 'bot' } })).status === 200 && !lastTo('tochukwu@open-republic.co'), 'the honeypot sends nothing');
const toch = await signIn('tochukwu@open-republic.co');
ok(toch.v?.status === 302 && toch.v.location === '/comms/' && /^or_comms=/.test(toch.cookie), 'the emailed link signs the owner in', toch.v);
ok(/Path=\/api\/comms; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax/.test((await handler(new Request(ORIGIN + '/api/comms/sign-out', { method: 'POST', headers: { origin: ORIGIN } }))).headers.get('set-cookie').replace('Max-Age=0', 'Max-Age=2592000')), 'cookies are HttpOnly, Secure, SameSite and limited to /api/comms');
r = await call('GET', 'verify?t=forged.token');
ok(r.status === 302 && r.location === '/comms/?signin=expired' && !r.cookie, 'a forged link is refused');
const T = toch.cookie;
r = await call('GET', 'me', { cookie: T });
ok(r.status === 200 && r.data.viewer.role === 'owner' && r.data.viewer.can.people, 'the owner from COMMS_OWNERS is an owner', r.data);
ok((await call('GET', 'me', { cookie: 'or_comms=bad.cookie' })).status === 401, 'a bad session is refused');

// ---- The list and one issue ----
r = await call('GET', 'items', { cookie: T });
ok(r.status === 200 && r.data.waiting.length === 2 && r.data.waiting[0].id === MM && r.data.waiting[1].id === ITW, 'both drafts wait for approval, Moving Money first', r.data.waiting?.map((x) => x.id));
ok(r.data.waiting.every((x) => x.email && x.email.status === 'draft' && x.state === 'review'), 'each draft has its Brevo email draft');
ok(r.data.done.length === published.length && r.data.done.every((x) => x.state === 'published'), 'published pilots are under Published and sent', r.data.done?.map((x) => x.state));
r = await call('GET', 'item?id=' + MM, { cookie: T });
const mm0 = r.data;
ok(r.status === 200 && mm0.emailFromBrevo && mm0.exact, 'the issue page shows the email Brevo has, and it matches the kit', { exact: mm0.exact });
ok(mm0.issueData.headline_lead === 'Safaricom and Airtel' && mm0.issueData.items.length === 14 && mm0.issueData.events.length === 8, 'the issue is read back from the Brevo email', mm0.issueData.items?.length);
ok(mm0.campaign.listId === 8 && mm0.campaign.listSize === 412, 'it goes to Moving Money subscribers (list 8)', mm0.campaign);
ok(!mm0.checks.some((c) => c.level === 'stop') && mm0.allow.approve && mm0.allow.edit && mm0.allow.test, 'no red checks; the owner can approve, edit and test', mm0.checks);
ok(mm0.page.title.startsWith('Safaricom and Airtel') && mm0.page.image?.credit === 'Pexels' && mm0.page.body.length > 10, 'the page preview has the title, photo credit and body', mm0.page?.image);
ok((await call('GET', 'item?id=newsletter-payments-2099-01-05', { cookie: T })).status === 404, 'an unknown issue is not found');
ok((await call('GET', 'item?id=../etc', { cookie: T })).status === 404, 'a malformed id is not found');

// ---- People ----
const add = (email, name, role, cookie = T) => call('POST', 'team', { cookie, body: { op: 'add', email, name, role } });
r = await add('amina@open-republic.co', 'Amina', 'approver');
ok(r.status === 200 && r.data.invited && /gave you access/.test(lastTo('amina@open-republic.co')?.subject || ''), 'adding someone emails them an invitation', r.data);
ok(/You are a comms manager, so you can see everything before it goes out, change it or ask for changes, give it the final approval and publish it/.test(lastTo('amina@open-republic.co').text), 'the invitation says what the role can do', lastTo('amina@open-republic.co').text);
await add('eddie@open-republic.co', 'Eddie', 'editor');
await add('vera@partner.org', 'Vera', 'viewer');
await add('judith@open-republic.co', 'Judith Mwangoe', 'viewer');
ok((await add('amina@open-republic.co', 'Amina', 'viewer')).status === 400, 'someone already on the team cannot be added twice');
ok((await add('bad', '', 'viewer')).status === 400, 'a bad address cannot be added');
ok((await add('x@y.org', '', 'boss')).status === 400, 'an unknown role is refused');
r = await call('GET', 'team', { cookie: T });
ok(r.data.members.length === 5 && r.data.members.find((m) => m.email === 'tochukwu@open-republic.co').fixed, 'the team lists five people, the permanent owner fixed', r.data.members);
const leadName = (d, area) => d.practices.find((l) => l.newsletter?.area === area)?.person?.name;
ok(leadName(r.data, 'payments') === 'Judith Mwangoe' && leadName(r.data, 'identity') === 'Ashish Chakrabarti' && leadName(r.data, 'egov') === 'Tochukwu Egesi' && leadName(r.data, 'openeconomy') === 'Monica Fluke',
  'each newsletter starts with its practice lead (Toch, 22 Dec)', r.data.practices?.map((l) => [l.practice, l.person?.name]));
ok(r.data.practices.find((l) => l.practice === 'pay').access === 'Viewer' && r.data.practices.find((l) => l.practice === 'id').access === '' && r.data.people.length === 7,
  'the team page says which leads can sign in, and lists the website team to choose from', r.data.practices);
ok(r.data.practices.find((l) => l.practice === 'pay').person.email === 'judith@open-republic.co', 'a lead\'s address is their first name at open-republic.co');
ok((await call('POST', 'team', { cookie: T, body: { op: 'remove', email: 'tochukwu@open-republic.co' } })).status === 400, 'the permanent owner cannot be removed');
ok((await call('POST', 'team', { cookie: T, body: { op: 'role', email: 'tochukwu@open-republic.co', role: 'viewer' } })).status === 400, 'the permanent owner keeps the owner role');
ok(B.docs.get('comms.team')?._type === 'commsTeam', 'the team is kept in a private Sanity record (comms.team)');
// the invitation link signs the person in
const inviteLink = /href="([^"]+\/api\/comms\/verify\?[^"]+)"/.exec(lastTo('vera@partner.org').html)[1].replace(/&amp;/g, '&');
const vInv = await call('GET', inviteLink.replace(ORIGIN + '/api/comms/', ''));
ok(vInv.status === 302 && /^or_comms=/.test(vInv.cookie), 'the invitation link signs the new person in');
const A = (await signIn('amina@open-republic.co')).cookie;
const E = (await signIn('eddie@open-republic.co')).cookie;
const V = vInv.cookie;
const J = (await signIn('judith@open-republic.co')).cookie;
ok(A && E && V && J, 'comms manager, editor, viewer and a newsletter lead can sign in');
ok((await add('z@y.org', '', 'viewer', A)).status === 403, 'only owners can add people');
r = await call('GET', 'team', { cookie: V });
ok(r.status === 200 && r.data.members.find((m) => m.email === 'vera@partner.org').lastSignIn, 'everyone can see the team; sign-ins are recorded');

// ---- The hourly email to whoever approves first ----
await digest();
const ready = B.inbox.filter((m) => /to approve/i.test(m.subject || ''));
ok(ready.map((m) => m.to).sort().join() === 'amina@open-republic.co,judith@open-republic.co', 'each issue goes to one step: its lead, or the comms manager when the lead cannot sign in', ready.map((m) => m.to));
const am1 = ready.find((m) => m.to === 'amina@open-republic.co');
ok(/^To approve: Identity This Week/.test(am1.subject) && /Ashish Chakrabarti leads it but cannot sign in to Comms yet, so it comes straight to you/.test(am1.text), 'the comms manager hears why it came straight to them', am1.text);
const jud = ready.find((m) => m.to === 'judith@open-republic.co');
ok(jud && /^To approve: Moving Money/.test(jud.subject) && /You lead it/.test(jud.text) && /it goes to Amina \(comms manager\) for the final approval, and then it is published and sent/.test(jud.text) && /#\/item\/newsletter-payments-2026-12-14/.test(jud.html), 'the lead hears about her own newsletter only, with a link to it', jud?.subject);
await digest();
ok(B.inbox.filter((m) => /to approve/i.test(m.subject || '')).length === 2, 'the hourly run tells people only once per issue');

// ---- What each role can do ----
r = await call('GET', 'item?id=' + MM, { cookie: V });
ok(!r.data.allow.edit && !r.data.allow.approve && r.data.allow.changes, 'a viewer can read and comment only', r.data.allow);
ok((await call('POST', 'save', { cookie: V, body: { id: MM, issue: mm0.issueData } })).status === 403, 'a viewer cannot save');
ok((await call('POST', 'approve', { cookie: V, body: { id: MM, email: 'now' } })).status === 403, 'a viewer cannot approve');
ok((await call('POST', 'note', { cookie: V, body: { id: MM, what: 'comment', note: 'Is the TerraPay figure right?' } })).status === 200, 'a viewer can comment');
ok(lastTo('judith@open-republic.co').subject.startsWith('Comment on Moving Money') && /Is the TerraPay figure right/.test(lastTo('judith@open-republic.co').text), 'and the newsletter\'s lead gets it by email', lastTo('judith@open-republic.co').subject);
ok((await call('POST', 'note', { cookie: V, body: { id: MM, what: 'aside' } })).status === 403, 'a viewer cannot set an issue aside');
ok((await call('POST', 'note', { cookie: V, body: { id: MM, what: 'comment', note: '   ' } })).status === 400, 'an empty comment is refused');
ok((await call('POST', 'note', { cookie: V, body: { id: MM, what: 'comment', note: 'x' }, origin: 'https://evil.example' })).status === 403, 'a change from another site is refused');

// ---- Leads: the newsletter's lead approves it first, whatever their role; the comms manager then sends it ----
r = await call('GET', 'item?id=' + MM, { cookie: J });
ok(r.data.allow.approve && r.data.allow.edit && r.data.allow.aside && r.data.yours && r.data.lead.name === 'Judith Mwangoe', 'the lead (a viewer by role) can edit and approve her newsletter', r.data.allow);
ok(!r.data.approval.publishes && r.data.approval.stage === 'lead' && r.data.approval.final.map((b) => b.name).join() === 'Amina' && r.data.approval.backups.map((b) => b.name).join() === 'Tochukwu Egesi' && !r.data.allow.lead, 'the issue says who gives the final approval; the lead cannot hand it to someone else', r.data.approval);
r = await call('GET', 'item?id=' + ITW, { cookie: J });
ok(!r.data.allow.approve && !r.data.allow.edit && r.data.lead.name === 'Ashish Chakrabarti' && !r.data.lead.access, 'she cannot approve another newsletter; its lead has no access yet', r.data.lead);
ok((await call('POST', 'note', { cookie: J, body: { id: ITW, what: 'aside' } })).status === 403, 'nor set it aside');
r = await call('GET', 'items', { cookie: J });
ok(r.data.waiting.find((x) => x.id === MM).yours && r.data.waiting.find((x) => x.id === MM).lead.name === 'Judith Mwangoe' && !r.data.waiting.find((x) => x.id === ITW).yours, 'the list shows each lead and marks hers');
ok((await call('POST', 'leads', { cookie: A, body: { area: 'payments', person: 'person-betty-chiwayu' } })).status === 403, 'only owners choose a newsletter\'s lead');
ok((await call('POST', 'leads', { cookie: T, body: { area: 'payments', person: 'person-nobody' } })).status === 400, 'a lead must be on the website team');
const mmC = [...B.campaigns.values()].find((c) => c.recipients.lists[0] === 8);
const itwC = [...B.campaigns.values()].find((c) => c.recipients.lists[0] === 9);
ok(/Judith Mwangoe/.test(mmC.htmlContent), 'the waiting Moving Money email is signed by Judith');
r = await call('POST', 'leads', { cookie: T, body: { area: 'payments', person: 'person-betty-chiwayu' } });
ok(r.status === 200 && r.data.person.name === 'Betty Chiwayu' && r.data.resigned === 1, 'the owner makes Betty the lead of Moving Money; its waiting issue follows', r.data);
ok(/Betty Chiwayu/.test(mmC.htmlContent) && !/Judith Mwangoe/.test(mmC.htmlContent) && mmC.sender?.name === 'Betty Chiwayu | Open Republic' && mmC.replyTo === 'betty@open-republic.co',
  'the email is now signed by Betty and comes from her (replies go to her)', [mmC.sender, mmC.replyTo]);
ok(B.docs.get('drafts.' + MM).authors?.[0]?._ref === 'person-betty-chiwayu', 'the draft page names Betty as its author');
r = await call('GET', 'item?id=' + MM, { cookie: T });
ok(r.data.exact && /now leads Moving Money, so this issue is signed by them/.test(r.data.history[0].note), 'Comms shows the email as Brevo has it, and the activity says why it changed', r.data.history[0]);
r = await call('GET', 'item?id=' + MM, { cookie: J });
ok(!r.data.allow.approve && r.data.lead.name === 'Betty Chiwayu', 'Judith can no longer approve it');
await call('POST', 'leads', { cookie: T, body: { area: 'payments', person: 'person-judith-mwangoe' } });
ok((await call('GET', 'item?id=' + MM, { cookie: J })).data.allow.approve, 'and can again once she is its lead');
ok(/Judith Mwangoe/.test(mmC.htmlContent) && mmC.sender?.name === 'Judith Mwangoe | Open Republic' && mmC.replyTo === 'judith@open-republic.co', 'and the email is hers again');
ok((await call('POST', 'lead', { cookie: E, body: { id: ITW, person: 'person-judith-mwangoe' } })).status === 403, 'an editor cannot change who leads an issue');
r = await call('POST', 'lead', { cookie: A, body: { id: ITW, person: 'person-judith-mwangoe' } });
ok(r.status === 200 && r.data.signed, 'a comms manager gives one Identity This Week issue to Judith', r.data);
ok(/Judith Mwangoe/.test(itwC.htmlContent) && itwC.sender?.name === 'Judith Mwangoe | Open Republic' && B.docs.get('drafts.' + ITW).authors?.[0]?._ref === 'person-judith-mwangoe', 'that issue is signed and sent by Judith', itwC.sender);
r = await call('GET', 'item?id=' + ITW, { cookie: J });
ok(r.data.allow.approve && r.data.lead.own && r.data.newsletterLead === 'Ashish Chakrabarti' && /Made Judith Mwangoe the lead for this issue/.test(r.data.history[0].note), 'she can now approve that issue, and the activity says so', r.data.history[0]);
ok((await call('POST', 'lead', { cookie: A, body: { id: ITW, person: 'person-nobody' } })).status === 400, 'an issue lead must be on the website team');
r = await call('POST', 'lead', { cookie: A, body: { id: ITW, person: '' } });
r = await call('GET', 'item?id=' + ITW, { cookie: J });
ok(!r.data.allow.approve && r.data.lead.name === 'Ashish Chakrabarti' && !r.data.lead.own, 'giving it back to the newsletter\'s lead takes her rights away again');
ok(/Ashish Chakrabarti/.test(itwC.htmlContent) && !/Judith Mwangoe/.test(itwC.htmlContent) && itwC.sender?.name === 'Ashish Chakrabarti | Open Republic' && r.data.exact, 'and the email is signed by Ashish again', itwC.sender);
ok(B.docs.get('comms.team').leads.some((l) => l.area === 'payments' && l.person === 'person-judith-mwangoe'), 'leads are kept with the team (comms.team)');

// ---- Editing ----
const edit = JSON.parse(JSON.stringify(mm0.issueData));
edit.headline_rest = "link merchant payments across six African markets";
edit.pitch[0] = edit.pitch[0].replace('about 5,200 merchants', 'some 5,200 merchants');
edit.items = edit.items.filter((it) => !/ABC Bank/.test(it.title));
r = await call('POST', 'save', { cookie: E, body: { id: MM, issue: edit } });
ok(r.status === 200 && r.data.parts.join(',') === 'headline,subject,story,news (13 items)', 'the editor saves; the parts changed are named', r.data);
const c13 = [...B.campaigns.values()].find((c) => c.recipients.lists[0] === 8);
ok(c13.subject === 'Moving Money | Safaricom and Airtel link merchant payments across six African markets' && c13.htmlContent.includes('some 5,200 merchants') && !c13.htmlContent.includes('ABC Bank'), 'the Brevo email draft has the edit', c13.subject);
const d13 = B.docs.get('drafts.' + MM);
ok(d13.title === 'Safaricom and Airtel link merchant payments across six African markets' && JSON.stringify(d13.body).includes('some 5,200 merchants') && !JSON.stringify(d13.body).includes('ABC Bank'), 'the draft page has the same edit', d13.title);
ok(!B.docs.has(MM), 'saving publishes nothing');
r = await call('GET', 'item?id=' + MM, { cookie: E });
ok(r.data.exact && r.data.edited && r.data.history[0].what === 'edited' && /headline, subject, story, news \(13 items\), in the email and on the page/.test(r.data.history[0].note), 'the issue shows the edit in its activity', r.data.history?.[0]);
ok(!r.data.allow.approve && r.data.allow.edit, 'the editor still cannot approve');
ok((await call('POST', 'approve', { cookie: E, body: { id: MM, email: 'now' } })).status === 403, 'an editor cannot approve');
ok((await call('POST', 'save', { cookie: E, body: { id: MM, issue: { ...edit, headline_lead: '' } } })).status === 400, 'a headline with no first part is refused');
ok((await call('POST', 'save', { cookie: E, body: { id: MM, issue: { ...edit, headline_rest: 'x'.repeat(130) } } })).status === 400, 'a headline over 120 characters is refused');
ok((await call('POST', 'save', { cookie: E, body: { id: MM, issue: { ...edit, pitch: [] } } })).status === 400, 'a story with no paragraphs is refused');
r = await call('POST', 'save', { cookie: E, body: { id: MM, issue: edit } });
ok(r.status === 200 && r.data.unchanged, 'saving without changes changes nothing');
// two people at once: the later save is stopped unless they choose to save over the other
ok(mm0.rev && (await call('GET', 'item?id=' + MM, { cookie: E })).data.rev !== mm0.rev, 'every save makes a new version');
r = await call('POST', 'save', { cookie: A, body: { id: MM, rev: mm0.rev, issue: { ...edit, headline_rest: 'from an old window' } } });
ok(r.status === 409 && r.data.conflict && r.data.by === 'Eddie' && !c13.subject.includes('old window'), 'saving over someone else\'s newer issue is stopped, in the email too', r.data);
r = await call('POST', 'approve', { cookie: A, body: { id: MM, rev: mm0.rev, email: 'now' } });
ok(r.status === 409 && !B.docs.has(MM) && c13.status === 'draft', 'an issue that changed since it was opened is neither published nor sent', r.data);
// a photo taken out goes from both
const noPhoto = { ...edit, photo: null };
r = await call('POST', 'save', { cookie: E, body: { id: MM, issue: noPhoto } });
ok(r.status === 200 && !B.docs.get('drafts.' + MM).image && !c13.htmlContent.includes('81c4b4993c89'), 'taking the photo out removes it from the page and the email', r.data);
r = await call('POST', 'save', { cookie: E, body: { id: MM, issue: { ...edit, photo: { ...edit.photo, alt: 'Fruit stalls on a Nairobi street' } } } });
ok(r.status === 200 && B.docs.get('drafts.' + MM).image?.asset?._ref === 'image-81c4b4993c89f71af1feb56d1ef4d2609330f5b7-1920x1280-jpg' && c13.htmlContent.includes('alt="Fruit stalls on a Nairobi street"') && B.docs.get('image-81c4b4993c89f71af1feb56d1ef4d2609330f5b7-1920x1280-jpg').description === 'Fruit stalls on a Nairobi street', 'the photo can be put back with a new description, which the page uses too', r.data);

// ---- Changing the photo ----
const jpeg = (w, h) => { const b = new Uint8Array(400); b.set([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08, h >> 8, h & 255, w >> 8, w & 255]); for (let i = 20; i < 400; i++) b[i] = (i * 7) & 255; return b; };
ok((await call('POST', 'photo?name=market.jpg', { cookie: V, raw: jpeg(2000, 1200), type: 'image/jpeg' })).status === 403, 'a viewer cannot upload a photo');
ok((await call('POST', 'photo?name=notes.txt', { cookie: E, raw: new TextEncoder().encode('hello'), type: 'text/plain' })).status === 400, 'only JPEG, PNG or WebP pictures are taken');
r = await call('POST', 'photo?name=Lagos market.jpg', { cookie: E, raw: jpeg(2000, 1200), type: 'image/jpeg' });
const up = r.data.photo;
ok(r.status === 200 && /^image-[0-9a-f]{40}-2000x1200-jpg$/.test(up?.asset) && B.docs.get(up.asset)?.originalFilename === 'Lagos-market.jpg', 'an editor uploads a photo to the website picture library', r.data);
r = await call('GET', 'photos', { cookie: V });
ok(r.status === 200 && r.data.photos.some((p) => p.asset === up.asset && !p.newsletter) && r.data.photos.some((p) => p.asset.startsWith('image-81c4b499') && p.newsletter), 'everyone can see the wide photos already in the library, marked if a newsletter used them', r.data.photos?.length);
r = await call('POST', 'save', { cookie: E, body: { id: MM, issue: { ...edit, photo: { asset: up.asset, alt: 'Traders at a market in Lagos', credit: 'Jane Doe / Pexels', focus: [0.3, 0.4] } } } });
const hash = up.asset.split('-')[1];
ok(r.status === 200 && r.data.parts.includes('photo'), 'saving with the new photo', r.data);
ok(B.docs.get('drafts.' + MM).image.asset._ref === up.asset && B.docs.get('drafts.' + MM).image.hotspot.x === 0.3, 'the draft page uses the new photo and its focus point');
ok(c13.htmlContent.includes(hash) && c13.htmlContent.includes('fp-x=0.300&amp;fp-y=0.400') && c13.htmlContent.includes('alt="Traders at a market in Lagos"') && c13.htmlContent.includes('Photo: Jane Doe / Pexels'), 'the email uses the new photo, crop, description and credit');
ok(B.docs.get(up.asset).description === 'Traders at a market in Lagos' && B.docs.get(up.asset).creditLine === 'Jane Doe / Pexels', 'the picture keeps its description and credit for the website');
r = await call('GET', 'item?id=' + MM, { cookie: E });
ok(r.data.page.image.credit === 'Jane Doe / Pexels' && r.data.issueData.photo.asset === up.asset && r.data.exact, 'the issue page shows the new photo on both', r.data.page?.image);
r = await call('POST', 'save', { cookie: E, body: { id: MM, issue: { ...edit, photo: { asset: 'image-../../etc', alt: 'x' } } } });
ok(B.docs.get('drafts.' + MM).image.asset._ref === up.asset, 'a made-up picture name is ignored');
r = await call('POST', 'save', { cookie: E, body: { id: MM, issue: { ...edit, photo: { asset: 'image-' + 'ab'.repeat(20) + '-1600x900-jpg', alt: 'x', credit: 'y' } } } });
ok(r.status === 400 && /picture library/.test(r.data.error) && B.docs.get('drafts.' + MM).image.asset._ref === up.asset, 'a photo that is not in the library is refused', r.data);

// ---- Asking for changes ----
ok((await call('POST', 'note', { cookie: A, body: { id: MM, what: 'changes' } })).status === 400, 'asking for changes needs a note');
r = await call('POST', 'note', { cookie: A, body: { id: MM, what: 'changes', note: 'Say where the 2.8 billion figure comes from.' } });
r = await call('GET', 'items', { cookie: A });
ok(r.data.waiting.find((x) => x.id === MM).state === 'changes', 'asking for changes keeps it on the list, marked');
edit.pitch[1] = edit.pitch[1].replace('Safaricom earned 2.8 billion', 'Safaricom reported 2.8 billion');
await call('POST', 'save', { cookie: E, body: { id: MM, issue: { ...edit, photo: { ...edit.photo, alt: 'Fruit stalls on a Nairobi street' } } } });
r = await call('GET', 'item?id=' + MM, { cookie: A });
ok(r.data.state === 'review', 'an edit after a change request puts it back to waiting for approval', r.data.state);

// ---- The lead approves first; an editor's change sends it back; the comms manager asks for changes ----
ok((await call('POST', 'approve', { cookie: A, body: { id: MM, email: 'now' } })).data.skips && !B.docs.has(MM) && c13.status === 'draft', 'the comms manager cannot send it past its lead without saying so');
let k0 = B.inbox.length;
r = await call('POST', 'approve', { cookie: J, body: { id: MM, email: 'now', note: 'Check the third item.' } });
ok(r.status === 200 && r.data.passed && r.data.to.join() === 'Amina' && !B.docs.has(MM) && c13.status === 'draft', 'the lead approves: nothing is published or sent, whatever the request says', r.data);
ok(B.inbox.length === k0 + 1 && lastTo('amina@open-republic.co').subject.startsWith('For final approval: Moving Money') && /Check the third item/.test(lastTo('amina@open-republic.co').text), 'the comms manager gets it, with the lead\'s note', lastTo('amina@open-republic.co').subject);
ok((await call('POST', 'approve', { cookie: J, body: { id: MM, email: 'now' } })).status === 403, 'the lead cannot send it');
ok((await call('POST', 'note', { cookie: V, body: { id: MM, what: 'changes', note: 'x' } })).status === 403, 'a viewer cannot send it back once the lead has approved it');
r = await call('GET', 'items', { cookie: A });
ok(r.data.waiting[0].id === MM && r.data.waiting[0].forYou && r.data.waiting[0].leadDone === 'Judith Mwangoe' && r.data.waiting[0].stateText === 'With the comms manager', 'it waits for the comms manager, first in the list', r.data.waiting.map((x) => [x.id, x.forYou, x.stateText]));
r = await call('POST', 'save', { cookie: A, body: { id: MM, issue: { ...edit, preheader: 'The comms manager\'s line' } } });
ok(r.status === 200 && !r.data.again && (await call('GET', 'item?id=' + MM, { cookie: A })).data.approval.stage === 'final', 'the comms manager edits it and keeps it');
k0 = B.inbox.length;
r = await call('POST', 'save', { cookie: E, body: { id: MM, issue: { ...edit, preheader: 'An editor\'s line' } } });
ok(r.data.again && B.inbox.slice(k0).map((m) => m.to).join() === 'judith@open-republic.co' && (await call('GET', 'item?id=' + MM, { cookie: A })).data.approval.stage === 'lead', 'an editor changes it: it is back with the lead', r.data);
await call('POST', 'approve', { cookie: J, body: { id: MM } });
k0 = B.inbox.length;
await call('POST', 'note', { cookie: A, body: { id: MM, what: 'changes', note: 'Swap the first two items.' } });
ok(B.inbox.slice(k0).map((m) => m.to).join() === 'judith@open-republic.co' && /Swap the first two items/.test(lastTo('judith@open-republic.co').text) && (await call('GET', 'items', { cookie: J })).data.waiting.find((x) => x.id === MM).forYou, 'the comms manager asks for changes: the lead hears, and it is theirs again', B.inbox.slice(k0).map((m) => [m.to, m.subject]));
await call('POST', 'save', { cookie: J, body: { id: MM, issue: { ...edit, photo: { ...edit.photo, alt: 'Fruit stalls on a Nairobi street' } } } });
await call('POST', 'approve', { cookie: J, body: { id: MM } });

// ---- The final approval: a scheduled email, stopping it, sending it ----
ok((await call('POST', 'approve', { cookie: A, body: { id: MM, email: 'schedule', at: inHours(0.05) } })).status === 400, 'a schedule less than 10 minutes ahead is refused');
const at = inHours(20);
r = await call('POST', 'approve', { cookie: A, body: { id: MM, email: 'schedule', at } });
ok(r.status === 200 && !r.data.warning, 'the comms manager approves and schedules', r.data);
ok(/^Published: Moving Money/.test(lastTo('judith@open-republic.co').subject) && /The email goes .* \(Kenya time\)/.test(lastTo('judith@open-republic.co').text), 'and its lead hears when it goes', lastTo('judith@open-republic.co').text);
ok(B.docs.has(MM) && !B.docs.has('drafts.' + MM) && B.docs.get(MM).title.startsWith('Safaricom and Airtel link'), 'approving publishes the edited page and removes the draft');
ok(c13.status === 'queued' && c13.scheduledAt === new Date(at).toISOString(), 'the email is scheduled in Brevo', c13);
r = await call('GET', 'item?id=' + MM, { cookie: A });
ok(r.data.state === 'scheduled' && r.data.allow.unschedule && !r.data.allow.edit && !r.data.allow.approve, 'the issue shows as scheduled; it can no longer be edited', r.data.allow);
ok(r.data.approvedBy === 'Judith Mwangoe and Amina' && r.data.history.some((h) => h.what === 'published') && r.data.history.some((h) => h.what === 'scheduled'), 'who approved, published and scheduled is recorded');
ok((await call('POST', 'approve', { cookie: A, body: { id: MM, email: 'now' } })).status === 400, 'an issue cannot be approved twice');
ok((await call('POST', 'save', { cookie: T, body: { id: MM, issue: edit } })).status === 404, 'an approved issue cannot be edited');
r = await call('POST', 'unschedule', { cookie: A, body: { id: MM } });
ok(r.status === 200 && c13.status === 'draft' && !c13.scheduledAt, 'stopping the schedule puts the email back to a draft', c13.status);
r = await call('GET', 'item?id=' + MM, { cookie: A });
ok(r.data.state === 'website' && r.data.allow.send, 'it is then on the website only, ready to send', r.data.state);
const before = B.inbox.length;
ok((await call('POST', 'send', { cookie: J, body: { id: MM, email: 'now' } })).status === 403, 'only the comms manager or an owner sends it later');
r = await call('POST', 'send', { cookie: A, body: { id: MM, email: 'now' } });
ok(r.status === 200 && c13.status === 'sent' && B.inbox.slice(before).some((m) => m.kind === 'campaign' && /list 8/.test(m.to)), 'send now sends it to the list', r.data);
r = await call('GET', 'items', { cookie: A });
const sentRow = r.data.done.find((x) => x.id === MM);
ok(sentRow?.state === 'sent' && sentRow.email.stats.delivered === 412, 'it is listed as sent, with Brevo figures', sentRow);
ok((await call('POST', 'send', { cookie: A, body: { id: MM, email: 'now' } })).status === 400, 'a sent email cannot be sent again');

// ---- Setting aside, bringing back, a red check, a failed send, a test ----
r = await call('POST', 'note', { cookie: A, body: { id: ITW, what: 'aside', note: 'Hold for now' } });
r = await call('GET', 'items', { cookie: A });
ok(r.data.aside.length === 1 && r.data.aside[0].id === ITW && !r.data.waiting.length, 'set aside moves it off the list to approve');
ok((await call('POST', 'approve', { cookie: A, body: { id: ITW, email: 'now' } })).status === 400, 'an issue set aside cannot be approved');
ok((await call('POST', 'note', { cookie: A, body: { id: ITW, what: 'restore' } })).status === 200, 'it can be brought back');
const itw = (await call('GET', 'item?id=' + ITW, { cookie: A })).data;
ok(itw.state === 'review' && itw.exact && itw.campaign.listId === 9, 'Identity This Week is back, its email matching the kit (list 9)', { state: itw.state, exact: itw.exact });
const broken = JSON.parse(JSON.stringify(itw.issueData));
broken.items[0].url = 'not a link';
await call('POST', 'save', { cookie: E, body: { id: ITW, issue: broken } });
r = await call('GET', 'item?id=' + ITW, { cookie: A });
ok(r.data.allow.approveBlocked && !r.data.allow.approve && r.data.checks.some((c) => c.level === 'stop'), 'a broken link blocks approval', r.data.allow);
ok((await call('POST', 'approve', { cookie: A, body: { id: ITW, email: 'now' } })).status === 400, 'the server refuses it too');
await call('POST', 'save', { cookie: E, body: { id: ITW, issue: itw.issueData } });
r = await call('POST', 'test', { cookie: A, body: { id: ITW } });
ok(r.status === 502 && /Add amina@open-republic.co in Brevo/.test(r.data.error), 'a test to an address Brevo does not know explains what to do', r.data);
r = await call('POST', 'test', { cookie: T, body: { id: ITW } });
ok(r.status === 200 && lastTo('tochukwu@open-republic.co').kind === 'test', 'a test goes to the person who asked', r.data);
B.fail.sendNow = 'Not enough email credits';
ok((await call('POST', 'approve', { cookie: T, body: { id: ITW, email: 'now' } })).data.skips, 'an owner cannot send it past the comms manager without saying so');
r = await call('POST', 'approve', { cookie: T, body: { id: ITW, email: 'now', instead: true } });
ok(r.status === 200 && /email did not go: Brevo 400: Not enough email credits/.test(r.data.warning) && B.docs.has(ITW), 'if Brevo refuses, the page is still published and the reason shown', r.data);
r = await call('GET', 'item?id=' + ITW, { cookie: T });
ok(r.data.state === 'email-failed' && r.data.allow.send, 'the issue says the email did not go, with a button to try again', r.data.state);
{ // someone changed the sender in Brevo by hand after the issue was signed
  const c = [...B.campaigns.values()].find((x) => x.recipients.lists[0] === 9);
  c.sender = { name: 'Old sender', email: 'hello@open-republic.co' }; c.replyTo = 'old@open-republic.co';
}
r = await call('POST', 'send', { cookie: T, body: { id: ITW, email: 'schedule', at: inHours(3) } });
const c14 = [...B.campaigns.values()].find((c) => c.recipients.lists[0] === 9);
ok(r.status === 200 && c14.status === 'queued', 'it can then be scheduled', r.data);
ok(c14.sender?.name === 'Ashish Chakrabarti | Open Republic' && c14.replyTo === 'ashish@open-republic.co', 'and it goes out from the person who signs it', [c14.sender, c14.replyTo]);

// ---- Removing someone, signing out ----
ok((await call('POST', 'team', { cookie: T, body: { op: 'remove', email: 'vera@partner.org' } })).status === 200, 'an owner removes someone');
ok((await call('GET', 'me', { cookie: V })).status === 401, 'once removed, their session no longer works');
ok((await call('POST', 'team', { cookie: T, body: { op: 'role', email: 'eddie@open-republic.co', role: 'approver' } })).status === 200, 'an owner changes a role');
r = await call('GET', 'item?id=' + MM, { cookie: E });
ok(r.data && (await call('GET', 'me', { cookie: E })).data.viewer.role === 'approver', 'the new role applies at once');
r = await call('POST', 'sign-out', { cookie: T });
ok(r.status === 200 && /^or_comms=$/.test(r.cookie), 'signing out clears the cookie');
ok([...B.docs.keys()].filter((k) => k.startsWith('comms.')).every((k) => /^comms\.(team|newsletter-)/.test(k)), 'Comms keeps its records under comms.* ids only');

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
