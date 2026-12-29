// End-to-end test of blogs, research, news, podcasts, events and media coverage in Comms (netlify/lib/comms-pieces.mjs)
// through the real API (netlify/functions/comms.mjs), against the stand-ins for Sanity and Brevo in fake-backend.mjs.
//
//   node scripts/comms/test-pieces.mjs [path to a node_modules folder that has groq-js]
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
// As the website has them: a draft blog someone started in the Sanity Studio, and a published report
const PHOTO = 'image-1111111111111111111111111111111111111111-2000x1250-jpg';
seed.docs.push(
  { _id: 'drafts.insight-country-first', _type: 'insight', kind: 'blog', title: 'Country first: what it means in practice', slug: { _type: 'slug', current: 'country-first-what-it-means-in-practice' }, date: '2026-12-20', summary: 'How we work.', authors: [{ _type: 'reference', _key: 'a1', _ref: 'person-tochukwu-egesi' }], body: [] },
  { _id: 'insight-open-banking', _type: 'insight', kind: 'research', title: 'From open banking to open economy', slug: { _type: 'slug', current: 'from-open-banking-to-open-economy' }, date: '2026-12-01', summary: 'A report.', practice: 'oe', authors: [{ _type: 'reference', _key: 'a2', _ref: 'person-monica-fluke' }], body: [] },
  { _id: PHOTO, _type: 'sanity.imageAsset', url: 'https://cdn.sanity.io/images/y30kjbe0/production/1111111111111111111111111111111111111111-2000x1250.jpg', description: '', creditLine: '', metadata: { dimensions: { width: 2000, height: 1250, aspectRatio: 1.6 } } },
);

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
const T = await signIn('tochukwu@open-republic.co');
const add = (email, name, role) => call('POST', 'team', { cookie: T, body: { op: 'add', email, name, role } });
await add('amina@open-republic.co', 'Amina', 'approver');
await add('alexandra@open-republic.co', 'Alexandra Essirard', 'writer');
await add('chinonso@open-republic.co', 'Chinonso Ezebuiro', 'writer');
await add('judith@open-republic.co', 'Judith Mwangoe', 'viewer');
await add('eddie@open-republic.co', 'Eddie', 'editor');
const [A, AL, CH, J, E] = await Promise.all(['amina', 'alexandra', 'chinonso', 'judith', 'eddie'].map((n) => signIn(`${n}@open-republic.co`)));

// ---- Roles and practice leads ----
let r = await call('GET', 'me', { cookie: AL });
ok(r.data.viewer.role === 'writer' && r.data.viewer.can.write && !r.data.viewer.can.edit, 'a writer writes but does not edit everything', r.data.viewer);
r = await call('GET', 'team', { cookie: AL });
const lead = (k) => r.data.practices.find((p) => p.practice === k);
ok(r.data.practices.length === 5 && lead('pay').person.name === 'Judith Mwangoe' && lead('dfs').person.name === 'Chinonso Ezebuiro' && lead('egov').person.name === 'Tochukwu Egesi'
  && lead('id').person.name === 'Ashish Chakrabarti' && lead('oe').person.name === 'Monica Fluke', 'the five practices start with their leads (29 Dec 2026)', r.data.practices.map((p) => [p.practice, p.person?.name]));
ok(lead('pay').newsletter.name === 'Moving Money' && !lead('dfs').newsletter && lead('dfs').access === 'Writer', 'the team page shows which newsletter each lead signs, and who can sign in', lead('dfs'));

// ---- Writing a blog ----
ok((await call('POST', 'create', { cookie: J, body: { kind: 'blog', piece: { title: 'x' } } })).status === 403, 'a viewer cannot start a blog');
ok((await call('POST', 'create', { cookie: AL, body: { kind: 'blog', piece: { title: '  ' } } })).status === 400, 'a blog needs a title to be saved');
ok((await call('POST', 'create', { cookie: AL, body: { kind: 'essay', piece: { title: 'x' } } })).status === 400, 'an unknown kind is refused');
r = await call('POST', 'create', { cookie: AL, body: { kind: 'blog', piece: { title: 'Why instant payments need a business model', date: '2026-12-29', authors: ['person-alexandra-essirard', 'person-nobody'] } } });
const BLOG = r.data?.id;
ok(r.status === 200 && /^insight-[0-9a-f]{12}$/.test(BLOG), 'a writer starts a blog', r.data);
let d = doc('drafts.' + BLOG);
ok(d && d._type === 'insight' && d.kind === 'blog' && d.slug.current === 'why-instant-payments-need-a-business-model' && !doc(BLOG), 'it is a draft in Sanity, with a web address from its title, and not on the website', d);
ok(d.authors.length === 1 && d.authors[0]._ref === 'person-alexandra-essirard' && d.authors[0]._key, 'only people on the website can be authors', d.authors);
r = await call('GET', 'items', { cookie: T });
ok(r.data.drafts.some((x) => x.id === BLOG && x.state === 'writing' && x.writer === 'Alexandra Essirard') && r.data.drafts.some((x) => x.id === 'insight-country-first' && !x.writer),
  'Drafts lists it, and the blog started in the Sanity Studio', r.data.drafts.map((x) => [x.id, x.state]));
ok(r.data.done.some((x) => x.id === 'insight-open-banking' && x.state === 'published' && x.kindName === 'Report or research'), 'published pieces are under Published', r.data.done.map((x) => x.id));

const body = [
  { _type: 'block', style: 'normal', children: [{ _type: 'span', text: 'Instant payments are ' }, { _type: 'span', text: 'free', marks: ['strong'] }, { _type: 'span', text: ' to use but not to run. ', marks: [] }, { _type: 'span', text: 'Read the BIS paper', marks: ['l1'] }, { _type: 'span', text: ' or ', marks: [] }, { _type: 'span', text: 'this', marks: ['bad'] }], markDefs: [{ _key: 'l1', _type: 'link', href: 'https://www.bis.org/cpmi/' }, { _key: 'bad', _type: 'link', href: 'javascript:alert(1)' }] },
  { _type: 'block', style: 'h1', children: [{ _type: 'span', text: 'Who pays' }], markDefs: [] },
  { _type: 'block', style: 'normal', listItem: 'bullet', level: 1, children: [{ _type: 'span', text: 'Banks' }], markDefs: [] },
  { _type: 'block', style: 'normal', listItem: 'bullet', level: 1, children: [{ _type: 'span', text: 'Merchants' }], markDefs: [] },
  { _type: 'block', style: 'normal', children: [{ _type: 'span', text: '   ' }], markDefs: [] },
  { _type: 'figure', asset: { _type: 'reference', _ref: PHOTO }, alt: '' },
  { _type: 'code', code: 'x' },
];
const blog = (more = {}) => ({ kind: 'blog', title: 'Why instant payments need a business model', date: '2026-12-29', summary: 'Free to use is not free to run.', authors: ['person-alexandra-essirard', 'person-betty-chiwayu'], practice: 'pay', countries: ['Kenya', 'Atlantis'], body, keyPoints: ['One', '', 'Two'], ...more });
r = await call('POST', 'save', { cookie: AL, body: { id: BLOG, piece: blog() } });
d = doc('drafts.' + BLOG);
ok(r.status === 200 && d.authors.map((a) => a._ref).join() === 'person-alexandra-essirard,person-betty-chiwayu', 'a blog can have more than one author, in the order chosen', d.authors);
ok(d.practice === 'pay' && d.countries.join() === 'Kenya' && d.keyPoints.join() === 'One,Two', 'the practice, countries (from the list) and key points are kept', [d.practice, d.countries, d.keyPoints]);
ok(d.body.length === 5 && d.body[1].style === 'normal' && d.body[0].markDefs.length === 1 && d.body[0].markDefs[0].href === 'https://www.bis.org/cpmi/' && !d.body.some((b) => b._type === 'code'),
  'the article keeps only what the website shows: a heading it has no style for becomes a paragraph, a javascript link and an empty paragraph go', d.body.map((b) => [b._type, b.style, b.listItem]));
ok(d.body[0].children.map((c) => c.text).join('') === 'Instant payments are free to use but not to run. Read the BIS paper or this' && d.body.every((b) => b._key), 'the text survives, and every block has a key');
r = await call('GET', 'item?id=' + BLOG, { cookie: AL });
ok(r.data.type === 'piece' && r.data.state === 'writing' && r.data.approval.lead.name === 'Judith Mwangoe' && r.data.approval.practiceName === 'Payments and transaction banking', 'it goes to the lead of the practice it speaks to', r.data.approval);
ok(r.data.checks.some((c) => c.level === 'stop' && /picture .*no description/.test(c.text)) && r.data.allow.submitBlocked && !r.data.allow.approve, 'a picture without a description must be fixed first; the writer cannot approve', r.data.checks);
ok(r.data.page.authors.map((a) => a.name).join() === 'Alexandra Essirard,Betty Chiwayu' && r.data.page.kicker === 'Blog', 'the page preview has both authors', r.data.page);
ok((await call('POST', 'submit', { cookie: AL, body: { id: BLOG } })).status === 400, 'it cannot be sent for review with a red check');
ok((await call('POST', 'save', { cookie: CH, body: { id: BLOG, piece: blog({ title: 'Hijacked' }) } })).status === 403, 'another writer cannot change it');
body[5].alt = 'A market in Nairobi';
r = await call('POST', 'save', { cookie: E, body: { id: BLOG, piece: blog({ photo: { asset: PHOTO, alt: 'Traders at a market', credit: 'Pexels', focus: [0.3, 0.6] } }) } });
ok(r.status === 200 && doc('drafts.' + BLOG).image.asset._ref === PHOTO && doc('drafts.' + BLOG).image.hotspot.x === 0.3 && doc(PHOTO).description === 'Traders at a market' && doc(PHOTO).creditLine === 'Pexels',
  'an editor can change it; the photo keeps its focus, and its description and credit go on the picture', doc('drafts.' + BLOG).image);
ok((await call('POST', 'save', { cookie: AL, body: { id: BLOG, piece: blog({ photo: { asset: 'image-2222222222222222222222222222222222222222-10x10-jpg', alt: 'x', credit: 'y' } }) } })).status === 400, 'a photo that is not in the library is refused');

// ---- Step 1: the practice lead approves first, never an author ----
const before = B.inbox.length;
r = await call('POST', 'submit', { cookie: AL, body: { id: BLOG, note: 'Ready when you are.' } });
ok(r.status === 200 && r.data.to.join() === 'Judith Mwangoe', 'the writer sends it for review to the practice lead', r.data);
const sent = B.inbox.slice(before);
ok(sent.length === 1 && sent[0].to === 'judith@open-republic.co' && /^To approve: Why instant payments/.test(sent[0].subject) && /Payments and transaction banking, which you lead/.test(sent[0].text) && /Ready when you are/.test(sent[0].text)
  && /\/comms\/#\/item\/insight-/.test(sent[0].html), 'the lead gets an email with a link to it', sent.map((m) => [m.to, m.subject]));
r = await call('GET', 'items', { cookie: J });
ok(r.data.waiting.some((x) => x.id === BLOG && x.forYou && x.state === 'review'), 'it waits for approval, marked for the lead', r.data.waiting.map((x) => [x.id, x.forYou]));
r = await call('GET', 'items', { cookie: A });
ok(r.data.waiting.some((x) => x.id === BLOG && !x.forYou && x.stage === 'lead' && x.stateText === 'With the practice lead'), 'a comms manager sees it, but it is with the practice lead');
ok(/It then goes to Amina \(comms manager\) for the final approval, which publishes it/.test(sent[0].text), 'the email says what happens after the lead approves it', sent[0].text);
ok((await call('POST', 'approve', { cookie: AL, body: { id: BLOG } })).status === 403, 'its writer cannot approve it');
ok((await call('POST', 'approve', { cookie: CH, body: { id: BLOG } })).status === 403, 'a writer who does not lead the practice cannot approve it');
r = await call('POST', 'note', { cookie: J, body: { id: BLOG, what: 'changes', note: 'Add a line on merchants.' } });
ok(r.status === 200 && (await call('GET', 'item?id=' + BLOG, { cookie: J })).data.state === 'changes' && /Add a line on merchants/.test(lastTo('alexandra@open-republic.co').text), 'the lead asks for changes, and the writer hears', lastTo('alexandra@open-republic.co')?.subject);
ok((await call('POST', 'approve', { cookie: J, body: { id: BLOG } })).status === 400, 'it cannot be approved while changes are asked for');
r = await call('GET', 'items', { cookie: AL });
ok(r.data.drafts.some((x) => x.id === BLOG && x.state === 'changes' && x.forYou && x.authors[0].you && !x.authors[1].you) && !r.data.waiting.some((x) => x.id === BLOG), 'it is back in Drafts, marked for its writer', r.data.drafts.map((x) => [x.id, x.state, x.forYou]));
ok(!(await call('GET', 'items', { cookie: J })).data.drafts.find((x) => x.id === BLOG).forYou, 'and not for the lead, who has nothing to do now');
await call('POST', 'save', { cookie: AL, body: { id: BLOG, piece: blog({ summary: 'Free to use is not free to run, for banks or merchants.', photo: { asset: PHOTO, alt: 'Traders at a market', credit: 'Pexels', focus: [0.3, 0.6] } }) } });
ok((await call('GET', 'item?id=' + BLOG, { cookie: J })).data.state === 'changes', 'editing keeps it with the writer until they send it back');
ok((await call('POST', 'submit', { cookie: AL, body: { id: BLOG } })).status === 200, 'the writer sends it back for review');
let b0 = B.inbox.length;
r = await call('GET', 'item?id=' + BLOG, { cookie: J });
ok(r.data.allow.approve && !r.data.approval.publishes && r.data.approval.stage === 'lead' && r.data.approval.final.map((p) => p.name).join() === 'Amina', 'the lead can approve it, which does not publish it', r.data.approval);
r = await call('POST', 'approve', { cookie: J, body: { id: BLOG, note: 'Good to go.' } });
ok(r.status === 200 && r.data.passed && r.data.to.join() === 'Amina' && !doc(BLOG) && doc('drafts.' + BLOG), 'the lead approves: it goes to the comms manager, and is not on the website', r.data);
let ms = B.inbox.slice(b0);
ok(ms.length === 2 && ms[0].to === 'amina@open-republic.co' && /^For final approval: /.test(ms[0].subject) && /Judith Mwangoe approved .* for Payments and transaction banking\. It now needs your final approval/.test(ms[0].text) && /Good to go/.test(ms[0].text), 'the comms manager gets an email, with the lead\'s note', ms.map((m) => [m.to, m.subject]));
ok(ms[1].to === 'alexandra@open-republic.co' && /^Approved by Judith Mwangoe: /.test(ms[1].subject) && /now with Amina \(comms manager\) for the final approval/.test(ms[1].text), 'the writer hears where it is', ms[1]);
ok((await call('POST', 'approve', { cookie: J, body: { id: BLOG } })).status === 403, 'the lead cannot give the final approval too');

// ---- Step 2: the comms manager approves and publishes ----
r = await call('GET', 'items', { cookie: A });
ok(r.data.waiting[0].id === BLOG && r.data.waiting[0].forYou && r.data.waiting[0].leadDone === 'Judith Mwangoe', 'it now waits for the comms manager, first in the list', r.data.waiting.map((x) => [x.id, x.forYou]));
ok(!(await call('GET', 'items', { cookie: J })).data.waiting.find((x) => x.id === BLOG).forYou && (await call('GET', 'items', { cookie: T })).data.waiting.find((x) => x.id === BLOG).stateText === 'With the comms manager', 'and not for the lead; everyone sees it is with the comms manager');
const p1 = blog({ summary: 'Free to use is not free to run, for banks or merchants.', photo: { asset: PHOTO, alt: 'Traders at a market', credit: 'Pexels', focus: [0.3, 0.6] } });
// the comms manager's own edit keeps the lead's approval; an author's or an editor's sends it back to the lead
r = await call('POST', 'save', { cookie: A, body: { id: BLOG, piece: { ...p1, summary: 'Free to use is not free to run, for banks and merchants.' } } });
ok(r.status === 200 && !r.data.again && (await call('GET', 'item?id=' + BLOG, { cookie: A })).data.approval.stage === 'final', 'the comms manager edits it and it stays with them', r.data);
ok(!(await call('GET', 'item?id=' + BLOG, { cookie: A })).data.undoes && (await call('GET', 'item?id=' + BLOG, { cookie: AL })).data.undoes && (await call('GET', 'item?id=' + BLOG, { cookie: E })).data.undoes, 'its author and an editor are told that a change sends it back to the lead');
b0 = B.inbox.length;
r = await call('POST', 'save', { cookie: AL, body: { id: BLOG, piece: p1 } });
ms = B.inbox.slice(b0);
ok(r.status === 200 && r.data.again && r.data.to.join() === 'Judith Mwangoe' && ms.length === 1 && ms[0].to === 'judith@open-republic.co' && /after you approved it, so it is back with you/.test(ms[0].text), 'its author changes it: it is back with the lead, who hears', [r.data, ms.map((m) => [m.to, m.subject])]);
r = await call('POST', 'approve', { cookie: T, body: { id: BLOG } });
ok(r.status === 400 && r.data.skips && /Judith Mwangoe \(practice lead\) and Amina \(comms manager\) have not approved it/.test(r.data.error) && !doc(BLOG), 'an owner cannot go past both without saying so', r.data);
ok((await call('POST', 'approve', { cookie: A, body: { id: BLOG } })).data.skips, 'nor the comms manager past the lead');
await call('POST', 'approve', { cookie: J, body: { id: BLOG } });
r = await call('POST', 'approve', { cookie: T, body: { id: BLOG } });
ok(r.status === 400 && /^Amina \(comms manager\) has not approved it/.test(r.data.error), 'nor an owner past the comms manager', r.data);
// the comms manager asks for changes: back to the writer, and through the lead again
b0 = B.inbox.length;
r = await call('POST', 'note', { cookie: A, body: { id: BLOG, what: 'changes', note: 'Shorter title, please.' } });
ms = B.inbox.slice(b0);
ok(r.status === 200 && ms.map((m) => m.to).join() === 'alexandra@open-republic.co,judith@open-republic.co' && /which you approved/.test(ms[1].text) && /send it for review again/.test(ms[0].text), 'the comms manager asks for changes: the writer and the lead hear', ms.map((m) => [m.to, m.subject]));
r = await call('POST', 'submit', { cookie: AL, body: { id: BLOG } });
ok(r.data.to.join() === 'Judith Mwangoe', 'sent back, it goes through the lead again', r.data);
await call('POST', 'approve', { cookie: J, body: { id: BLOG } });
b0 = B.inbox.length;
r = await call('POST', 'approve', { cookie: A, body: { id: BLOG } });
d = doc(BLOG);
ok(r.status === 200 && d && !doc('drafts.' + BLOG) && d.title === 'Why instant payments need a business model' && d.authors.length === 2 && d.summary.includes('merchants'), 'the comms manager gives the final approval: the page is published', r.data);
ms = B.inbox.slice(b0);
ok(ms.map((m) => m.to).sort().join() === 'alexandra@open-republic.co,judith@open-republic.co' && /^Published: /.test(ms[0].subject) && /open-republic.co\/insights\/why-instant-payments-need-a-business-model\//.test(ms[0].text), 'the writer and the lead hear it is published, with the address', ms.map((m) => [m.to, m.subject]));
r = await call('GET', 'item?id=' + BLOG, { cookie: AL });
ok(r.data.state === 'published' && r.data.approvedBy === 'Judith Mwangoe and Amina' && r.data.allow.edit && !r.data.allow.unpublish && ['leadok', 'approved'].every((w) => r.data.history.some((h) => h.what === w)), 'it is on the website, approved by both; the writer can edit it but not take it down', [r.data.approvedBy, r.data.allow]);
const both = async (id, more = {}) => { await call('POST', 'approve', { cookie: J, body: { id } }); return call('POST', 'approve', { cookie: A, body: { id, ...more } }); };

// ---- Changing a published page ----
r = await call('POST', 'save', { cookie: AL, body: { id: BLOG, piece: blog({ title: 'Instant payments need a business model', slug: 'new-address', photo: { asset: PHOTO, alt: 'Traders at a market', credit: 'Pexels', focus: [0.3, 0.6] } }) } });
ok(r.status === 200 && doc('drafts.' + BLOG).title === 'Instant payments need a business model' && doc(BLOG).title === 'Why instant payments need a business model', 'a change to a published page is a draft; the website keeps the page as it was');
ok(doc('drafts.' + BLOG).slug.current === 'why-instant-payments-need-a-business-model', 'a published page keeps its web address, so links to it still work');
r = await call('GET', 'items', { cookie: AL });
ok(r.data.drafts.some((x) => x.id === BLOG && x.changesToLive), 'it shows in Drafts as changes to a page on the website');
r = await call('POST', 'delete', { cookie: AL, body: { id: BLOG } });
ok(r.status === 200 && r.data.kept && !doc('drafts.' + BLOG) && doc(BLOG), 'throwing the changes away keeps the published page', r.data);
ok((await call('POST', 'unpublish', { cookie: AL, body: { id: BLOG } })).status === 403, 'its writer cannot take it off the website');
ok((await call('POST', 'unpublish', { cookie: J, body: { id: BLOG } })).status === 403, 'nor its lead: what is on the website is with the comms manager');
r = await call('POST', 'unpublish', { cookie: A, body: { id: BLOG } });
ok(r.status === 200 && !doc(BLOG) && doc('drafts.' + BLOG) && (await call('GET', 'item?id=' + BLOG, { cookie: J })).data.state === 'writing', 'the comms manager takes it off the website: it is a draft again');

// ---- Two people at once ----
const seen = async (id, cookie) => (await call('GET', 'item?id=' + id, { cookie })).data;
let rev = (await seen(BLOG, AL)).rev;
const words = (more) => blog({ photo: { asset: PHOTO, alt: 'Traders at a market', credit: 'Pexels', focus: [0.3, 0.6] }, ...more });
r = await call('POST', 'save', { cookie: AL, body: { id: BLOG, rev, piece: words({ summary: 'First.' }) } });
ok(r.status === 200 && r.data.rev && r.data.rev !== rev && r.data.rev === (await seen(BLOG, AL)).rev, 'saving gives the version it is now, so the writer can go on', r.data);
ok((await call('POST', 'save', { cookie: AL, body: { id: BLOG, rev: r.data.rev, piece: words({ summary: 'Second.' }) } })).status === 200, 'and save again without opening it again');
r = await call('POST', 'save', { cookie: E, body: { id: BLOG, rev, piece: words({ summary: 'From the editor.' }) } });
ok(r.status === 409 && r.data.conflict && r.data.by === 'Alexandra Essirard' && r.data.at && !r.data.own && doc('drafts.' + BLOG).summary === 'Second.', 'saving over someone else\'s newer version is stopped, and says whose it is', r.data);
r = await call('POST', 'save', { cookie: AL, body: { id: BLOG, rev, piece: words({ summary: 'Old window.' }) } });
ok(r.status === 409 && r.data.own && /You saved another version/.test(r.data.error), 'one\'s own newer version, from another window, is called that', r.data);
r = await call('POST', 'save', { cookie: E, body: { id: BLOG, rev, over: true, piece: words({ summary: 'From the editor.' }) } });
ok(r.status === 200 && doc('drafts.' + BLOG).summary === 'From the editor.', 'unless they choose to save over it');

// ---- What is approved is what was read ----
await call('POST', 'submit', { cookie: AL, body: { id: BLOG } });
const read1 = await seen(BLOG, J);
ok(read1.approval.asked.length === 1 && read1.approval.asked[0].you, 'the lead sees that it waits for them', read1.approval.asked);
await call('POST', 'save', { cookie: AL, body: { id: BLOG, rev: read1.rev, piece: words({ summary: 'Changed after the lead opened it.', date: '2026-12-01' }) } });
r = await call('POST', 'approve', { cookie: J, body: { id: BLOG, rev: read1.rev } });
ok(r.status === 409 && (await seen(BLOG, J)).approval.stage === 'lead', 'a version the lead has not read is not approved', r.data);
await call('POST', 'approve', { cookie: J, body: { id: BLOG, rev: (await seen(BLOG, J)).rev } });
const read2 = await seen(BLOG, A);
await call('POST', 'save', { cookie: J, body: { id: BLOG, piece: words({ summary: 'The lead changes a word after approving it.', date: '2026-12-01' }) } });
ok((await seen(BLOG, A)).approval.stage === 'final', 'the lead can still change it after approving it');
r = await call('POST', 'approve', { cookie: A, body: { id: BLOG, rev: read2.rev } });
ok(r.status === 409 && !doc(BLOG), 'and a version the comms manager has not read is not published', r.data);

// ---- Another practice while it waits: its lead is asked ----
let m0 = B.inbox.length;
r = await call('POST', 'save', { cookie: AL, body: { id: BLOG, piece: words({ practice: 'egov' }) } });
ok(r.status === 200 && B.inbox.slice(m0).map((m) => m.to).join() === 'tochukwu@open-republic.co' && /^To approve: /.test(B.inbox.at(-1).subject), 'when its practice changes while it waits, the new lead gets the email', B.inbox.slice(m0).map((m) => [m.to, m.subject]));
ok((await call('POST', 'approve', { cookie: J, body: { id: BLOG } })).status === 403, 'and the lead of the old one no longer approves it, though they had');
await call('POST', 'save', { cookie: AL, body: { id: BLOG, piece: words({ practice: 'pay', date: '2026-12-01' }) } });

// ---- Comments reach the people concerned ----
m0 = B.inbox.length;
r = await call('POST', 'note', { cookie: E, body: { id: BLOG, what: 'comment', note: 'Is the BIS figure from 2026?' } });
ok(r.status === 200 && B.inbox.slice(m0).map((m) => m.to).sort().join() === 'alexandra@open-republic.co,amina@open-republic.co,judith@open-republic.co' && B.inbox.slice(m0).every((m) => /Is the BIS figure from 2026\?/.test(m.text)), 'a comment is emailed to its author, to whoever is asked to approve it and to who said something before, not to who wrote it', B.inbox.slice(m0).map((m) => [m.to, m.subject]));

// ---- Dated the day it goes up ----
const kenyaToday = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
r = await both(BLOG, { today: true });
ok(r.status === 200 && doc(BLOG).date === kenyaToday, 'the comms manager can date it the day it goes up', [doc(BLOG)?.date, kenyaToday, r.data]);
r = await call('POST', 'save', { cookie: AL, body: { id: BLOG, piece: (await seen(BLOG, AL)).piece } });
ok(r.status === 200 && r.data.unchanged && !doc('drafts.' + BLOG), 'saving a live page without a change starts no draft', r.data);
await call('POST', 'unpublish', { cookie: A, body: { id: BLOG } });

// ---- Taking one's own name off does not make one an approver ----
await call('POST', 'save', { cookie: J, body: { id: BLOG, piece: words({ authors: ['person-judith-mwangoe', 'person-alexandra-essirard'] }) } }).then((q) => ok(q.status === 200, 'the lead edits it and joins its authors', q.data));
await call('POST', 'save', { cookie: J, body: { id: BLOG, piece: words({ authors: ['person-alexandra-essirard'] }) } });
await call('POST', 'submit', { cookie: AL, body: { id: BLOG } });
ok((await call('POST', 'approve', { cookie: J, body: { id: BLOG } })).status === 403, 'someone who wrote it cannot take their own name off and approve it');
m0 = B.inbox.length;
await call('POST', 'note', { cookie: A, body: { id: BLOG, what: 'aside', note: 'After the summit.' } });
ok(B.inbox.slice(m0).some((m) => m.to === 'alexandra@open-republic.co' && /After the summit/.test(m.text)), 'its author hears when it is set aside, and why', B.inbox.slice(m0).map((m) => [m.to, m.subject]));

// ---- When the lead wrote it, it goes straight to the comms manager ----
await call('POST', 'team', { cookie: T, body: { op: 'role', email: 'judith@open-republic.co', role: 'writer' } });
r = await call('POST', 'create', { cookie: J, body: { kind: 'news', piece: { title: 'Open Republic opens in Lusaka', date: '2026-12-29', summary: 'Our seventh hub.', practice: 'pay', authors: ['person-judith-mwangoe'], body: [{ _type: 'block', children: [{ _type: 'span', text: 'We are in Lusaka.' }] }] } } });
const NEWS = r.data.id;
let n0 = B.inbox.length;
r = await call('POST', 'submit', { cookie: J, body: { id: NEWS } });
ok(r.status === 200 && r.data.to.join() === 'Amina' && B.inbox.slice(n0).map((m) => m.to).join() === 'amina@open-republic.co' && /Judith Mwangoe leads that practice and wrote it, so it comes straight to you/.test(B.inbox.at(-1).text), 'the lead\'s own piece goes straight to the comms manager', r.data);
ok((await call('POST', 'approve', { cookie: J, body: { id: NEWS } })).status === 403, 'the lead cannot approve what they wrote');
r = await call('GET', 'items', { cookie: A });
ok(r.data.waiting.some((x) => x.id === NEWS && x.forYou), 'it is marked for the comms manager');
ok((await call('POST', 'approve', { cookie: A, body: { id: NEWS } })).status === 200 && doc(NEWS)?.kind === 'news', 'the comms manager approves it, once');

// ---- When the comms manager wrote it, the lead approves it and they publish it ----
const text1 = [{ _type: 'block', children: [{ _type: 'span', text: 'Text.' }] }];
r = await call('POST', 'create', { cookie: A, body: { kind: 'news', piece: { title: 'We joined the payments forum', date: '2026-12-29', summary: 'x', practice: 'pay', body: text1 } } });
const CMN = r.data.id;
r = await call('POST', 'submit', { cookie: A, body: { id: CMN } });
ok(r.data.to.join() === 'Judith Mwangoe', 'what the comms manager writes goes to the practice lead', r.data);
ok((await call('POST', 'approve', { cookie: A, body: { id: CMN, instead: true } })).status === 403, 'the comms manager cannot go past the lead with their own writing');
b0 = B.inbox.length;
await call('POST', 'approve', { cookie: J, body: { id: CMN } });
ok(B.inbox.slice(b0).map((m) => m.to).join() === 'amina@open-republic.co', 'one email, not two, to a comms manager who wrote it', B.inbox.slice(b0).map((m) => [m.to, m.subject]));
ok((await call('POST', 'approve', { cookie: A, body: { id: CMN } })).status === 200 && doc(CMN), 'and publishes it once the lead has approved it');
r = await call('POST', 'create', { cookie: A, body: { kind: 'news', piece: { title: 'No practice', date: '2026-12-29', summary: 'x', body: text1 } } });
const NOP = r.data.id;
r = await call('POST', 'submit', { cookie: A, body: { id: NOP } });
ok(r.data.to.join() === 'Tochukwu Egesi' && (await call('POST', 'approve', { cookie: A, body: { id: NOP } })).status === 403, 'without a practice lead, an owner approves what the only comms manager wrote', r.data);
await call('POST', 'delete', { cookie: A, body: { id: NOP } });

// ---- Going ahead when someone is away, and saying so ----
r = await call('POST', 'create', { cookie: AL, body: { kind: 'news', piece: { title: 'Urgent news', date: '2026-12-29', summary: 'x', practice: 'pay', body: text1 } } });
const URG = r.data.id;
await call('POST', 'submit', { cookie: AL, body: { id: URG } });
r = await call('GET', 'item?id=' + URG, { cookie: A });
ok(r.data.allow.approve && r.data.approval.publishes && r.data.approval.skips.map((p) => p.role).join() === 'practice lead', 'the comms manager may go ahead without the lead', r.data.approval);
b0 = B.inbox.length;
r = await call('POST', 'approve', { cookie: T, body: { id: URG, instead: true } });
ms = B.inbox.slice(b0);
ok(r.status === 200 && doc(URG) && ms.map((m) => m.to).sort().join() === 'alexandra@open-republic.co,amina@open-republic.co,judith@open-republic.co' && ms.every((m) => /went ahead without Judith Mwangoe \(practice lead\) and Amina \(comms manager\)/.test(m.text)), 'an owner goes ahead without both: they hear, and the activity says so', ms.map((m) => [m.to, m.subject]));
ok((await call('GET', 'item?id=' + URG, { cookie: A })).data.history.some((h) => h.what === 'approved' && /went ahead without/.test(h.note)), 'in the activity too');

// ---- Nobody else can approve ----
await call('POST', 'team', { cookie: T, body: { op: 'role', email: 'amina@open-republic.co', role: 'editor' } });
r = await call('POST', 'create', { cookie: T, body: { kind: 'blog', piece: { title: 'Digital government in 2027', date: '2026-12-29', summary: 'A look ahead.', practice: 'egov', authors: ['person-tochukwu-egesi'], body: [{ _type: 'block', children: [{ _type: 'span', text: 'Text.' }] }] } } });
const OWN = r.data.id;
r = await call('GET', 'item?id=' + OWN, { cookie: T });
ok(r.data.approval.nobody && r.data.checks.some((c) => c.level === 'stop' && /Nobody can give the final approval yet/.test(c.text)), 'when everyone who approves wrote it, Comms says so', r.data.approval);
ok((await call('POST', 'submit', { cookie: T, body: { id: OWN } })).status === 400, 'and it cannot be sent for review');
// no comms manager yet, as on the real team on 29 December 2026: the owner gives the final approval
r = await call('POST', 'create', { cookie: AL, body: { kind: 'news', piece: { title: 'For digital government', date: '2026-12-29', summary: 'x', practice: 'egov', body: text1 } } });
let q = r.data.id;
r = await call('POST', 'submit', { cookie: AL, body: { id: q } });
ok(r.data.to.join() === 'Tochukwu Egesi' && /You also give the final approval, so approving it publishes it/.test(B.inbox.at(-1).text) && (await call('GET', 'item?id=' + q, { cookie: T })).data.approval.both, 'an owner who also leads the practice approves once for both', B.inbox.at(-1).text);
ok((await call('POST', 'approve', { cookie: T, body: { id: q } })).status === 200 && doc(q), 'and that publishes it');
r = await call('POST', 'create', { cookie: T, body: { kind: 'news', piece: { title: 'By the owner', date: '2026-12-29', summary: 'x', practice: 'pay', body: text1 } } });
q = r.data.id;
ok((await call('POST', 'submit', { cookie: T, body: { id: q } })).data.to.join() === 'Judith Mwangoe', 'what the owner writes goes to the practice lead');
await call('POST', 'approve', { cookie: J, body: { id: q } });
r = await call('GET', 'items', { cookie: T });
ok(r.data.waiting.find((x) => x.id === q).forYou && r.data.waiting.find((x) => x.id === q).stateText === 'With an owner' && (await call('POST', 'approve', { cookie: T, body: { id: q } })).status === 200, 'and back to them to publish');
await call('POST', 'team', { cookie: T, body: { op: 'role', email: 'amina@open-republic.co', role: 'approver' } });
ok((await call('POST', 'submit', { cookie: T, body: { id: OWN } })).status === 200, 'with a comms manager again, it can');
ok((await call('POST', 'approve', { cookie: T, body: { id: OWN } })).status === 403, 'an owner cannot approve their own blog');
ok((await call('POST', 'approve', { cookie: T, body: { id: OWN, instead: true } })).status === 403, 'not even by saying the comms manager is away');
r = await call('POST', 'note', { cookie: A, body: { id: OWN, what: 'aside', note: 'Wait until January.' } });
ok(r.status === 200 && (await call('GET', 'item?id=' + OWN, { cookie: T })).data.state === 'aside', 'a comms manager sets it aside');
ok((await call('POST', 'save', { cookie: T, body: { id: OWN, piece: { kind: 'blog', title: 'x' } } })).status === 400, 'a piece set aside is not edited');
ok((await call('POST', 'note', { cookie: T, body: { id: OWN, what: 'restore' } })).status === 200 && (await call('GET', 'item?id=' + OWN, { cookie: T })).data.state === 'writing', 'its author brings it back as a draft');

// ---- A report with its PDF ----
r = await call('POST', 'file?name=Report.pdf', { cookie: J, raw: new TextEncoder().encode('%PDF-x'), type: 'application/pdf' });
ok(r.status === 200, 'a writer uploads a report', r.data);
ok((await call('POST', 'file?name=x.pdf', { cookie: AL, raw: new TextEncoder().encode('hello'), type: 'application/pdf' })).status === 400, 'a file that is not a PDF is refused');
ok((await call('POST', 'file?name=x.pdf', { cookie: E, raw: new TextEncoder().encode('%PDF-x'), type: 'text/plain' })).status === 400, 'only PDFs');
const FILE = (await call('POST', 'file?name=Agent banking in Zambia.pdf', { cookie: CH, raw: new TextEncoder().encode('%PDF-1.7 report'), type: 'application/pdf' })).data.file;
ok(/^file-[0-9a-f]{40}-pdf$/.test(FILE.asset) && FILE.name === 'Agent-banking-in-Zambia.pdf', 'it lands in the file library', FILE);
r = await call('POST', 'create', { cookie: CH, body: { kind: 'research', piece: { title: 'Agent banking in Zambia', date: '2026-12-29', summary: 'What we found.', practice: 'dfs', authors: ['person-chinonso-ezebuiro', 'person-betty-chiwayu'], file: FILE } } });
const REP = r.data.id;
d = doc('drafts.' + REP);
ok(d.file.asset._ref === FILE.asset && d.kind === 'research', 'the report is attached to the page', d.file);
r = await call('GET', 'item?id=' + REP, { cookie: CH });
ok(r.data.approval.lead.name === 'Chinonso Ezebuiro' && r.data.approval.lead.author && r.data.approval.asked.map((x) => x.name).join() === 'Amina', 'the DFS lead wrote it, so it goes straight to the comms manager', r.data.approval);
ok(r.data.piece.file.name === 'Agent-banking-in-Zambia.pdf', 'the editor shows the file\'s name');
r = await call('POST', 'create', { cookie: CH, body: { kind: 'research', piece: { title: 'Agent banking in Zambia', date: '2026-12-29' } } });
ok(doc('drafts.' + r.data.id).slug.current === 'agent-banking-in-zambia-2', 'a second page with the same title gets its own address');
ok((await call('POST', 'save', { cookie: CH, body: { id: r.data.id, piece: { kind: 'research', title: 'Again', slug: 'from-open-banking-to-open-economy' } } })).status === 400, 'a web address another page uses is refused');
ok((await call('POST', 'delete', { cookie: CH, body: { id: r.data.id } })).status === 200 && !doc('drafts.' + r.data.id) && !doc('comms.' + r.data.id), 'a draft never published can be deleted');

// ---- Media coverage ----
r = await call('POST', 'photo?name=techcabal.svg&logo=1', { cookie: AL, raw: new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"/>'), type: 'image/svg+xml' });
const LOGO = r.data?.photo;
ok(r.status === 200 && /-svg$/.test(LOGO.asset), 'a publication\'s logo can be an SVG', r.data);
ok((await call('POST', 'photo?name=x.svg', { cookie: AL, raw: new TextEncoder().encode('<svg/>'), type: 'image/svg+xml' })).status === 400, 'a photo cannot be an SVG');
const mention = { outlet: 'TechCabal', headline: 'Open Republic launches in Nairobi', url: 'techcabal.com/x', date: '2026-12-28', people: ['person-betty-chiwayu'], logo: LOGO };
r = await call('POST', 'create', { cookie: AL, body: { kind: 'mention', piece: mention } });
ok(r.status === 400 && /https:\/\//.test(r.data.error), 'a link without https:// is refused, with the reason', r.data);
r = await call('POST', 'create', { cookie: AL, body: { kind: 'mention', piece: { ...mention, url: '' } } });
const MEN = r.data.id;
d = doc('drafts.' + MEN);
ok(/^mention-/.test(MEN) && d._type === 'mediaMention' && d.show === true && d.logo.asset._ref === LOGO.asset && d.people[0]._ref === 'person-betty-chiwayu', 'media coverage is a media mention in Sanity', d);
r = await call('GET', 'item?id=' + MEN, { cookie: AL });
ok(r.data.checks.some((c) => c.level === 'stop' && /Add the link/.test(c.text)) && r.data.allow.submitBlocked && r.data.page.kicker === 'Media mention · TechCabal', 'it cannot go for review without the link', r.data.checks);
await call('POST', 'save', { cookie: AL, body: { id: MEN, piece: { ...r.data.piece, url: 'https://techcabal.com/2026/12/28/open-republic/' } } });
ok((await call('POST', 'submit', { cookie: AL, body: { id: MEN } })).status === 200, 'it goes for review');
ok((await call('POST', 'approve', { cookie: A, body: { id: MEN } })).status === 200 && doc(MEN)?.url === 'https://techcabal.com/2026/12/28/open-republic/', 'with no practice, a comms manager approves it');

// ---- Other kinds, and the Studio's draft ----
r = await call('POST', 'create', { cookie: E, body: { kind: 'event', piece: { title: 'Meet us at the Africa Fintech Summit', date: '2026-12-29', summary: 'Two days in Lagos.', eventDate: '2027-03-09', eventWhere: 'Lagos', eventFormat: 'In person', eventTime: '09:00', guests: [{ name: 'x' }] } } });
d = doc('drafts.' + r.data.id);
ok(d.eventWhen === 'Tuesday 9 March 2027' && d.eventFormat === 'In person' && !d.guests, 'an event gets its day written out, and no podcast fields', d);
await call('POST', 'submit', { cookie: E, body: { id: r.data.id } });
ok(/ sent an event /.test(lastTo('amina@open-republic.co').text), 'the email names the kind of piece as people say it', lastTo('amina@open-republic.co').text.slice(0, 300));
r = await call('GET', 'items', { cookie: E });
ok(r.data.waiting.some((x) => x.kind === 'event' && x.startedByYou && x.yours && !x.authors.length), 'an event is its starter\'s, though it names nobody', r.data.waiting.map((x) => [x.kind, x.startedByYou]));
const pod = { title: 'Episode 1', date: '2026-12-29', summary: 'x', episode: 'Episode 1', listenLinks: [{ label: 'Spotify', url: 'https://open.spotify.com/x' }, { label: 'Bad', url: 'nope' }], guests: [{ name: 'Ada', role: 'CBN' }] };
ok((await call('POST', 'create', { cookie: E, body: { kind: 'podcast', piece: pod } })).status === 400, 'a listening link that is not a web address is refused');
r = await call('POST', 'create', { cookie: E, body: { kind: 'podcast', piece: { ...pod, listenLinks: [pod.listenLinks[0], { label: '', url: '' }] } } });
d = doc('drafts.' + r.data.id);
ok(d.listenLinks.length === 1 && d.listenLinks[0]._key && d.guests[0].name === 'Ada', 'a podcast keeps its listening links and guests', d);
r = await call('GET', 'item?id=insight-country-first', { cookie: T });
ok(r.status === 200 && r.data.state === 'writing' && !r.data.writer && r.data.allow.edit && r.data.piece.authors.join() === 'person-tochukwu-egesi', 'a draft from the Sanity Studio opens in Comms', r.data.state);
r = await call('GET', 'item?id=insight-country-first', { cookie: CH });
ok(!r.data.allow.edit && !r.data.allow.delete && r.data.allow.comment, 'a writer can read and comment on someone else\'s draft');

// ---- Practice leads ----
ok((await call('POST', 'leads', { cookie: A, body: { practice: 'dfs', person: 'person-betty-chiwayu' } })).status === 403, 'only owners choose a practice\'s lead');
r = await call('POST', 'leads', { cookie: T, body: { practice: 'pay', person: 'person-betty-chiwayu' } });
const team = doc('comms.team');
ok(r.status === 200 && team.practiceLeads.find((l) => l.practice === 'pay').person === 'person-betty-chiwayu' && team.leads.find((l) => l.area === 'payments').person === 'person-betty-chiwayu', 'a new practice lead also leads its newsletter (kept where the weekly task reads it)', team);
r = await call('GET', 'item?id=newsletter-payments-2026-12-14', { cookie: T });
ok(r.data.lead.name === 'Betty Chiwayu', 'and the waiting Moving Money issue is now Betty\'s', r.data.lead);
await call('POST', 'leads', { cookie: T, body: { practice: 'pay', person: 'person-judith-mwangoe' } });

// ---- The hourly email is about newsletters only ----
n0 = B.inbox.length;
await digest(new Request(ORIGIN + '/.netlify/functions/comms-digest'));
ok(B.inbox.slice(n0).every((m) => !/instant payments|Lusaka|Digital government in 2027/.test(m.text)), 'the hourly email lists newsletters, not pieces');
ok([...B.docs.keys()].filter((k) => k.startsWith('comms.')).every((k) => /^comms\.(team|newsletter-|insight-|mention-)/.test(k)), 'Comms keeps its records under comms.* ids only');

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
