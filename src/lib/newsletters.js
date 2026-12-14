// The four weekly newsletters, one per practice. Used by the newsletter sign-up (footer, Insights page and the
// newsletters pages), the newsletters hub at /insights/newsletters/ and each newsletter's page.
// The keys must match NEWSLETTERS in netlify/lib/brevo.mjs, which maps each one to its Brevo list.
// tagline, scope and topics follow the weekly newsletter tasks and newsletter.py (the email renderer), so the
// website describes each newsletter the way the emails do.
export const NEWSLETTERS = [
  {
    key: 'moving-money', team: 'payments specialists', name: 'Moving Money', practice: 'Payments and digital financial services', practiceKey: 'pay',
    practiceHref: '/what-we-do/payments-and-digital-financial-services/', colour: '#1A97D4', pattern: '/images/patterns/insight-strip.svg',
    tagline: 'Payments in Africa, every week',
    scope: 'Instant payment systems and switches, payment regulation and national payment strategies, fintech, cards and acquiring, mobile money, remittances and cross-border payments, and digital currencies, with the global moves that set the direction for Africa.',
    topics: ['Payment infrastructure and regulation', 'Fintech', 'Cards', 'Acquiring and point of sale', 'Mobile money', 'Remittances', 'Digital currencies'],
  },
  {
    key: 'identity-this-week', team: 'digital identity specialists', name: 'Identity This Week', practice: 'Identity', practiceKey: 'id',
    practiceHref: '/what-we-do/identity/', colour: '#5FBF86', pattern: '/images/patterns/hubs-field.svg',
    tagline: 'Digital identity in Africa, every week',
    scope: 'Foundational ID and civil registration, digital ID and credentials, electronic know your customer (eKYC) and authentication, biometrics, and the data protection rules that govern them, with the global moves that set the direction for Africa.',
    topics: ['Foundational ID and civil registration', 'Digital ID and credentials', 'eKYC and authentication', 'Biometrics and identity technology', 'Data protection and privacy'],
  },
  {
    key: 'digital-citizen', team: 'digital government specialists', name: 'Digital Citizen', practice: 'E-government services', practiceKey: 'egov',
    practiceHref: '/what-we-do/e-government-services/', colour: '#4EC2C2', pattern: '/images/patterns/insight-field.svg',
    tagline: 'Digital government in Africa, every week',
    scope: 'Digital government strategies and laws, digital public infrastructure and data exchange, online public services, government payments and revenue collection, and the cybersecurity and data governance of government systems.',
    topics: ['Digital government strategy and policy', 'Digital public infrastructure and data exchange', 'Online public services', 'Government payments and revenue', 'Cybersecurity and data governance'],
  },
  {
    key: 'open-economy', team: 'open finance and data-sharing specialists', name: 'Open Economy', practice: 'Open Economy', practiceKey: 'oe',
    practiceHref: '/what-we-do/open-economy/', colour: '#F7C941', pattern: '/images/patterns/insight-zigzag.svg',
    tagline: 'Open banking, open finance and data sharing in Africa, every week',
    scope: 'Open banking, open finance, open data and data sharing, application programming interfaces (APIs), platforms and interoperability, and the policy behind them, from African regulators first and from the markets they learn from.',
    topics: ['Open banking', 'Open finance', 'Open data and data sharing', 'APIs, platforms and interoperability', 'Policy and regulation'],
  },
];

// What every edition holds, in the order the emails show it (newsletter.py)
export const EDITION_PARTS = [
  ['The story this week', 'One development, chosen for what it means for Africa, in three short paragraphs: what happened, why it matters and what it changes for the ecosystem.'],
  ["This week's news", "The week's most significant developments, grouped by topic, each linked to its source."],
  ["What we're working on", 'Updates from our own projects in the practice, when there is something to share.'],
  ['Events', 'Upcoming events focused on Africa or open to African participants, with our own events marked.'],
];

export const newsletterHref = (key) => `/insights/newsletters/${key}/`;

// "Moving Money", "Moving Money and Open Economy", "Moving Money, Digital Citizen and Open Economy"
export const joinNames = (keys) => {
  const names = NEWSLETTERS.filter((n) => keys.indexOf(n.key) > -1).map((n) => n.name);
  if (names.length < 2) return names.join('');
  return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
};

// "Work with us": the calls to action at the end of every newsletter issue, the same five as in the emails
// (OFFERS and RETAINER in newsletter.py; keep the wording in step). {team} is the newsletter's specialists.
export const NEWSLETTER_RETAINER = {
  kicker: 'Policy Retainer · Free to start',
  title: 'Know what policymakers are doing in your markets, every week',
  text: 'This newsletter covers the whole continent. Our Policy Retainer is built around you: every Monday we email you the policy activity in the countries and policy areas you choose. Free for up to two countries; our paid plans add every country in your subregion, deep dives, the Policy Atlas portal and meetings with policymakers.',
  button: 'Start free policy tracking', href: '/what-we-do/policy-retainer/?plan=tracker#sign-up',
};
export const NEWSLETTER_OFFERS = [
  { title: 'Talk to our specialists', text: 'Have a question about this week\'s news, or a project of your own? Book a call with our {team}.', cta: 'Schedule a meeting', href: '/schedule-a-meeting/' },
  { title: 'Join the Global South DPI Learning Network', text: 'Central banks, regulators, identity agencies, switch operators and data protection authorities: share what you have built with peers on our projects, paid up to US$5,000 per assignment.', cta: 'Register your institution', href: '/learning-network/register/' },
  { title: 'Become a Senior Advisor', text: 'Retired or in work, with experience in payments, identity, digital government or data sharing? Join our project teams on short assignments, at US$500 a day.', cta: 'Apply as a Senior Advisor', href: '/careers/#senior-bench' },
  { title: 'Work at Open Republic', text: 'We hire specialists, young professionals and business services staff, wherever they are. Exceptional and not sure where you fit? Send us an open application.', cta: 'See open roles', href: '/careers/' },
];
