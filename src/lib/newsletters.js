// The four weekly newsletters. Moving Money belongs to Payments and transaction banking and also covers digital financial
// services (fintech, mobile money), which has no newsletter of its own; the other three practices have one each. Used by the newsletter sign-up (footer, Insights page and the
// newsletters pages), the newsletters hub at /insights/newsletters/ and each newsletter's page.
// The keys must match NEWSLETTERS in netlify/lib/brevo.mjs, which maps each one to its Brevo list.
// tagline, scope and topics follow the weekly newsletter tasks and newsletter.py (the email renderer), so the
// website describes each newsletter the way the emails do.
// events: what the Events part says on the newsletter's own page.
// day: each newsletter goes out on its own day, so readers hear from us every day from Monday to Thursday
// (Toch, 18 December 2026; until then all four went out on Mondays). The weekly newsletter tasks run on the same days.
export const NEWSLETTERS = [
  {
    key: 'moving-money', day: 'Monday', team: 'payments specialists', field: 'payments and digital financial services', topic: 'Payments and transaction banking', name: 'Moving Money', practice: 'Payments and transaction banking', practiceKey: 'pay',
    practiceHref: '/what-we-do/payments-and-transaction-banking/', colour: '#1A97D4', pattern: '/images/patterns/insight-strip.svg',
    tagline: 'Payments in Africa, every week',
    scope: 'Payment systems, payment regulation, national payment strategies, fintech, cards, mobile money, remittances, cross-border payments and digital currencies, with the global moves that set the direction for Africa.',
    events: 'Upcoming global events in payments.',
    topics: ['Payment infrastructure and regulation', 'Fintech', 'Cards', 'Acquiring and point of sale', 'Mobile money', 'Remittances', 'Digital currencies'],
  },
  {
    key: 'identity-this-week', day: 'Tuesday', team: 'digital identity specialists', field: 'digital identity', topic: 'Identity', name: 'Identity This Week', practice: 'Identity', practiceKey: 'id',
    practiceHref: '/what-we-do/identity/', colour: '#5FBF86', pattern: '/images/patterns/hubs-field.svg',
    tagline: 'Digital identity in Africa, every week',
    scope: 'Foundational ID and civil registration, digital ID and credentials, electronic know your customer (eKYC) and authentication, biometrics, and the data protection rules that govern them, with the global moves that set the direction for Africa.',
    events: 'Upcoming global events in digital identity.',
    topics: ['Foundational ID and civil registration', 'Digital ID and credentials', 'eKYC and authentication', 'Biometrics and identity technology', 'Data protection and privacy'],
  },
  {
    key: 'digital-citizen', day: 'Wednesday', team: 'digital government specialists', field: 'digital government', topic: 'Digital government', name: 'Digital Citizen', practice: 'Digital government', practiceKey: 'egov',
    practiceHref: '/what-we-do/digital-government/', colour: '#4EC2C2', pattern: '/images/patterns/insight-field.svg',
    tagline: 'Digital government in Africa, every week',
    scope: 'Digital government strategies and laws, digital public infrastructure and data exchange, online public services, government payments and revenue collection, and the cybersecurity and data governance of government systems.',
    events: 'Upcoming global events in digital government.',
    topics: ['Digital government strategy and policy', 'Digital public infrastructure and data exchange', 'Online public services', 'Government payments and revenue', 'Cybersecurity and data governance'],
  },
  {
    key: 'open-economy', day: 'Thursday', team: 'open finance and data-sharing specialists', field: 'open banking, open finance or data sharing', topic: 'Open Economy', name: 'Open Economy', practice: 'Open Economy', practiceKey: 'oe',
    practiceHref: '/what-we-do/open-economy/', colour: '#F7C941', pattern: '/images/patterns/insight-zigzag.svg',
    tagline: 'Open banking, open finance and data sharing in Africa, every week',
    scope: 'Open banking, open finance, open data and data sharing, application programming interfaces (APIs), platforms and interoperability, and the policy behind them, from African regulators first and from the markets they learn from.',
    events: 'Upcoming global events in open banking, open finance and data sharing.',
    topics: ['Open banking', 'Open finance', 'Open data and data sharing', 'APIs, platforms and interoperability', 'Policy and regulation'],
  },
];

// What every edition holds, in the order the emails show it (newsletter.py)
export const EDITION_PARTS = [
  ['The story this week', 'One development, chosen for what it means for Africa, in three short paragraphs: what happened, why it matters and what it changes for the ecosystem.'],
  ["News", "The week's most significant developments, grouped by topic, each linked to its source."],
  ["What we're working on", 'Updates from our own projects in the practice, when there is something to share.'],
  ['Events', "Upcoming global events in each newsletter's sector."],
];
// The same list on one newsletter's own page, where Events names its sector (Toch, 26 December 2026)
export const editionParts = (n) => EDITION_PARTS.map(([name, text]) => [name, name === 'Events' ? n.events : text]);

export const newsletterHref = (key) => `/insights/newsletters/${key}/`;

// "Moving Money", "Moving Money and Open Economy", "Moving Money, Digital Citizen and Open Economy"
export const joinNames = (keys) => {
  const names = NEWSLETTERS.filter((n) => keys.indexOf(n.key) > -1).map((n) => n.name);
  if (names.length < 2) return names.join('');
  return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
};

