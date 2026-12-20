// Policy Atlas: the hourly email run. Sends each client's people the emails they chose in Settings: policy matter
// emails when a policy matter is added in their markets or moves to a new stage, and their news roundup on the day it
// is due (from 06:00 GMT). The rules are in runAlerts (netlify/lib/atlas-core.mjs); the emails in netlify/lib/atlas.mjs.
// Does nothing until Policy Atlas is switched on (ATLAS_SANITY_TOKEN and ATLAS_SESSION_SECRET set in Netlify).
import { runAlerts } from '../lib/atlas-core.mjs';
import { db, configured, now, sendEmail, alertEmail, newsEmail } from '../lib/atlas.mjs';

export default async () => {
  if (!configured()) return new Response('Policy Atlas is not switched on', { status: 200 });
  const origin = process.env.URL || 'https://open-republic.co';
  const report = await runAlerts(db, { now: now(), origin, send: sendEmail, compose: alertEmail, composeNews: newsEmail });
  console.log('atlas-alerts', JSON.stringify(report));
  return new Response('ok', { status: 200 });
};

export const config = { schedule: '@hourly' };
