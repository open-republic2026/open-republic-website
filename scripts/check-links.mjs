// Checks every internal link, image and script in the built site (dist) points at something that exists.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = 'dist';
const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? (f !== 'studio' && walk(p)) : p.endsWith('.html') && files.push(p); } })(root);
const bad = [];
const ids = new Map();
for (const f of files) ids.set(f, new Set([...readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
for (const f of files) {
  const html = readFileSync(f, 'utf8');
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    let u = m[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(u)) continue;
    if (u.startsWith('#')) { if (u.length > 1 && !ids.get(f).has(u.slice(1))) bad.push(`${f}: missing anchor ${u}`); continue; }
    const [path, hash] = u.split('#');
    const clean = path.split('?')[0];
    let target = join(root, clean);
    if (clean.endsWith('/')) target = join(target, 'index.html');
    if (!existsSync(target)) { bad.push(`${f}: broken ${u}`); continue; }
    if (hash && target.endsWith('.html') && ids.has(target) && !ids.get(target).has(hash)) bad.push(`${f}: missing anchor ${u}`);
  }
}
console.log(`Checked ${files.length} pages.`);
if (bad.length) { console.log(bad.join('\n')); process.exit(1); } else console.log('No broken internal links.');
