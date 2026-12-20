// Policy Atlas: the Experts page (Toch, 20 December 2026: "show the consultants and senior advisors that we have in
// their market ... the photo, the name, and the role of the expert"). It lists the Open Republic team and the Senior
// Advisors from the website's People, by the country each is in: a team member's hub country, a Senior Advisor's
// "Country they are based in". Only what the website's People page already shows publicly goes out (name, role, photo,
// country, profile page); never a CV, an email address or a booking link.
import { COUNTRY_LIST } from '../../src/lib/country-list.js';
import { SUBREGIONS } from '../../src/lib/atlas/taxonomy.js';

// The website picks countries from the map's list (Natural Earth names); a few differ from the portal's list
const ALIASES = { Congo: 'CG', 'Dem. Rep. Congo': 'CD', 'Eq. Guinea': 'GQ', 'São Tomé and Principe': 'ST', 'Ivory Coast': 'CI', eSwatini: 'SZ', 'S. Sudan': 'SS', 'Central African Rep.': 'CF', Turkey: 'TR' };
const BY_NAME = Object.fromEntries(COUNTRY_LIST.map(([code, name]) => [name.toLowerCase(), code]));
export const countryCode = (name) => (name ? ALIASES[name] || BY_NAME[String(name).toLowerCase()] || '' : '');
const subregionOf = (code) => (SUBREGIONS.find(([, , list]) => list.includes(code)) || [''])[0];

export const EXPERTS_QUERY = `*[_type == "person" && !(_id in path("drafts.**")) && defined(slug.current)] | order(order asc, name asc) {
  "slug": slug.current, name, firstName, kind, title, basedIn, "hubCountry": hub->country, "city": hub->city,
  "photo": photo.asset->url, "hotspot": photo.hotspot
}`;

const crop = (url, h) => {
  if (!url) return '';
  if (!/^https:\/\/cdn\.sanity\.io\//.test(url)) return url; // only Sanity's image CDN takes size settings
  const fp = h && typeof h.x === 'number' ? `&crop=focalpoint&fp-x=${h.x.toFixed(3)}&fp-y=${h.y.toFixed(3)}` : '';
  return `${url}?w=320&h=320&fit=crop${fp}&auto=format`;
};

export function expertOf(p) {
  const advisor = p.kind === 'advisor';
  const country = advisor ? p.basedIn || '' : p.hubCountry || '';
  const code = countryCode(country);
  return {
    slug: p.slug, name: p.name, firstName: p.firstName && !/[[\]]/.test(p.firstName) ? p.firstName : String(p.name || '').split(' ')[0], title: p.title || (advisor ? 'Senior Advisor' : ''),
    kind: advisor ? 'advisor' : 'team', country, code, city: advisor ? '' : p.city || '', subregion: subregionOf(code),
    photo: crop(p.photo, p.hotspot),
  };
}

// The website's People change rarely: keep them for ten minutes
let cache = { at: 0, list: null };
export async function loadExperts(db, now = Date.now()) {
  if (cache.list && now - cache.at < 10 * 60 * 1000) return cache.list;
  const people = await db.website(EXPERTS_QUERY);
  cache = { at: now, list: (people || []).map(expertOf).filter((e) => e.name) };
  return cache.list;
}
export const clearExperts = () => { cache = { at: 0, list: null }; };

// Only the experts based in one of the client's own countries (Toch, 20 December 2026: "we only want to show those
// whose country indicates the country or the countries of the association or the client"). The team, viewing the
// portal as no client, sees everyone.
export function expertsFor(list, countries = null) {
  if (!countries) return list.map((e) => ({ ...e, where: 'market' }));
  const mine = new Set(countries);
  return list.filter((e) => mine.has(e.code)).map((e) => ({ ...e, where: 'market' }));
}
