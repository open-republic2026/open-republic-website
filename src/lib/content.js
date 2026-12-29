// Content layer. Reads everything the pages need from Sanity at build time. Until a Sanity project is
// connected (SANITY_PROJECT_ID not set), it reads the seed files in src/data/seed, which hold the content
// from the design. The shapes returned here are the same either way.
import { createClient } from '@sanity/client';
import seedPeople from '../data/seed/people.json';
import seedProjects from '../data/seed/projects.json';
import seedPartners from '../data/seed/partners.json';
import seedHubs from '../data/seed/hubs.json';
import seedInsights from '../data/seed/insights.json';
import seedRoles from '../data/seed/roles.json';
import seedSettings from '../data/seed/settings.json';
import seedMentions from '../data/seed/mentions.json';
import { PARTNER_GROUPS, PERSON_PRACTICES, PRACTICES } from './taxonomy.js';
import { PRACTICE } from './experience.js';
import { NEWSLETTERS, newsletterHref } from './newsletters.js';

const env = { ...(typeof process !== 'undefined' ? process.env : {}), ...import.meta.env };
const projectId = env.PUBLIC_SANITY_PROJECT_ID || env.SANITY_PROJECT_ID || '';
const dataset = env.PUBLIC_SANITY_DATASET || env.SANITY_DATASET || 'production';
// CONTENT_SOURCE=seed forces the seed files, for example for a preview before Sanity has content.
export const usingSanity = Boolean(projectId) && env.CONTENT_SOURCE !== 'seed';

const IMG = '?w=400&h=400&fit=crop&auto=format';
export const QUERY = `{
  "people": *[_type == "person" && !(_id in path("drafts.**"))] | order(order asc, name asc) {
    "slug": slug.current, name, firstName, kind, basedIn, memberLine, title, email, "hub": hub->city, "timeZone": hub->timeZone, "utcLabel": hub->utcLabel,
    "photo": photo.asset->url + "${IMG}", linkedin, bookingUrl, languages, "languagesText": array::join(languages, ", "),
    practices, workstreams, intro, "bio": bio, education, countries, order
  },
  "projects": *[_type == "project" && !(_id in path("drafts.**")) && cleared == true] | order(order asc, title asc) {
    "slug": slug.current, title, client, origin, practice, countries, years, workstreams,
    team[]{ "person": person->slug.current, role, highlight }, "clients": clients[]->slug.current, summary, challenge, scope, outputs, cleared, order
  },
  "partners": *[_type == "partner" && !(_id in path("drafts.**")) && cleared == true] | order(order asc, name asc) {
    "slug": slug.current, name, short, group, where, work, showOnHomepage, homeOrder, cleared, order, relationship,
    institutionType, website, since, line, about, practices, workstreams, topics, formats,
    contact, showContact, showContactDetails, "projects": projects[]->slug.current, contributions
  },
  "hubs": *[_type == "hub" && !(_id in path("drafts.**"))] | order(order asc) { city, country, lat, lon, timeZone, utcLabel, order },
  "insights": *[_type == "insight" && !(_id in path("drafts.**"))] | order(date desc) {
    "slug": slug.current, title, kind, label, date, "imageUrl": image.asset->url, "hotspot": image.hotspot, "imageAlt": coalesce(image.asset->altText, image.asset->description), "imageCredit": image.asset->creditLine, "imageSource": image.asset->source.url, pattern,
    imagePosition, cta, externalUrl, "file": file.asset->url, summary, "authors": authors[]->slug.current, keyPoints, practice, countries,
    "body": body[]{ ..., _type == "figure" => { ..., "url": asset->url } },
    episode, duration, "audio": audio.asset->url, guests[]{ name, role }, listenLinks[]{ label, url }, eventDate, eventWhen, eventTime, eventWhere, eventFormat
  },
  "roles": *[_type == "role" && !(_id in path("drafts.**"))] | order(order asc) { title, summary, team, location, url, open, order },
  "mentions": *[_type == "mediaMention" && !(_id in path("drafts.**")) && show != false] | order(date desc) {
    outlet, headline, url, date, summary, practice, countries, "people": people[]->slug.current, "logo": logo.asset->url
  },
  "settings": *[_type == "siteSettings"][0] { launchWelcome, email, x, facebook, linkedin, instagram, address, projectsEmail, phone, phoneWhatsApp, introBookingUrl, careersUrl, extraCountries, insightsHeading, insightsIntro }
}`;

let cache;
export async function loadContent() {
  if (cache) return cache;
  if (usingSanity) {
    // SANITY_FIXTURE: a saved query result, for testing the Sanity path without a network (see scripts/test-sanity-shape.mjs)
    const c = env.SANITY_FIXTURE
      ? JSON.parse((await import('node:fs')).readFileSync(env.SANITY_FIXTURE, 'utf8'))
      : await createClient({ projectId, dataset, apiVersion: '2025-01-01', useCdn: false, perspective: 'published' }).fetch(QUERY);
    cache = {
      people: (c.people || []).map(normalisePerson),
      projects: c.projects || [],
      partners: c.partners || [],
      hubs: c.hubs || [],
      insights: (c.insights || []).map((i) => ({
        ...i, body: i.body || [],
        // Card picture (16:9) and the picture beside the title on its page (16:10), cropped around the hotspot set in
        // Sanity; without a picture, the brand pattern
        image: i.imageUrl ? sanityCrop(i.imageUrl, i.hotspot, 960, 540) : (i.pattern || 'insight-field'),
        hero: i.imageUrl ? sanityCrop(i.imageUrl, i.hotspot, 1440, 900) : '',
      })),
      roles: c.roles || [],
      mentions: c.mentions || [],
      settings: { ...seedSettings, ...(c.settings || {}) },
    };
  } else {
    cache = {
      people: seedPeople.map(normalisePerson),
      projects: seedProjects,
      partners: seedPartners.partners,
      hubs: seedHubs,
      insights: seedInsights.map((i) => ({ ...i, body: i.body.map((b) => (typeof b === 'string' ? textBlock(b) : seedBlock(b))) })),
      roles: seedRoles,
      mentions: seedMentions,
      settings: seedSettings,
    };
  }
  // the team is listed by seniority everywhere (People, About, meetings, contact form), then by their order in Sanity
  if (Array.isArray(cache.people)) {
    const RANK = ['Managing Partner', 'Partner', 'Principal', 'Manager', 'Senior Associate', 'Associate', 'Intern'];
    const rank = (p) => { const i = RANK.indexOf((p.title || '').trim()); return i < 0 ? RANK.length : i; };
    cache.people = cache.people.map((p, i) => [p, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([p]) => p);
  }
  // the Learning Network institutions are the organisations ticked as network members (one entry per organisation)
  cache.institutions = institutionsOf(cache.partners);
  return cache;
}

// Organisations (Sanity "Organisation", type partner) are ticked as a client, a partner and/or a Global South DPI
// Learning Network member, all that apply (Toch, 1 December 2026)
export const isMember = (p) => Array.isArray(p.relationship) && p.relationship.includes('network');
function institutionsOf(partners) {
  return partners.filter((p) => isMember(p) && p.slug)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name))
    .map((p) => ({ ...p, country: p.where || '' }));
}

// Everyone has a role ("team" or "advisor") and a photo (a plain placeholder until one is uploaded)
const PLACEHOLDER_PHOTO = '/images/people/placeholder.svg';
function normalisePerson(p) {
  return { ...p, kind: p.kind === 'advisor' ? 'advisor' : 'team', photo: p.photo || PLACEHOLDER_PHOTO };
}
// The Open Republic team (About photo row, meetings page, contact form, homepage map) and the Senior Advisors
export const teamOf = (c) => c.people.filter((p) => p.kind !== 'advisor');
export const advisorsOf = (c) => c.people.filter((p) => p.kind === 'advisor');

// Sanity image URL cropped to a size, around the editor's hotspot when there is one
export function sanityCrop(url, hotspot, w, h) {
  const fp = hotspot && typeof hotspot.x === 'number' ? `&crop=focalpoint&fp-x=${hotspot.x.toFixed(3)}&fp-y=${hotspot.y.toFixed(3)}` : '';
  return `${url}?w=${w}&h=${h}&fit=crop${fp}&auto=format`;
}

function textBlock(t) {
  return { _type: 'block', style: 'normal', children: [{ _type: 'span', text: t, marks: [] }], markDefs: [] };
}
function seedBlock(b) {
  const block = textBlock(b.text);
  if (b.style === 'bullet') return { ...block, listItem: 'bullet', level: 1 };
  return { ...block, style: b.style || 'normal' };
}

// ---------------------------------------------------------------- helpers for the page components
export const personHref = (slug) => `/people/${slug}/`;
const external = (u) => /^https?:\/\//.test(u || '');

// Toch, 22 December 2026; the address in Website settings, once filled in, takes its place. It shows beside
// "Nairobi, Kenya" in the hubs list on the contact page (29 December 2026), so it does not repeat the city and country.
const HQ_CITY = 'Nairobi';
const HQ_ADDRESS = 'Eden Square Complex,\nChiromo Road, Westlands';

export function site(c) {
  return {
    launchWelcome: c.settings.launchWelcome !== false,
    email: c.settings.email || 'hello@open-republic.co', x: c.settings.x || '', facebook: c.settings.facebook || '', linkedin: c.settings.linkedin || '', instagram: c.settings.instagram || '',
    address: c.settings.address || HQ_ADDRESS, introBookingUrl: c.settings.introBookingUrl || '',
    projectsEmail: c.settings.projectsEmail || 'business@open-republic.co', phone: c.settings.phone || '', phoneWhatsApp: c.settings.phoneWhatsApp !== false,
    insightsHeading: c.settings.insightsHeading || 'News and insights',
    insightsIntro: c.settings.insightsIntro || '',
  };
}

export function peopleCards(c) {
  return teamOf(c).map((p) => ({ name: p.name, title: p.title, location: p.hub, photo: p.photo, href: personHref(p.slug) }));
}
// "Our Senior Advisors" on the People page
export function advisorCards(c) {
  return advisorsOf(c).map((p) => ({ name: p.name, title: p.title || 'Senior Advisor', location: p.basedIn || '', photo: p.photo, href: personHref(p.slug) }));
}

// Team members' work address (Toch, 17 December 2026): their first name at open-republic.co, for example
// alexandra@open-republic.co, unless their Sanity entry has its own address. Used by every "Copy email" button.
// The contact form still sends only to addresses entered in Sanity (netlify/functions/submission-created.mjs).
export function workEmail(p) {
  if (p.email) return p.email;
  const first = String(p.firstName || (p.name || '').split(' ')[0] || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9.-]/g, '');
  return first ? `${first}@open-republic.co` : '';
}

// Every practice and workstream page sits at its name: /what-we-do/digital-government/
const areaLink = (name) => ({ name, href: `/what-we-do/${name.toLowerCase().replace(/ /g, '-')}/` });
export function personProfile(c, p) {
  const book = p.bookingUrl || '/contact/';
  return {
    name: p.name, first: p.firstName || p.name.split(' ')[0], title: p.title, photo: p.photo, linkedin: p.linkedin || '',
    // Senior Advisors: no "Copy email" (empty address) and no "Schedule a meeting" (team: false)
    email: p.kind === 'advisor' ? '' : (workEmail(p) || c.settings.email || 'hello@open-republic.co'), location: p.kind === 'advisor' ? (p.basedIn || '') : p.hub,
    network: p.kind === 'advisor', team: p.kind !== 'advisor', langs: p.languagesText || (p.languages || []).join(', '), intro: p.intro || '', bio: p.bio || [],
    edu: p.education || [],
    // What they are allocated to in Sanity, each linked to its page. No areas of expertise (Toch, 29 December 2026:
    // "Just show their practice, assigned practices, and workstreams").
    practices: (p.practices || []).map((k) => PERSON_PRACTICES.find((x) => x.key === k)).filter(Boolean).map((x) => areaLink(x.title)),
    workstreams: (p.workstreams || []).map(areaLink),
    projects: staffRows(c, p.slug), allProjects: `/experience/?staff=${p.slug}`, stories: staffStories(c, p),
    book, bookTarget: external(book) ? '_blank' : '_self',
  };
}

function placeLabel(countries = []) {
  const n = countries.length;
  if (n === 0) return '';
  if (n === 1) return countries[0];
  if (n <= 3) return countries.slice(0, -1).join(', ') + ' and ' + countries[n - 1];
  return `${n} countries`;
}
// One line in a list of projects. A project in more than three countries shows how many instead of naming each.
function projectRow(p) {
  const countries = p.countries || [];
  return {
    slug: p.slug, title: p.title, client: p.client || '', years: p.years || '', href: `/experience/${p.slug}/`,
    where: countries.length > 3 ? `${countries.length} countries` : countries.join(', '),
    practiceLabel: (PRACTICE[p.practice] || PRACTICE.pay)[0], workstreams: p.workstreams || [],
  };
}

// The lines a practice or workstream page shows, in the order given (only published entries reach the page)
const pick = (items, slugs) => slugs.map((s) => items.find((x) => x.slug === s)).filter(Boolean);
export const projectRows = (c, slugs) => pick(c.projects, slugs).map(projectRow);
// "Experience highlights" on a profile: four projects this person is on the team of, with their role. The ones marked
// "Show first in their Experience highlights" in Sanity are chosen first, then the next ones on the Experience page.
// Shown in the Experience page's order.
const onTeam = (slug) => (p) => (p.team || []).some((m) => m.person === slug);
export function staffRows(c, slug, max = 4) {
  const theirs = c.projects.filter(onTeam(slug)).map((p) => ({ p, mine: p.team.find((m) => m.person === slug) }));
  const chosen = [...theirs.filter((x) => x.mine.highlight), ...theirs.filter((x) => !x.mine.highlight)].slice(0, max);
  return theirs.filter((x) => chosen.includes(x)).map(({ p, mine }) => ({ ...projectRow(p), role: mine.role || '' }));
}
// The latest stories for a page: a practice's own (key), or the newest of all on a workstream page, as on the homepage.
// Digital financial services has no newsletter of its own, so it shows Moving Money, which covers it (lib/newsletters.js).
// keep: articles that stay in the list, at its end, once newer stories have pushed them out.
export function latestRows(c, { practice = '', keep = [], max = practice ? 3 : 4 } = {}) {
  const all = insightCards(c);
  const mine = all.filter((x) => !practice || x.practice === practice || (practice === 'dfs' && x.practice === 'pay' && x.typeLabel === KIND.newsletter[0]));
  const newest = mine.slice(0, max);
  return [...newest, ...pick(all, keep).filter((x) => !newest.includes(x))].map(storyRow);
}
const storyRow = ({ slug, title, href, kicker, dateLabel }) => ({ slug, title, href, kicker, dateLabel });
// The stories on a profile (Toch, 29 December 2026: "add latest insights from Tochukwu to the staff page - do this for
// all"): the person's own four newest, with a button to News and insights filtered by them. Someone who has not published
// yet keeps the heading over an empty list (Toch, same day), with a button to the whole page.
export function staffStories(c, p, max = 4) {
  const mine = insightCards(c).filter((x) => x.people.some((a) => a.slug === p.slug));
  return {
    latest: mine.slice(0, max).map(storyRow), latestTitle: `Latest insights from ${p.name.split(' ')[0]}`, latestAlways: true,
    ...(mine.length > 0 && { latestHref: `/insights/?staff=${p.slug}`, latestLabel: 'See all insights' }),
  };
}

const practiceTitle = (key) => (PRACTICES.find((x) => x.key === key) || PRACTICES[0]).title;

// The Experience page: every project as a line, with what its filters and search look at
export function experienceList(c) {
  const names = Object.fromEntries(c.people.map((p) => [p.slug, p.name]));
  const partners = partnerBySlug(c);
  return c.projects.map((p) => ({
    ...projectRow(p),
    practice: p.practice || 'pay', countries: p.countries || [], staff: (p.team || []).map((m) => m.person),
    words: [p.title, p.client, ...(p.clients || []).map((k) => partners[k]?.name), ...(p.countries || []), p.summary, p.challenge,
      ...(p.team || []).map((m) => names[m.person]), ...(p.workstreams || []), practiceTitle(p.practice)].filter(Boolean).join(' ').toLowerCase(),
  }));
}

// The names in its staff filter: everyone with a project there, in the order the team is listed everywhere
export const experienceStaff = (c) => staffOptions(c, (slug) => c.projects.some(onTeam(slug)));
// The same for News and insights: everyone with a story or a media mention
export const insightStaff = (c) => {
  const items = [...insightCards(c), ...mediaCards(c)];
  return staffOptions(c, (slug) => items.some((x) => x.people.some((p) => p.slug === slug)));
};
const staffOptions = (c, has) => c.people.filter((x) => has(x.slug)).map((x) => ({ value: x.slug, label: x.name }));

// A project page
export function projectPage(c, p) {
  const [, color, pattern] = PRACTICE[p.practice] || PRACTICE.pay;
  const people = Object.fromEntries(c.people.map((x) => [x.slug, x]));
  const partners = partnerBySlug(c);
  return {
    title: p.title, client: p.client || '', where: (p.countries || []).join(', '), years: p.years || '', summary: p.summary || '',
    challenge: p.challenge || '', scope: p.scope || [], outputs: p.outputs || [], ours: p.origin === 'dp', color, pattern,
    practiceTitle: practiceTitle(p.practice), practiceHref: `/experience/?practice=${p.practice || 'pay'}`,
    workstreams: (p.workstreams || []).map((w) => ({ name: w, href: `/experience/?ws=${encodeURIComponent(w)}` })),
    clients: (p.clients || []).map((k) => partners[k]).filter(Boolean).map((x) => ({ name: x.name, href: `/partners/${x.slug}/` })),
    team: (p.team || []).filter((m) => people[m.person]).map((m) => ({
      name: people[m.person].name, title: people[m.person].title, photo: people[m.person].photo, href: personHref(m.person), role: m.role || '',
    })),
  };
}

// "Related experience": the projects that share the most with this one (country and practice count double)
export function relatedProjects(c, p, max = 4) {
  const shared = (key, of = (x) => x) => (x) => {
    const mine = (p[key] || []).map(of);
    return (x[key] || []).map(of).filter((v) => mine.includes(v)).length;
  };
  const countries = shared('countries');
  const workstreams = shared('workstreams');
  const team = shared('team', (m) => m.person);
  const score = (x) => (x.practice === p.practice ? 2 : 0) + 2 * countries(x) + workstreams(x) + team(x);
  return c.projects.filter((x) => x.slug !== p.slug).map((x) => ({ x, score: score(x) }))
    .sort((a, b) => b.score - a.score).slice(0, max).map(({ x }) => projectRow(x));
}

function partnerBySlug(c) {
  const m = {};
  c.partners.forEach((p) => { if (p.slug) m[p.slug] = p; });
  return m;
}

// Experience entries linked to a client or partner, for its page
export function partnerEntries(c, slug) {
  const names = {};
  c.people.forEach((p) => { names[p.slug] = p.name; });
  return c.projects.filter((pr) => (pr.clients || []).indexOf(slug) > -1).map((pr) => {
    const [pl, pc, img] = PRACTICE[pr.practice] || PRACTICE.pay;
    return {
      slug: pr.slug, t: pr.title, c: pr.client || '', where: (pr.countries || []).join(', '), y: pr.years || '', s: pr.summary || '',
      team: (pr.team || []).map((m) => names[m.person]).filter(Boolean).join(', '), teamLabel: pr.origin === 'dp' ? 'Team' : 'Specialists',
      pl, pc, img, href: `/experience/${pr.slug}/`,
    };
  });
}

export function meetProps(c) {
  return {
    people: teamOf(c).map((p) => {
      const book = p.bookingUrl || '/contact/';
      return {
        k: p.slug, name: p.name, title: p.title, hub: p.hub, tz: p.timeZone, utc: p.utcLabel, photo: p.photo, href: personHref(p.slug),
        // "Copy email" on each card: their work address (first name at open-republic.co), as on the profile pages
        email: workEmail(p) || site(c).email || 'hello@open-republic.co',
        // "Talk to me about": the practices and workstreams ticked on their Sanity entry
        langs: p.languages || [], practices: p.practices || [], workstreams: p.workstreams || [], book, target: external(book) ? '_blank' : '_self',
      };
    }),
    introBookingUrl: site(c).introBookingUrl,
  };
}

const TINT = Object.fromEntries(PARTNER_GROUPS.map((g) => [g.key, g.tint]));
const badgeFs = (a) => (a.length <= 3 ? '18px' : a.length === 4 ? '15px' : '12.5px');
const stripFs = (a) => (a.length <= 3 ? '17px' : a.length === 4 ? '13px' : '11px');

// Clients and partners page: one card per organisation, in its group (Toch, 1 December 2026). Clients and partners are
// listed once at least one published experience entry is linked to them; Learning Network members are always listed,
// marked "Learning Network member". A member with no experience opens its network profile; one with experience opens its
// Clients and partners page, which links to the profile.
export function partnersProps(c) {
  return {
    groups: PARTNER_GROUPS.map((g) => ({ k: g.key, t: g.title, c: g.color, s: g.short })),
    partners: c.partners.map((p) => {
      const ln = isMember(p) && !!p.slug;
      return {
        k: p.slug || '', n: p.name, g: p.group, w: p.where || '', s: p.work || (ln ? p.line || '' : ''), a: p.short || '', fs: badgeFs(p.short || ''),
        tint: TINT[p.group] || '#E8F4FA', x: p.slug ? partnerEntries(c, p.slug) : [], ln,
        href: ln ? institutionHref(p.slug) : '', mhref: ln ? institutionHref(p.slug) : '',
      };
    }).filter((p) => p.x.length > 0 || p.ln),
  };
}

// Homepage strip: organisations with "Show in the homepage Clients and partners strip" ticked that are listed on the
// Clients and partners page (linked experience, or a Learning Network member), by their strip order
export function stripProps(c) {
  return c.partners.filter((p) => p.showOnHomepage && p.slug && (isMember(p) || partnerEntries(c, p.slug).length > 0))
    .sort((a, b) => (a.homeOrder || 99) - (b.homeOrder || 99) || (a.order ?? 99) - (b.order ?? 99))
    .map((p) => ({ n: p.name, a: p.short || '', tint: TINT[p.group] || '#FDEBDD', fs: stripFs(p.short || '') }));
}

export function mapProps(c) {
  const projectCounts = {};
  c.projects.forEach((p) => (p.countries || []).forEach((k) => { projectCounts[k] = (projectCounts[k] || 0) + 1; }));
  const teamCountries = [];
  (c.settings.extraCountries || []).concat(...teamOf(c).map((p) => p.countries || [])).forEach((k) => { if (teamCountries.indexOf(k) < 0) teamCountries.push(k); });
  return {
    projectCounts, teamCountries,
    hubs: c.hubs.map((h) => ({ city: h.city, country: h.country, lat: h.lat, lon: h.lon })),
    people: teamOf(c).map((p) => ({ name: p.name, hub: p.hub })),
  };
}

export const KIND = { news: ['News', 'News', 'Read more'], newsletter: ['Newsletter', 'Newsletters', 'Read the issue'], research: ['Research', 'Research', 'Read the research'], blog: ['Blog', 'Blog', 'Read the blog'], podcast: ['Podcast', 'Podcasts', 'Listen to the episode'], event: ['Event', 'Events', 'Find out more'] };
export const insightHref = (i) => `/insights/${i.slug}/`;

const PRACTICE_FULL = Object.fromEntries(PRACTICES.map((p) => [p.key, p.title]));
const longDate = (d) => (d ? new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '');
const joinNames = (xs) => (xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]);

// Insight cards for the Insights page (with its filters), the homepage and "More from Open Republic"
export function insightCards(c) {
  const names = Object.fromEntries(c.people.map((p) => [p.slug, p.name]));
  return [...c.insights].sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))).map((i) => {
    const k = KIND[i.kind] || KIND.news;
    const url = insightHref(i);
    const img = (i.image || '').startsWith('http') || (i.image || '').startsWith('/') ? i.image : `/images/patterns/${i.image || 'insight-field'}.svg`;
    const people = (i.authors || []).filter((s) => names[s]).map((s) => ({ slug: s, name: names[s] }));
    const photo = (i.image || '').startsWith('http');
    return {
      slug: i.slug, title: i.title, url, href: url, target: external(url) ? '_blank' : '_self', kicker: i.label ? `${k[0]} · ${i.label}` : k[0],
      photo, imageAlt: photo ? (i.imageAlt || '') : '', imageCredit: photo ? (i.imageCredit || '') : '', imageSource: photo && /^https:/.test(i.imageSource || '') ? i.imageSource : '',
      cta: i.cta || k[2], image: img, img, hero: i.hero || img, imagePosition: photo ? 'center' : (i.imagePosition || 'center'), pos: photo ? 'center' : (i.imagePosition || 'center'),
      filter: k[1], typeLabel: k[0],
      summary: i.summary || '', date: i.date || '', dateLabel: i.kind === 'event' ? (i.eventWhen || longDate(i.date)) : longDate(i.date),
      practice: i.practice || '', practiceLabel: PRACTICE_FULL[i.practice] || '', hasPractice: !!PRACTICE_FULL[i.practice],
      countries: i.countries || [], people, peopleNames: joinNames(people.map((p) => p.name)), hasPeople: people.length > 0,
      isMedia: false, notMedia: true, hasSummary: !!i.summary, outlet: '', logo: '', noLogo: true,
    };
  });
}

// Newsletter issues: the Insights of type Newsletter, matched to their newsletter by label (the newsletter's name)
// or, failing that, by practice, newest first. The edition line comes from the issue's first paragraph, which
// newsletter.py writes as "Issue 3, covering 7 to 13 December 2026." (or "Moving Money, November 2026." for a pilot).
const editionOf = (i, name) => {
  const first = ((i.body || [])[0]?.children || []).map((s) => s.text || '').join('').trim();
  let m = first.match(/^Issue (\d+), covering (.+?)\.?$/);
  if (m) return { issue: 'Issue ' + m[1], period: m[2] };
  m = first.match(/^(.+?), (.+?)\.?$/);
  if (m && m[1] === name) return { issue: 'Pilot issue', period: m[2] };
  return { issue: '', period: '' };
};
export function newsletterEditions(c) {
  const byName = Object.fromEntries(NEWSLETTERS.map((n) => [n.name, n.key]));
  const byPractice = Object.fromEntries(NEWSLETTERS.map((n) => [n.practiceKey, n.key]));
  const out = Object.fromEntries(NEWSLETTERS.map((n) => [n.key, []]));
  [...c.insights].filter((i) => i.kind === 'newsletter')
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || String(b.slug).localeCompare(String(a.slug)))
    .forEach((i) => {
      const key = byName[i.label] || byPractice[i.practice];
      if (!key) return;
      const n = NEWSLETTERS.find((x) => x.key === key);
      const ed = editionOf(i, n.name);
      out[key].push({
        slug: i.slug, title: i.title, summary: i.summary || '', date: i.date || '', dateLabel: longDate(i.date), url: insightHref(i),
        issue: ed.issue, period: ed.period, edition: [ed.issue, ed.period].filter(Boolean).join(' · '),
        newsletter: key, newsletterName: n.name, newsletterUrl: newsletterHref(key),
      });
    });
  return out;
}

// "Media mentions": newest first (undated last), the date as month and year
const monthYear = (d) => (/^\d{4}-\d{2}/.test(d || '') ? new Date(d.slice(0, 10) + 'T12:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : (d || ''));
const iso = (d) => (/^\d{4}-\d{2}/.test(d || '') ? d : '');
const byNewest = (a, b) => (!iso(a.date) ? 1 : !iso(b.date) ? -1 : String(b.date).localeCompare(String(a.date)));

// the strip on the homepage and About: the newest four
export function mentionsProps(c) {
  return [...(c.mentions || [])].sort(byNewest).slice(0, 4).map((m) => ({
    outlet: m.outlet || '', headline: m.headline || '', url: m.url || '#', logo: m.logo || '', date: monthYear(m.date),
  }));
}

// the "Media mentions" type on the News and insights page: every mention as a row in the list, opening the article in a new tab
export function mediaCards(c) {
  const names = Object.fromEntries(c.people.map((p) => [p.slug, p.name]));
  return [...(c.mentions || [])].sort(byNewest).map((m, n) => {
    const people = (m.people || []).filter((s) => names[s]).map((s) => ({ slug: s, name: names[s] }));
    return {
      slug: 'media-' + (n + 1), isMedia: true, notMedia: false, href: m.url || '#', target: '_blank', filter: 'Media mentions', typeLabel: 'Media mentions',
      kicker: 'Media mention · ' + (m.outlet || ''), title: m.headline || '', summary: m.summary || '', hasSummary: !!m.summary,
      outlet: m.outlet || '', logo: m.logo || '', noLogo: !m.logo, img: '', pos: 'center', cta: 'Read on ' + (m.outlet || 'the publication'),
      date: iso(m.date), dateLabel: monthYear(m.date),
      practice: m.practice || '', practiceLabel: PRACTICE_FULL[m.practice] || '', hasPractice: !!PRACTICE_FULL[m.practice],
      countries: m.countries || [], people, peopleNames: joinNames(people.map((p) => p.name)), hasPeople: people.length > 0,
    };
  });
}

// Practice pages: the practice lead's booking page (else the contact form, with them chosen) and email for "Copy email"
// ("Copy email" copies their work address, first name at open-republic.co; see workEmail above)
export function practiceLead(c, slug) {
  const p = c.people.find((x) => x.slug === slug) || {};
  return { slug, email: workEmail(p) || c.settings.email || 'hello@open-republic.co', book: p.bookingUrl || `/contact/?to=${slug}` };
}

// Careers: every application goes through Dover. A role links to its own Dover job posting, else to the
// Dover careers page in Website settings; with neither, it says "Applications open soon".
export function rolesProps(c) {
  const portal = (c.settings && c.settings.careersUrl) || '';
  return c.roles.map((r) => ({
    title: r.title, summary: r.summary || '', team: r.team || '', location: r.location || '', open: !!r.open,
    url: r.url || portal, cta: r.open ? 'Show us what you can do' : 'Apply',
  }));
}

// Contact form: "Who would you like to reach?" Name and role; the email address is looked up on the server.
export function recipients(c) {
  return teamOf(c).map((p) => ({ value: p.slug, label: `${p.name}, ${p.title}` }));
}

export function hubsList(c) {
  return c.hubs.map((h) => ({ city: h.city, country: h.country, address: h.city === HQ_CITY ? site(c).address.trim() : '' }));
}

// ---------------------------------------------------------------- Global South DPI Learning Network
// Members for /learning-network/members/: the institutions (Organisations ticked as network members), then the Senior Advisors
// (People with the role "Senior Advisor"). Each card opens a full profile.
export const institutionHref = (slug) => `/learning-network/members/${slug}/`;
export function membersProps(c) {
  return (c.institutions || []).filter((m) => m.slug).map((m) => ({
    k: 'institution', slug: m.slug, n: m.name, t: m.institutionType || 'Institution', w: m.country || '', s: m.line || '', pr: m.practices || [], href: institutionHref(m.slug),
  })).concat(advisorsOf(c).map((p) => ({
    k: 'advisor', slug: p.slug, n: p.name, t: 'Senior Advisor', w: p.basedIn || '', s: p.memberLine || '', pr: p.practices || [], href: personHref(p.slug),
  })));
}

// The website text as entered (any text is accepted); a link only when it looks like a web address
export function websiteHref(text) {
  const t = String(text || '').trim();
  if (/^https?:\/\/\S+$/i.test(t)) return t;
  if (/^[^\s@\/]+\.[^\s@]{2,}$/.test(t)) return 'https://' + t.replace(/^\/+/, '');
  return '';
}

// One institution's profile page
export function institutionProfile(c, m) {
  const projects = Object.fromEntries(c.projects.map((p) => [p.slug, p]));
  const cards = (m.projects || []).map((k) => projects[k]).filter(Boolean).map((p) => {
    const [pl, pc] = PRACTICE[p.practice] || PRACTICE.pay;
    return { t: p.title, kicker: [pl, placeLabel(p.countries)].filter(Boolean).join(' · '), s: p.summary || '', c: pc, href: `/experience/${p.slug}/` };
  });
  return {
    slug: m.slug, n: m.name, t: m.institutionType || 'Institution', w: m.country || '', since: monthYear(m.since), s: m.line || '',
    web: websiteHref(m.website), about: m.about || [], pr: m.practices || [], ws: m.workstreams || [], topics: m.topics || [], fm: m.formats || [],
    contact: m.contact || {}, showContact: !!m.showContact, showDetails: !!(m.showContact && m.showContactDetails),
    projects: cards, contrib: m.contributions || [],
    // also a client or partner with linked experience: "Our experience with them" opens its Clients and partners page
    expHref: partnerEntries(c, m.slug).length > 0 ? `/partners/${m.slug}/` : '',
  };
}
