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
import { PARTNER_GROUPS, PATTERNS } from './taxonomy.js';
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
    practices, workstreams, expertise, intro, "bio": bio, education, countries, order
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
    "slug": slug.current, title, kind, label, date, "imageUrl": image.asset->url, "hotspot": image.hotspot, pattern, featured,
    imagePosition, cta, externalUrl, "file": file.asset->url, summary, "authors": authors[]->slug.current, keyPoints, practice, countries,
    "body": body[]{ ..., _type == "figure" => { ..., "url": asset->url } },
    episode, duration, "audio": audio.asset->url, guests[]{ name, role }, listenLinks[]{ label, url }, eventDate, eventWhen, eventTime, eventWhere, eventFormat
  },
  "roles": *[_type == "role" && !(_id in path("drafts.**"))] | order(order asc) { title, summary, team, location, url, open, order },
  "mentions": *[_type == "mediaMention" && !(_id in path("drafts.**")) && show != false] | order(date desc) {
    outlet, headline, url, date, summary, practice, countries, "people": people[]->slug.current, "logo": logo.asset->url
  },
  "settings": *[_type == "siteSettings"][0] { launchWelcome, email, linkedin, projectsEmail, phone, phoneWhatsApp, introBookingUrl, careersUrl, extraCountries, insightsHeading, insightsIntro }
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
        // Card picture (16:9) and page band, cropped around the hotspot set in Sanity; without a picture, the brand pattern
        image: i.imageUrl ? sanityCrop(i.imageUrl, i.hotspot, 960, 540) : (i.pattern || 'insight-field'),
        banner: i.imageUrl ? sanityCrop(i.imageUrl, i.hotspot, 1920, 440) : '',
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

export function site(c) {
  return {
    launchWelcome: c.settings.launchWelcome !== false,
    email: c.settings.email || 'hello@open-republic.co', linkedin: c.settings.linkedin || '', introBookingUrl: c.settings.introBookingUrl || '',
    projectsEmail: c.settings.projectsEmail || 'bdu@open-republic.co', phone: c.settings.phone || '', phoneWhatsApp: c.settings.phoneWhatsApp !== false,
    insightsHeading: c.settings.insightsHeading || 'The latest from Open Republic',
    insightsIntro: c.settings.insightsIntro || 'News, newsletters, research, blogs, events and podcast conversations from our work across emerging markets.',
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

export function personProfile(c, p) {
  const book = p.bookingUrl || '/contact/';
  return {
    name: p.name, first: p.firstName || p.name.split(' ')[0], title: p.title, photo: p.photo, linkedin: p.linkedin || '',
    // Senior Advisors: no "Copy email" (empty address) and no "Schedule a meeting" (team: false)
    email: p.kind === 'advisor' ? '' : (workEmail(p) || c.settings.email || 'hello@open-republic.co'), location: p.kind === 'advisor' ? (p.basedIn || '') : p.hub,
    network: p.kind === 'advisor', team: p.kind !== 'advisor', langs: p.languagesText || (p.languages || []).join(', '), intro: p.intro || '', bio: p.bio || [],
    tags: p.expertise || [], edu: p.education || [],
    highlights: experienceHighlights(c, p.slug),
    hasHighlights: experienceHighlights(c, p.slug).length > 0,
    book, bookTarget: external(book) ? '_blank' : '_self',
  };
}

// "Experience highlights" on a profile: the projects where this person is on the team and marked
// "Show in their Experience highlights", in the Projects page order, each linking to its project page.
const PRACTICE_LABEL = { pay: 'Payments and DFS', egov: 'E-government services', id: 'Identity', oe: 'Open Economy' };
function placeLabel(countries = []) {
  const n = countries.length;
  if (n === 0) return '';
  if (n === 1) return countries[0];
  if (n <= 3) return countries.slice(0, -1).join(', ') + ' and ' + countries[n - 1];
  return `${n} countries`;
}
export function experienceHighlights(c, slug) {
  return c.projects
    .filter((pr) => (pr.team || []).some((m) => m.person === slug && m.highlight))
    .map((pr, i) => {
      const m = pr.team.find((t) => t.person === slug) || {};
      const first = (pr.workstreams || [])[0] || PRACTICE_LABEL[pr.practice] || '';
      return {
        kicker: [first, placeLabel(pr.countries)].filter(Boolean).join(' · '),
        title: pr.title, summary: pr.summary || '', role: m.role || '',
        img: PATTERNS[i % PATTERNS.length], url: `/experience/${pr.slug}/`,
      };
    });
}

export function projectsProps(c) {
  const people = {};
  c.people.forEach((p) => { people[p.slug] = { name: p.name, title: p.title, photo: p.photo, href: personHref(p.slug) }; });
  const projects = c.projects.map((p) => ({
    slug: p.slug, origin: p.origin || 'earlier', pr: p.practice || 'pay', t: p.title, c: p.client || '', countries: p.countries || [],
    y: p.years || '', ws: p.workstreams || [], team: (p.team || []).filter((m) => m.person).map((m) => [m.person, m.role || '']),
    s: p.summary || '', ctx: p.challenge || '', did: p.scope || [], out: p.outputs || [],
    cl: (p.clients || []).map((k) => partnerBySlug(c)[k]).filter(Boolean).map((x) => ({ s: x.slug, n: x.name })),
  }));
  return { people, projects };
}

function partnerBySlug(c) {
  const m = {};
  c.partners.forEach((p) => { if (p.slug) m[p.slug] = p; });
  return m;
}

// Practice label, colour and pattern, as on the Experience page
const PRACTICE = {
  pay: ['Payments and DFS', '#1A97D4', '/images/patterns/insight-strip.svg'],
  egov: ['E-government services', '#4EC2C2', '/images/patterns/insight-field.svg'],
  id: ['Identity', '#5FBF86', '/images/patterns/hubs-field.svg'],
  oe: ['Open Economy', '#F7C941', '/images/patterns/insight-zigzag.svg'],
};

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

const PRACTICE_FULL = { pay: 'Payments and digital financial services', egov: 'E-government services', id: 'Identity', oe: 'Open Economy' };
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
      cta: i.cta || k[2], image: img, img, banner: i.banner || img, imagePosition: photo ? 'center' : (i.imagePosition || 'center'), pos: photo ? 'center' : (i.imagePosition || 'center'),
      filter: k[1], typeLabel: k[0], featured: !!i.featured,
      summary: i.summary || '', date: i.date || '', dateLabel: i.kind === 'event' ? (i.eventWhen || longDate(i.date)) : longDate(i.date),
      practice: i.practice || '', practiceLabel: PRACTICE_FULL[i.practice] || '', hasPractice: !!PRACTICE_FULL[i.practice],
      countries: i.countries || [], people, peopleNames: joinNames(people.map((p) => p.name)), hasPeople: people.length > 0,
      isMedia: false, notMedia: true, hasSummary: !!i.summary, outlet: '', logo: '', noLogo: true,
    };
  });
}

// The Featured column of the Experience and Insights menus in the header: the first two projects in the Experience
// order set in Sanity, and the two newest insights. Both follow the content, so the menus never go stale.
export function menuFeatures(c) {
  const projects = [...c.projects]
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
    .slice(0, 2)
    .map((pr) => ({
      title: pr.title, href: `/experience/${pr.slug}/`,
      kicker: [(pr.workstreams || [])[0] || PRACTICE_LABEL[pr.practice] || '', placeLabel(pr.countries)].filter(Boolean).join(' · '),
    }));
  const insights = insightCards(c).slice(0, 2).map((i) => ({
    title: i.title, href: i.url, external: i.target === '_blank',
    kicker: [i.typeLabel, i.dateLabel].filter(Boolean).join(' · '),
  }));
  return { projects, insights };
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

// the "Media mentions" tab on the Insights page: every mention as a card in the list, opening the article in a new tab
export function mediaCards(c) {
  const names = Object.fromEntries(c.people.map((p) => [p.slug, p.name]));
  return [...(c.mentions || [])].sort(byNewest).map((m, n) => {
    const people = (m.people || []).filter((s) => names[s]).map((s) => ({ slug: s, name: names[s] }));
    return {
      slug: 'media-' + (n + 1), isMedia: true, notMedia: false, href: m.url || '#', target: '_blank', filter: 'Media mentions', typeLabel: 'Media mentions',
      kicker: 'Media mention · ' + (m.outlet || ''), title: m.headline || '', summary: m.summary || '', hasSummary: !!m.summary,
      outlet: m.outlet || '', logo: m.logo || '', noLogo: !m.logo, img: '', pos: 'center', cta: 'Read on ' + (m.outlet || 'the publication'),
      date: iso(m.date), dateLabel: monthYear(m.date), featured: false,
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

// Careers: every application goes through Zoho Recruit. A role links to its own Zoho Recruit job page, else to the
// careers portal in Website settings; with neither, it says "Applications open soon".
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
  return c.hubs.map((h) => ({ city: h.city, country: h.country }));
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
