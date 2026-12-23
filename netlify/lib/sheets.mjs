// Copies website form submissions into the Google Sheet "Open Republic website submissions" (in
// tochukwu@open-republic.co), one tab per form, so the team has every submission in one place. Netlify still keeps
// every submission under Forms. The sheet's Apps Script web app (scripts/google-sheet-submissions.gs) adds the rows.
// Environment variable (set in Netlify, never in the code):
//   SHEETS_WEBHOOK_URL   the web app address (secret). Without it nothing is copied.
// Columns follow the order below; any field not listed is added at the end under its own name.
const FORMS = {
  contact: ['Contact', [
    ['name', 'Name'], ['organisation', 'Organisation'], ['email', 'Email'], ['country', 'Country'],
    ['recipient', 'Addressed to'], ['topic', 'Topic'], ['message', 'Message'], ['language', 'Preferred language'],
    ['newsletter', 'Wants news and insights'], ['consent', 'Consent'],
  ]],
  'learning-network': ['Institution registrations', [
    ['institution', 'Institution'], ['country', 'Country'], ['type', 'Type of institution'], ['website', 'Website'],
    ['name', 'Contact name'], ['job_title', 'Job title'], ['email', 'Email'], ['phone', 'Phone or WhatsApp'],
    ['areas', 'Practice areas'], ['formats', 'How they can take part'], ['message', 'Message'],
    ['show_contact', 'Show contact name on profile'], ['consent', 'Consent'],
  ]],
  'learning-topics': ['Learn or teach topics', [
    ['learn_or_teach', 'Learn or teach'], ['name', 'Name'], ['institution', 'Institution'], ['email', 'Email'],
    ['practice_area', 'Practice area'], ['workstream', 'Workstream'], ['topic', 'Topic'],
    ['message', 'What they want from it, or can share'], ['cofacilitator', 'Co-facilitator'], ['consent', 'Consent'],
  ]],
  'invitation-letter': ['Invitation letters', [
    ['ref', 'Reference'], ['to_name', 'Letter addressed to'], ['to_title', 'Their job title'], ['institution', 'Institution'],
    ['country', 'Country'], ['name', 'Requested by'], ['email', 'Email'], ['areas', 'Practice areas'],
    ['ways', 'Ways to take part'], ['consent', 'Consent'],
  ]],
  'policy-retainer': ['Policy Retainer', [
    ['plan', 'Plan'], ['name', 'Name'], ['job_title', 'Job title'], ['organisation', 'Organisation'],
    ['type', 'Type of organisation'], ['email', 'Email'], ['phone', 'Phone or WhatsApp'], ['region', 'Region'],
    ['countries', 'Countries'], ['areas', 'Policy areas'], ['message', 'Message'], ['consent', 'Consent'],
  ]],
  'association-policy': ['Association Policy Desk', [
    ['choice', 'What they need'], ['name', 'Name'], ['job_title', 'Job title'], ['association', 'Association'],
    ['country', 'Country'], ['email', 'Email'], ['phone', 'Phone or WhatsApp'], ['issue', 'Issue and deadline'],
    ['consent', 'Consent'],
  ]],
  'strategy-co-pilot': ['Strategy Co-Pilot', [
    ['plan', 'What they want'], ['name', 'Name'], ['job_title', 'Job title'], ['institution', 'Institution'],
    ['country', 'Country'], ['email', 'Email'], ['phone', 'Phone or WhatsApp'], ['strategy', 'Strategy and where it stands'],
    ['consent', 'Consent'],
  ]],
  newsletter: ['Newsletter sign-ups', [
    ['email', 'Email'], ['language', 'Language'], ['source', 'Where they signed up'], ['newsletters', 'Newsletters'],
  ]],
};
// Spam trap, Netlify's own fields and the visitor's IP address and browser are left out
const SKIP = new Set(['form-name', 'company-website', 'website-url', 'bot-field', 'ip', 'user_agent']);
const fmt = (v) => (Array.isArray(v) ? v.join(', ') : v == null ? '' : String(v)).slice(0, 5000);

export async function copyToSheet(form, data, received) {
  const url = process.env.SHEETS_WEBHOOK_URL;
  const def = FORMS[form];
  if (!url || !def) return;
  const d = data || {};
  const known = new Set(def[1].map(([k]) => k));
  const fields = def[1].map(([k, label]) => [label, fmt(d[k])]);
  for (const k of Object.keys(d)) {
    if (!known.has(k) && !SKIP.has(k)) fields.push([k === 'referrer' ? 'Page' : k, fmt(d[k])]);
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ tab: def[0], received: received || new Date().toISOString(), fields }),
      signal: ctrl.signal,
    });
    if (!res.ok) console.error('[sheets]', form, res.status);
  } catch (e) {
    console.error('[sheets]', form, e.message);
  } finally {
    clearTimeout(timer);
  }
}
