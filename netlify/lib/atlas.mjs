// Policy Atlas, the client policy portal: sign-in and sign-up, sessions, the Sanity connection and the emails.
// What each viewer sees, and what they can change, is in atlas-core.mjs (shared with the clickable demo).
//
// Content lives in the private Sanity dataset "atlas" (edited in the Studio's Policy Atlas workspace, and by this
// server code when clients sign up, set up what they track and send requests, and when the team updates a request).
//
// Environment variables (Netlify > Site configuration > Environment variables):
//   ATLAS_SANITY_TOKEN     a Sanity API token with the Editor role (sanity.io/manage > API > Tokens). Required. It
//                          writes as well as reads: sign-ups, settings, requests and the team's uploads.
//   ATLAS_SESSION_SECRET   a long random string that signs sign-in links and sessions. Required. Changing it signs
//                          everyone out.
//   ATLAS_SANITY_DATASET   optional, defaults to "atlas"
//   ATLAS_STAFF_DOMAIN     optional, defaults to "open-republic.co": anyone with an address there signs in as staff
//                          and sees every matter, every client and every request
//   ATLAS_TEAM_EMAIL       optional: where sign-ups and requests go (defaults to CONTACT_CC_EMAIL, then
//                          hello@open-republic.co)
//   BREVO_API_KEY, CONTACT_SENDER_EMAIL: the same Brevo settings the contact form uses
//   PUBLIC_SANITY_PROJECT_ID: the website's Sanity project
import { createHmac, timingSafeEqual, randomBytes } from 'node:crypto';
import { ORG_FIELDS } from './atlas-core.mjs';
import { planName, requestKindName, requestStatusName, jurisdictionName, emailDomain, stageName, newsEveryLabel, UPGRADE_CONTACT_HOURS, weekSpan, subregionName } from '../../src/lib/atlas/taxonomy.js';

export const COOKIE = 'or_atlas';
const SESSION_DAYS = 30;
export const LINK_MINUTES = 30;
const env = () => process.env;
const API = 'v2025-02-19';

export const configured = () => !!(env().ATLAS_SANITY_TOKEN && env().ATLAS_SESSION_SECRET && (env().PUBLIC_SANITY_PROJECT_ID || env().SANITY_PROJECT_ID));
export const staffDomain = () => (env().ATLAS_STAFF_DOMAIN || 'open-republic.co').toLowerCase();
export const isStaff = (email) => String(email).toLowerCase().endsWith('@' + staffDomain());
export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 254;
export const today = () => new Date().toISOString().slice(0, 10);
export const now = () => new Date().toISOString();
export const newKey = () => randomBytes(6).toString('hex');
export const newId = (prefix) => `${prefix}-${randomBytes(8).toString('hex')}`;

// ---- Signed tokens: the sign-in link, the sign-up link and the session cookie ----
const b64 = (buf) => Buffer.from(buf).toString('base64url');
const sign = (data) => createHmac('sha256', env().ATLAS_SESSION_SECRET).update(data).digest();

export function makeToken(purpose, data, minutes) {
  const body = b64(JSON.stringify({ p: purpose, ...data, x: Date.now() + minutes * 60000, n: b64(randomBytes(6)) }));
  return body + '.' + b64(sign(body));
}

// The token's data if it is genuine, for this purpose and not expired; null otherwise
export function readToken(token, purpose) {
  const [body, mac] = String(token || '').split('.');
  if (!body || !mac) return null;
  const want = sign(body);
  const got = Buffer.from(mac, 'base64url');
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  let t;
  try { t = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')); } catch { return null; }
  if (t.p !== purpose || typeof t.e !== 'string' || !(t.x > Date.now())) return null;
  return t;
}

export const linkToken = (email) => makeToken('link', { e: email }, LINK_MINUTES);
// Where a sign-in link opens: the page the person was on (an alert email's link to a matter, say), or the overview
export const safeNext = (n) => (typeof n === 'string' && /^\/(?!\/)[\w\-/?=&%.]{0,200}$/.test(n) ? n : '');
export const signInLink = (origin, email, next) => `${origin}/api/atlas/verify?t=${linkToken(email)}${safeNext(next) ? '&n=' + encodeURIComponent(safeNext(next)) : ''}`;
// sign-up: the email, the organisation's name and kind, and the person's name, signed until they confirm
export const joinToken = ({ email, organisation, kind, person }) => makeToken('join', { e: email, o: organisation, k: kind, m: person }, 24 * 60);
export const sessionToken = (email) => makeToken('session', { e: email }, SESSION_DAYS * 24 * 60);
export const sessionCookie = (token) => `${COOKIE}=${token}; Path=/api/atlas; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
export const clearCookie = () => `${COOKIE}=; Path=/api/atlas; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

export function cookieValue(req, name) {
  const all = req.headers.get('cookie') || '';
  for (const part of all.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}

// ---- Sanity ----
const project = () => env().PUBLIC_SANITY_PROJECT_ID || env().SANITY_PROJECT_ID;
const dataset = () => env().ATLAS_SANITY_DATASET || 'atlas';
const auth = () => ({ authorization: `Bearer ${env().ATLAS_SANITY_TOKEN}` });

export async function query(groq, params = {}) {
  // published only: clients never see drafts, even though the token could read them
  const url = `https://${project()}.api.sanity.io/${API}/data/query/${dataset()}?perspective=published`;
  const res = await fetch(url, { method: 'POST', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ query: groq, params }) });
  if (!res.ok) throw new Error(`Sanity ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json()).result;
}

// Drafts too: only the team's Studio reads these (what the tracker left for review)
export async function queryRaw(groq, params = {}) {
  const url = `https://${project()}.api.sanity.io/${API}/data/query/${dataset()}?perspective=raw`;
  const res = await fetch(url, { method: 'POST', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ query: groq, params }) });
  if (!res.ok) throw new Error(`Sanity ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json()).result;
}

// The website's own content (the People in its dataset), for the Experts page: the same public dataset the website
// is built from, read without a token
const websiteDataset = () => env().PUBLIC_SANITY_DATASET || env().SANITY_DATASET || 'production';
export async function queryWebsite(groq) {
  const url = `https://${project()}.apicdn.sanity.io/${API}/data/query/${websiteDataset()}?perspective=published&query=${encodeURIComponent(groq)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Sanity ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json()).result;
}

// Changes are written to the published documents directly, so they show at once
export async function mutate(mutations) {
  const url = `https://${project()}.api.sanity.io/${API}/data/mutate/${dataset()}?returnIds=true&visibility=sync`;
  const res = await fetch(url, { method: 'POST', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ mutations }) });
  if (!res.ok) throw new Error(`Sanity mutate ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

// Uploads a file (a deep dive's PDF) and returns its asset id
export async function uploadFile(bytes, filename, contentType = 'application/pdf') {
  const url = `https://${project()}.api.sanity.io/${API}/assets/files/${dataset()}?filename=${encodeURIComponent(filename)}`;
  const res = await fetch(url, { method: 'POST', headers: { ...auth(), 'content-type': contentType }, body: bytes });
  if (!res.ok) throw new Error(`Sanity upload ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return (await res.json()).document._id;
}

export const db = { query, raw: queryRaw, mutate, website: queryWebsite };

// The organisation a client signs in for, if their access is on and has not run out
export async function orgForEmail(email) {
  return query(`*[_type == "atlasOrganisation" && active != false && (!defined(accessUntil) || accessUntil >= $today)
    && count(members[lower(email) == $email]) > 0][0]{ ${ORG_FIELDS}, "member": members[lower(email) == $email][0]{ name, jobTitle } }`,
  { email: email.toLowerCase(), today: today() });
}

// An organisation that people with this email domain join when they sign up (set when the first person signs up)
export async function orgForDomain(email) {
  return query('*[_type == "atlasOrganisation" && active != false && $d in domains][0]{ _id, name }', { d: emailDomain(email) });
}

// Who is signed in, from the session cookie. Staff can look at the portal as one of the organisations ("as").
export async function whoIs(req, asOrgId) {
  const t = readToken(cookieValue(req, COOKIE), 'session');
  if (!t) return null;
  const email = t.e;
  if (isStaff(email)) {
    let org = null;
    if (asOrgId) org = await query(`*[_type == "atlasOrganisation" && _id == $id][0]{ ${ORG_FIELDS} }`, { id: asOrgId });
    return { email, staff: true, name: '', org };
  }
  const org = await orgForEmail(email);
  if (!org) return null;
  return { email, staff: false, name: org.member?.name || '', org };
}

// ---- Email (Brevo transactional) ----
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function sendEmail({ to, subject, html, text, replyTo }) {
  const e = env();
  if (!e.BREVO_API_KEY || !e.CONTACT_SENDER_EMAIL) return { ok: false, error: 'Email is not configured' };
  const body = {
    sender: { email: e.CONTACT_SENDER_EMAIL, name: 'Open Republic Policy Atlas' },
    to: [to], subject, htmlContent: html, textContent: text,
  };
  if (replyTo) body.replyTo = replyTo;
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': e.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body),
  });
  return res.ok ? { ok: true } : { ok: false, error: `Brevo ${res.status}` };
}

export const teamEmail = () => env().ATLAS_TEAM_EMAIL || env().CONTACT_CC_EMAIL || 'hello@open-republic.co';

// One button, in the Open Republic look
function card(lines, button, link, foot) {
  const html = `<div style="background:#F4F8FB;padding:32px 16px;font-family:Montserrat,Arial,Helvetica,sans-serif">
<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-top:4px solid #F7C941;width:100%">
<tr><td style="background:#092847;padding:20px 28px;color:#ffffff;font-size:18px;font-weight:700">Policy Atlas <span style="color:#C9D6E3;font-weight:400;font-size:14px">&nbsp;Open Republic</span></td></tr>
<tr><td style="padding:28px;color:#404041;font-size:16px;line-height:1.55">
${lines.map((l) => `<p style="margin:0 0 16px">${esc(l)}</p>`).join('')}
<p style="margin:0 0 24px"><a href="${esc(link)}" style="display:inline-block;background:#092847;color:#ffffff;text-decoration:none;font-weight:700;padding:14px 22px">${esc(button)}</a></p>
${foot ? `<p style="margin:0 0 8px;font-size:14px;color:#4F5B66">${esc(foot)}</p>` : ''}
</td></tr></table></div>`;
  const text = `${lines.join('\n\n')}\n\n${button}: ${link}${foot ? '\n\n' + foot : ''}`;
  return { html, text };
}

export function signInEmail(link) {
  return { subject: 'Your sign-in link for Policy Atlas', ...card(['Here is your link to sign in to Policy Atlas.'], 'Sign in to Policy Atlas', link, `The link works for ${LINK_MINUTES} minutes. If you did not ask for it, you can ignore this email.`) };
}

// Confirms a sign-up. If the person's organisation is already on Policy Atlas, they join it.
export function joinEmail(link, { organisation, existing }) {
  const lines = existing
    ? [`${existing} is already on Policy Atlas. Confirm your email to join your colleagues.`]
    : [`Confirm your email to set up ${organisation} on Policy Atlas. It takes a few minutes: tell us what your organisation does, choose the topics and countries to follow, and Policy Atlas does the rest.`];
  return { subject: existing ? `Join ${existing} on Policy Atlas` : 'Confirm your email for Policy Atlas', ...card(lines, existing ? 'Join on Policy Atlas' : 'Confirm and set up Policy Atlas', link, 'The link works for 24 hours. If you did not sign up, you can ignore this email.') };
}

const table = (rows) => `<table style="border-collapse:collapse;margin:0 0 16px">${rows.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#4F5B66;vertical-align:top">${esc(k)}</td><td style="padding:4px 0;color:#092847">${esc(v)}</td></tr>`).join('')}</table>`;
const plain = (rows) => rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
const wrap = (inner) => `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#404041">${inner}</div>`;

// To the team: someone signed up, or finished choosing what they track
export function teamNoticeEmail({ what, org, person, email, origin, choices, building }) {
  const rows = [
    ['Organisation', `${org.name} (${org.kind === 'association' ? 'association' : 'company'}) · ${planName(org.plan)}`],
    ['Person', `${person || ''} <${email}>`],
    ['Countries', (choices?.countries || []).map(jurisdictionName).join(', ')],
    ['Regional bodies', (choices?.blocs || []).map(jurisdictionName).join(', ')],
    ['Topics', choices?.topics ? `${choices.topics.length} chosen` : ''],
    ['No matters yet in', (building || []).map(jurisdictionName).join(', ')],
    ['In the portal', `${origin}/atlas/#/client/${org._id || org.id}`],
  ];
  const lead = what === 'setup' ? `<strong>${esc(org.name)}</strong> has set up what it tracks on Policy Atlas.` : `<strong>${esc(org.name)}</strong> signed up for Policy Atlas.`;
  const gap = building?.length ? '<p style="margin:0 0 12px;color:#9A3412">Policy Atlas has no matters yet in some of their markets: the tracker adds them, and you may want to check its first pass.</p>' : '';
  return { subject: `Policy Atlas: ${org.name} ${what === 'setup' ? 'is set up' : 'signed up'}`, html: wrap(`<p style="margin:0 0 12px">${lead}</p>${gap}${table(rows)}`), text: plain(rows) };
}

// To the team: a client asked for something
export function requestEmail({ kind, viewer, matter, message, origin, price, requestId, toPlan, now, lead = null, story = null, about = '', region = '' }) {
  const what = requestKindName(kind);
  const org = viewer.org?.name || 'Open Republic (staff)';
  if (kind === 'upgrade' && viewer.org) return upgradeEmail({ viewer, org, message, origin, requestId, toPlan, now, region, price });
  const rows = [
    ['From', `${viewer.name || viewer.email} <${viewer.email}>`],
    ['Organisation', `${org}${viewer.org ? ' · ' + planName(viewer.org.plan) : ''}`],
    ['Asked to lead', lead ? `${lead.name}, ${lead.title}${lead.country ? ` (${lead.country})` : ''}` : ''],
    ['Matter', matter ? `${matter.title} (${jurisdictionName(matter.jurisdiction)})` : ''],
    ['Policy news', story ? `${story.title} (${day(story.date)}, ${jurisdictionName(story.jurisdiction)})` : ''],
    ['About', about || ''],
    ['Price', price || ''],
    ['Update the client', viewer.org ? (requestId ? `${origin}/atlas/#/studio/request/${requestId}` : `${origin}/atlas/#/client/${viewer.org._id}`) : ''],
  ];
  const html = wrap(`<p style="margin:0 0 12px"><strong>${esc(what)}</strong> was requested on Policy Atlas. Reply to this email to answer them directly.</p>${table(rows)}
<div style="white-space:pre-wrap;border-left:3px solid #1A97D4;padding:8px 0 8px 14px;color:#092847">${esc(message || '(no message)')}</div>`);
  return { subject: `Policy Atlas: ${what.toLowerCase()} from ${org}${lead ? `, led by ${lead.name}` : ''}`, html, text: plain(rows) + '\n\n' + (message || '(no message)') };
}

// To the team: a client asked to move to a paid plan. We promised to contact them within 48 hours (Toch, 20 Dec 2026).
function upgradeEmail({ viewer, org, message, origin, requestId, toPlan, now, region = '', price = '' }) {
  const by = new Date(new Date(now || Date.now()).getTime() + UPGRADE_CONTACT_HOURS * 3600e3);
  const byText = `${by.toUTCString().slice(0, 22)} GMT`;
  if (region) return regionEmail({ viewer, org, message, origin, requestId, byText, region, price });
  const wants = toPlan ? planName(toPlan) : 'a paid plan';
  const rows = [
    ['From', `${viewer.name || viewer.email} <${viewer.email}>`],
    ['Organisation', org],
    ['Plan now', planName(viewer.org.plan)],
    ['Asks for', wants],
    ['Contact them by', byText],
    ['Open it in the Studio', requestId ? `${origin}/atlas/#/studio/request/${requestId}` : `${origin}/atlas/#/client/${viewer.org._id}`],
  ];
  const html = wrap(`<p style="margin:0 0 12px"><strong>${esc(org)}</strong> asks to upgrade to <strong>${esc(wants)}</strong>. We told them we would be in touch within ${UPGRADE_CONTACT_HOURS} hours, so please contact them by ${esc(byText)}. Reply to this email to write to them directly.</p>
<p style="margin:0 0 12px">Next: agree the plan with them, send the invoice and the contract, and once it is signed, switch their plan on their page in Policy Atlas Studio.</p>${table(rows)}
<div style="white-space:pre-wrap;border-left:3px solid #1A97D4;padding:8px 0 8px 14px;color:#092847">${esc(message || '(no message)')}</div>`);
  return { subject: `Policy Atlas: ${org} asks to upgrade to ${wants}`, html, text: plain(rows) + '\n\n' + (message || '(no message)') };
}

// To the team: a client on Policy Engagement asks to add a region, at the same price as its first (Toch, 20 Dec 2026)
function regionEmail({ viewer, org, message, origin, requestId, byText, region, price }) {
  const name = subregionName(region);
  const rows = [
    ['From', `${viewer.name || viewer.email} <${viewer.email}>`],
    ['Organisation', org],
    ['Plan', planName(viewer.org.plan)],
    ['Regions now', (viewer.org.subregions || []).map(subregionName).join(', ') || '(none set)'],
    ['Asks to add', `${name}${price ? `, ${price}` : ''}`],
    ['Contact them by', byText],
    ['Open it in the Studio', requestId ? `${origin}/atlas/#/studio/request/${requestId}` : `${origin}/atlas/#/client/${viewer.org._id}`],
  ];
  const html = wrap(`<p style="margin:0 0 12px"><strong>${esc(org)}</strong> asks to add <strong>${esc(name)}</strong> to Policy Atlas${price ? `, at ${esc(price)}, the same as their first region` : ''}. We told them we would be in touch within ${UPGRADE_CONTACT_HOURS} hours, so please contact them by ${esc(byText)}. Reply to this email to write to them directly.</p>
<p style="margin:0 0 12px">Next: send the addendum and the invoice. Once it is signed, set the request to "Region added" on their page in Policy Atlas Studio: that adds ${esc(name)} with its countries and regional bodies, and tells them.</p>${table(rows)}
<div style="white-space:pre-wrap;border-left:3px solid #1A97D4;padding:8px 0 8px 14px;color:#092847">${esc(message || '(no message)')}</div>`);
  return { subject: `Policy Atlas: ${org} asks to add ${name}`, html, text: plain(rows) + '\n\n' + (message || '(no message)') };
}

// To the client: the team updated their request, or delivered it
export function clientUpdateEmail({ request, text, status, origin }) {
  const delivered = status === 'delivered';
  const upgrade = request.kind === 'upgrade';
  const plan = request.toPlan ? planName(request.toPlan) : 'your new plan';
  const region = upgrade && request.region ? subregionName(request.region) : '';
  if (region && delivered) {
    return { subject: `${region} is now in your Policy Atlas`, ...card([`${region} is now in your Policy Atlas: every policy matter in its countries and regional bodies, its news and events, and your weekly policy report for it.`, ...(text ? [text] : []), 'Each person can choose the regions they follow in Settings.'], 'Open Policy Atlas', `${origin}/atlas/#/`, 'Reply to this email to write to the team.') };
  }
  const lines = [
    delivered ? (upgrade ? `Your organisation is now on ${plan}. Everything it includes is open to you on Policy Atlas.` : `Your ${requestKindName(request.kind).toLowerCase()} is ready on Policy Atlas: ${request.title}.`) : `There is an update on your request: ${request.title}.`,
    ...(text ? [text] : []),
    ...(status && !delivered ? [`Where it stands: ${requestStatusName(status, request.kind, request.region)}.`] : []),
  ];
  return { subject: delivered ? (upgrade ? `You are now on ${plan}` : `Ready on Policy Atlas: ${request.title}`) : `Update on Policy Atlas: ${request.title}`, ...card(lines, 'Open your requests', `${origin}/atlas/#/requests`, 'Reply to this email to write to the team.') };
}

// ---- The emails people choose in Settings (sent by the hourly run, netlify/functions/atlas-alerts.mjs) ----
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (d, precision) => (!d ? '' : precision === 'year' ? d.slice(0, 4) : `${precision === 'month' ? '' : `${Number(d.slice(8, 10))} `}${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`);
const SHELL = (inner, footer) => `<div style="background:#F4F8FB;padding:32px 16px;font-family:Montserrat,Arial,Helvetica,sans-serif">
<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-top:4px solid #F7C941;width:100%">
<tr><td style="background:#092847;padding:20px 28px;color:#ffffff;font-size:18px;font-weight:700">Policy Atlas <span style="color:#C9D6E3;font-weight:400;font-size:14px">&nbsp;Open Republic</span></td></tr>
${inner}
<tr><td style="padding:8px 28px 28px;font-size:13px;color:#4F5B66;line-height:1.5">${footer}</td></tr>
</table></div>`;
const KICKER = 'margin:0 0 4px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#137BB0';
const cut = (t, n) => (t && t.length > n ? t.slice(0, n - 3).replace(/\s+\S*$/, '') + '…' : t || '');

// A policy matter email: new policy matters, matters that moved to a new stage, and stories that name the client.
// Each item links straight to the matter in Policy Atlas (sign-in brings the person back to it).
export function alertEmail({ org, items, origin }) {
  const byMatter = new Map();
  const stories = [];
  for (const i of items) {
    if (i.news) { stories.push(i.news); continue; }
    const g = byMatter.get(i.matter._id) || { m: i.matter, locked: i.locked };
    if (i.what === 'new') g.isNew = true;
    if (i.what === 'stage') g.from = i.from;
    byMatter.set(i.matter._id, g);
  }
  const weight = (g) => (g.m.aimed ? 0 : g.m.stage === 'consultation' ? 1 : g.m.flagged ? 2 : 3);
  const groups = [...byMatter.values()].sort((a, b) => weight(a) - weight(b) || (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  const open = (m) => `Open for comment${m.commentDeadline ? ` until ${day(m.commentDeadline)}` : ''}`;
  const label = (g) => [
    g.isNew ? 'New policy matter' : g.m.stage === 'consultation' ? open(g.m) : `Moved to ${stageName(g.m.stage)}${g.from ? ` from ${stageName(g.from)}` : ''}`,
    g.isNew && g.m.stage === 'consultation' ? open(g.m) : '',
    g.m.aimed ? (g.m.aimed === 'you' ? 'Aimed at you' : 'Names a company you watch') : g.m.flagged ? 'Flagged for you' : '',
  ].filter(Boolean).join(' · ');
  const place = (code) => jurisdictionName(code);
  const link = (g) => (g.locked ? `${origin}/atlas/#/matters` : `${origin}/atlas/#/matter/${g.m.slug}`);
  const lineHtml = (g) => `<tr><td style="padding:14px 0;border-top:1px solid #D5DDE5">
<p style="${KICKER}">${esc(label(g))}</p>
${g.locked
    ? `<p style="margin:0 0 6px;font-size:16px;color:#092847"><strong>A policy matter in ${esc(place(g.m.jurisdiction))}</strong></p><p style="margin:0 0 8px;font-size:14.5px;color:#404041">It is beyond the seven policy matters Policy Tracker shows. Policy Advisory shows every one.</p>`
    : `<p style="margin:0 0 6px;font-size:16px;color:#092847"><strong>${esc(g.m.title)}</strong> · ${esc(place(g.m.jurisdiction))}</p>${g.m.summary ? `<p style="margin:0 0 8px;font-size:14.5px;color:#404041">${esc(cut(g.m.summary, 240))}</p>` : ''}`}
<a href="${esc(link(g))}" style="font-size:14.5px;font-weight:700;color:#137BB0">${g.locked ? 'See it in Policy Atlas' : 'Open in Policy Atlas'}</a></td></tr>`;
  const storyHtml = (n) => `<tr><td style="padding:14px 0;border-top:1px solid #D5DDE5">
<p style="${KICKER}">${esc(n.aimed === 'you' ? 'In the news: names you' : 'In the news: names a company you watch')}</p>
<p style="margin:0 0 6px;font-size:16px;color:#092847"><strong>${esc(n.title)}</strong></p>
<p style="margin:0 0 8px;font-size:14px;color:#4F5B66">${esc([n.publisher, day(n.date), place(n.jurisdiction)].filter(Boolean).join(' · '))}</p>
<a href="${esc(`${origin}/atlas/#/news`)}" style="font-size:14.5px;font-weight:700;color:#137BB0">Open in Policy Atlas</a></td></tr>`;
  const count = groups.length + stories.length;
  const one = groups.length === 1 && !stories.length ? groups[0] : null;
  const subject = one && !one.locked ? `${label(one).split(' · ')[0]}: ${one.m.title}` : `${count} updates for ${org.name} on Policy Atlas`;
  const intro = count === 1 ? `There is an update for ${org.name} on Policy Atlas.` : `There are ${count} updates for ${org.name} on Policy Atlas.`;
  const settings = `${origin}/atlas/#/settings`;
  const html = SHELL(`<tr><td style="padding:24px 28px 8px;color:#404041;font-size:16px;line-height:1.55"><p style="margin:0">${esc(intro)}</p></td></tr>
<tr><td style="padding:0 28px 8px"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;line-height:1.5">${groups.map(lineHtml).join('')}${stories.map(storyHtml).join('')}</table></td></tr>`,
  `You get these emails when a policy matter is added in ${esc(org.name)}'s markets or moves to a new stage. To stop them, or to choose your news emails, go to <a href="${esc(settings)}" style="color:#137BB0">Settings</a>.`);
  const text = [
    intro,
    ...groups.map((g) => `${label(g)}\n${g.locked ? `A policy matter in ${place(g.m.jurisdiction)}, beyond the seven Policy Tracker shows.` : `${g.m.title} (${place(g.m.jurisdiction)})`}\n${link(g)}`),
    ...stories.map((n) => `In the news: ${n.title} (${[n.publisher, day(n.date)].filter(Boolean).join(', ')})\n${origin}/atlas/#/news`),
    `To stop these emails, or to choose your news emails, go to Settings: ${settings}`,
  ].join('\n\n');
  return { subject, html, text };
}

// The news roundup: the stories added in the person's markets since the last one, those for them first
const ROUNDUP_SHOWS = 12;
export function newsEmail({ org, person, stories, pref, since, byId = {}, origin }) {
  const forYou = stories.filter((n) => n.forYou);
  const rest = stories.filter((n) => !n.forYou);
  const shown = [...forYou.slice(0, ROUNDUP_SHOWS), ...rest.slice(0, Math.max(4, ROUNDUP_SHOWS - forYou.length))];
  const more = stories.length - shown.length;
  const place = (code) => jurisdictionName(code);
  const newsLink = `${origin}/atlas/#/news`;
  const matterOf = (n) => (n.matters || []).map((id) => byId[id]).find(Boolean);
  const storyHtml = (n) => {
    const m = matterOf(n);
    return `<tr><td style="padding:14px 0;border-top:1px solid #D5DDE5">
${n.aimed ? `<p style="${KICKER}">${esc(n.aimed === 'you' ? 'Names you' : 'Names a company you watch')}</p>` : ''}
<p style="margin:0 0 4px;font-size:16px;color:#092847"><a href="${esc(n.url)}" style="color:#092847;font-weight:700;text-decoration:none">${esc(n.title)}</a></p>
<p style="margin:0 0 6px;font-size:14px;color:#4F5B66">${esc([n.publisher, day(n.date), place(n.jurisdiction)].filter(Boolean).join(' · '))}</p>
${n.summary ? `<p style="margin:0 0 6px;font-size:14.5px;color:#404041">${esc(cut(n.summary, 220))}</p>` : ''}
${m ? `<p style="margin:0;font-size:14px"><span style="color:#4F5B66">Policy matter: </span><a href="${esc(`${origin}/atlas/#/matter/${m.slug}`)}" style="color:#137BB0;font-weight:600">${esc(m.title)}</a></p>` : ''}</td></tr>`;
  };
  const section = (title, list) => (list.length ? `<tr><td style="padding:18px 28px 0"><p style="margin:0;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#092847">${esc(title)}</p></td></tr>
<tr><td style="padding:0 28px"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;line-height:1.5">${list.map(storyHtml).join('')}</table></td></tr>` : '');
  const shownForYou = shown.filter((n) => n.forYou);
  const shownRest = shown.filter((n) => !n.forYou);
  const sinceDay = day(String(since).slice(0, 10));
  const intro = `${stories.length === 1 ? 'One story' : `${stories.length} stories`} in ${org.name}'s markets since ${sinceDay}${forYou.length ? `, ${forYou.length} of them on your topics or about you` : ''}.`;
  const subject = `Policy news for ${org.name}: ${stories.length === 1 ? '1 story' : `${stories.length} stories`}${forYou.length ? `, ${forYou.length} for you` : ''}`;
  const settings = `${origin}/atlas/#/settings`;
  const html = SHELL(`<tr><td style="padding:24px 28px 0;color:#404041;font-size:16px;line-height:1.55"><p style="margin:0 0 4px;font-size:20px;font-weight:700;color:#092847">Your policy news</p><p style="margin:0">${esc(intro)}</p></td></tr>
${section('For you', shownForYou)}${section(shownForYou.length ? 'Also in your markets' : 'In your markets', shownRest)}
<tr><td style="padding:18px 28px 12px"><a href="${esc(newsLink)}" style="display:inline-block;background:#137BB0;color:#ffffff;font-weight:700;font-size:15px;padding:11px 20px;text-decoration:none">${more > 0 ? `See all ${stories.length} in Policy Atlas` : 'Open the news in Policy Atlas'}</a></td></tr>`,
  `You chose news emails ${esc(newsEveryLabel(pref))}. To change that, or to stop them, go to <a href="${esc(settings)}" style="color:#137BB0">Settings</a>.`);
  const text = [
    `Your policy news. ${intro}`,
    ...shown.map((n) => { const m = matterOf(n); return `${n.aimed ? (n.aimed === 'you' ? '[Names you] ' : '[Names a company you watch] ') : ''}${n.title}\n${[n.publisher, day(n.date), place(n.jurisdiction)].filter(Boolean).join(' · ')}\n${n.url}${m ? `\nPolicy matter: ${m.title} ${origin}/atlas/#/matter/${m.slug}` : ''}`; }),
    more > 0 ? `And ${more} more in Policy Atlas: ${newsLink}` : `Open the news in Policy Atlas: ${newsLink}`,
    `You chose news emails ${newsEveryLabel(pref)}. To change that, go to Settings: ${settings}`,
  ].join('\n\n');
  return { subject, html, text };
}

// ---- The weekly policy report (netlify/lib/atlas-reports.mjs makes it; the hourly run sends it) ----
// Toch, 20 December 2026: what it means for the client, what to watch that week, the week's news, what changed on the
// policy matters, the ones still open, and the rest of the month's news. The whole report is in the email, and on the
// client's Reports page, where it prints to two or three pages.
export function reportEmail({ org, report: r, origin }) {
  const place = (code) => jurisdictionName(code);
  const link = `${origin}/atlas/#/report/${encodeURIComponent(r._id)}`;
  const matterLink = (slug) => `${origin}/atlas/#/matter/${slug}`;
  const weekText = weekSpan(r.from, r.to);
  // each section opens with a band, and the items under it are in blue, so a new section is plain to see (Toch, 20 Dec 2026)
  const H = (t) => `<tr><td style="padding:24px 28px 2px"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%"><tr><td style="background:#EAF1F7;border-left:5px solid #092847;padding:9px 14px;font-size:17px;font-weight:700;line-height:1.35;color:#092847">${esc(t)}</td></tr></table></td></tr>`;
  const rows = (items) => `<tr><td style="padding:0 28px"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;line-height:1.5">${items.join('')}</table></td></tr>`;
  const row = (inner) => `<tr><td style="padding:12px 0 12px 14px;border-left:2px solid #D5DDE5;border-bottom:8px solid #ffffff">${inner}</td></tr>`;
  const meta = (parts) => `<p style="margin:0 0 4px;font-size:13.5px;color:#4F5B66">${esc(parts.filter(Boolean).join(' · '))}</p>`;
  // a change or an update links to where it was published, when we have the link (Toch, 20 December 2026)
  const src = (url, t) => (url ? `<a href="${esc(url)}" style="color:#0F6A9A;text-decoration:underline">${esc(t)}</a>` : esc(t));
  const paras = String(r.soWhat || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const html = SHELL(`<tr><td style="padding:24px 28px 0;color:#404041;font-size:16px;line-height:1.55">
<p style="${KICKER}">Weekly policy report · ${esc(org.name)}${r.region ? ` · ${esc(subregionName(r.region))}` : ''}</p>
<p style="margin:0 0 4px;font-size:22px;font-weight:700;color:#092847">The week of ${esc(weekText)}</p></td></tr>
${H('What it means for you')}
<tr><td style="padding:8px 28px 0;color:#092847;font-size:15.5px;line-height:1.6">${paras.map((p) => `<p style="margin:0 0 10px">${esc(p)}</p>`).join('')}</td></tr>
${(r.actions || []).length ? `${H('What to watch this week')}<tr><td style="padding:8px 28px 0"><ul style="margin:0;padding-left:20px;color:#092847;font-size:15px;line-height:1.55">${r.actions.map((a) => `<li style="margin:0 0 6px">${esc(a.text)}</li>`).join('')}</ul></td></tr>` : ''}
${H(`News this week · ${r.counts?.week || 0}`)}
${(r.week || []).length ? rows(r.week.map((n) => row(`${n.aimed ? `<p style="${KICKER}">${esc(n.aimed === 'you' ? 'Names you' : 'Names a company you watch')}</p>` : ''}
<p style="margin:0 0 4px;font-size:15.5px"><a href="${esc(n.url)}" style="color:#0F6A9A;font-weight:600;text-decoration:none">${esc(n.title)}</a></p>
${meta([n.publisher, day(n.date), place(n.jurisdiction)])}${n.summary ? `<p style="margin:0 0 4px;font-size:14.5px;color:#404041">${esc(n.summary)}</p>` : ''}
${n.matterSlug ? `<p style="margin:0;font-size:14px"><span style="color:#4F5B66">Policy matter: </span><a href="${esc(matterLink(n.matterSlug))}" style="color:#137BB0;font-weight:600">${esc(n.matterTitle)}</a></p>` : ''}`)))
    : `<tr><td style="padding:8px 28px 0;font-size:14.5px;color:#4F5B66">No new stories in your markets this week.</td></tr>`}
${(r.changes || []).length ? `${H('What changed on your policy matters')}${rows(r.changes.map((c) => row(`<p style="margin:0 0 4px;font-size:15px"><a href="${esc(matterLink(c.slug))}" style="color:#0F6A9A;font-weight:600;text-decoration:none">${esc(c.title)}</a></p>
${meta([day(c.date), place(c.jurisdiction), c.stage ? `Now ${stageName(c.stage).toLowerCase()}` : ''])}<p style="margin:0;font-size:14.5px;color:#404041">${src(c.url, c.headline)}</p>`)))}` : ''}
${(r.open || []).length ? `${H(`Policy matters still open · ${r.open.length}${r.counts?.openTotal > r.open.length ? ` of ${r.counts.openTotal}` : ''}`)}${rows(r.open.map((m) => row(`<p style="margin:0 0 4px;font-size:15px"><a href="${esc(matterLink(m.slug))}" style="color:#0F6A9A;font-weight:600;text-decoration:none">${esc(m.title)}</a></p>
${meta([place(m.jurisdiction), m.stage === 'consultation' && m.commentDeadline ? `Open for comment until ${day(m.commentDeadline)}` : stageName(m.stage), m.effectiveDate ? `In force from ${day(m.effectiveDate)}` : '', m.aimed ? (m.aimed === 'you' ? 'Aimed at you' : 'Names a company you watch') : ''])}${m.latest ? `<p style="margin:0;font-size:14.5px;color:#404041">Latest: ${m.latestHeadline ? `${esc(day(m.latestDate, m.latestPrecision))}: ${src(m.latestUrl, m.latestHeadline)}` : esc(m.latest)}</p>` : ''}`)))}` : ''}
${(r.month || []).length ? `${H('News from the past month')}${rows(r.month.map((n) => row(`<p style="margin:0 0 2px;font-size:14.5px"><a href="${esc(n.url)}" style="color:#0F6A9A;font-weight:600;text-decoration:none">${esc(n.title)}</a></p>${meta([day(n.date), place(n.jurisdiction)])}`)))}` : ''}
<tr><td style="padding:22px 28px 12px"><a href="${esc(link)}" style="display:inline-block;background:#137BB0;color:#ffffff;font-weight:700;font-size:15px;padding:11px 20px;text-decoration:none">Open the report in Policy Atlas</a></td></tr>`,
  `${esc(org.name)} gets this report every ${esc(['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][org.reportDay >= 1 && org.reportDay <= 7 ? org.reportDay : 1])}. Every report is on the Reports page of Policy Atlas. To stop it for yourself, or to change the day, go to <a href="${esc(`${origin}/atlas/#/settings`)}" style="color:#137BB0">Settings</a>.`);
  const text = [
    `Weekly policy report for ${org.name}${r.region ? `, ${subregionName(r.region)}` : ''}: the week of ${weekText}`,
    `WHAT IT MEANS FOR YOU\n${paras.join('\n\n')}`,
    (r.actions || []).length ? `WHAT TO WATCH THIS WEEK\n${r.actions.map((a) => `- ${a.text}`).join('\n')}` : '',
    `NEWS THIS WEEK\n${(r.week || []).length ? r.week.map((n) => `${n.title}\n${[n.publisher, day(n.date), place(n.jurisdiction)].filter(Boolean).join(' · ')}\n${n.url}`).join('\n\n') : 'No new stories in your markets this week.'}`,
    (r.changes || []).length ? `WHAT CHANGED ON YOUR POLICY MATTERS\n${r.changes.map((c) => `${c.title} (${day(c.date)}): ${c.headline}${c.url ? `\nSource: ${c.url}` : ''}\n${matterLink(c.slug)}`).join('\n\n')}` : '',
    (r.open || []).length ? `POLICY MATTERS STILL OPEN\n${r.open.map((m) => `${m.title} (${place(m.jurisdiction)}, ${m.stage === 'consultation' && m.commentDeadline ? `open for comment until ${day(m.commentDeadline)}` : stageName(m.stage).toLowerCase()})`).join('\n')}` : '',
    (r.month || []).length ? `NEWS FROM THE PAST MONTH\n${r.month.map((n) => `${n.title} (${day(n.date)})`).join('\n')}` : '',
    `Open the report in Policy Atlas: ${link}`,
  ].filter(Boolean).join('\n\n');
  return { subject: `Weekly policy report for ${org.name}${r.region ? `, ${subregionName(r.region)}` : ''}: ${weekText}`, html, text };
}
