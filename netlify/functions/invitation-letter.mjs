// Emails an invitation letter to join the Global South DPI Learning Network (Toch, 1 December 2026).
// The letter page (/learning-network/invitation-letter/) builds the PDF in the visitor's browser for the instant
// download, and calls this endpoint (/api/invitation-letter) to email the same letter to the address they gave.
// The letter is rebuilt here from the form fields, never taken from the browser, so only Open Republic's own wording
// can be sent. Every request is also recorded as a Netlify Forms submission ("invitation-letter"), sent by the page.
// Environment variables (set in Netlify, never in the code):
//   BREVO_API_KEY          Brevo API key (secret), as for the contact form
//   CONTACT_SENDER_EMAIL   a sender address verified in Brevo, for example website@open-republic.co
//   CONTACT_SENDER_NAME    optional, defaults to "Open Republic website"
//   LETTER_REPLY_TO        optional, where replies go (default hello@open-republic.co)
//   LETTER_COPY_EMAIL      optional, a copy of every letter (for example the Partnership Lead)
import { letterFields, letterContent, letterFileName, LETTER } from '../../src/lib/invitation-letter.js';
import { buildLetterPdf, FONT_FILES, SIGNATURE_FILE } from '../../src/lib/invitation-letter-pdf.js';
import { validEmail } from '../lib/brevo.mjs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const json = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Reads a file from public/ that is packaged with the function (netlify.toml, [functions] included_files)
async function packaged(rel) {
  const roots = [process.env.LAMBDA_TASK_ROOT, process.cwd()].filter(Boolean);
  try {
    roots.push(path.dirname(new URL(import.meta.url).pathname));
  } catch {
    // not available in this bundle format
  }
  for (const root of roots) {
    for (const p of [path.join(root, 'public', rel), path.join(root, rel)]) {
      try {
        return new Uint8Array(await readFile(p));
      } catch {
        // try the next place
      }
    }
  }
  return null;
}

// The fonts and the signature (public/fonts/letter, public/images/letter) are packaged with the function, so the
// letter works while the site is private. If they are missing, they are downloaded from the site itself.
async function fonts(event) {
  const [r, s, b] = await Promise.all([FONT_FILES.regular, FONT_FILES.semibold, FONT_FILES.bold].map((f) => packaged('fonts/letter/' + f)));
  if (r && s && b) return { regular: r, semibold: s, bold: b, signature: await packaged(SIGNATURE_FILE) };
  const env = process.env;
  const host = event.headers && (event.headers['x-forwarded-host'] || event.headers.host);
  const bases = [env.DEPLOY_PRIME_URL, env.URL, host ? 'https://' + host : ''].filter(Boolean);
  for (const base of bases) {
    try {
      const get = async (f) => {
        const r = await fetch(base.replace(/\/$/, '') + '/fonts/letter/' + f);
        if (!r.ok) throw new Error(f + ' ' + r.status);
        return new Uint8Array(await r.arrayBuffer());
      };
      const [regular, semibold, bold] = await Promise.all([get(FONT_FILES.regular), get(FONT_FILES.semibold), get(FONT_FILES.bold)]);
      let signature = null;
      try {
        const r = await fetch(base.replace(/\/$/, '') + '/' + SIGNATURE_FILE);
        if (r.ok) signature = new Uint8Array(await r.arrayBuffer());
      } catch (e) {
        console.error('[invitation-letter] signature', e.message);
      }
      return { regular, semibold, bold, signature };
    } catch (e) {
      console.error('[invitation-letter] fonts from', base, e.message);
    }
  }
  throw new Error('Fonts not available');
}

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { ok: false, error: 'Use POST' });
  let raw;
  try {
    raw = JSON.parse(event.body || '{}');
  } catch {
    return json(400, { ok: false, error: 'Invalid request' });
  }
  if (raw['company-website']) return json(200, { ok: true });
  const f = letterFields(raw);
  if (!f.toName || !f.toTitle || !f.institution || !f.country || !f.name || !validEmail(f.email)) {
    return json(400, { ok: false, error: 'Some details are missing' });
  }
  const env = process.env;
  if (!env.BREVO_API_KEY || !env.CONTACT_SENDER_EMAIL) return json(503, { ok: false, error: 'Email is not configured yet' });

  try {
    const content = letterContent(f, new Date());
    const pdf = await buildLetterPdf(content, await fonts(event));
    const site = (env.URL || 'https://' + LETTER.site).replace(/\/$/, '');
    const register = site + '/learning-network/register/';
    const intro = `Dear ${f.name},`;
    const lines = [
      `Thank you for your interest in the Global South DPI Learning Network. Your invitation letter, addressed to ${f.toName}, ${f.toTitle}, ${f.institution}, is attached.`,
      `When your leadership has approved, you can register your institution at ${register}. It takes about two minutes, and our Partnership Lead will then be in touch within 48 hours.`,
      'If you or your colleagues have any questions, reply to this email.',
    ];
    const htmlContent = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#404041">
<p style="margin:0 0 14px">${esc(intro)}</p>
<p style="margin:0 0 14px">${esc(lines[0])}</p>
<p style="margin:0 0 14px">When your leadership has approved, you can <a href="${esc(register)}" style="color:#137BB0;font-weight:bold">register your institution</a>. It takes about two minutes, and our Partnership Lead will then be in touch within 48 hours.</p>
<p style="margin:0 0 20px">${esc(lines[2])}</p>
<p style="margin:0;color:#092847;font-weight:bold">Open Republic</p>
<p style="margin:0;color:#4F5B66;font-size:13px">An AfricaNenda venture · ${esc(LETTER.site)}</p></div>`;
    const body = {
      sender: { email: env.CONTACT_SENDER_EMAIL, name: env.CONTACT_SENDER_NAME || 'Open Republic website' },
      to: [{ email: f.email, name: f.name }],
      replyTo: { email: env.LETTER_REPLY_TO || LETTER.email, name: 'Open Republic' },
      subject: 'Your invitation letter: Global South DPI Learning Network',
      htmlContent,
      textContent: [intro, '', ...lines, '', 'Open Republic', 'An AfricaNenda venture · ' + LETTER.site].join('\n'),
      attachment: [{ name: letterFileName(f), content: Buffer.from(pdf).toString('base64') }],
    };
    if (env.LETTER_COPY_EMAIL && env.LETTER_COPY_EMAIL.toLowerCase() !== f.email) body.bcc = [{ email: env.LETTER_COPY_EMAIL }];
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      console.error('[invitation-letter] Brevo', res.status, (await res.text()).slice(0, 300));
      return json(502, { ok: false, error: 'Could not send the email' });
    }
    return json(200, { ok: true });
  } catch (e) {
    console.error('[invitation-letter]', e);
    return json(500, { ok: false, error: 'Could not prepare the letter' });
  }
};
