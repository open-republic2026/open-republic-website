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
//
// Coming soon page (Toch, 18 December 2026): the Open Republic logo and "Coming soon, launching in March 2027",
// nothing else; no AfricaNenda and no contact line.

// Key replaced on 18 December 2026 at Toch's request; the earlier link and the cookies it set no longer work.
const KEY_HASH = '7378c777e9777ae680a68ca719656d7d8035320c351cbd2b000189fe2484e771';
const COOKIE = 'or_preview';
const MAX_AGE = 60 * 60 * 24 * 90;
const NOINDEX = 'noindex, nofollow';

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Share pictures and icons, and the logo and fonts of the coming soon page: open to everyone (see above)
const OPEN = /^\/(images\/og\/[a-z0-9-]+\.png|favicon\.svg|favicon\.ico|apple-touch-icon\.png|images\/logo\/wordmark-white\.svg|fonts\/letter\/Montserrat-(Bold|Regular)\.ttf)$/;

// Comms has its own sign-in, by a link sent to people on its team list, and shows nothing without it. Colleagues who are
// invited have not opened the preview link, so the gate lets Comms through (29 December 2026): its page, its API, the
// website's scripts, styles and fonts, and the cut marks. No page of the website is among them.
const COMMS = /^\/(comms\/?|comms\/index\.html|api\/comms\/[a-z-]+|assets\/[\w.~-]+\.(js|css|woff2?)|images\/patterns\/cut-marks\.svg)$/;

// Policy Atlas Studio (Toch, 30 December 2026: colleagues open it from the staff website, as they do Comms). Anyone with an
// open-republic.co address signs in with a link sent by email, and nothing shows without it, so the gate lets the portal's
// page and its API through. Policy Atlas itself opens to clients with the website: a visitor without the preview link gets
// the page for our team only (data-team, read by SignIn.jsx) and cannot sign up.
const ATLAS_PAGE = /^\/atlas\/?(index\.html)?$/;
// The Studio's own addresses start with staff/ and answer only to a signed-in open-republic.co address.
const ATLAS = /^\/(api\/atlas\/(staff\/)?[a-z-]+|images\/logo\/wordmark-navy\.svg|images\/people\/placeholder\.svg)$/;

const TITLE = 'Open Republic | Digital economy development and transformation';
const DESCRIPTION = 'Specialist professional services firm for digital economy development and transformation.';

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
  @font-face { font-family: Montserrat; font-weight: 400; font-display: swap; src: url(/fonts/letter/Montserrat-Regular.ttf) format("truetype"); }
  @font-face { font-family: Montserrat; font-weight: 700; font-display: swap; src: url(/fonts/letter/Montserrat-Bold.ttf) format("truetype"); }
  html, body { margin: 0; height: 100%; }
  body { display: flex; align-items: center; justify-content: center; background: #092847; color: #fff;
    font-family: Montserrat, Arial, Helvetica, sans-serif; text-align: center; padding: 24px; box-sizing: border-box; }
  .logo { display: block; width: min(340px, 72vw); height: auto; margin: 0 auto; }
  .rule { width: 56px; height: 3px; background: #1A97D4; margin: 36px auto 32px; }
  h1 { margin: 0; font-size: clamp(28px, 5vw, 40px); line-height: 1.15; font-weight: 700; letter-spacing: -0.01em; }
  p { margin: 12px 0 0; font-size: clamp(17px, 2.4vw, 20px); line-height: 1.5; color: #C9D6E3; }
</style>
</head>
<body>
  <main>
    <img class="logo" src="/images/logo/wordmark-white.svg" alt="Open Republic" width="340" height="52">
    <div class="rule"></div>
    <h1>Coming soon</h1>
    <p>Launching in March 2027</p>
  </main>
</body>
</html>`;

// The portal's page with a mark that says "our team only". Not kept by the browser, which would show it again after the
// visitor has opened the preview link.
async function teamPage(res) {
  const html = (await res.text()).replace('<body class="pa-body"', '<body class="pa-body" data-team');
  const headers = new Headers(res.headers);
  for (const h of ['etag', 'last-modified', 'content-length', 'content-encoding']) headers.delete(h);
  headers.set('cache-control', 'no-store');
  headers.set('x-robots-tag', NOINDEX);
  return new Response(html, { status: res.status, headers });
}

export default async (request, context) => {
  if (Netlify.env.get('SITE_PUBLIC') === 'true') return;

  const url = new URL(request.url);
  if (OPEN.test(url.pathname) || COMMS.test(url.pathname)) return;

  const given = url.searchParams.get('access');
  const opened = Boolean(given) && (await sha256(given)) === KEY_HASH;
  const cookie = context.cookies.get(COOKIE);
  if (opened || (cookie && (await sha256(cookie)) === KEY_HASH)) {
    const res = await context.next();
    if (opened) {
      res.headers.append('set-cookie', `${COOKIE}=${given}; Path=/; Max-Age=${MAX_AGE}; Secure; HttpOnly; SameSite=Lax`);
      res.headers.set('cache-control', 'no-store');
    }
    res.headers.set('x-robots-tag', NOINDEX);
    return res;
  }

  if (ATLAS_PAGE.test(url.pathname)) return teamPage(await context.next());
  if (url.pathname === '/api/atlas/sign-up') return Response.json({ error: 'Sign-up opens in March 2027.' }, { status: 403, headers: { 'cache-control': 'no-store' } });
  if (ATLAS.test(url.pathname)) return;

  // 200, not 403, so that apps show the preview; search engines are still told not to index it
  return new Response(holding(url.origin), {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': NOINDEX },
  });
};

export const config = { path: '/*' };
