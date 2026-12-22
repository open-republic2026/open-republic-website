// Checks src/lib/comms/newsletter.js against the newsletter kit's newsletter.py, byte for byte:
//   node scripts/comms/test-render.mjs /path/to/newsletter.py [more issue.json files]
// For every issue (the fixtures beside this script, and any given): the Brevo email (HTML, text, subject) and the
// website page are the same as Python makes them; the issue read back from that email (fromCampaign) and from the
// page (fromBody) makes the same email again.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderEmail, websiteDoc, fromCampaign, fromBody, sameHtml, checks, senderOf, authorFrom, authorOf, LEADS, TOCH_BOOKING } from '../../src/lib/comms/newsletter.js';

const here = dirname(fileURLToPath(import.meta.url));
const py = process.argv[2];
if (!py) { console.error('usage: node scripts/comms/test-render.mjs /path/to/newsletter.py [issue.json ...]'); process.exit(2); }
const files = [...readdirSync(join(here, 'fixtures')).filter((f) => f.endsWith('.json')).map((f) => join(here, 'fixtures', f)), ...process.argv.slice(3)];
const out = mkdtempSync(join(tmpdir(), 'comms-render-'));
let pass = 0;
let fail = 0;
const ok = (cond, what) => { if (cond) pass++; else { fail++; console.log('FAIL', what); } };
const firstDiff = (p, q) => { let i = 0; while (i < p.length && p[i] === q[i]) i++; return `at ${i}: …${p.slice(Math.max(0, i - 60), i + 60)}… vs …${q.slice(Math.max(0, i - 60), i + 60)}…`; };

for (const f of files) {
  const name = f.split('/').pop();
  const x = JSON.parse(readFileSync(f, 'utf8'));
  const html = join(out, name.replace('.json', '.html'));
  const subjectLine = execFileSync('python3', ['-I', py, f, html, '--mode', 'brevo'], { encoding: 'utf8' });
  const pyHtml = readFileSync(html, 'utf8');
  const pyText = readFileSync(html.replace('.html', '.txt'), 'utf8');
  const js = renderEmail(x);
  ok(js.html === pyHtml, `${name}: email HTML ${js.html === pyHtml ? '' : firstDiff(js.html, pyHtml)}`);
  ok(js.text === pyText, `${name}: email text ${js.text === pyText ? '' : firstDiff(js.text, pyText)}`);
  const said = subjectLine.trim().split('\n');
  ok(said[0] === `SUBJECT: ${js.subject}`, `${name}: subject`);
  const snd = senderOf(x);
  ok(said[1] === `SENDER: ${snd.sender.name} <${snd.sender.email}>` && said[2] === `REPLY_TO: ${snd.replyTo}`, `${name}: sender and reply-to (${said.slice(1).join(' / ')})`);
  ok(JSON.stringify(fromCampaign(pyHtml, x.area).author) === JSON.stringify(authorOf(x)), `${name}: author read back from the email`);
  const web = join(out, name.replace('.json', '-web.json'));
  execFileSync('python3', ['-I', py, f, web, '--mode', 'website', '--date', '2026-12-21'], { encoding: 'utf8' });
  const pyDoc = JSON.parse(readFileSync(web, 'utf8')).content;
  const jsDoc = websiteDoc(x, '2026-12-21');
  ok(JSON.stringify(jsDoc) === JSON.stringify(pyDoc), `${name}: website page ${JSON.stringify(jsDoc) === JSON.stringify(pyDoc) ? '' : firstDiff(JSON.stringify(jsDoc), JSON.stringify(pyDoc))}`);
  // read back from the email: the same email again
  const back = fromCampaign(pyHtml, x.area);
  const again = renderEmail({ ...x, ...back, issue: x.issue, week_start: x.week_start, week_end: x.week_end, period: x.period });
  ok(sameHtml(again.html, pyHtml), `${name}: email read back and rendered again ${sameHtml(again.html, pyHtml) ? '' : firstDiff(again.html, pyHtml)}`);
  // and from the page (the headline's blue part is not on the page, so it is taken from the issue)
  const fromPage = fromBody(pyDoc, x.area);
  const again2 = renderEmail({ ...x, ...fromPage, headline_lead: x.headline_lead, headline_rest: x.headline_rest, preheader: x.preheader, photo: x.photo, week_start: x.week_start, week_end: x.week_end, period: x.period });
  ok(sameHtml(again2.html, pyHtml), `${name}: page read back and rendered again ${sameHtml(again2.html, pyHtml) ? '' : firstDiff(again2.html, pyHtml)}`);
  ok(fromPage.issue === x.issue || (x.period && fromPage.issue === 'Pilot'), `${name}: issue number from the page`);
  const c = checks(x, {});
  ok(!c.some((k) => k.level === 'stop'), `${name}: no stopping checks (${c.filter((k) => k.level === 'stop').map((k) => k.text).join('; ')})`);
}

// Brevo writes & for &amp; in some places: the email still reads back the same
const x = JSON.parse(readFileSync(join(here, 'fixtures', 'payments-2026-12-14.json'), 'utf8'));
const tidied = renderEmail(x).html.replace(/&amp;(?!amp;)/g, '&');
const back = fromCampaign(tidied, 'payments');
ok(back.events.find((v) => v.name.startsWith('Fintech & Payments')), 'an & in an event name reads back as &');
ok(sameHtml(renderEmail({ ...x, ...back }).html, renderEmail(x).html), 'tidied email reads back the same');
// the keys of the Moving Money draft the weekly task saved on 21 December 2026 (drafts.newsletter-payments-2026-12-14)
const doc = websiteDoc(x, '2026-12-21');
ok(doc.body[0]._key === 'ad41709b685c' && doc.body[0].children[0]._key === '40f0365a13a9', 'Portable Text keys match the saved draft');
ok(doc.body[1].markDefs[0]._key === '04dc2eeb4cab', 'link keys match the saved draft');

// the practice leads sign their newsletters; an author from a Sanity person is the same as the lead's entry
const people = {
  payments: { _id: 'person-judith-mwangoe', name: 'Judith Mwangoe', firstName: 'Judith', title: 'Principal', slug: 'judith-mwangoe', photo: 'image-368462df19be44a59280004f922d8c5f0a37ddf2-400x400-webp', email: null, bookingUrl: null },
  identity: { _id: 'person-ashish-chakrabarti', name: 'Ashish Chakrabarti', firstName: 'Ashish', title: 'Principal', slug: 'ashish-chakrabarti', photo: 'image-b2c74caba63b23c90b5dd86c17f5ad949971c7f9-400x400-webp', email: null, bookingUrl: null },
  egov: { _id: 'person-tochukwu-egesi', name: 'Tochukwu Egesi', firstName: 'Tochukwu', title: 'Managing Partner', slug: 'tochukwu-egesi', photo: { asset: { _ref: 'image-e6e12ff9fbd94a4d4f011a21475986cfdf492de9-400x400-webp' } }, email: 'tochukwu@open-republic.co', bookingUrl: TOCH_BOOKING },
  openeconomy: { _id: 'person-monica-fluke', name: 'Monica Fluke', firstName: 'Monica', title: 'Manager', slug: { current: 'monica-fluke' }, photo: 'image-5b3c96a34008e452177622743bdcffaca031f182-400x400-webp', email: null, bookingUrl: null },
};
for (const [area, p] of Object.entries(people)) {
  ok(JSON.stringify(authorFrom(p, area, true)) === JSON.stringify(LEADS[area]), `authorFrom ${area} lead: ${JSON.stringify(authorFrom(p, area, true))}`);
  const html = renderEmail({ ...x, area }).html;
  ok(html.includes(`alt="${p.name}"`) && html.includes(`${p.name}</p>`), `${area}: signed by ${p.name} with their photo`);
}
ok(authorFrom(people.egov, 'payments', false).practice === '', 'someone outside the practice: no practice line');
ok(senderOf({ ...x, area: 'openeconomy' }).replyTo === 'monica@open-republic.co', 'replies go to the lead');
ok(renderEmail({ ...x, area: 'payments' }).html.includes('/contact/?to=judith-mwangoe&amp;utm_source=moving-money'), 'no booking page: Book a call goes to the contact form with them chosen');
ok(websiteDoc({ ...x, area: 'openeconomy' }, '2026-12-21').authors[0]._ref === 'person-monica-fluke', 'the page names the lead as author');
// an email signed the old way (by Tochukwu, before 22 December 2026) still reads back: the story, and no author
const oldHtml = renderEmail(x).html.replace(/<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 0">[\s\S]*?Principal, Open Republic<\/p>/,
  '<p style="margin:22px 0 0;font-size:15px;line-height:1.6;color:#404041">Best wishes,</p><p style="margin:6px 0 0;font-size:15px;line-height:1.5;font-weight:700;color:#092847">Tochukwu Egesi</p>');
const oldBack = fromCampaign(oldHtml, 'payments');
ok(oldBack.pitch.length === 3 && oldBack.author === undefined, 'an email signed the old way reads back with its story');

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
