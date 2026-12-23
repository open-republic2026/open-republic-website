// Runs automatically after every Netlify Forms submission.
// 1. "Who would you like to reach?": if the visitor chose a person who has an email address in the content
//    system, the message is emailed to that person, with Reply-To set to the visitor. Every message also stays
//    in Netlify under Forms, and Netlify's own notification still goes to the general inbox.
// 2. "Send me news and insights": adds the visitor to Brevo in their chosen language (with confirmation).
// Every form (contact, learning-network, learning-topics, invitation-letter, policy-retainer, association-policy, strategy-co-pilot) is also copied to the Google Sheet
// "Open Republic website submissions" (netlify/lib/sheets.mjs).
import { subscribe, validEmail } from '../lib/brevo.mjs';
import { findPerson } from '../lib/people.mjs';
import { sendMail } from '../lib/mail.mjs';
import { copyToSheet } from '../lib/sheets.mjs';

export const handler = async (event) => {
  let payload;
  try {
    payload = JSON.parse(event.body || '{}').payload || {};
  } catch {
    return { statusCode: 200, body: 'ignored' };
  }
  await copyToSheet(payload.form_name, payload.data, payload.created_at);
  if (payload.form_name !== 'contact') return { statusCode: 200, body: 'ignored' };
  const d = payload.data || {};
  const email = String(d.email || '').trim().toLowerCase();

  if (d.recipient && d.recipient !== 'team' && validEmail(email)) {
    try {
      const person = await findPerson(String(d.recipient));
      if (person && person.email && validEmail(String(person.email).trim().toLowerCase())) {
        const name = String(d.name || '').slice(0, 120);
        const r = await sendMail({
          to: { email: String(person.email).trim(), name: person.name },
          replyTo: { email, name: name || email },
          subject: `Website enquiry${d.topic ? ': ' + String(d.topic).slice(0, 80) : ''}${name ? ' from ' + name : ''}`,
          rows: [['Name', name], ['Organisation', d.organisation], ['Email', email], ['Country', d.country], ['Topic', d.topic],
                 ['Preferred language', d.language], ['Addressed to', `${person.name}, ${person.title || ''}`.replace(/, $/, '')]],
          message: String(d.message || '').slice(0, 10000),
        });
        if (!r.ok) console.error('[submission-created] routing:', r.error);
      }
    } catch (e) {
      console.error('[submission-created] routing failed:', e);
    }
  }

  if (d.newsletter === 'yes' && validEmail(email)) {
    try {
      const r = await subscribe({ email, language: d.language || 'English' });
      if (!r.ok) console.error('[submission-created] Brevo newsletter:', r.error);
    } catch (e) {
      console.error('[submission-created] newsletter failed:', e);
    }
  }
  return { statusCode: 200, body: 'ok' };
};
