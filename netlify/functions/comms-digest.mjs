// Open Republic Comms: the hourly run. When a weekly newsletter task leaves a new issue, its lead gets one
// email saying it is ready to approve, with a link to it in Comms (once per issue); the comms manager gets it when the
// lead cannot sign in. It also tells a stand-in for the comms manager when their days start, and both when they end.
// Nothing is published or sent here.
// Off when COMMS_NOTIFY=off, and until Comms is switched on (see netlify/lib/comms.mjs).
import { configured, notifyOn, owners, now, store, brevo, sendEmail } from '../lib/comms.mjs';
import { runDigest } from '../lib/comms-core.mjs';
import { runStandIns } from '../lib/comms-standin.mjs';

export default async () => {
  if (!configured() || !notifyOn()) return new Response('Comms emails are off', { status: 200 });
  const ctx = { store, brevo, send: sendEmail, now: now(), origin: process.env.URL || 'https://open-republic.co', owners: owners() };
  const s = await runStandIns(ctx);
  const r = { ...(await runDigest(ctx)), standIns: s };
  console.log('comms-digest', JSON.stringify(r));
  return new Response('ok', { status: 200 });
};

export const config = { schedule: '@hourly' };
