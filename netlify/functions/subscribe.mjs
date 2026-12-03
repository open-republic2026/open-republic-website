// POST /api/subscribe  { email, language, source }
import { subscribe, validEmail } from '../lib/brevo.mjs';

const json = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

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
  const r = await subscribe({ email, language: String(data.language || 'English') });
  return json(r.status, r.ok ? { ok: true } : { error: r.error });
};
