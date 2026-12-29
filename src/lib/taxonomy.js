// Fixed lists shared by the website and the Sanity Studio (editors pick from these).
export const PARTNER_GROUPS = [
  {
    "key": "cb",
    "title": "Central banks and regulators",
    "short": "Central banks and regulators",
    "color": "#1A97D4",
    "tint": "#E3F1FA"
  },
  {
    "key": "gov",
    "title": "Governments and regional bodies",
    "short": "Governments and regional bodies",
    "color": "#4EC2C2",
    "tint": "#E2F5F5"
  },
  {
    "key": "fin",
    "title": "Payment system operators, financial sector and industry",
    "short": "Operators and financial sector",
    "color": "#5FBF86",
    "tint": "#E5F5EC"
  },
  {
    "key": "dev",
    "title": "Development partners and foundations",
    "short": "Development partners",
    "color": "#F7C941",
    "tint": "#FDF4D7"
  }
];

export const PRACTICES = [
  // One practice, 'pay', until Toch split it on 29 December 2026
  { key: 'pay', title: 'Payments and transaction banking' },
  { key: 'dfs', title: 'Digital financial services' },
  { key: 'egov', title: 'Digital government' },
  { key: 'id', title: 'Identity' },
  { key: 'oe', title: 'Open Economy' },
];

// People's practices ("Talk to me about" on the meetings page): the five practices plus presidential delivery
export const PERSON_PRACTICES = PRACTICES.concat([{ key: 'pd', title: 'Presidential delivery' }]);

export const WORKSTREAMS = ['Strategy', 'Policy', 'Programme management', 'Inclusion', 'Impact measurement', 'Research and insight', 'AI'];

export const INSIGHT_KINDS = [
  { key: 'news', title: 'News' },
  { key: 'newsletter', title: 'Newsletter' },
  { key: 'research', title: 'Research' },
  { key: 'blog', title: 'Blog' },
  { key: 'podcast', title: 'Podcast' },
  { key: 'event', title: 'Event' },
];

// Brand patterns used as card images when an insight has no picture of its own.
export const PATTERN_CHOICES = ['insight-field', 'insight-strip', 'insight-zigzag', 'hubs-field'];
export const PATTERNS = PATTERN_CHOICES.map((p) => `/images/patterns/${p}.svg`);
