// End-to-end test of standing in for the comms manager while they are away (netlify/lib/comms-standin.mjs), through the
// real API (netlify/functions/comms.mjs), against the fake Sanity and Brevo in fake-backend.mjs.
//
//   node scripts/comms/test-standin.mjs [path to a node_modules folder that has groq-js]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { createBackend, seedFrom } from './fake-backend.mjs';

const here = new URL('./', import.meta.url).pathname;
const deps = process.argv[2] || here + '../../node_modules';
const require = createRequire(deps.replace(/\/?$/, '/') + 'x.js');
const groq = await import(require.resolve('groq-js'));

const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const drafts = ['payments-2026-12-14.json', 'identity-2026-12-14.json'].map((f) => read(here + 'fixtures/' + f));
const seed = seedFrom({ drafts, lists: { 8: 412, 9: 268, 10: 197, 11: 154 }, contacts: ['tochukwu@open-republic.co'] });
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
const ok = (cond, what, extra) => { if (cond) passed++; else { failed++; console.log('FAIL', what, extra === undefined ? '' : JSON.stringify(extra).slice(0, 500)); } };
const ORIGIN = 'https://open-republic.co';
async function call(method, path, { body, cookie, raw, type } = {}) {
  const headers = { ...(cookie ? { cookie } : {}), ...(body ? { 'content-type': 'application/json' } : {}), ...(raw ? { 'content-type': type } : {}), ...(method === 'POST' ? { origin: ORIGIN } : {}) };
  const res = await handler(new Request(ORIGIN + '/api/comms/' + path, { method, headers, body: raw || (body ? JSON.stringify(body) : undefined) }));
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  return { status: res.status, data, cookie: (res.headers.get('set-cookie') || '').split(';')[0] };
}
const mails = (email) => B.inbox.filter((m) => m.to === email);
const lastTo = (email) => mails(email).at(-1);
async function signIn(email) {
  await call('POST', 'sign-in', { body: { email } });
  const mail = lastTo(email);
  const link = /href="([^"]+\/api\/comms\/verify\?[^"]+)"/.exec(mail.html)[1].replace(/&amp;/g, '&');
  return (await call('GET', link.replace(ORIGIN + '/api/comms/', ''))).cookie;
}
const doc = (id) => B.docs.get(id);
const day = (n) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Nairobi', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now() + n * 86400000));
const T = await signIn('tochukwu@open-republic.co');
const add = (email, name, role) => call('POST', 'team', { cookie: T, body: { op: 'add', email, name, role } });
await add('amina@open-republic.co', 'Amina Odhiambo', 'approver');
await add('alexandra@open-republic.co', 'Alexandra Essirard', 'writer');
await add('judith@open-republic.co', 'Judith Mwangoe', 'viewer');
await add('eddie@open-republic.co', 'Eddie Otieno', 'editor');
await add('betty@open-republic.co', 'Betty Chiwayu', 'viewer');
const [A, AL, J, E, BE] = await Promise.all(['amina', 'alexandra', 'judith', 'eddie', 'betty'].map((n) => signIn(`${n}@open-republic.co`)));
const AM = 'amina@open-republic.co';
const standIn = (cookie, body) => call('POST', 'standin', { cookie, body: { manager: AM, ...body } });
const me = async (cookie) => (await call('GET', 'me', { cookie })).data.viewer;
const news = async (cookie, title, more = {}) => {
  const c = await call('POST', 'create', { cookie, body: { kind: 'news', piece: { title, date: '2026-12-29', summary: 'News.', body: [{ _type: 'block', style: 'normal', children: [{ _type: 'span', text: 'Text.' }], markDefs: [] }], ...more } } });
  const s = await call('POST', 'submit', { cookie, body: { id: c.data.id } });
  return { id: c.data.id, to: s.data.to, error: s.data.error };
};
const item = async (cookie, id) => (await call('GET', 'item?id=' + id, { cookie })).data;
// someone's emails since a point
const since = (n, email) => B.inbox.slice(n).filter((m) => m.to === email && !/sign-in link/.test(m.subject));

// ---- Who may choose ----
let r = await standIn(E, { person: 'betty@open-republic.co' });
ok(r.status === 403, 'an editor cannot choose who stands in', r.data);
ok((await standIn(J, { person: 'betty@open-republic.co' })).status === 403, 'nor can a practice lead');
ok((await standIn(A, { person: AM })).status === 400 && (await standIn(A, { person: 'nobody@x.org' })).status === 400, 'it is someone else, who can sign in');
ok((await call('POST', 'standin', { cookie: T, body: { manager: 'eddie@open-republic.co', person: 'betty@open-republic.co' } })).status === 400, 'only the comms manager has a stand-in');
ok((await standIn(A, { person: 'eddie@open-republic.co', from: day(-1) })).status === 400 && (await standIn(A, { person: 'eddie@open-republic.co', from: day(3), until: day(2) })).status === 400
  && (await standIn(A, { person: 'eddie@open-republic.co', from: '2027-02-31' })).status === 400, 'the days are checked');
ok((await standIn(A, { end: true })).status === 400, 'nothing to end yet');

// ---- The comms manager chooses, from today ----
const N1 = await news(AL, 'We opened an office');
ok(N1.to.join() === 'Amina Odhiambo', 'before that, news for the whole firm goes to the comms manager', N1);
let n = B.inbox.length;
r = await standIn(A, { person: 'eddie@open-republic.co', until: day(7) });
ok(r.status === 200 && r.data.now && doc('comms.team').standIns.length === 1, 'the comms manager names a stand-in', r.data);
let m = since(n, 'eddie@open-republic.co');
ok(m.length === 1 && /You stand in for Amina Odhiambo/.test(m[0].subject) && /asked you to stand in for them as comms manager from today until /.test(m[0].text) && /These are waiting for you now:\s+News from us: We opened an office\s+Identity This Week/.test(m[0].text), 'they get an email with the days and what waits', m[0]?.text);
ok(since(n, 'tochukwu@open-republic.co').length === 1 && /You can choose someone else on the Team page/.test(since(n, 'tochukwu@open-republic.co')[0].text) && !since(n, AM).length, 'the owner hears, and can choose someone else');
let v = await me(E);
ok(v.role === 'approver' && v.roleName === 'Stand-in comms manager' && v.can.approve && !v.can.people && v.standsInFor.name === 'Amina Odhiambo', 'the stand-in has the comms manager\'s role for now', v);
v = await me(A);
ok(v.away.name === 'Eddie Otieno' && v.can.approve, 'the comms manager sees who stands in', v);
r = await call('GET', 'team', { cookie: AL });
ok(r.data.standIns.length === 1 && r.data.standIns[0].name === 'Eddie Otieno' && r.data.standIns[0].now && r.data.members.find((x) => x.email === 'eddie@open-republic.co').role === 'editor', 'everyone sees it on the Team page, and the stand-in keeps their own role underneath', r.data.standIns);
ok((await standIn(E, { person: 'betty@open-republic.co' })).status === 403, 'a stand-in cannot pass it on');
ok((await call('POST', 'team', { cookie: E, body: { op: 'add', email: 'x@y.org', role: 'viewer' } })).status === 403, 'nor add people');

// ---- What the stand-in does ----
let d = await item(E, N1.id);
ok(d.allow.approve && d.approval.publishes && !d.approval.skips.length && d.approval.final.map((p) => p.name).join() === 'Eddie Otieno' && d.approval.final[0].standsIn === 'Amina Odhiambo', 'what waited for the comms manager now waits for the stand-in', d.approval);
ok(!(await call('GET', 'items', { cookie: A })).data.waiting.find((x) => x.id === N1.id).forYou, 'and no longer for the comms manager');
d = await item(A, N1.id);
ok(d.allow.approve && d.approval.publishes && !d.approval.skips.length, 'who can still approve it if they are back early', d.approval);
d = await item(T, N1.id);
ok(d.approval.publishes && d.approval.skips.map((p) => p.name).join() === 'Eddie Otieno', 'an owner has to say so to go ahead without the stand-in', d.approval.skips);
r = await call('POST', 'approve', { cookie: T, body: { id: N1.id } });
ok(r.status === 400 && /Eddie Otieno \(standing in for Amina Odhiambo\) has not approved it/.test(r.data.error), 'the refusal names the stand-in', r.data);
r = await call('POST', 'approve', { cookie: E, body: { id: N1.id } });
ok(r.status === 200 && doc(N1.id), 'the stand-in publishes it', r.data);
d = await item(T, N1.id);
ok(d.history.some((h) => h.what === 'approved' && h.name === 'Eddie Otieno' && /Standing in for Amina Odhiambo as comms manager/.test(h.note)), 'the activity says they stood in', d.history.slice(0, 3));
const N2 = await news(AL, 'Payments news', { practice: 'pay' });
ok(N2.to.join() === 'Judith Mwangoe', 'the practice lead still comes first', N2);
d = await item(J, N2.id);
ok(d.approval.final[0].name === 'Eddie Otieno' && !d.approval.publishes, 'then the stand-in', d.approval);
n = B.inbox.length;
r = await call('POST', 'approve', { cookie: J, body: { id: N2.id } });
ok(r.data.to.join() === 'Eddie Otieno' && since(n, 'eddie@open-republic.co').length === 1 && !since(n, AM).length, 'the lead\'s approval goes to the stand-in, not to the comms manager', r.data);
const N3 = await news(E, 'News by the stand-in');
ok(N3.to.join() === 'Tochukwu Egesi', 'what the stand-in wrote goes to an owner: nobody approves their own writing on their own', N3);
d = await item(E, N3.id);
ok(!d.allow.approve && d.approval.wroteStandIn === 'Eddie Otieno', 'and the page says why', d.approval);
const MM = 'newsletter-payments-2026-12-14';
await call('POST', 'approve', { cookie: J, body: { id: MM } });
r = await call('POST', 'approve', { cookie: E, body: { id: MM, email: 'none' } });
ok(r.status === 200 && doc(MM), 'the stand-in gives a newsletter the final approval too', r.data);

// ---- An owner chooses someone else ----
n = B.inbox.length;
r = await standIn(T, { person: 'betty@open-republic.co', until: day(7) });
ok(r.status === 200 && doc('comms.team').standIns.length === 1 && doc('comms.team').standIns[0].person === 'betty@open-republic.co', 'an owner chooses someone else', r.data);
ok(/asked Betty Chiwayu to stand in for Amina Odhiambo as comms manager, so you no longer do/.test(since(n, 'eddie@open-republic.co')[0]?.text) && /asked you to stand in for Amina Odhiambo as comms manager/.test(since(n, 'betty@open-republic.co')[0]?.text)
  && /asked Betty Chiwayu to stand in for you/.test(since(n, AM)[0]?.text), 'all three hear', B.inbox.slice(n).map((x) => [x.to, x.subject]));
ok((await me(E)).role === 'editor' && (await me(BE)).role === 'approver', 'the role moves with it');
ok((await call('POST', 'approve', { cookie: E, body: { id: N2.id, instead: true } })).status === 403, 'the one before can no longer publish');
r = await standIn(T, { person: 'betty@open-republic.co', until: day(7) });
ok(r.data.unchanged, 'choosing the same again changes nothing');
n = B.inbox.length;
r = await standIn(A, { person: 'betty@open-republic.co', until: '' });
ok(r.status === 200 && !doc('comms.team').standIns[0].until && /changed the days/.test(since(n, 'betty@open-republic.co')[0].text), 'the days can change, with no last day', since(n, 'betty@open-republic.co')[0]?.text);

// ---- Back again ----
n = B.inbox.length;
r = await standIn(A, { end: true });
ok(r.data.ended && !doc('comms.team').standIns.length && (await me(BE)).role === 'viewer' && since(n, 'betty@open-republic.co').length === 1 && !since(n, AM).length, 'the comms manager ends it when they are back', B.inbox.slice(n).map((x) => [x.to, x.subject]));
ok((await call('GET', 'items', { cookie: A })).data.waiting.find((x) => x.id === N2.id).forYou, 'and what waits is theirs again');

// ---- Days ahead, and the hourly run ----
n = B.inbox.length;
r = await standIn(A, { person: 'eddie@open-republic.co', from: day(3), until: day(5) });
ok(r.data.now === false && (await me(E)).role === 'editor' && !/waiting for you/.test(since(n, 'eddie@open-republic.co')[0].text), 'a stand-in named for later starts later', r.data);
const run = () => digest(new Request(ORIGIN + '/.netlify/functions/comms-digest'));
n = B.inbox.length;
await run();
ok(!since(n, 'eddie@open-republic.co').some((x) => /stand in/.test(x.subject)), 'nothing is said before the day');
const shift = (from, until) => { const t = doc('comms.team'); t.standIns = t.standIns.map((s) => ({ ...s, from, until })); };
shift(day(0), day(2));
await run(); await run();
m = since(n, 'eddie@open-republic.co').filter((x) => /From today you stand in for Amina Odhiambo/.test(x.subject));
ok(m.length === 1 && /News from us: Payments news/.test(m[0].text) && (await me(E)).role === 'approver', 'on the day, the hourly run tells them once, with what waits', m.map((x) => x.text));
shift(day(-3), day(-1));
ok((await me(E)).role === 'editor' && !(await call('GET', 'team', { cookie: A })).data.standIns.length, 'after the last day it is over, before any hourly run');
n = B.inbox.length;
await run(); await run();
ok(since(n, 'eddie@open-republic.co').length === 1 && since(n, AM).length === 1 && /You are the comms manager again/.test(since(n, AM)[0].subject) && /Payments news/.test(since(n, AM)[0].text) && !doc('comms.team').standIns.length, 'both hear once that it is over', B.inbox.slice(n).map((x) => [x.to, x.subject]));

// ---- Two comms managers, and people leaving ----
await add('monica@open-republic.co', 'Monica Fluke', 'approver');
await call('POST', 'standin', { cookie: T, body: { manager: 'monica@open-republic.co', person: 'eddie@open-republic.co', from: day(1), until: day(4) } });
r = await standIn(A, { person: 'monica@open-republic.co', from: day(2), until: day(3) });
ok(r.status === 400 && /Monica Fluke is away on some of those days too/.test(r.data.error), 'someone who is away cannot stand in', r.data);
ok((await standIn(A, { person: 'monica@open-republic.co', from: day(5), until: day(6) })).status === 200, 'but can on other days');
await call('POST', 'team', { cookie: T, body: { op: 'remove', email: 'monica@open-republic.co' } });
ok(!doc('comms.team').standIns.length, 'taking someone off Comms ends what they stand in for, and who stands in for them', doc('comms.team').standIns);
await standIn(A, { person: 'betty@open-republic.co' });
await call('POST', 'team', { cookie: T, body: { op: 'role', email: AM, role: 'editor' } });
ok(!doc('comms.team').standIns.length && (await me(BE)).role === 'viewer', 'giving the comms manager another role ends it too');
await call('POST', 'team', { cookie: T, body: { op: 'role', email: 'betty@open-republic.co', role: 'approver' } });
ok((await item(BE, N2.id)).approval.publishes, 'an owner can also hand the role over for good');

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
