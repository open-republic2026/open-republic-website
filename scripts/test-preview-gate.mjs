// Checks of the private preview gate (netlify/edge-functions/private-preview.js): node scripts/test-preview-gate.mjs
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const file = new URL('../netlify/edge-functions/private-preview.js', import.meta.url);
const realHash = readFileSync(file, 'utf8').match(/KEY_HASH = '([0-9a-f]{64})'/)[1];
const key = 'a-key-for-this-test';
const code = readFileSync(file, 'utf8').replace(realHash, createHash('sha256').update(key).digest('hex'));
globalThis.Netlify = { env: { get: () => undefined } };
const gate = (await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'))).default;

const PAGE = '<!doctype html><html><body class="pa-body"><div></div></body></html>';
// What a visitor gets: "through" when the gate leaves the address alone, else the status and the text
async function visit(path, { cookie, method = 'GET' } = {}) {
  const context = {
    cookies: { get: (n) => (n === 'or_preview' ? cookie : undefined) },
    next: async () => new Response(PAGE, { headers: { 'content-type': 'text/html', etag: '"1"' } }),
  };
  const res = await gate(new Request('https://open-republic.co' + path, { method }), context);
  return res ? { status: res.status, text: await res.text(), headers: res.headers } : 'through';
}

let failed = 0;
const check = (name, ok) => { if (!ok) failed++; console.log((ok ? 'ok   ' : 'FAIL ') + name); };
const soon = (r) => r !== 'through' && r.text.includes('Coming soon');

for (const p of ['/', '/login/', '/login/policy/', '/what-we-do/', '/atlas/other', '/api/subscribe', '/api/comms/staff/x', '/api/atlas/other/x', '/images/people/a.jpg']) check(`${p} stays closed`, soon(await visit(p)));
for (const p of ['/comms/', '/api/comms/me', '/assets/atlas.abc.js', '/api/atlas/sign-in', '/api/atlas/verify?t=x', '/api/atlas/data', '/api/atlas/staff/review', '/api/atlas/staff/record?country=KE', '/api/atlas/staff/approve-record', '/images/logo/wordmark-navy.svg']) check(`${p} goes through`, (await visit(p)) === 'through');
for (const p of ['/atlas/', '/atlas', '/atlas/index.html', '/atlas/?signin=expired']) {
  const r = await visit(p);
  check(`${p} opens for our team only`, r.text?.includes('<body class="pa-body" data-team>') && r.headers.get('cache-control') === 'no-store' && !r.headers.get('etag'));
}
const signUp = await visit('/api/atlas/sign-up', { method: 'POST' });
check('sign-up is closed', signUp.status === 403 && JSON.parse(signUp.text).error.includes('March 2027'));
const invited = await visit('/atlas/', { cookie: key });
check('with the cookie, the whole portal opens', invited.text === PAGE);
check('with the cookie, sign-up is open', (await visit('/api/atlas/sign-up', { method: 'POST', cookie: key })).text === PAGE);
const link = await visit('/?access=' + key);
check('the preview link sets the cookie', link.text === PAGE && link.headers.get('set-cookie').startsWith('or_preview=' + key));
check('a wrong key and a wrong cookie stay closed', soon(await visit('/?access=no')) && soon(await visit('/', { cookie: 'no' })));
console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);
