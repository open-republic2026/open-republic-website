// Adds a contact to Brevo with double opt-in: Brevo emails a confirmation link, and the contact joins the
// lists below only after they click it.
//   - the list for their language (our insights and events), as before
//   - one list per weekly newsletter they ticked (Moving Money, Identity This Week, Digital Citizen, Open Economy)
// Environment variables (set in Netlify, never in the code):
//   BREVO_API_KEY            the Brevo API key (secret)
//   BREVO_DOI_TEMPLATE_ID    id of the Brevo "double opt-in" confirmation email template
//   BREVO_LIST_EN, BREVO_LIST_FR, BREVO_LIST_PT   list ids for English, French and Portuguese subscribers
//   BREVO_LIST_MOVING_MONEY, BREVO_LIST_IDENTITY, BREVO_LIST_DIGITAL_CITIZEN, BREVO_LIST_OPEN_ECONOMY
//                            optional: list ids for the newsletters (default to the ids created on 13 December 2026)
//   BREVO_REDIRECT_URL       page people land on after confirming (default: the Insights page)
export const LANGS = { English: 'BREVO_LIST_EN', 'Français': 'BREVO_LIST_FR', 'Português': 'BREVO_LIST_PT' };

// Keys match src/lib/newsletters.js. Brevo lists 8 to 11 sit in "Your First Folder" in the Open Republic account.
export const NEWSLETTER_LISTS = {
  'moving-money': ['BREVO_LIST_MOVING_MONEY', 8],
  'identity-this-week': ['BREVO_LIST_IDENTITY', 9],
  'digital-citizen': ['BREVO_LIST_DIGITAL_CITIZEN', 10],
  'open-economy': ['BREVO_LIST_OPEN_ECONOMY', 11],
};

export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 254;

// Keeps only the newsletter keys we know, once each, in the order above
export const cleanNewsletters = (list) => {
  const given = Array.isArray(list) ? list.map(String) : [];
  return Object.keys(NEWSLETTER_LISTS).filter((k) => given.indexOf(k) > -1);
};

export async function subscribe({ email, language, newsletters }) {
  const env = process.env;
  const key = env.BREVO_API_KEY;
  const lang = LANGS[language] ? language : 'English';
  const list = Number(env[LANGS[lang]] || env.BREVO_LIST_EN);
  const templateId = Number(env.BREVO_DOI_TEMPLATE_ID);
  if (!key || !list || !templateId) return { ok: false, status: 503, error: 'Newsletter is not configured yet' };
  const extra = cleanNewsletters(newsletters).map((k) => Number(env[NEWSLETTER_LISTS[k][0]] || NEWSLETTER_LISTS[k][1]));
  const includeListIds = [list].concat(extra).filter((id, i, all) => id && all.indexOf(id) === i);
  const site = env.URL || 'https://open-republic.co';
  const res = await fetch('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
    method: 'POST',
    headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      email,
      includeListIds,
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
