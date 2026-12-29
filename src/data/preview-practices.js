// Preview only: the practice each project and person gets when the split is published in Sanity.
// This file and its two lines in lib/content.js are removed at release.
const DFS = [
  'access-bank-sa-strategy',
  'adfi-mel',
  'afawa-baseline',
  'afc-agri-finance-models',
  'afd-bank-of-kigali-evaluation',
  'bank-of-agriculture',
  'benin-sme-green-finance',
  'bii-financial-institutions-evaluation',
  'botswana-ndb-transformation',
  'cgap-rural-agents',
  'ci-gender-norms',
  'etranzact-product-lifecycle',
  'family-bank-expansion',
  'fawfin-women-financial-inclusion',
  'finmark-cross-border-traders',
  'firstbank-cx-ai-platform',
  'firstrand-growth-occupations',
  'fsd-africa-arsp-evaluation',
  'gates-african-entrepreneurship',
  'graca-machel-women-led-business',
  'ihuzo-ecommerce-evaluation',
  'kenya-shared-agent-network',
  'kfw-women-entrepreneurs-finance',
  'king-price-insurance-sizing',
  'mozambique-nfis-2',
  'mtn-nigeria-it-strategy',
  'namibia-sustainable-finance',
  'national-bank-of-kenya-channels',
  'ninety-one-capital-gains',
  'rwanda-fintech-joint-oversight',
  'rwanda-savings-groups',
  'scale2save-evaluation',
  'tugende-marketing',
  'uganda-nfis-2',
  'union-bank-disruption',
  'united-capital-cx-strategy',
  'warehouse-receipt-financing'
];
const PEOPLE = {
  "tochukwu-egesi": [
    "egov",
    "pay",
    "dfs",
    "pd"
  ],
  "judith-mwangoe": [
    "pay",
    "dfs",
    "egov"
  ],
  "betty-chiwayu": [
    "pay",
    "dfs"
  ],
  "alexandra-essirard": [
    "pay",
    "dfs",
    "oe"
  ],
  "monica-fluke": [
    "oe",
    "pay",
    "dfs"
  ],
  "chinonso-ezebuiro": [
    "dfs",
    "pay"
  ]
};
export function previewPractices(c) {
  for (const p of c.projects) if (DFS.includes(p.slug)) p.practice = 'dfs';
  for (const p of c.people) if (PEOPLE[p.slug]) p.practices = PEOPLE[p.slug];
}
