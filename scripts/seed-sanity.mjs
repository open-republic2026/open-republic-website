// One-off: loads the design's content into an empty Sanity dataset.
// Runs before the build only when SANITY_SEED=true and SANITY_WRITE_TOKEN are set in Netlify.
// Existing documents are never overwritten (createIfNotExists), so running it twice is safe.
// Experience entries (linked to their clients and partners) and partners arrive "not cleared", so they stay off the website until someone ticks
// "Cleared for publication". Insights and media mentions arrive as drafts because the design's versions
// contain placeholders such as [SHOW NAME]; finish and publish them in the Studio.
import { createClient } from '@sanity/client';
import { readFileSync, createReadStream } from 'node:fs';
import { resolve } from 'node:path';

const env = process.env;
if (env.SANITY_SEED !== 'true') process.exit(0);
const projectId = env.PUBLIC_SANITY_PROJECT_ID || env.SANITY_PROJECT_ID;
const dataset = env.PUBLIC_SANITY_DATASET || env.SANITY_DATASET || 'production';
const token = env.SANITY_WRITE_TOKEN;
if (!projectId || !token) {
  console.error('[seed] SANITY_SEED is true but PUBLIC_SANITY_PROJECT_ID or SANITY_WRITE_TOKEN is missing. Skipping.');
  process.exit(0);
}
const client = createClient({ projectId, dataset, token, apiVersion: '2025-01-01', useCdn: false });
const read = (f) => JSON.parse(readFileSync(resolve('src/data/seed', f), 'utf8'));
const slugify = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
let k = 0;
const key = () => 'k' + (++k).toString(36) + Math.random().toString(36).slice(2, 7);
const ref = (id) => ({ _type: 'reference', _ref: id });
const block = (t) => ({ _type: 'block', _key: key(), style: 'normal', markDefs: [], children: [{ _type: 'span', _key: key(), text: t, marks: [] }] });
// Seed article text: { style: 'normal' | 'h2' | 'blockquote' | 'bullet', text }
const richBlock = (b) => {
  if (typeof b === 'string') return block(b);
  const out = block(b.text);
  if (b.style === 'bullet') return { ...out, listItem: 'bullet', level: 1 };
  return { ...out, style: b.style || 'normal' };
};

const people = read('people.json');
const projects = read('projects.json');
const { partners } = read('partners.json');
const hubs = read('hubs.json');
const insights = read('insights.json');
const roles = read('roles.json');
const settings = read('settings.json');
const mentions = read('mentions.json');

const existing = new Set(await client.fetch('*[_type in ["person","hub","project","partner","insight","mediaMention","role","siteSettings"]]._id'));
const tx = client.transaction();
const add = (doc) => { if (!existing.has(doc._id) && !existing.has(doc._id.replace(/^drafts\./, ''))) tx.createIfNotExists(doc); };

for (const h of hubs) {
  add({ _id: 'hub-' + slugify(h.city), _type: 'hub', city: h.city, country: h.country, lat: h.lat, lon: h.lon, timeZone: h.timeZone, utcLabel: h.utcLabel, order: h.order });
}
// Senior Advisors (role "advisor") are placeholders for now, so they import as drafts with no photo or hub
for (const p of people) {
  const id = (p.placeholder ? 'drafts.' : '') + 'person-' + p.slug;
  let photo;
  if (!existing.has(id) && p.photo) {
    const asset = await client.assets.upload('image', createReadStream(resolve('public' + p.photo)), { filename: p.slug + '.webp' });
    photo = { _type: 'image', asset: ref(asset._id) };
  }
  add({
    _id: id, _type: 'person', name: p.name, slug: { _type: 'slug', current: p.slug }, firstName: p.firstName, kind: p.kind || 'team', title: p.title, email: p.email || undefined,
    hub: p.hub ? ref('hub-' + slugify(p.hub)) : undefined, basedIn: p.basedIn || undefined, memberLine: p.memberLine || undefined, photo, linkedin: p.linkedin, bookingUrl: p.bookingUrl || undefined, languages: p.languages,
    practices: p.practices, workstreams: p.workstreams, expertise: p.expertise, intro: p.intro, bio: p.bio, education: p.education,
    countries: p.countries, order: p.order,
  });
}
for (const p of partners) {
  const slug = p.slug || slugify(p.name);
  // one Organisation entry each, ticked as a client, a partner and/or a Learning Network member (the network placeholders
  // carry the Learning Network fields too; "Member since" is left for the real date)
  const member = (p.relationship || []).includes('network');
  add({ _id: 'partner-' + slug, _type: 'partner', cleared: false, relationship: p.relationship || [], name: p.name, slug: { _type: 'slug', current: slug }, short: p.short || undefined, group: p.group,
    where: p.where, work: p.work || undefined, showOnHomepage: p.showOnHomepage, homeOrder: p.homeOrder || undefined, order: p.order,
    ...(member ? {
      institutionType: p.institutionType, website: p.website || undefined, line: p.line, about: p.about, practices: p.practices, workstreams: p.workstreams,
      topics: p.topics, formats: p.formats, contact: { _type: 'object', ...p.contact }, showContact: !!p.showContact, showContactDetails: !!p.showContactDetails,
      contributions: p.contributions || [],
    } : {}),
  });
}
for (const p of projects) {
  add({
    _id: 'project-' + p.slug, _type: 'project', cleared: false, title: p.title, slug: { _type: 'slug', current: p.slug }, origin: p.origin,
    practice: p.practice, client: p.client, countries: p.countries, years: p.years, workstreams: p.workstreams,
    team: p.team.map((m) => ({ _key: key(), _type: 'teamMember', person: ref('person-' + m.person), role: m.role, highlight: !!m.highlight })),
    clients: (p.clients || []).map((s) => ({ _key: key(), ...ref('partner-' + s) })),
    summary: p.summary, challenge: p.challenge, scope: p.scope, outputs: p.outputs, order: p.order,
  });
}
for (const i of insights) {
  add({ _id: 'drafts.insight-' + i.slug, _type: 'insight', title: i.title, slug: { _type: 'slug', current: i.slug }, kind: i.kind, label: i.label,
    date: i.date, summary: i.summary, body: i.body.map(richBlock), externalUrl: i.externalUrl || undefined, pattern: i.image,
    imagePosition: i.imagePosition, cta: i.cta,
    authors: (i.authors || []).map((s) => ({ _key: key(), ...ref('person-' + s) })), keyPoints: i.keyPoints || [],
    practice: i.practice || undefined, countries: i.countries || [], featured: !!i.featured,
    episode: i.episode || undefined, duration: i.duration || undefined,
    guests: (i.guests || []).map((g) => ({ _key: key(), _type: 'guest', name: g.name, role: g.role })),
    listenLinks: (i.listenLinks || []).map((l) => ({ _key: key(), _type: 'listenLink', label: l.label, url: l.url || undefined })),
    eventWhen: i.eventWhen || undefined, eventTime: i.eventTime || undefined, eventWhere: i.eventWhere || undefined, eventFormat: i.eventFormat || undefined });
}
// Learning Network members: the experience entries they supported, linked once the entries exist
partners.filter((p) => (p.relationship || []).includes('network') && (p.projects || []).length).forEach((p) => {
  if (!existing.has('partner-' + (p.slug || slugify(p.name)))) tx.patch('partner-' + (p.slug || slugify(p.name)), (d) => d.set({ projects: p.projects.map((s) => ({ _key: key(), ...ref('project-' + s) })) }));
});
// Media mentions: placeholders, so drafts until real links and dates are added
mentions.forEach((m, n) => add({ _id: 'drafts.mention-' + (n + 1), _type: 'mediaMention', outlet: m.outlet, headline: m.headline, url: m.url || undefined, show: true }));
// Open roles (Toch, 29 November 2026) are real, so they are published straight away
roles.forEach((r, n) => add({ _id: 'role-' + (n + 1), _type: 'role', title: r.title, summary: r.summary, team: r.team, location: r.location, open: !!r.open, order: r.order }));
add({ _id: 'siteSettings', _type: 'siteSettings', launchWelcome: settings.launchWelcome !== false, email: settings.email, projectsEmail: settings.projectsEmail, phone: settings.phone || undefined, phoneWhatsApp: settings.phoneWhatsApp !== false, linkedin: settings.linkedin || undefined,
  introBookingUrl: settings.introBookingUrl || undefined, extraCountries: settings.extraCountries });

const res = await tx.commit({ visibility: 'async' });
console.log(`[seed] Sanity: ${res.results.length} documents created in ${projectId}/${dataset}.`);
