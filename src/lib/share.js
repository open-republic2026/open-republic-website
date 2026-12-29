// Share cards (Toch, 17 December 2026): the picture WhatsApp, LinkedIn, X, Slack and email apps show when a link to
// the site is shared. The cards are made by scripts/share-cards/make.py and live in public/images/og/. A page can pass
// its own picture to Base (a newsletter edition passes its photo); otherwise the first match below is used, most
// specific first, then the home card.
const EXACT = {
  '/': 'home',
  '/about/': 'about',
  '/how-we-work/': 'how-we-work',
  '/careers/': 'careers',
  '/contact/': 'contact',
  '/schedule-a-meeting/': 'schedule-a-meeting',
  '/insights/newsletters/': 'newsletters',
  '/learning-network/register/': 'network-register',
  '/learning-network/invitation-letter/': 'network-letter',
  '/what-we-do/': 'expertise',
};
const PREFIX = [
  ['/insights/newsletters/moving-money/', 'newsletter-moving-money'],
  ['/insights/newsletters/identity-this-week/', 'newsletter-identity-this-week'],
  ['/insights/newsletters/digital-citizen/', 'newsletter-digital-citizen'],
  ['/insights/newsletters/open-economy/', 'newsletter-open-economy'],
  ['/insights/', 'insights'],
  ['/people/', 'people'],
  ['/experience/', 'experience'],
  ['/partners/', 'partners'],
  ['/learning-network/members/', 'network-members'],
  ['/learning-network/', 'learning-network'],
  ['/what-we-do/payments-and-transaction-banking/', 'payments-and-transaction-banking'],
  ['/what-we-do/digital-financial-services/', 'digital-financial-services'],
  ['/what-we-do/digital-government/', 'digital-government'],
  ['/what-we-do/identity/', 'identity'],
  ['/what-we-do/open-economy/', 'open-economy'],
  ['/what-we-do/strategy-co-pilot/', 'strategy-co-pilot'],
  ['/what-we-do/strategy/', 'strategy'],
  ['/what-we-do/corporate-policy-support/', 'corporate-policy-support'],
  ['/what-we-do/policy-desk/', 'policy-desk'],
  ['/what-we-do/policy/', 'policy'],
  ['/what-we-do/programme-management/', 'programme-management'],
  ['/what-we-do/inclusion/', 'inclusion'],
  ['/what-we-do/impact-measurement/', 'impact-measurement'],
  ['/what-we-do/research-and-insight/', 'research-and-insight'],
  ['/what-we-do/ai/', 'ai'],
  ['/what-we-do/presidential-delivery/', 'presidential-delivery'],
];

export function shareCard(path) {
  const p = path.endsWith('/') ? path : `${path}/`;
  const name = EXACT[p] || (PREFIX.find(([start]) => p.startsWith(start)) || [])[1] || 'home';
  return `/images/og/${name}.png`;
}

export const newsletterCard = (key) => `/images/og/newsletter-${key}.png`;
