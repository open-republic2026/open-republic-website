// Test aid: builds a sample dataset shaped exactly like the Sanity documents (from the seed files, plus a few
// editor-style extras), runs the website's real GROQ query over it with groq-js, and saves the result.
// Then build with it to check every page renders from Sanity-shaped data:
//   node scripts/test-sanity-shape.mjs
//   SANITY_FIXTURE=.sanity-fixture.json PUBLIC_SANITY_PROJECT_ID=test npm run build
import { readFileSync, writeFileSync } from 'node:fs';
import { parse, evaluate } from 'groq-js';

const src = readFileSync('src/lib/content.js', 'utf8');
const QUERY = src.match(/export const QUERY = `([\s\S]*?)`;/)[1].replace(/\$\{IMG\}/g, '?w=400&h=400&fit=crop&auto=format');
const read = (f) => JSON.parse(readFileSync('src/data/seed/' + f, 'utf8'));
const people = read('people.json'), projects = read('projects.json'), { partners } = read('partners.json');
const hubs = read('hubs.json'), insights = read('insights.json'), roles = read('roles.json'), settings = read('settings.json');
const slugify = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
let n = 0;
const key = () => 'k' + (++n);
const ref = (id) => ({ _type: 'reference', _ref: id });
const asset = (id, url) => ({ _id: id, _type: 'sanity.imageAsset', url });
const docs = [];
const span = (t) => ({ _type: 'span', _key: key(), text: t, marks: [] });
const block = (b) => {
  const out = { _type: 'block', _key: key(), style: 'normal', markDefs: [], children: [span(typeof b === 'string' ? b : b.text)] };
  if (b.style === 'bullet') return { ...out, listItem: 'bullet', level: 1 };
  return { ...out, style: (b && b.style) || 'normal' };
};

hubs.forEach((h) => docs.push({ _id: 'hub-' + slugify(h.city), _type: 'hub', ...h }));
people.forEach((p) => {
  // the placeholder Senior Advisors import as drafts, so they must not appear
  if (p.placeholder) { docs.push({ _id: 'drafts.person-' + p.slug, _type: 'person', ...p, slug: { current: p.slug } }); return; }
  docs.push(asset('image-' + p.slug, 'https://cdn.sanity.io/images/test/production/' + p.slug + '.jpg'));
  docs.push({ _id: 'person-' + p.slug, _type: 'person', ...p, slug: { current: p.slug }, hub: ref('hub-' + slugify(p.hub)), photo: { _type: 'image', asset: ref('image-' + p.slug) } });
});
// a published Senior Advisor with no photo and no hub
docs.push({ _id: 'person-sample-advisor', _type: 'person', name: 'Sample Senior Advisor', slug: { current: 'sample-advisor' }, kind: 'advisor', title: 'Senior Advisor',
  basedIn: 'Ghana', memberLine: 'Former head of identity at a national agency', practices: ['id'], workstreams: ['Policy'], expertise: ['Digital identity'],
  intro: 'A sample Senior Advisor from Sanity.', bio: ['A further paragraph.'], education: ['MSc, University of Ghana'], languages: ['English'], order: 100 });
partners.forEach((p) => docs.push({ _id: 'partner-' + p.slug, _type: 'partner', ...p, slug: { current: p.slug }, cleared: true, projects: (p.projects || []).map((s) => ({ _key: key(), ...ref('project-' + s) })) }));
projects.forEach((p) => docs.push({
  _id: 'project-' + p.slug, _type: 'project', ...p, slug: { current: p.slug }, cleared: true, practice: p.practice,
  team: p.team.map((m) => ({ _key: key(), person: ref('person-' + m.person), role: m.role, highlight: m.highlight })),
  clients: (p.clients || []).map((s) => ({ _key: key(), ...ref('partner-' + s) })),
}));
docs.push(asset('image-photo', 'https://cdn.sanity.io/images/test/production/photo.jpg'));
docs.push({ _id: 'file-report', _type: 'sanity.fileAsset', url: 'https://cdn.sanity.io/files/test/production/report.pdf' });
docs.push({ _id: 'file-audio', _type: 'sanity.fileAsset', url: 'https://cdn.sanity.io/files/test/production/episode.mp3' });
insights.forEach((i) => {
  const d = {
    _id: 'insight-' + i.slug, _type: 'insight', title: i.title, slug: { current: i.slug }, kind: i.kind, label: i.label, date: i.date, summary: i.summary,
    pattern: i.image, imagePosition: i.imagePosition, cta: i.cta, externalUrl: i.externalUrl || undefined, featured: !!i.featured,
    authors: (i.authors || []).map((s) => ({ _key: key(), ...ref('person-' + s) })), keyPoints: i.keyPoints, practice: i.practice || undefined, countries: i.countries,
    body: i.body.map(block), episode: i.episode, duration: i.duration, guests: i.guests, listenLinks: i.listenLinks,
    eventWhen: i.eventWhen, eventTime: i.eventTime, eventWhere: i.eventWhere, eventFormat: i.eventFormat,
  };
  // Editor-style extras to exercise every part of the design
  if (i.kind === 'research' && i.slug.startsWith('what-makes')) {
    d.image = { _type: 'image', asset: ref('image-photo'), hotspot: { x: 0.3, y: 0.4, width: 0.5, height: 0.5 } };
    d.file = { _type: 'file', asset: ref('file-report') };
    d.body.splice(2, 0, { _type: 'figure', _key: key(), asset: ref('image-photo'), alt: 'A market trader paying by phone', caption: 'Sample picture inside an article' });
  }
  if (i.kind === 'research' && i.slug.startsWith('open-banking')) d.externalUrl = 'https://example.org/original-report';
  if (i.kind === 'event') { d.eventDate = '2026-01-15'; d.externalUrl = 'https://example.org/event'; }
  if (i.kind === 'podcast') { d.audio = { _type: 'file', asset: ref('file-audio') }; d.listenLinks = [{ _key: key(), label: 'Spotify', url: 'https://example.org/spotify' }]; }
  docs.push(d);
});
// Learning Network members are Organisation entries with "network" ticked (Toch, 1 December 2026): a network-only
// institution, one with text for a website, an uncleared one (hidden), and the Central Bank of Liberia, a client with
// linked experience, also ticked as a member (listed once, marked, and linked both ways)
docs.push({ _id: 'institution-1', _type: 'partner', relationship: ['network'], cleared: true, name: 'Sample central bank', slug: { current: 'sample-central-bank' }, group: 'cb',
  institutionType: 'Central bank', where: 'Kenya', website: 'www.example.org', since: '2027-02-01', line: 'Instant payments oversight', about: ['About the sample central bank.'],
  practices: ['pay'], workstreams: ['Policy'], topics: ['Interoperability rules'], formats: ['Virtual calls'],
  contact: { name: 'Sample Contact', title: 'Director', email: 'contact@example.org', phone: '+254 700 000 000' },
  showContact: true, showContactDetails: true, projects: [{ _key: key(), ...ref('project-liberia-neps') }], contributions: ['Co-facilitated a learning session'], showOnHomepage: true });
docs.push({ _id: 'institution-2', _type: 'partner', relationship: ['network'], cleared: true, name: 'Sample switch with text for a website', slug: { current: 'sample-switch' }, group: 'fin',
  institutionType: 'Payment switch operator', where: 'Ghana', website: 'our website is being rebuilt', practices: ['pay', 'oe'], showContact: false, order: 2 });
docs.push({ _id: 'institution-3', _type: 'partner', relationship: ['network'], cleared: false, name: 'A hidden institution', slug: { current: 'hidden' }, group: 'gov', institutionType: 'Other', where: 'Nigeria' });
const cbl = docs.find((d) => d._id === 'partner-central-bank-of-liberia');
Object.assign(cbl, { relationship: ['client', 'network'], institutionType: 'Central bank', line: 'National switch and instant payments', practices: ['pay'] });
docs.push({ _id: 'mention-1', _type: 'mediaMention', outlet: 'TechCabal', headline: 'Sample headline from Sanity', url: 'https://example.org/article-1', date: '2027-01-20', show: true, summary: 'A one-line note on the article.', practice: 'pay', countries: ['Kenya'], people: [{ _key: key(), ...ref('person-betty-chiwayu') }] });
docs.push({ _id: 'mention-2', _type: 'mediaMention', outlet: 'Another outlet', headline: 'A hidden mention', url: 'https://example.org/article-2', date: '2027-01-21', show: false });
docs.push({ _id: 'mention-3', _type: 'mediaMention', outlet: 'Third outlet', headline: 'An older mention', url: 'https://example.org/article-3', date: '2026-12-05' });
roles.forEach((r, k) => docs.push({ _id: 'role-' + (k + 1), _type: 'role', ...r }));
docs.push({ _id: 'siteSettings', _type: 'siteSettings', ...settings, insightsHeading: 'Insights heading from Sanity', insightsIntro: 'Introduction text from Sanity.' });

const result = await (await evaluate(parse(QUERY), { dataset: docs })).get();
writeFileSync('.sanity-fixture.json', JSON.stringify(result, null, 1));
console.log('fixture:', Object.entries(result).map(([k, v]) => `${k} ${Array.isArray(v) ? v.length : typeof v}`).join(', '));
