// Invitation letter to join the Global South DPI Learning Network (Toch, 1 December 2026).
// Some institutions need a formal invitation from Open Republic before their leadership approves registering. The
// letter page (/learning-network/invitation-letter/) asks who to address it to, then shows this letter, offers it as a
// PDF straight away (invitation-letter-pdf.js) and emails a copy (netlify/functions/invitation-letter.mjs).
// This file holds the wording, in one place: the page preview, the PDF and the email all use it. The design canvas
// (LearningNetworkLetter board) embeds the same code, written in by dpweb/scripts/letter.py.
// Plain JavaScript with no imports, so it runs in the browser, in the Netlify function and on the canvas.

export const LETTER = {
  signName: 'Tochukwu Egesi',
  signTitle: 'Managing Partner',
  firm: 'Open Republic',
  email: 'hello@open-republic.co',
  site: 'open-republic.co',
  registerUrl: 'open-republic.co/learning-network/register/',
  subject: 'Invitation to join the Global South DPI Learning Network',
  footer: 'Open Republic  ·  An AfricaNenda venture  ·  open-republic.co  ·  hello@open-republic.co',
};

// The practice areas and ways of taking part offered on the form (value, label)
export const LETTER_PRACTICES = [
  ['Payments and transaction banking', 'payments and transaction banking'],
  ['Digital financial services', 'digital financial services'],
  ['Digital government', 'digital government'],
  ['Identity', 'digital identity'],
  ['Open Economy', 'open economy and data sharing'],
];
export const LETTER_WAYS = [
  ['Peer exchange on our projects', 'contribute to our projects as a peer exchange partner, through virtual calls, learning visits and expert-to-expert engagement, with a fee of up to US$5,000 per assignment paid to {inst}'],
  ['Quarterly learning sessions', 'join our quarterly online learning sessions, where members learn from each other'],
  ['Co-facilitating a learning session', 'co-facilitate a learning session with us on a topic where it has experience to share'],
  // The fourth way (Toch, 2 December 2026): case studies of a member's own solution, programme or technology
  ['Sharing a case study', 'share a case study of a system, programme or technology it has implemented, for other countries to learn from'],
];

const clean = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n || 160);
// In a sentence, English institution names such as "Bank of Ghana" or "Kenya Revenue Authority" take "the"; names such
// as "EthSwitch" or "Banque Centrale des États de l'Afrique de l'Ouest" do not
const THE = /\b(of|Bank|Authority|Agency|Ministry|Commission|Office|Department|Council|Institute|Directorate|Corporation|Board|Service|Registry|Bureau|Unit|Secretariat)\b/;
export const inSentence = (name) => (/^the\s/i.test(name) || !THE.test(name) ? name.replace(/^The\s/, 'the ') : 'the ' + name);
const list = (items) => (items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1]);

// A short reference for the letter, for example OR/LN/2026/K7Q2M
export function letterRef(code) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  while (c.length < 5) c += chars[Math.floor(Math.random() * chars.length)];
  return c;
}

export function letterDate(d) {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const t = d instanceof Date && !isNaN(d) ? d : new Date();
  return t.getDate() + ' ' + months[t.getMonth()] + ' ' + t.getFullYear();
}

// The fields from the form, tidied: to_name, to_title, institution, country, name, email, areas[], ways[], ref
export function letterFields(raw) {
  const r = raw || {};
  const pick = (v, allowed) => (Array.isArray(v) ? v : v ? [v] : []).map(String).filter((x) => allowed.indexOf(x) > -1);
  return {
    toName: clean(r.toName || r.to_name, 120), toTitle: clean(r.toTitle || r.to_title, 140), institution: clean(r.institution, 160),
    country: clean(r.country, 80), name: clean(r.name, 120), email: clean(r.email, 254).toLowerCase(),
    areas: pick(r.areas, LETTER_PRACTICES.map((p) => p[0])), ways: pick(r.ways, LETTER_WAYS.map((w) => w[0])),
    ref: letterRef(r.ref),
  };
}

export function letterFileName(f) {
  const slug = String(f.institution || 'institution').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
  return 'Open-Republic-Learning-Network-invitation-' + (slug || 'institution') + '.pdf';
}

// Open Republic's mission, story and work (Toch, 1 December 2026), as on the website; the goal is left out of the letter
export const LETTER_STORY = 'Open Republic was founded by specialists who have spent their careers helping countries build their digital economies, and is backed by the AfricaNenda Foundation, to put that experience at the service of every country that needs it. We work alongside governments, regulators and service providers to design, build and run the systems their countries depend on: payments, digital financial services, identity, open data and digital government.';
export const LETTER_MISSION = 'Our mission is a world where every person can pay, prove who they are and reach public services, simply and safely.';

// The letter, as blocks the page and the PDF lay out the same way. It is personal throughout: it names the institution
// or says "your institution", never "the institution" (Toch, 1 December 2026).
export function letterContent(f, now) {
  const inst = f.institution ? inSentence(f.institution) : 'your institution';
  const ways = (f.ways && f.ways.length ? LETTER_WAYS.filter((w) => f.ways.indexOf(w[0]) > -1) : LETTER_WAYS).map((w) => w[1]);
  const areas = LETTER_PRACTICES.filter((p) => (f.areas || []).indexOf(p[0]) > -1).map((p) => p[1]);
  const year = (now instanceof Date && !isNaN(now) ? now : new Date()).getFullYear();
  const body = [
    { p: 'On behalf of Open Republic, I am pleased to invite ' + inst + ' to join the Global South DPI Learning Network as a member institution. The network brings together institutions across the Global South that have built and run digital public infrastructure (DPI), so that countries building it can learn from peers who have done it before.' },
    { p: LETTER_STORY },
    { p: LETTER_MISSION },
    { p: 'As a member, ' + inst + ' would be invited to:', items: ways.map((w, i) => w.split('{inst}').join(inst) + (i === ways.length - 1 ? '.' : i === ways.length - 2 ? '; and' : ';')) },
  ];
  if (areas.length) body.push({ p: 'We would particularly value your institution’s experience in ' + list(areas) + '.' });
  body.push(
    { p: 'Membership is free. Your institution chooses which projects and sessions it takes part in, and we agree the scope and fee of each engagement with you in advance. To join, you can register your institution at ' + LETTER.registerUrl + ': it takes about two minutes, and our Partnership Lead will then be in touch within 48 hours.' },
    { p: 'We would be glad to answer any questions at ' + LETTER.email + ', and look forward to welcoming ' + inst + ' to the network.' },
  );
  return {
    date: letterDate(now), ref: 'OR/LN/' + year + '/' + (f.ref || letterRef()),
    to: [f.toName, f.toTitle, f.institution, f.country].filter(Boolean),
    subject: LETTER.subject, salutation: 'Dear ' + (f.toName || 'Sir or Madam') + ',', body: body,
    closing: 'Yours sincerely,', signName: LETTER.signName, signTitle: LETTER.signTitle + ', ' + LETTER.firm, footer: LETTER.footer,
  };
}
