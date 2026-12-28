// The weekly newsletters in Open Republic Comms: one "issue" (the same shape as issue.json in the newsletter kit)
// becomes the subscriber email (Brevo) and the issue page on the website (an Insight in Sanity).
//
// renderEmail() and websiteDoc() are a line-by-line port of newsletter.py in the "Open Republic newsletter kit"
// artifact (https://claude.ai/artifact/5UZXD6FtcTmFhVnoJ5QS8K, kit version 1797963057-3ef6, --mode brevo and
// --mode website), so an issue edited in Comms comes out exactly as the weekly tasks make it.
// scripts/comms/test-render.mjs checks that, byte for byte, against the Python script. If newsletter.py changes, change
// this file the same way and run that test.
//
// fromCampaign() and fromBody() read an issue back from what the weekly tasks left: the Brevo draft's HTML (which has
// every part of the email) and the Sanity draft (which has the page). Both run in the browser too.

export const NAVY = '#092847';
export const BLUE = '#137BB0';
export const INK = '#404041';
export const MUTED = '#4F5B66';
export const LINE = '#D5DDE5';
export const PALE = '#C9D6E3';
export const YELLOW = '#F7C941';
export const SOFT = '#E3F1FA';
const F = 'font-family:Montserrat,Arial,sans-serif;';
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// newsletter.py's AREAS, plus each newsletter's Brevo list (netlify/lib/brevo.mjs), send day and colour
// (src/lib/newsletters.js). The day is the Kenya-time day its weekly task runs.
// newsBefore is the heading over the week's news in the emails sent before 26 December 2026, so Comms can still read them.
export const AREAS = {
  payments: {
    name: 'Moving Money', tagline: 'Payments in Africa, every week', slug: 'moving-money', team: 'payments specialists',
    field: 'payments and digital financial services', topic: 'Payments and digital financial services', newsBefore: "This week's payments news",
    categories: ['Payment infrastructure and regulation', 'Fintech', 'Cards', 'Acquiring/POS', 'Mobile Money', 'Remittances', 'Digital Currency', 'Other'],
    list: 8, day: 1, dayName: 'Monday', colour: '#1A97D4',
  },
  identity: {
    name: 'Identity This Week', tagline: 'Digital identity in Africa, every week', slug: 'identity-this-week', team: 'digital identity specialists',
    field: 'digital identity', topic: 'Identity', newsBefore: "This week's identity news",
    categories: ['Foundational ID and civil registration', 'Digital ID and credentials', 'eKYC and authentication', 'Biometrics and identity technology', 'Data protection and privacy', 'Other'],
    list: 9, day: 2, dayName: 'Tuesday', colour: '#5FBF86',
  },
  egov: {
    name: 'Digital Citizen', tagline: 'Digital government in Africa, every week', slug: 'digital-citizen', team: 'digital government specialists',
    field: 'digital government', topic: 'Digital government', newsBefore: "This week's e-government news",
    categories: ['Digital government strategy and policy', 'Digital public infrastructure and data exchange', 'Online public services', 'Government payments and revenue', 'Cybersecurity and data governance', 'Other'],
    list: 10, day: 3, dayName: 'Wednesday', colour: '#4EC2C2',
  },
  openeconomy: {
    name: 'Open Economy', tagline: 'Open banking, open finance and data sharing in Africa, every week', slug: 'open-economy', team: 'open finance and data-sharing specialists',
    field: 'open banking, open finance or data sharing', topic: 'Open Economy', newsBefore: "This week's open economy news",
    categories: ['Open banking', 'Open finance', 'Open data and data sharing', 'APIs, platforms and interoperability', 'Policy and regulation', 'Other'],
    list: 11, day: 4, dayName: 'Thursday', colour: '#F7C941',
  },
};
export const AREA_KEYS = Object.keys(AREAS);
// The heading over the week's news, short like "Events" (Toch, 26 December 2026)
export const NEWS = 'News';
export const FORMATS = ['In person', 'Online', 'Hybrid', 'In person and online'];

export const LOGO_URL = 'https://cdn.sanity.io/images/y30kjbe0/production/ef6d1a18b36418121c8ea1e011a530ceba52b870-312x48.png';
export const SITE = 'https://open-republic.co';
export const TOCH_BOOKING = 'https://calendar.app.google/S9waQwauvvzDg99u8';

// ---- Small helpers (Python's html.escape, re.sub and dates) ----
export const e = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

export function inline(md) {
  return e(md)
    .replace(/\*\*(.+?)\*\*/g, `<strong style="font-weight:700;color:${NAVY}">$1</strong>`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, `<a href="$2" style="color:${BLUE};text-decoration:underline">$1</a>`);
}
export const plain = (md) => String(md).replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1 ($2)');

// "2026-12-14" as year, month (1 to 12) and day, without time zones getting in the way
export function d(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
  if (!m) throw new Error(`not a date: ${iso}`);
  return { year: +m[1], month: +m[2], day: +m[3] };
}
const pad = (n) => String(n).padStart(2, '0');
export const isoOf = ({ year, month, day }) => `${year}-${pad(month)}-${pad(day)}`;
export function addDays(iso, n) {
  const t = new Date(iso.slice(0, 10) + 'T12:00:00Z');
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}
const ddmmyyyy = (iso) => { const v = d(iso); return `${pad(v.day)}/${pad(v.month)}/${v.year}`; };
export const longDate = (iso) => { const v = d(iso); return `${v.day} ${MONTHS[v.month - 1]} ${v.year}`; };
const same = (a, b) => a.year === b.year && a.month === b.month && a.day === b.day;
// Python's urllib.parse.quote (safe "/")
const quote = (s) => encodeURIComponent(s).replace(/%2F/g, '/').replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());

export function link(path, a) {
  path = path.replace('{topic}', quote(a.topic));
  const i = path.indexOf('#');
  const base = i < 0 ? path : path.slice(0, i);
  const frag = i < 0 ? '' : path.slice(i + 1);
  const url = `${SITE}${base}${base.includes('?') ? '&' : '?'}utm_source=${a.slug}&utm_medium=email&utm_campaign=newsletter`;
  return url + (frag ? `#${frag}` : '');
}

// The practice leads who sign each newsletter (Toch, 22 December 2026), as in Sanity (type person). An issue's own
// "author" (set in Comms, or by the weekly task from comms.team) wins; without one, the newsletter's lead signs it.
// booking "" means the contact form with that person chosen (as on the website when they have no booking page).
export const LEADS = {
  payments: { person: 'person-judith-mwangoe', name: 'Judith Mwangoe', title: 'Principal', practice: 'Payments and digital financial services',
    photo: 'image-368462df19be44a59280004f922d8c5f0a37ddf2-400x400-webp', email: 'judith@open-republic.co', booking: '' },
  identity: { person: 'person-ashish-chakrabarti', name: 'Ashish Chakrabarti', title: 'Principal', practice: 'Identity',
    photo: 'image-b2c74caba63b23c90b5dd86c17f5ad949971c7f9-400x400-webp', email: 'ashish@open-republic.co', booking: '' },
  egov: { person: 'person-tochukwu-egesi', name: 'Tochukwu Egesi', title: 'Managing Partner', practice: 'Digital government',
    photo: 'image-e6e12ff9fbd94a4d4f011a21475986cfdf492de9-400x400-webp', email: 'tochukwu@open-republic.co', booking: TOCH_BOOKING },
  openeconomy: { person: 'person-monica-fluke', name: 'Monica Fluke', title: 'Manager', practice: 'Open Economy',
    photo: 'image-5b3c96a34008e452177622743bdcffaca031f182-400x400-webp', email: 'monica@open-republic.co', booking: '' },
};

// Who signs the issue: its own author, else the newsletter's lead
export const authorOf = (x) => (x.author && x.author.name ? x.author : LEADS[x.area]);

// An author from a Sanity person ({_id, name, title, photo, email, bookingUrl, slug}; photo as the asset _id or the
// image field). isLead: they lead this newsletter's practice, so the sign-off names it.
export function authorFrom(p, area, isLead = true) {
  const first = String(p.firstName || p.name || '').split(' ')[0]
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9.-]/g, '');
  const photo = p.photo && typeof p.photo === 'object' ? (p.photo.asset && p.photo.asset._ref) || '' : p.photo || '';
  const slug = (p.slug && p.slug.current) || (typeof p.slug === 'string' ? p.slug : '');
  const booking = p.bookingUrl || (slug && `person-${slug}` !== p._id ? `/contact/?to=${slug}` : '');
  return { person: p._id, name: p.name, title: p.title || '', practice: isLead ? AREAS[area].topic : '', photo,
    email: p.email || (first ? `${first}@open-republic.co` : 'hello@open-republic.co'), booking };
}

// The Brevo campaign's sender and reply-to: the email comes from the author, replies go to them
export function senderOf(x) {
  const au = authorOf(x);
  return { sender: { name: `${au.name} | Open Republic`, email: 'hello@open-republic.co' }, replyTo: au.email || 'hello@open-republic.co' };
}

// "Book a call": their booking page, else the contact form with them chosen (tagged with the newsletter)
function bookingOf(au, a) {
  const b = au.booking || `/contact/?to=${String(au.person || '').replace(/^person-/, '')}`;
  return b.startsWith('/') ? link(b, a) : b;
}

const headshotSrc = (asset) => `${urlFromAssetId(asset)}?w=176&h=176&fit=crop&fm=jpg&q=85`;

// After the story (Toch, 22 December 2026, after an old Genesis newsletter): a band to book a call or email the
// author, then their photo, "Best wishes", name and role. Replies go to the author too (senderOf).
function signoff(a, au) {
  const first = String(au.name).split(' ')[0];
  const photo = au.photo
    ? `<p style="margin:22px 0 0;line-height:0;font-size:0"><img src="${e(headshotSrc(au.photo))}" width="88" height="88" alt="${e(au.name)}" `
      + 'style="display:block;border:0;width:88px;height:88px;border-radius:50%"></p>'
    : '';
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 0"><tr>`
    + `<td bgcolor="${BLUE}" align="center" style="background-color:${BLUE};border-radius:10px;padding:22px 24px;${F}">`
    + '<p style="margin:0;font-size:16px;line-height:1.45;font-weight:700;color:#ffffff">Want to talk through what this means for your organisation?</p>'
    + `<table cellpadding="0" cellspacing="0" border="0" align="center" style="margin:14px auto 0"><tr>`
    + `<td bgcolor="#ffffff" style="background-color:#ffffff;border-radius:6px;${F}">`
    + `<a href="${e(bookingOf(au, a))}" style="display:inline-block;padding:11px 22px;font-size:15px;line-height:1.3;font-weight:700;color:${NAVY};text-decoration:none">Book a call with ${e(first)}</a>`
    + '</td></tr></table>'
    + `<p style="margin:12px 0 0;font-size:14px;line-height:1.5;color:#ffffff">or email `
    + `<a href="mailto:${e(au.email)}" style="color:#ffffff;font-weight:700;text-decoration:underline">${e(au.email)}</a></p>`
    + '</td></tr></table>'
    + photo
    + `<p style="margin:${au.photo ? 14 : 22}px 0 0;font-size:15px;line-height:1.5;font-style:italic;font-weight:700;color:${NAVY}">Best wishes,</p>`
    + `<p style="margin:4px 0 0;font-size:16px;line-height:1.4;font-weight:700;color:${BLUE}">${e(au.name)}</p>`
    + (au.practice ? `<p style="margin:2px 0 0;font-size:14px;line-height:1.5;color:${MUTED}">${e(au.practice)} practice lead</p>` : '')
    + `<p style="margin:2px 0 0;font-size:14px;line-height:1.5;color:${MUTED}">${e(au.title ? `${au.title}, Open Republic` : 'Open Republic')}</p>`;
}

// Header date: "Week N, Month YYYY" for the Monday after the week covered
export function dateline(x) {
  if (x.period) return x.period.replace(/\s*\(.*?\)\s*$/, '');
  const sent = d(addDays(x.week_end, 1));
  return `Week ${Math.floor((sent.day - 1) / 7) + 1}, ${MONTHS[sent.month - 1]} ${sent.year}`;
}

export function periodLabel(x) {
  if (x.period) return x.period;
  const a = d(x.week_start);
  const b = d(x.week_end);
  if (a.year !== b.year) return `${a.day} ${MONTHS[a.month - 1]} ${a.year} to ${b.day} ${MONTHS[b.month - 1]} ${b.year}`;
  if (a.month !== b.month) return `${a.day} ${MONTHS[a.month - 1]} to ${b.day} ${MONTHS[b.month - 1]} ${b.year}`;
  return `${a.day} to ${b.day} ${MONTHS[b.month - 1]} ${b.year}`;
}

export function eventDates(ev) {
  const a = d(ev.start);
  const b = d(ev.end || ev.start);
  if (same(a, b)) return `${a.day} ${MONTHS[a.month - 1]} ${a.year}`;
  if (a.month === b.month && a.year === b.year) return `${a.day} to ${b.day} ${MONTHS[a.month - 1]} ${a.year}`;
  if (a.year === b.year) return `${a.day} ${MONTHS[a.month - 1]} to ${b.day} ${MONTHS[b.month - 1]} ${a.year}`;
  return `${a.day} ${MONTHS[a.month - 1]} ${a.year} to ${b.day} ${MONTHS[b.month - 1]} ${b.year}`;
}

function eventMeta(v) {
  const fmt = (v.format || '').toLowerCase() !== (v.location || '').toLowerCase() ? v.format : null;
  return [eventDates(v), v.organiser, v.location, fmt];
}

export function grouped(items, order) {
  const groups = new Map(order.map((c) => [c, []]));
  for (const it of items) groups.get(groups.has(it.category) ? it.category : 'Other').push(it);
  for (const list of groups.values()) list.sort((p, q) => (p.date < q.date ? 1 : p.date > q.date ? -1 : 0));
  return order.filter((c) => groups.get(c).length).map((c) => [c, groups.get(c)]);
}

const kicker = (text, top = 0) => `<p style="margin:${top}px 0 14px;font-size:13px;font-weight:700;letter-spacing:0.12em;`
  + `text-transform:uppercase;color:${BLUE}">${e(text)}</p>`;

function section(inner, first = false) {
  const border = first ? '' : `border-top:4px solid ${YELLOW};`;
  return `<tr><td style="padding:${first ? 8 : 22}px 32px 30px"><table width="100%" cellpadding="0" cellspacing="0" border="0">`
    + `<tr><td bgcolor="#ffffff" style="background-color:#ffffff;${border}padding:${first ? 0 : 24}px 0 0;${F}">${inner}</td></tr></table></td></tr>`;
}

export function photoSrc(ph, w, h) {
  const [fx, fy] = (ph.focus && ph.focus.length ? ph.focus : [0.5, 0.5]).slice(0, 2);
  return `${ph.url}?w=${w}&h=${h}&fit=crop&crop=focalpoint&fp-x=${Number(fx).toFixed(3)}&fp-y=${Number(fy).toFixed(3)}&fm=jpg&q=80`;
}

function photoBand(ph) {
  return `<tr><td bgcolor="${NAVY}" style="background-color:${NAVY};padding:0;line-height:0;font-size:0">`
    + `<img src="${e(photoSrc(ph, 1280, 640))}" width="640" height="320" alt="${e(ph.alt)}" `
    + 'style="display:block;border:0;width:100%;max-width:640px;height:auto"></td></tr>'
    + `<tr><td align="right" style="padding:6px 32px 0;${F}"><p style="margin:0;font-size:11px;line-height:1.4;color:${MUTED}">`
    + `Photo: ${e(ph.credit)}</p></td></tr>`;
}

// The subscriber version only (newsletter.py --mode brevo)
function header(a, issueLine, photo) {
  const mark = `<img src="${LOGO_URL}" width="156" height="24" alt="Open Republic" style="display:block;border:0;width:156px;height:24px">`;
  const band = photo ? photoBand(photo)
    : '<tr><td style="padding:0;line-height:0;font-size:0"><table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>'
      + `<td width="50%" height="8" bgcolor="${BLUE}" style="background-color:${BLUE};height:8px;line-height:8px;font-size:0">&nbsp;</td>`
      + `<td width="30%" height="8" bgcolor="${YELLOW}" style="background-color:${YELLOW};height:8px;line-height:8px;font-size:0">&nbsp;</td>`
      + `<td width="20%" height="8" bgcolor="${PALE}" style="background-color:${PALE};height:8px;line-height:8px;font-size:0">&nbsp;</td>`
      + '</tr></table></td></tr>';
  return `<tr><td bgcolor="${NAVY}" style="background-color:${NAVY};padding:26px 32px 0;${F}">
<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle">${mark}</td>
<td valign="middle" align="right"><p style="margin:0;font-size:12px;color:${PALE}">${e(issueLine)}</p></td>
</tr></table>
<p style="margin:26px 0 4px;font-size:32px;line-height:1.1;font-weight:700;letter-spacing:-0.01em;color:#ffffff">${e(a.name)}</p>
<p style="margin:0 0 26px;font-size:14px;line-height:1.5;color:${YELLOW}">${e(a.tagline)}</p>
</td></tr>
${band}`;
}

function footer(a) {
  const links = `<p style="margin:10px 0 0;font-size:12px;line-height:1.6;color:${PALE}">`
    + '<a href="{{ update_profile }}" style="color:#ffffff;text-decoration:underline">Update your preferences</a>'
    + '&nbsp;&nbsp;|&nbsp;&nbsp;<a href="{{ unsubscribe }}" style="color:#ffffff;text-decoration:underline">Unsubscribe</a></p>';
  return `<tr><td bgcolor="${NAVY}" style="background-color:${NAVY};padding:26px 32px 26px;${F}">
<p style="margin:0 0 8px;font-size:14px;font-weight:700;color:#ffffff">${e(a.name)} from Open Republic</p>
<p style="margin:0;font-size:12px;line-height:1.6"><a href="https://open-republic.co" style="color:#ffffff;text-decoration:underline">open-republic.co</a></p>${links}
</td></tr>`;
}

function shell(title, preheader, rows) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">
<!--[if mso]><style type="text/css">body, table, td, p, a, span, strong, em, li {font-family: Arial, Helvetica, sans-serif !important;}</style><![endif]--></head>
<body bgcolor="#E9EDF1" style="margin:0;padding:0;background-color:#E9EDF1">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${e(preheader)}</div>
<table bgcolor="#E9EDF1" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#E9EDF1"><tr><td style="padding:24px 8px">
<table bgcolor="#ffffff" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:640px;margin:0 auto;background-color:#ffffff;border-collapse:collapse;${F}">
${rows}
</table></td></tr></table></body></html>`;
}

export const subjectOf = (x) => x.subject || `${AREAS[x.area].name} | ${x.headline_lead} ${x.headline_rest}`;

// The email subscribers get: { subject, html, text }
export function renderEmail(x) {
  const a = AREAS[x.area];
  const label = periodLabel(x);
  const subject = subjectOf(x);
  const au = authorOf(x);
  const rows = [header(a, dateline(x), x.photo)];
  // 1. Lead story
  const p = kicker('The story this week', 26)
    + `<p style="margin:0 0 18px;font-size:23px;line-height:1.3;font-weight:700;color:${NAVY}">`
    + `<span style="color:${BLUE}">${e(x.headline_lead)}</span> ${e(x.headline_rest)}</p>`
    + `<p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:${INK}">Dear colleague,</p>`
    + x.pitch.map((t) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:${INK}">${inline(t)}</p>`).join('')
    + signoff(a, au);
  rows.push(`<tr><td style="padding:0 32px 8px;${F}">${p}</td></tr>`);
  // 2. News
  let n = kicker(NEWS) + `<p style="margin:-8px 0 6px;font-size:13px;line-height:1.5;color:${MUTED}">${e(label)}</p>`;
  for (const [cat, its] of grouped(x.items || [], a.categories)) {
    n += `<p style="margin:20px 0 2px;padding:0 0 6px;border-bottom:2px solid ${NAVY};font-size:15px;`
      + `font-weight:700;color:${NAVY}">${e(cat)}</p>`;
    its.forEach((it, i) => {
      const bd = i === its.length - 1 ? '' : `;border-bottom:1px solid ${LINE}`;
      n += `<p style="margin:0;padding:10px 0${bd};font-size:13px;line-height:1.5;color:${MUTED}">`
        + `<a href="${e(it.url)}" style="font-size:15px;line-height:1.4;font-weight:600;color:${BLUE};text-decoration:none">${e(it.title)}</a>`
        + `<br><em>${e(it.source)}</em>&nbsp;&nbsp;${ddmmyyyy(it.date)}</p>`;
    });
  }
  rows.push(section(n));
  // 3. Our projects
  const projects = x.projects || [];
  if (projects.length) {
    let pr = kicker("What we're working on");
    projects.forEach((pj, i) => {
      const meta = [pj.client, pj.country, pj.status].filter(Boolean).join(', ');
      const bd = i === projects.length - 1 ? '' : `border-bottom:1px solid ${LINE};`;
      pr += '<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>'
        + `<td width="4" bgcolor="${BLUE}" style="background-color:${BLUE};width:4px;font-size:0;line-height:0">&nbsp;</td>`
        + `<td style="padding:4px 0 12px 14px;${bd}">`
        + `<p style="margin:8px 0 2px;font-size:15px;line-height:1.4;font-weight:700;color:${NAVY}">${e(pj.name)}</p>`
        + `<p style="margin:0 0 6px;font-size:13px;line-height:1.4;color:${MUTED}">${e(meta)}</p>`
        + `<p style="margin:0;font-size:14px;line-height:1.6;color:${INK}">${inline(pj.update)}</p></td></tr></table>`
        + '<div style="height:10px;line-height:10px;font-size:0">&nbsp;</div>';
    });
    rows.push(section(pr));
  }
  // 4. Events
  const events = [...(x.events || [])].sort((p2, q) => (p2.start < q.start ? -1 : p2.start > q.start ? 1 : 0));
  if (events.length) {
    let ev = kicker('Events');
    events.forEach((v, i) => {
      const s = d(v.start);
      const bd = i === events.length - 1 ? '' : `border-bottom:1px solid ${LINE};`;
      const tag = v.ours ? `&nbsp;&nbsp;<span style="display:inline-block;background-color:${YELLOW};color:${NAVY};font-size:11px;`
        + 'font-weight:700;padding:2px 7px;border-radius:3px;white-space:nowrap">Open Republic event</span>' : '';
      const meta = eventMeta(v).filter(Boolean).join('. ') + '.';
      const note = v.note ? `<p style="margin:4px 0 0;font-size:13px;line-height:1.5;color:${INK}">${inline(v.note)}</p>` : '';
      ev += '<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>'
        + `<td width="56" valign="top" style="padding:12px 0;${bd}"><table cellpadding="0" cellspacing="0" border="0"><tr>`
        + `<td width="48" align="center" bgcolor="${SOFT}" style="background-color:${SOFT};padding:6px 0;${F}">`
        + `<p style="margin:0;font-size:18px;line-height:1.1;font-weight:700;color:${NAVY}">${s.day}</p>`
        + `<p style="margin:0;font-size:11px;line-height:1.2;font-weight:700;color:${BLUE}">${MONTHS[s.month - 1].slice(0, 3).toUpperCase()}</p></td></tr></table></td>`
        + `<td valign="top" style="padding:12px 0 12px 8px;${bd}">`
        + `<a href="${e(v.url)}" style="font-size:15px;line-height:1.4;font-weight:600;color:${BLUE};text-decoration:none">${e(v.name)}</a>${tag}`
        + `<p style="margin:3px 0 0;font-size:13px;line-height:1.5;color:${MUTED}">${e(meta)}</p>${note}</td></tr></table>`;
    });
    rows.push(section(ev));
  }
  rows.push(footer(a));
  // plain text
  const t = [subject, '', `${x.headline_lead} ${x.headline_rest}`, '', 'Dear colleague,', ''];
  for (const para of x.pitch) t.push(plain(para), '');
  t.push(`Want to talk through what this means for your organisation? Book a call with ${String(au.name).split(' ')[0]}: ${bookingOf(au, a)}`,
    `Or email ${au.email}`, '', 'Best wishes,', au.name);
  if (au.practice) t.push(`${au.practice} practice lead`);
  t.push(au.title ? `${au.title}, Open Republic` : 'Open Republic', '', NEWS.toUpperCase() + ` (${label})`, '');
  for (const [cat, its] of grouped(x.items || [], a.categories)) {
    t.push(cat);
    for (const it of its) t.push(`- ${it.title}, ${it.source}, ${ddmmyyyy(it.date)}: ${it.url}`);
    t.push('');
  }
  if (projects.length) {
    t.push("WHAT WE'RE WORKING ON", '');
    for (const pj of projects) {
      const meta = [pj.client, pj.country, pj.status].filter(Boolean).join(', ');
      t.push(`- ${pj.name} (${meta}): ${plain(pj.update)}`);
    }
    t.push('');
  }
  if (events.length) {
    t.push('EVENTS', '');
    for (const v of events) {
      const ours = v.ours ? ' [Open Republic event]' : '';
      t.push(`- ${v.name}${ours}. ${eventMeta(v).filter(Boolean).join('. ')}. ${v.url}`);
    }
    t.push('');
  }
  t.push('open-republic.co', 'Update your preferences: {{ update_profile }}', 'Unsubscribe: {{ unsubscribe }}');
  return { subject, html: shell(subject, x.preheader || '', rows.join('\n')), text: t.join('\n') };
}

// ---- The website page (newsletter.py --mode website) ----
const PRACTICE = { payments: ['pay', 'insight-strip'], identity: ['id', 'hubs-field'], egov: ['egov', 'insight-field'], openeconomy: ['oe', 'insight-zigzag'] };
export const slugify = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const titleOf = (x) => { const t = `${x.headline_lead} ${x.headline_rest}`; return t.charAt(0).toUpperCase() + t.slice(1); };

export function websiteDoc(x, published) {
  const a = AREAS[x.area];
  let n = 0;
  const seed = `${x.area}${x.week_start || x.period}`;
  const key = () => { n += 1; return sha1(`${seed}${n}`).slice(0, 12); };
  const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/;
  function block(md, style = 'normal', listItem = null) {
    const children = [];
    const defs = [];
    let pos = 0;
    const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
    let m;
    while ((m = re.exec(md))) {
      if (m.index > pos) children.push({ _type: 'span', _key: key(), text: md.slice(pos, m.index), marks: [] });
      if (m[1] !== undefined) {
        for (const mm of m[1].split(/(\[[^\]]+\]\([^)\s]+\))/)) {
          if (!mm) continue;
          const lk = new RegExp(`^${LINK.source}$`).exec(mm);
          if (lk) {
            const k = key();
            defs.push({ _type: 'link', _key: k, href: lk[2] });
            children.push({ _type: 'span', _key: key(), text: lk[1], marks: ['strong', k] });
          } else children.push({ _type: 'span', _key: key(), text: mm, marks: ['strong'] });
        }
      } else {
        const k = key();
        defs.push({ _type: 'link', _key: k, href: m[3] });
        children.push({ _type: 'span', _key: key(), text: m[2], marks: [k] });
      }
      pos = m.index + m[0].length;
    }
    if (pos < md.length || !children.length) children.push({ _type: 'span', _key: key(), text: md.slice(pos), marks: [] });
    const b = { _type: 'block', _key: key(), style, markDefs: defs, children };
    if (listItem) { b.listItem = listItem; b.level = 1; }
    return b;
  }
  const label = periodLabel(x);
  const weekly = !x.period;
  const num = /^\d+$/.test(String(x.issue)) ? `Issue ${x.issue}` : `${x.issue} issue`;
  const span = weekly ? label : x.period.split('(')[0].trim();
  const body = [block(weekly ? `${num}, covering ${label}.` : `${a.name}, ${span}.`)];
  for (const t of x.pitch) body.push(block(t));
  body.push(block(NEWS, 'h2'));
  for (const [cat, items] of grouped(x.items || [], a.categories)) {
    body.push(block(cat, 'h3'));
    for (const it of items) body.push(block(`[${it.title}](${it.url}) (${it.source}, ${longDate(it.date)})`, 'normal', 'bullet'));
  }
  if ((x.projects || []).length) {
    body.push(block("What we're working on", 'h2'));
    for (const pj of x.projects) {
      const meta = [pj.client, pj.country, pj.status].filter(Boolean).join(', ');
      body.push(block(`**${pj.name}**` + (meta ? ` (${meta})` : '') + `. ${pj.update}`));
    }
  }
  if ((x.events || []).length) {
    body.push(block('Events', 'h2'));
    for (const ev of [...x.events].sort((p, q) => (p.start < q.start ? -1 : p.start > q.start ? 1 : 0))) {
      const bits = eventMeta(ev).filter(Boolean);
      const tail = bits.join('. ') + (ev.ours ? '. Open Republic event' : '') + (ev.note ? `. ${ev.note}` : '');
      body.push(block(`[${ev.name}](${ev.url}): ${tail}.`, 'normal', 'bullet'));
    }
  }
  const [practice, pattern] = PRACTICE[x.area];
  const suffix = weekly ? x.week_start : 'pilot';
  const title = titleOf(x);
  const doc = {
    _id: `newsletter-${x.area}-${suffix}`,
    title,
    slug: { _type: 'slug', current: slugify(`${a.name} ${weekly ? label : x.period.split('(')[0]}`) },
    kind: 'newsletter', label: a.name, date: published, summary: (x.preheader || '').slice(0, 320),
    practice, pattern, imagePosition: 'right center', featured: false,
    cta: 'Read the issue', countries: [],
    authors: [{ _type: 'reference', _key: key(), _ref: authorOf(x).person || LEADS[x.area].person }],
    body,
  };
  const ph = x.photo;
  if (ph) {
    doc.image = { _type: 'image', asset: { _type: 'reference', _ref: ph.asset } };
    if (ph.focus && ph.focus.length) doc.image.hotspot = { _type: 'sanity.imageHotspot', x: ph.focus[0], y: ph.focus[1], width: 0.6, height: 0.6 };
  }
  return doc;
}

// ---- Reading an issue back ----
export function decode(s) {
  return String(s ?? '')
    .replace(/&nbsp;/g, '\u00a0')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}
const text = (h) => decode(String(h).replace(/<[^>]+>/g, '')).replace(/\u00a0/g, ' ').trim();

// The email's inline markup (bold and links) as the kit's **bold** and [text](url)
export function htmlToMd(h) {
  return decode(String(h)
    .replace(/<a\b[^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, t) => `[${t.replace(/<[^>]+>/g, '')}](${href})`)
    .replace(/<strong\b[^>]*>([\s\S]*?)<\/strong>/g, '**$1**')
    .replace(/<[^>]+>/g, ''));
}

const MONTH_RE = MONTHS.join('|');
const DATE_FORMS = [
  [new RegExp(`^(\\d{1,2}) (${MONTH_RE}) (\\d{4}) to (\\d{1,2}) (${MONTH_RE}) (\\d{4})`), (m) => [[m[3], m[2], m[1]], [m[6], m[5], m[4]]]],
  [new RegExp(`^(\\d{1,2}) (${MONTH_RE}) to (\\d{1,2}) (${MONTH_RE}) (\\d{4})`), (m) => [[m[5], m[2], m[1]], [m[5], m[4], m[3]]]],
  [new RegExp(`^(\\d{1,2}) to (\\d{1,2}) (${MONTH_RE}) (\\d{4})`), (m) => [[m[4], m[3], m[1]], [m[4], m[3], m[2]]]],
  [new RegExp(`^(\\d{1,2}) (${MONTH_RE}) (\\d{4})`), (m) => [[m[3], m[2], m[1]], [m[3], m[2], m[1]]]],
];
const toIso = ([y, mon, day]) => `${y}-${pad(MONTHS.indexOf(mon) + 1)}-${pad(day)}`;

// "13 to 15 January 2027. Africa Prosperity Network. Accra, Ghana. In person" (and, on the website, ". Open Republic
// event" and the note after it) as an event's dates, organiser, place, format and note
export function parseEventLine(line, { withNote = false } = {}) {
  const s = String(line).trim().replace(/\.$/, '');
  for (const [re, pick] of DATE_FORMS) {
    const m = re.exec(s);
    if (!m) continue;
    const [a, b] = pick(m);
    const ev = { start: toIso(a), end: toIso(b) === toIso(a) ? null : toIso(b), organiser: null, location: null, format: null, note: null, ours: false };
    const rest = s.slice(m[0].length).replace(/^\.\s*/, '');
    const parts = rest ? rest.split('. ') : [];
    let fi = parts.findIndex((p) => FORMATS.includes(p));
    if (withNote) {
      const oi = parts.indexOf('Open Republic event');
      if (oi > -1) { ev.ours = true; ev.note = parts.slice(oi + 1).join('. ') || null; parts.splice(oi); }
      else if (fi > -1) { ev.note = parts.slice(fi + 1).join('. ') || null; parts.splice(fi + 1); }
      fi = parts.findIndex((p) => FORMATS.includes(p));
    }
    if (fi > -1) { ev.format = parts[fi]; parts.splice(fi, 1); }
    if (parts.length) ev.organiser = parts[0];
    if (parts.length > 1) ev.location = parts.slice(1).join('. ');
    return ev;
  }
  return null;
}

// The author from the sign-off (emails from 22 December 2026; older ones were all signed by Tochukwu and give null,
// so the newsletter's lead signs them when they are made again). The practice called E-government services until
// 28 December 2026 is now Digital government, so older emails are read under the new name.
function authorFromEmail(h) {
  const sign = /font-style:italic;font-weight:700;color:#092847">Best wishes,<\/p><p style="margin:4px 0 0;[^"]*">([\s\S]*?)<\/p>((?:<p style="margin:2px 0 0;[^"]*">[\s\S]*?<\/p>)+)/.exec(h);
  if (!sign) return null;
  const name = text(sign[1]);
  const lines = [...sign[2].matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));
  const roleLine = lines[lines.length - 1];
  const practice = lines.length > 1 ? lines[0].replace(/ practice lead$/, '').replace(/^E-government services$/, 'Digital government') : '';
  const title = roleLine === 'Open Republic' ? '' : roleLine.replace(/, Open Republic$/, '');
  const img = /<img src="([^"]+)" width="88" height="88"/.exec(h);
  const mail = /<a href="mailto:([^"]+)"/.exec(h);
  const book = /<a href="([^"]*)" style="display:inline-block;padding:11px 22px;/.exec(h);
  const href = book ? decode(book[1]) : '';
  const to = /^https:\/\/open-republic\.co\/contact\/\?to=([a-z0-9-]+)&/.exec(href);
  const lead = Object.values(LEADS).find((l) => l.name === name);
  return {
    person: to ? `person-${to[1]}` : lead ? lead.person : '',
    name, title, practice,
    photo: img ? assetIdFromUrl(decode(img[1]).split('?')[0]) : '',
    email: mail ? decode(mail[1]) : '',
    booking: to || href.startsWith(SITE) ? '' : href,
  };
}

// An issue from the email the weekly task put in Brevo (htmlContent). Brevo tidies some of the HTML (it writes & for
// &amp;, for example), so everything is read through decode().
export function fromCampaign(html, area) {
  const h = String(html || '');
  const a = AREAS[area];
  const x = { area, pitch: [], items: [], projects: [], events: [] };
  const pre = /<div style="display:none;max-height:0;overflow:hidden;opacity:0">([\s\S]*?)<\/div>/.exec(h);
  x.preheader = pre ? text(pre[1]) : '';
  const head = /font-size:23px;[^"]*">\s*<span[^>]*>([\s\S]*?)<\/span>\s?([\s\S]*?)<\/p>/.exec(h);
  if (!head) return null;
  x.headline_lead = text(head[1]);
  x.headline_rest = text(head[2]);
  const img = /<img src="([^"]+)" width="640" height="320" alt="([^"]*)"/.exec(h);
  if (img) {
    const src = decode(img[1]);
    const [url, q = ''] = src.split('?');
    const params = new URLSearchParams(q);
    const fx = Number(params.get('fp-x'));
    const fy = Number(params.get('fp-y'));
    const credit = /Photo: ([^<]*)<\/p>/.exec(h);
    x.photo = { url, asset: assetIdFromUrl(url), alt: decode(img[2]), credit: credit ? text(credit[1]) : 'Pexels' };
    if (!(fx === 0.5 && fy === 0.5) && !Number.isNaN(fx) && !Number.isNaN(fy) && params.get('fp-x') !== null) x.photo.focus = [fx, fy];
  } else x.photo = null;
  // the story: between "Dear colleague," and the booking band (or, in emails before 22 December 2026, "Best wishes,")
  const story = /Dear colleague,<\/p>([\s\S]*?)(?:<table|<p style="margin:22px 0 0;)/.exec(h);
  if (story) {
    const re = /<p style="margin:0 0 16px;[^"]*">([\s\S]*?)<\/p>/g;
    let m;
    while ((m = re.exec(story[1]))) x.pitch.push(htmlToMd(m[1]));
  }
  const au = authorFromEmail(h);
  if (au) x.author = au;
  // the sections, each opening with its kicker
  const kickers = [];
  const kre = /<p style="margin:\d+px 0 14px;font-size:13px;font-weight:700;letter-spacing:0\.12em;text-transform:uppercase;color:#137BB0">([\s\S]*?)<\/p>/g;
  let k;
  while ((k = kre.exec(h))) kickers.push({ name: text(k[1]), at: k.index, end: kre.lastIndex });
  const sectionOf = (name) => {
    const i = kickers.findIndex((s) => s.name === name);
    if (i < 0) return '';
    const stop = i + 1 < kickers.length ? kickers[i + 1].at : h.indexOf('from Open Republic</p>');
    return h.slice(kickers[i].end, stop < 0 ? undefined : stop);
  };
  const news = sectionOf(NEWS) || sectionOf(a.newsBefore);
  const nre = /<p style="margin:20px 0 2px;padding:0 0 6px;border-bottom:2px solid #092847;[^"]*">([\s\S]*?)<\/p>|<p style="margin:0;padding:10px 0[^"]*"><a href="([^"]*)"[^>]*>([\s\S]*?)<\/a><br><em>([\s\S]*?)<\/em>(?:&nbsp;|\u00a0|\s)*(\d{2})\/(\d{2})\/(\d{4})<\/p>/g;
  let cat = 'Other';
  let m;
  while ((m = nre.exec(news))) {
    if (m[1] !== undefined) { cat = text(m[1]); continue; }
    x.items.push({ category: cat, date: `${m[7]}-${m[6]}-${m[5]}`, title: text(m[3]), source: text(m[4]), url: decode(m[2]) });
  }
  const projects = sectionOf("What we're working on");
  const pre2 = /<p style="margin:8px 0 2px;[^"]*">([\s\S]*?)<\/p><p style="margin:0 0 6px;[^"]*">([\s\S]*?)<\/p><p style="margin:0;font-size:14px;line-height:1\.6;[^"]*">([\s\S]*?)<\/p>/g;
  while ((m = pre2.exec(projects))) x.projects.push({ name: text(m[1]), client: text(m[2]) || null, update: htmlToMd(m[3]) });
  const events = sectionOf('Events');
  const ere = /<td valign="top" style="padding:12px 0 12px 8px;[^"]*"><a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>([\s\S]*?)<p style="margin:3px 0 0;[^"]*">([\s\S]*?)<\/p>(?:<p style="margin:4px 0 0;[^"]*">([\s\S]*?)<\/p>)?<\/td>/g;
  while ((m = ere.exec(events))) {
    const ev = parseEventLine(text(m[4])) || { start: null, end: null, organiser: text(m[4]) };
    x.events.push({ name: text(m[2]), url: decode(m[1]), ...ev, ours: /Open Republic event/.test(m[3]), note: m[5] !== undefined ? htmlToMd(m[5]) : null });
  }
  return x;
}

// "https://cdn.sanity.io/images/<project>/<dataset>/<hash>-1920x1280.jpg" as "image-<hash>-1920x1280-jpg"
export function assetIdFromUrl(url) {
  const m = /\/images\/[^/]+\/[^/]+\/([0-9a-f]+-\d+x\d+)\.(\w+)$/.exec(String(url || ''));
  return m ? `image-${m[1]}-${m[2]}` : '';
}
export function urlFromAssetId(id, project = 'y30kjbe0', dataset = 'production') {
  const m = /^image-([0-9a-f]+-\d+x\d+)-(\w+)$/.exec(String(id || ''));
  return m ? `https://cdn.sanity.io/images/${project}/${dataset}/${m[1]}.${m[2]}` : '';
}

// Portable Text spans as the kit's markup: **bold**, [text](url), and **[bold link](url)**
export function blockToMd(b) {
  const defs = Object.fromEntries((b.markDefs || []).map((m) => [m._key, m.href]));
  let out = '';
  let open = false;
  for (const c of b.children || []) {
    const marks = c.marks || [];
    const strong = marks.includes('strong');
    const href = marks.map((mk) => defs[mk]).find(Boolean);
    if (strong && !open) { out += '**'; open = true; }
    if (!strong && open) { out += '**'; open = false; }
    out += href ? `[${c.text}](${href})` : c.text;
  }
  if (open) out += '**';
  return out;
}
const blockText = (b) => (b.children || []).map((c) => c.text).join('');

// An issue from the website page alone (when there is no email draft to read it from). The headline's blue part
// cannot be told from the title, so the first words before the verb are a guess: lead is the whole title.
export function fromBody(doc, area) {
  const a = AREAS[area];
  const body = doc.body || [];
  const x = { area, pitch: [], items: [], projects: [], events: [], headline_lead: doc.title || '', headline_rest: '', preheader: doc.summary || '' };
  // the author: the page names only the person, so this knows the practice leads alone (anyone else: Comms fills it in)
  const ref = ((doc.authors || [])[0] || {})._ref;
  const lead = Object.entries(LEADS).find(([, l]) => l.person === ref);
  if (lead) x.author = lead[0] === area ? lead[1] : { ...lead[1], practice: '' };
  let part = 'intro';
  let cat = 'Other';
  body.forEach((b, i) => {
    const t = blockText(b);
    if (b.style === 'h2') {
      part = t === 'Events' ? 'events' : t === "What we're working on" ? 'projects' : 'news';
      return;
    }
    if (b.style === 'h3') { cat = t; return; }
    if (part === 'intro') {
      if (i === 0) {
        const m = /^Issue (\d+), covering (.+)\.$/.exec(t);
        if (m) x.issue = Number(m[1]);
        else { const p = new RegExp(`^${a.name}, (.+)\\.$`).exec(t); if (p) { x.period = p[1]; x.issue = 'Pilot'; } }
        return;
      }
      x.pitch.push(blockToMd(b));
      return;
    }
    if (part === 'news') {
      const lk = (b.children || []).find((c) => (c.marks || []).some((mk) => (b.markDefs || []).some((md) => md._key === mk)));
      const href = lk ? (b.markDefs || []).find((md) => (lk.marks || []).includes(md._key))?.href : '';
      const tail = t.slice((lk?.text || '').length);
      const m = new RegExp(`^ \\((.*), (\\d{1,2}) (${MONTH_RE}) (\\d{4})\\)$`).exec(tail);
      x.items.push({ category: cat, title: lk?.text || t, url: href || '', source: m ? m[1] : '', date: m ? toIso([m[4], m[3], m[2]]) : '' });
      return;
    }
    if (part === 'projects') {
      const m = /^\*\*(.+?)\*\*(?: \((.*?)\))?\. ([\s\S]*)$/.exec(blockToMd(b));
      if (m) x.projects.push({ name: m[1], client: m[2] || null, update: m[3] });
      return;
    }
    if (part === 'events') {
      const lk = (b.children || [])[0];
      const href = (b.markDefs || [])[0]?.href || '';
      const rest = t.slice((lk?.text || '').length).replace(/^:\s*/, '');
      const ev = parseEventLine(rest, { withNote: true }) || { start: null, end: null, organiser: rest };
      x.events.push({ name: lk?.text || '', url: href, ...ev });
    }
  });
  return x;
}

// Normalises an email's HTML so that what Brevo tidied (entities) does not count as a difference
export const sameHtml = (p, q) => {
  const norm = (s) => decode(String(s || '')).replace(/\s+/g, ' ').trim();
  return norm(p) === norm(q);
};

// ---- Checks shown beside each issue, so the approver sees at a glance whether it makes sense ----
// Each: { level: 'ok' | 'warn' | 'stop', text }. 'stop' blocks approval (the email or the page would break).
export function checks(x, { campaign = null, sendDate = '', listSize = null } = {}) {
  const out = [];
  const a = AREAS[x.area];
  const add = (level, t) => out.push({ level, text: t });
  const title = titleOf(x);
  if (!x.headline_lead || !String(x.headline_lead).trim()) add('stop', 'The headline is empty.');
  else if (title.length > 120) add('stop', `The headline is ${title.length} characters; the website allows 120.`);
  else add('ok', `Headline: ${title.length} characters.`);
  if (!String(x.preheader || '').trim()) add('warn', 'There is no preview text (the line inboxes show under the subject).');
  else if (x.preheader.length > 320) add('warn', `The preview text is ${x.preheader.length} characters; the website card shows the first 320.`);
  else add('ok', 'Preview text is there.');
  if (!x.photo) add('warn', 'No photo: the email shows the brand band and the page the brand pattern.');
  else if (!String(x.photo.alt || '').trim()) add('warn', 'The photo has no description for screen readers.');
  else add('ok', `Photo: ${x.photo.alt}.`);
  const pitch = x.pitch || [];
  if (pitch.length !== 3) add('warn', `The story has ${pitch.length} paragraphs; it should have three.`);
  else if (pitch.some((p) => !/^\*\*.+?\*\*/.test(p.trim()))) add('warn', 'Each story paragraph should open with a bold sentence.');
  else add('ok', 'The story has three paragraphs, each opening in bold.');
  const urls = [];
  const collect = (md) => { for (const m of String(md || '').matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) urls.push(m[2]); };
  pitch.forEach(collect);
  (x.projects || []).forEach((p) => collect(p.update));
  (x.events || []).forEach((v) => { urls.push(v.url); collect(v.note); });
  (x.items || []).forEach((it) => urls.push(it.url));
  const bad = urls.filter((u) => !/^https?:\/\/[^\s]+$/.test(String(u || '')));
  if (bad.length) add('stop', `${bad.length === 1 ? 'One link is' : `${bad.length} links are`} missing or not a web address.`);
  else add('ok', `All ${urls.length} links are web addresses.`);
  const items = x.items || [];
  if (!items.length) add('warn', 'There is no news this week.');
  else if (x.week_start && x.week_end) {
    const outside = items.filter((it) => !it.date || it.date < x.week_start || it.date > x.week_end);
    if (outside.length) add('warn', `${outside.length === 1 ? 'One news item is' : `${outside.length} news items are`} dated outside the week covered (${periodLabel(x)}).`);
    else add('ok', `${items.length} news items, all from the week covered.`);
  } else add('ok', `${items.length} news items.`);
  const unknown = items.filter((it) => !a.categories.includes(it.category));
  if (unknown.length) add('warn', `${unknown.length === 1 ? 'One news item has' : `${unknown.length} news items have`} a heading the newsletter does not use, so ${unknown.length === 1 ? 'it shows' : 'they show'} under Other.`);
  const evs = x.events || [];
  const undated = evs.filter((v) => !v.start);
  if (undated.length) add('stop', `${undated.length === 1 ? 'One event has' : `${undated.length} events have`} no start date.`);
  if (sendDate && evs.length) {
    const past = evs.filter((v) => v.start && (v.end || v.start) < sendDate);
    if (past.length) add('warn', `${past.length === 1 ? 'One event is' : `${past.length} events are`} over before the email goes out.`);
  }
  const dash = JSON.stringify(x).includes('\u2014');
  if (dash) add('warn', 'There is an em dash; the house style does not use them.');
  if (campaign) {
    if (campaign.listId && campaign.listId !== a.list) add('stop', `The email draft goes to list ${campaign.listId}, not to ${a.name}'s subscribers (list ${a.list}).`);
    else if (listSize !== null) add('ok', `The email goes to ${a.name}'s ${listSize} ${listSize === 1 ? 'subscriber' : 'subscribers'}.`);
  }
  return out;
}

// Plain SHA-1 (for the same Portable Text keys newsletter.py makes), in the browser and on the server
export function sha1(str) {
  const bytes = new TextEncoder().encode(str);
  const len = bytes.length;
  const words = new Uint32Array((((len + 8) >> 6) + 1) * 16);
  for (let i = 0; i < len; i++) words[i >> 2] |= bytes[i] << (24 - (i % 4) * 8);
  words[len >> 2] |= 0x80 << (24 - (len % 4) * 8);
  words[words.length - 1] = len * 8;
  let [h0, h1, h2, h3, h4] = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
  const w = new Uint32Array(80);
  const rotl = (v, s) => (v << s) | (v >>> (32 - s));
  for (let j = 0; j < words.length; j += 16) {
    for (let t = 0; t < 16; t++) w[t] = words[j + t];
    for (let t = 16; t < 80; t++) w[t] = rotl(w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16], 1);
    let [A, B, C, D, E] = [h0, h1, h2, h3, h4];
    for (let t = 0; t < 80; t++) {
      const f = t < 20 ? (B & C) | (~B & D) : t < 40 ? B ^ C ^ D : t < 60 ? (B & C) | (B & D) | (C & D) : B ^ C ^ D;
      const kk = t < 20 ? 0x5a827999 : t < 40 ? 0x6ed9eba1 : t < 60 ? 0x8f1bbcdc : 0xca62c1d6;
      const tmp = (rotl(A, 5) + f + E + kk + w[t]) >>> 0;
      E = D; D = C; C = rotl(B, 30) >>> 0; B = A; A = tmp;
    }
    h0 = (h0 + A) >>> 0; h1 = (h1 + B) >>> 0; h2 = (h2 + C) >>> 0; h3 = (h3 + D) >>> 0; h4 = (h4 + E) >>> 0;
  }
  return [h0, h1, h2, h3, h4].map((v) => v.toString(16).padStart(8, '0')).join('');
}
