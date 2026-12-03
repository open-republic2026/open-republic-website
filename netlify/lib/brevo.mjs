// Adds a contact to Brevo with double opt-in: Brevo emails a confirmation link, and the contact joins the
// list for their language only after they click it.
// Environment variables (set in Netlify, never in the code):
//   BREVO_API_KEY            the Brevo API key (secret)
//   BREVO_DOI_TEMPLATE_ID    id of the Brevo "double opt-in" confirmation email template
//   BREVO_LIST_EN, BREVO_LIST_FR, BREVO_LIST_PT   list ids for English, French and Portuguese subscribers
//   BREVO_REDIRECT_URL       page people land on after confirming (default: the Insights page)
export const LANGS = { English: 'BREVO_LIST_EN', 'Français': 'BREVO_LIST_FR', 'Português': 'BREVO_LIST_PT' };
export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 254;

export async function subscribe({ email, language }) {
  const env = process.env;
  const key = env.BREVO_API_KEY;
  const lang = LANGS[language] ? language : 'English';
  const list = Number(env[LANGS[lang]] || env.BREVO_LIST_EN);
  const templateId = Number(env.BREVO_DOI_TEMPLATE_ID);
  if (!key || !list || !templateId) return { ok: false, status: 503, error: 'Newsletter is not configured yet' };
  const site = env.URL || 'https://open-republic.co';
  const res = await fetch('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
    method: 'POST',
    headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      email,
      includeListIds: [list],
      templateId,
      redirectionUrl: env.BREVO_REDIRECT_URL || `${site}/insights/?subscribed=1`,
    }),
  });
  if (res.ok) return { ok: true, status: 200 };
  const text = await res.text();
  // An address that is already on the list is not an error for the visitor.
  if (res.status === 400 && /duplicate|already/i.test(text)) return { ok: true, status: 200 };
  console.error('[brevo]', res.status, text.slice(0, 300));
  return { ok: false, status: 502, error: 'Could not subscribe right now' };
}
