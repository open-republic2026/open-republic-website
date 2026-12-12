// POST /api/subscribe  { email, language, newsletters: ['moving-money', ...], source }
import { subscribe, validEmail, cleanNewsletters } from '../lib/brevo.mjs';
import { copyToSheet } from '../lib/sheets.mjs';

const json = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const NAMES = { 'moving-money': 'Moving Money', 'identity-this-week': 'Identity This Week', 'digital-citizen': 'Digital Citizen', 'open-economy': 'Open Economy' };

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  let data;
  try {
    data = JSON.parse(event.body || '{}');
  } catch {
    return json(400, { error: 'Invalid request' });
  }
  if (data.website) return json(200, { ok: true }); // honeypot: bots fill every field
  const email = String(data.email || '').trim().toLowerCase();
  if (!validEmail(email)) return json(400, { error: 'Enter a valid email address' });
  const language = String(data.language || 'English');
  const newsletters = cleanNewsletters(data.newsletters);
  // The sign-up asks for at least one newsletter; a request that names newsletters but none we know is refused
  if (Array.isArray(data.newsletters) && data.newsletters.length && !newsletters.length) return json(400, { error: 'Choose at least one newsletter' });
  const r = await subscribe({ email, language, newsletters });
  // A copy for the "Newsletter sign-ups" tab; the person is only on the lists once they confirm in Brevo
  const where = { footer: 'Footer', insights: 'Insights page' }[data.source] || String(data.source || '').slice(0, 80);
  if (r.ok) await copyToSheet('newsletter', { email, language, newsletters: newsletters.map((k) => NAMES[k] || k), source: where });
  return json(r.status, r.ok ? { ok: true } : { error: r.error });
};
