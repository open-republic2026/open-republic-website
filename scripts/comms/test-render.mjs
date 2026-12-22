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
import { renderEmail, websiteDoc, fromCampaign, fromBody, sameHtml, checks } from '../../src/lib/comms/newsletter.js';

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
  ok(subjectLine.trim() === `SUBJECT: ${js.subject}`, `${name}: subject`);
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

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
