// Lists the text a visitor sees on every page of the built site, after the React components have loaded, and
// which of it public/i18n/fr.json and public/i18n/pt.json do not translate yet. See scripts/i18n/README.md.
//
//   npm run build                       (or a build from a fixture)
//   npx astro preview --port 4329       (in another terminal)
//   node scripts/i18n/extract.mjs       (needs Playwright: npm i -D playwright, or a global install)
//
// Writes scripts/i18n/strings.json (every string, with the first page it appears on) and
// scripts/i18n/todo-fr.json and todo-pt.json (strings with no translation yet, to fill in and merge).
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.argv[2] || 'http://localhost:4329';
const DIST = 'dist';
const SKIP_DIRS = new Set(['studio', '_astro', 'assets', 'images', 'fonts']);

const pages = [];
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) { if (!SKIP_DIRS.has(f)) walk(p); }
    else if (f === 'index.html' || (dir === DIST && f.endsWith('.html'))) pages.push('/' + p.slice(DIST.length + 1).replace(/index\.html$/, '').replace(/\.html$/, ''));
  }
};
walk(DIST);

// The same rules as public/i18n/translate.js: what is skipped, and which attributes are translated
const collect = () => {
  const SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1, svg: 1, SVG: 1 };
  const ATTRS = ['alt', 'title', 'placeholder', 'aria-label'];
  const out = [];
  const skipped = (el) => { for (let n = el; n && n.nodeType === 1; n = n.parentNode) { if (SKIP[n.nodeName]) return true; if (n.getAttribute('translate') === 'no' || n.classList.contains('notranslate')) return true; } return false; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n;
  while ((n = w.nextNode())) {
    if (n.nodeType === 3) { if (n.parentNode && !skipped(n.parentNode)) out.push(n.nodeValue); }
    else if (!skipped(n)) {
      for (const a of ATTRS) if (n.getAttribute(a)) out.push(n.getAttribute(a));
      if (n.nodeName === 'INPUT' && (n.type === 'submit' || n.type === 'button') && n.value) out.push(n.value);
    }
  }
  out.push(document.title);
  return out;
};

const norm = (s) => s.replace(/\s+/g, ' ').trim();
const MONTH = '(January|February|March|April|May|June|July|August|September|October|November|December)';
const automatic = [new RegExp(`^\\d{1,2} ${MONTH} \\d{4}$`), new RegExp(`^${MONTH} \\d{4}$`), /^\d{4} to \d{4}$/, /^\d{4} onwards$/];
const keep = (s) => /[A-Za-z]/.test(s) && !automatic.some((r) => r.test(s)) && !/^(https?:|mailto:|www\.)/.test(s) && !/^[^\s@]+@[^\s@]+$/.test(s);

const strings = new Map();
const add = (raw, url) => {
  const s = norm(raw);
  if (!s) return;
  const parts = s.includes(' · ') ? s.split(' · ') : s.includes(' | ') ? s.split(' | ') : [s];
  for (const p of parts.map(norm)) if (keep(p) && !strings.has(p)) strings.set(p, url);
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
for (const url of pages) {
  await page.goto(BASE + url, { waitUntil: 'networkidle' });
  for (const s of await page.evaluate(collect)) add(s, url);
}
// The phone menu and other text that only shows at small widths
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
for (const s of await page.evaluate(collect)) add(s, '/');
await browser.close();

const all = Object.fromEntries([...strings.entries()].sort((a, b) => a[1].localeCompare(b[1])));
writeFileSync('scripts/i18n/strings.json', JSON.stringify(all, null, 1) + '\n');
for (const lang of ['fr', 'pt']) {
  let dict = {};
  try { dict = JSON.parse(readFileSync(`public/i18n/${lang}.json`, 'utf8')); } catch (e) {}
  const same = new Set(dict.__same || []);
  const patterns = (dict.__patterns || []).map((p) => new RegExp(p[0]));
  const todo = {};
  for (const s of Object.keys(all)) {
    if (s in dict || same.has(s) || patterns.some((r) => r.test(s))) continue;
    todo[s] = '';
  }
  writeFileSync(`scripts/i18n/todo-${lang}.json`, JSON.stringify(todo, null, 1) + '\n');
  console.log(`${lang}: ${Object.keys(todo).length} of ${strings.size} strings have no translation yet (scripts/i18n/todo-${lang}.json)`);
}
