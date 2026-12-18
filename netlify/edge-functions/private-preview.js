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
//
// Shared links (Toch, 17 December 2026: a link sent on WhatsApp showed only "open-republic.co"). Apps that make link
// previews fetch the page themselves, without the visitor's cookie, and do not keep a cookie across a redirect. So:
// - the preview link itself (?access=<key>) now gets the page straight away, with the cookie, instead of a redirect,
//   so the app reads the page's own title, description and share picture (the page then takes the key out of the
//   address bar, see Base.astro);
// - the share pictures and icons are not gated, since they show nothing that is not in a preview anyway;
// - everyone else still gets the "coming soon" page, which now carries Open Republic's title, description and
//   picture, so a link shared without the key still looks right.

const KEY_HASH = '6df65ece9462638495ddec937faa60707507d7822f0b960b100204a56d883ba0';
const COOKIE = 'or_preview';
const MAX_AGE = 60 * 60 * 24 * 90;
const NOINDEX = 'noindex, nofollow';

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Share pictures and icons: open to everyone (see above)
const OPEN = /^\/(images\/og\/[a-z0-9-]+\.png|favicon\.svg|favicon\.ico|apple-touch-icon\.png)$/;

const TITLE = 'Open Republic | Digital economy development and transformation';
const DESCRIPTION = 'Specialist professional services firm for digital economy development and the digital transformation of societies, from the first strategy to lasting impact.';

const holding = (origin) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${TITLE}</title>
<meta name="description" content="${DESCRIPTION}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Open Republic">
<meta property="og:title" content="${TITLE}">
<meta property="og:description" content="${DESCRIPTION}">
<meta property="og:url" content="${origin}/">
<meta property="og:image" content="${origin}/images/og/home.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Open Republic: we help emerging countries and regions build sustainable digital societies.">
<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${TITLE}">
<meta name="twitter:description" content="${DESCRIPTION}">
<meta name="twitter:image" content="${origin}/images/og/home.png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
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
  if (OPEN.test(url.pathname)) return;

  const given = url.searchParams.get('access');
  if (given && (await sha256(given)) === KEY_HASH) {
    const res = await context.next();
    res.headers.append('set-cookie', `${COOKIE}=${given}; Path=/; Max-Age=${MAX_AGE}; Secure; HttpOnly; SameSite=Lax`);
    res.headers.set('cache-control', 'no-store');
    res.headers.set('x-robots-tag', NOINDEX);
    return res;
  }

  const cookie = context.cookies.get(COOKIE);
  if (cookie && (await sha256(cookie)) === KEY_HASH) {
    const res = await context.next();
    res.headers.set('x-robots-tag', NOINDEX);
    return res;
  }

  // 200, not 403, so that apps show the preview; search engines are still told not to index it
  return new Response(holding(url.origin), {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': NOINDEX },
  });
};

export const config = { path: '/*' };
