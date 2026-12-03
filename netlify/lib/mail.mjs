// Sends an email through Brevo's transactional email service (the same Brevo account as the newsletter).
//   BREVO_API_KEY          Brevo API key (secret)
//   CONTACT_SENDER_EMAIL   a sender address verified in Brevo, for example website@open-republic.co
//   CONTACT_SENDER_NAME    optional, defaults to "Open Republic website"
//   CONTACT_CC_EMAIL       optional, copies every routed message to this address (for example hello@open-republic.co)
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function sendMail({ to, replyTo, subject, rows, message }) {
  const env = process.env;
  if (!env.BREVO_API_KEY || !env.CONTACT_SENDER_EMAIL) return { ok: false, error: 'Contact routing is not configured yet' };
  const table = rows.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#4F5B66;vertical-align:top">${esc(k)}</td><td style="padding:4px 0;color:#092847">${esc(v)}</td></tr>`).join('');
  const htmlContent = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#404041">
<p style="margin:0 0 12px">A message for you from the Open Republic website. Reply to this email to answer ${esc(replyTo.name || replyTo.email)} directly.</p>
<table style="border-collapse:collapse;margin:0 0 16px">${table}</table>
<div style="white-space:pre-wrap;border-left:3px solid #1A97D4;padding:8px 0 8px 14px;color:#092847">${esc(message)}</div></div>`;
  const body = {
    sender: { email: env.CONTACT_SENDER_EMAIL, name: env.CONTACT_SENDER_NAME || 'Open Republic website' },
    to: [to], replyTo, subject, htmlContent,
    textContent: rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n\n' + message,
  };
  if (env.CONTACT_CC_EMAIL && env.CONTACT_CC_EMAIL.toLowerCase() !== String(to.email).toLowerCase()) body.cc = [{ email: env.CONTACT_CC_EMAIL }];
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body),
  });
  if (res.ok) return { ok: true };
  const text = await res.text();
  return { ok: false, error: `Brevo ${res.status}: ${text.slice(0, 200)}` };
}
