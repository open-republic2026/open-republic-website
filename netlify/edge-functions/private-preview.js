// Private preview gate, used until the website is launched.
//
// Only visitors who have opened the secret preview link (https://open-republic.co/?access=<key>) can see
// the site. Opening the link once stores the key in a cookie on that browser for 90 days. Everyone else gets
// a short "coming soon" page, and every response asks search engines not to index the site.
//
// The key itself is not in the code: only its SHA-256 hash is, so the gate is safe in a public repository.
// To change the key, put the SHA-256 hash of a new random key in KEY_HASH and redeploy.
//
// At launch: set the environment variable SITE_PUBLIC=true in Netlify and redeploy (or delete this file),
// and set the Netlify visitor access to public.

const KEY_HASH = '6df65ece9462638495ddec937faa60707507d7822f0b960b100204a56d883ba0';
const COOKIE = 'or_preview';
const MAX_AGE = 60 * 60 * 24 * 90;
const NOINDEX = 'noindex, nofollow';

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const HOLDING = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Open Republic</title>
<style>
  html, body { margin: 0; height: 100%; }
  body { display: flex; align-items: center; justify-content: center; background: #092847; color: #fff;
    font-family: Montserrat, Arial, Helvetica, sans-serif; text-align: center; padding: 24px; box-sizing: border-box; }
  .brand { font-size: 32px; font-weight: 700; letter-spacing: -0.5px; }
  .tag { font-size: 14px; color: #A9C4DA; margin-top: 4px; }
  .rule { width: 56px; height: 3px; background: #1A97D4; margin: 28px auto; }
  p { font-size: 17px; line-height: 1.6; max-width: 34em; margin: 0 auto 12px; }
  a { color: #fff; }
</style>
</head>
<body>
  <main>
    <div class="brand">open republic</div>
    <div class="tag">An AfricaNenda venture</div>
    <div class="rule"></div>
    <p>Our website is coming soon.</p>
    <p>In the meantime, write to us at <a href="mailto:hello@open-republic.co">hello@open-republic.co</a>.</p>
  </main>
</body>
</html>`;

export default async (request, context) => {
  if (Netlify.env.get('SITE_PUBLIC') === 'true') return;

  const url = new URL(request.url);
  const given = url.searchParams.get('access');
  if (given && (await sha256(given)) === KEY_HASH) {
    url.searchParams.delete('access');
    return new Response(null, {
      status: 302,
      headers: {
        location: url.pathname + url.search,
        'set-cookie': `${COOKIE}=${given}; Path=/; Max-Age=${MAX_AGE}; Secure; HttpOnly; SameSite=Lax`,
        'cache-control': 'no-store',
        'x-robots-tag': NOINDEX,
      },
    });
  }

  const cookie = context.cookies.get(COOKIE);
  if (cookie && (await sha256(cookie)) === KEY_HASH) {
    const res = await context.next();
    res.headers.set('x-robots-tag', NOINDEX);
    return res;
  }

  return new Response(HOLDING, {
    status: 403,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': NOINDEX },
  });
};

export const config = { path: '/*' };
