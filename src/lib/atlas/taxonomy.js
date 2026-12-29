// Policy Atlas: the lists every part of the portal shares (the Studio, the portal pages and the API).
// Policy Atlas is Open Republic's online policy portal (named 14 December 2026). Companies on Corporate Policy Support
// and associations on the Association Policy Desk sign up themselves, say what their organisation does, pick the topics, countries
// and regional bodies they want to follow, and Policy Atlas does the rest: the policy matters in their markets, the
// news on them, the events policymakers attend, and flags for what could matter to them.
// Toch, 20 December 2026: Policy Atlas is free for companies (the Policy Tracker plan, one country) and for associations
// (free policy tracking, one country). Policy Advisory adds deep dives, Policy Engagement adds engagement, and the
// Association Policy Desk retainer includes 12 policy responses and two deep dives (US$5,000 a policy response without it).
// Toch, 20 December 2026: Policy Advisory includes 6 deep dives a year and Policy Engagement 8; the portal counts
// them as "1 of 6" and "1 of 8" over the plan year.
// Say "continuous tracking", never "weekly", for Policy Atlas (Toch, 17 December 2026); the one exception is the paid
// "weekly policy report", Toch's own name for it (20 December 2026). Say "association", not
// "fintech association" (Toch, 20 December 2026).
// What Policy Atlas follows is a "policy matter": a law, regulation, strategy, consultation or decision, followed
// through its stages (internally the Sanity type is still "atlasIssue", from before the name changed on 20 December).
import { COUNTRY_LIST } from '../country-list.js';

// The broad policy areas. The first eleven are the areas on the Corporate Policy Support page. Payments and digital
// financial services were one area until 29 December 2026, when Toch split the practice of that name in two.
export const AREAS = [
  ['payments', 'Payments and transaction banking'],
  ['dfs', 'Digital financial services'],
  ['open-finance', 'Open banking and open finance'],
  ['data-sharing', 'Open data and data sharing'],
  ['identity', 'Digital identity'],
  ['data-protection', 'Data protection and privacy'],
  ['egov', 'Digital government'],
  ['virtual-assets', 'Virtual assets and digital currencies'],
  ['cross-border', 'Cross-border payments and remittances'],
  ['licensing', 'Licensing and market entry'],
  ['consumer-protection', 'Consumer protection'],
  ['cybersecurity', 'Cybersecurity and fraud'],
  ['lending', 'Digital credit and lending'],
  ['aml', 'Anti-money laundering and KYC'],
  ['competition', 'Competition and market structure'],
  ['tax', 'Taxes on digital services and transactions'],
  ['inclusion', 'Financial inclusion'],
  ['insurance-investment', 'Digital insurance and investment'],
  ['digital-economy', 'Digital economy, AI and digital trade'],
  ['innovation', 'Innovation, sandboxes and fintech strategy'],
];

// The topics clients pick from, each under one area. As broad as possible (Toch, 20 December 2026), so that a client
// can say exactly which parts of payments, or of the open economy, they work in, and add more later.
export const TOPICS = [
  ['nps-law', 'National payment system laws and strategies', 'payments'],
  ['instant-payments', 'Instant and fast payment systems', 'payments'],
  ['interoperability', 'Interoperability between banks, wallets and mobile money', 'payments'],
  ['cards', 'Card payments and card schemes', 'payments'],
  ['merchant-payments', 'Merchant payments and QR codes', 'payments'],
  ['online-payments', 'Online payments, payment facilitators and offshore merchants', 'payments'],
  ['switches', 'National switches and payment infrastructure', 'payments'],
  ['settlement', 'Settlement, RTGS and access to payment systems', 'payments'],
  ['fees', 'Fees, charges and interchange', 'payments'],
  ['cash-policy', 'Cash limits, cheques and cash-lite policy', 'payments'],
  ['mobile-money', 'Mobile money and e-money', 'dfs'],
  ['agents', 'Agent networks and cash-in, cash-out', 'dfs'],
  ['open-banking', 'Open banking and APIs', 'open-finance'],
  ['open-finance-wider', 'Open finance beyond banking', 'open-finance'],
  ['consent', 'Customer consent and data portability', 'open-finance'],
  ['open-data', 'Open government data', 'data-sharing'],
  ['data-exchange', 'Data exchange platforms', 'data-sharing'],
  ['credit-data', 'Credit reporting and alternative data', 'data-sharing'],
  ['foundational-id', 'National ID systems', 'identity'],
  ['ekyc', 'eKYC and digital onboarding', 'identity'],
  ['digital-signatures', 'Digital signatures and trust services', 'identity'],
  ['data-protection-law', 'Data protection laws and regulators', 'data-protection'],
  ['data-localisation', 'Data localisation and local processing', 'data-protection'],
  ['cross-border-data', 'Cross-border data flows', 'data-protection'],
  ['gov-payments', 'Government payments, to and from government', 'egov'],
  ['e-services', 'Digital public services', 'egov'],
  ['e-procurement', 'E-procurement', 'egov'],
  ['vasp-rules', 'Virtual asset service providers', 'virtual-assets'],
  ['stablecoins', 'Stablecoins', 'virtual-assets'],
  ['cbdc', 'Central bank digital currencies', 'virtual-assets'],
  ['tokenisation', 'Tokenisation and digital securities', 'virtual-assets'],
  ['regional-payments', 'Regional payment systems (PAPSS, TCIB, REPSS and others)', 'cross-border'],
  ['remittances', 'Remittances and money transfer', 'cross-border'],
  ['fx-rules', 'Foreign exchange rules for payments', 'cross-border'],
  ['psp-licensing', 'Licensing of payment service providers', 'licensing'],
  ['bank-licensing', 'Banking licences and capital rules', 'licensing'],
  ['fintech-licensing', 'Fintech and non-bank licences', 'licensing'],
  ['foreign-ownership', 'Foreign ownership and market entry', 'licensing'],
  ['disclosure', 'Disclosure, pricing and fair treatment', 'consumer-protection'],
  ['complaints', 'Complaints and dispute resolution', 'consumer-protection'],
  ['cyber-rules', 'Cybersecurity and incident reporting rules', 'cybersecurity'],
  ['fraud', 'Fraud monitoring and scam prevention', 'cybersecurity'],
  ['outsourcing-cloud', 'Cloud, outsourcing and technology providers', 'cybersecurity'],
  ['digital-lending', 'Digital lenders and digital credit', 'lending'],
  ['bnpl', 'Buy now, pay later', 'lending'],
  ['interest-caps', 'Interest rate and loan pricing rules', 'lending'],
  ['aml-rules', 'AML/CFT rules', 'aml'],
  ['kyc-tiers', 'Tiered KYC and simplified due diligence', 'aml'],
  ['travel-rule', 'Travel rule and wire transfers', 'aml'],
  ['fatf', 'FATF grey list and mutual evaluations', 'aml'],
  ['mergers', 'Mergers, acquisitions and ownership reviews', 'competition'],
  ['dominance', 'Dominance and market conduct', 'competition'],
  ['market-structure', 'Market structure rules', 'competition'],
  ['transaction-taxes', 'Taxes and levies on mobile money and transactions', 'tax'],
  ['digital-services-tax', 'Digital services taxes', 'tax'],
  ['crypto-tax', 'Taxation of virtual assets', 'tax'],
  ['e-invoicing', 'E-invoicing and tax reporting', 'tax'],
  ['inclusion-strategy', 'Financial inclusion strategies', 'inclusion'],
  ['gender', 'Women\'s financial inclusion', 'inclusion'],
  ['msme-finance', 'Finance for small businesses', 'inclusion'],
  ['insurtech', 'Digital insurance and insurtech', 'insurance-investment'],
  ['digital-investment', 'Digital investment platforms', 'insurance-investment'],
  ['pensions', 'Pensions and savings', 'insurance-investment'],
  ['ai', 'Artificial intelligence', 'digital-economy'],
  ['digital-trade', 'Digital trade and e-commerce', 'digital-economy'],
  ['platforms', 'Online platforms and content', 'digital-economy'],
  ['telecoms', 'Telecoms, spectrum and connectivity', 'digital-economy'],
  ['dpi-strategy', 'Digital public infrastructure and digital economy strategies', 'digital-economy'],
  ['sandboxes', 'Regulatory sandboxes and innovation hubs', 'innovation'],
  ['fintech-strategy', 'Fintech strategies and roadmaps', 'innovation'],
];

// The parts of digital public infrastructure an organisation can say it works in, and the areas each one opens first
export const DPI = [
  ['payments', 'Payments', ['payments', 'dfs', 'cross-border']],
  ['identity', 'Digital identity', ['identity']],
  ['data-exchange', 'Data exchange and the open economy', ['open-finance', 'data-sharing', 'data-protection']],
  ['egov', 'Digital government', ['egov']],
];

// What kind of instrument a policy matter is. The last two are for decisions and cases, which can be aimed at
// named companies.
export const TYPES = [
  ['law', 'Law or bill'],
  ['regulation', 'Regulation or directive'],
  ['guideline', 'Guideline or circular'],
  ['strategy', 'Strategy or roadmap'],
  ['standard', 'Standard or framework'],
  ['consultation', 'Consultation paper'],
  ['statement', 'Statement or speech'],
  ['decision', 'Decision, approval or court case'],
  ['enforcement', 'Enforcement action'],
];

// Where a matter stands, from the first announcement to the final rule. The first five are the path most matters
// take; the last two end a matter early or stop it.
export const STAGES = [
  ['announced', 'Announced'],
  ['draft', 'Draft'],
  ['consultation', 'Open for comment'],
  ['adopted', 'Adopted'],
  ['in-force', 'In force'],
  ['paused', 'On hold'],
  ['withdrawn', 'Withdrawn'],
];
export const PATH = ['announced', 'draft', 'consultation', 'adopted', 'in-force'];

// Whom a matter is aimed at: the whole ecosystem, or named companies (Toch, 20 December 2026: a national payment bill
// targets everybody, but a country can also pursue something aimed at, say, two card schemes directly)
export const SCOPES = [
  ['ecosystem', 'Ecosystem-wide'],
  ['targeted', 'Aimed at named companies'],
];

// Who a matter affects. Companies say which of these they are; associations say whom their members include.
export const SECTORS = [
  ['banks', 'Banks'],
  ['psps', 'Payment service providers'],
  ['switches', 'Payment switches and infrastructure'],
  ['mobile-money', 'Mobile money providers'],
  ['fintechs', 'Fintechs'],
  ['card-schemes', 'Card schemes'],
  ['vasps', 'Virtual asset service providers'],
  ['microfinance', 'Microfinance institutions and SACCOs'],
  ['lenders', 'Digital lenders'],
  ['remittance', 'Money transfer operators'],
  ['insurers', 'Insurers and insurtechs'],
  ['investment', 'Investment platforms and brokers'],
  ['merchants', 'Merchants and e-commerce platforms'],
  ['tech', 'Technology and platform companies'],
  ['telcos', 'Telecom operators'],
  ['public-sector', 'Government agencies'],
];

// The topics Policy Atlas suggests when an organisation says what it is. They can untick any of them.
export const SUGGEST = {
  banks: ['nps-law', 'instant-payments', 'interoperability', 'open-banking', 'cards', 'fees', 'cyber-rules', 'fraud', 'aml-rules', 'bank-licensing', 'data-localisation', 'consent'],
  psps: ['nps-law', 'psp-licensing', 'instant-payments', 'interoperability', 'merchant-payments', 'online-payments', 'fees', 'settlement', 'data-localisation', 'fraud', 'aml-rules', 'open-banking'],
  switches: ['nps-law', 'switches', 'instant-payments', 'interoperability', 'settlement', 'regional-payments', 'cyber-rules'],
  'mobile-money': ['mobile-money', 'nps-law', 'interoperability', 'agents', 'fees', 'transaction-taxes', 'kyc-tiers', 'psp-licensing', 'instant-payments'],
  fintechs: ['fintech-licensing', 'psp-licensing', 'sandboxes', 'open-banking', 'digital-lending', 'data-protection-law', 'aml-rules', 'ekyc'],
  'card-schemes': ['cards', 'fees', 'data-localisation', 'market-structure', 'nps-law', 'online-payments', 'dominance', 'foreign-ownership'],
  vasps: ['vasp-rules', 'stablecoins', 'crypto-tax', 'travel-rule', 'aml-rules', 'tokenisation'],
  microfinance: ['digital-lending', 'inclusion-strategy', 'agents', 'kyc-tiers', 'interest-caps', 'msme-finance'],
  lenders: ['digital-lending', 'interest-caps', 'credit-data', 'disclosure', 'data-protection-law', 'complaints'],
  remittance: ['remittances', 'fx-rules', 'regional-payments', 'aml-rules', 'travel-rule'],
  insurers: ['insurtech', 'open-finance-wider', 'data-protection-law'],
  investment: ['digital-investment', 'tokenisation', 'vasp-rules', 'pensions'],
  merchants: ['merchant-payments', 'online-payments', 'fees', 'digital-trade', 'digital-services-tax', 'e-invoicing'],
  tech: ['ai', 'platforms', 'data-protection-law', 'cross-border-data', 'digital-services-tax', 'outsourcing-cloud'],
  telcos: ['mobile-money', 'telecoms', 'transaction-taxes', 'dominance', 'mergers', 'agents'],
  'public-sector': ['gov-payments', 'e-services', 'foundational-id', 'data-exchange', 'dpi-strategy'],
};

// How much a matter could matter. "High" matters are flagged to everyone whose markets they touch.
export const IMPORTANCE = [
  ['high', 'High'],
  ['medium', 'Medium'],
  ['low', 'Low'],
];

// What kind of event, for the events policymakers attend
export const EVENT_FORMATS = [
  ['conference', 'Conference or summit'],
  ['forum', 'Policy forum'],
  ['regulator', 'Regulator or government meeting'],
  ['consultation', 'Consultation or stakeholder meeting'],
  ['workshop', 'Workshop or training'],
];

// The subregions clients choose on Corporate Policy Support (African Union regions)
export const SUBREGIONS = [
  ['east', 'East Africa', ['KM', 'DJ', 'ER', 'ET', 'KE', 'MG', 'MU', 'RW', 'SC', 'SO', 'SS', 'SD', 'TZ', 'UG']],
  ['west', 'West Africa', ['BJ', 'BF', 'CV', 'CI', 'GM', 'GH', 'GN', 'GW', 'LR', 'ML', 'NE', 'NG', 'SN', 'SL', 'TG']],
  ['southern', 'Southern Africa', ['AO', 'BW', 'SZ', 'LS', 'MW', 'MZ', 'NA', 'ZA', 'ZM', 'ZW']],
  ['central', 'Central Africa', ['BI', 'CM', 'CF', 'TD', 'CG', 'CD', 'GQ', 'GA', 'ST']],
  ['north', 'North Africa', ['DZ', 'EG', 'LY', 'MR', 'MA', 'TN']],
];
export const AFRICA = SUBREGIONS.flatMap((s) => s[2]);

// Regional bodies, with their member countries (checked 20 December 2026). Clients choose the ones they follow; a
// country can belong to several (Kenya is in the EAC, COMESA and IGAD), so the choice is theirs.
export const BLOCS = [
  // not "AU", which is Australia's country code
  ['AFRICA', 'African Union, AfCFTA and pan-African bodies', AFRICA, 'The African Union, the AfCFTA Secretariat, Afreximbank and PAPSS, Smart Africa and the AfDB.'],
  ['EAC', 'East African Community', ['BI', 'CD', 'KE', 'RW', 'SO', 'SS', 'TZ', 'UG'], 'Common market rules, the EAC payment system and the EAC Competition Authority.'],
  ['COMESA', 'COMESA', ['BI', 'KM', 'CD', 'DJ', 'EG', 'ER', 'SZ', 'ET', 'KE', 'LY', 'MG', 'MW', 'MU', 'RW', 'SC', 'SO', 'SD', 'TN', 'UG', 'ZM', 'ZW'], 'The COMESA Competition and Consumer Commission, which reviews mergers across its members, and the REPSS regional payment system. It overlaps with the EAC and SADC.'],
  // Eritrea left IGAD in December 2025
  ['IGAD', 'IGAD', ['DJ', 'ET', 'KE', 'SO', 'SS', 'SD', 'UG'], 'Regional policy in the Horn of Africa, including its digital and data strategies.'],
  ['SADC', 'SADC', ['AO', 'BW', 'KM', 'CD', 'SZ', 'LS', 'MG', 'MW', 'MU', 'MZ', 'NA', 'ZA', 'TZ', 'ZM', 'ZW', 'SC'], 'The SADC payment system (SADC-RTGS) and TCIB, and the Committee of Central Bank Governors.'],
  ['ECOWAS', 'ECOWAS', ['BJ', 'CV', 'CI', 'GM', 'GH', 'GN', 'GW', 'LR', 'NG', 'SN', 'SL', 'TG'], 'Regional trade, payments and data rules in West Africa.'],
  ['WAEMU', 'WAEMU and BCEAO', ['BJ', 'BF', 'CI', 'GW', 'ML', 'NE', 'SN', 'TG'], 'The BCEAO sets payment, e-money and banking rules for all eight members, including PI-SPI.'],
  ['AES', 'Alliance of Sahel States', ['BF', 'ML', 'NE'], 'The confederation that Burkina Faso, Mali and Niger formed after leaving ECOWAS.'],
  ['CEMAC', 'CEMAC and BEAC', ['CM', 'CF', 'TD', 'CG', 'GQ', 'GA'], 'The BEAC and COBAC set payment, e-money and banking rules for all six members.'],
  ['ECCAS', 'ECCAS', ['AO', 'BI', 'CM', 'CF', 'TD', 'CG', 'CD', 'GQ', 'GA', 'RW', 'ST'], 'The wider Central African community, beyond CEMAC.'],
];

// Every jurisdiction a matter can belong to: the regional bodies first, then every country
export const JURISDICTIONS = [
  ...BLOCS.map(([code, name]) => [code, name]),
  ...COUNTRY_LIST,
];
export const AFRICAN_COUNTRIES = COUNTRY_LIST.filter(([code]) => AFRICA.includes(code));

const NAMES = Object.fromEntries(JURISDICTIONS);
const LABELS = Object.fromEntries([...AREAS, ...TOPICS.map(([k, l]) => [k, l]), ...TYPES, ...STAGES, ...SECTORS, ...IMPORTANCE, ...SCOPES]);
const pick = (list, k) => (list.find((a) => a[0] === k) || [])[1] || k;
export const jurisdictionName = (code) => NAMES[code] || code || '';
export const isBloc = (code) => BLOCS.some((b) => b[0] === code);
export const areaName = (k) => pick(AREAS, k);
export const topicName = (k) => pick(TOPICS, k);
export const topicArea = (k) => (TOPICS.find((t) => t[0] === k) || [])[2] || '';
export const typeName = (k) => pick(TYPES, k);
export const stageName = (k) => pick(STAGES, k);
export const sectorName = (k) => pick(SECTORS, k);
export const formatName = (k) => pick(EVENT_FORMATS, k);
export const label = (k) => LABELS[k] || k;
export const blocsOf = (country) => BLOCS.filter(([, , members]) => members.includes(country)).map(([code]) => code);

// The areas a set of topics falls in
export const areasOfTopics = (topics) => [...new Set((topics || []).map(topicArea).filter(Boolean))];

// The topics Policy Atlas suggests for an organisation, from what it is and the parts of DPI it works in
export function suggestTopics({ sectors = [], dpi = [] } = {}) {
  const set = new Set();
  sectors.forEach((s) => (SUGGEST[s] || []).forEach((t) => set.add(t)));
  if (dpi.includes('identity')) ['ekyc', 'foundational-id'].forEach((t) => set.add(t));
  if (dpi.includes('data-exchange')) ['open-banking', 'consent', 'data-exchange', 'data-protection-law'].forEach((t) => set.add(t));
  if (dpi.includes('egov')) ['gov-payments', 'e-services'].forEach((t) => set.add(t));
  if (dpi.includes('payments') && !set.size) ['nps-law', 'instant-payments', 'interoperability'].forEach((t) => set.add(t));
  return [...set];
}

// The countries an organisation follows: the ones it picked, or every country in its subregions if it picked none
export function countriesOf(org) {
  if (org?.countries?.length) return [...new Set(org.countries)];
  const set = new Set();
  (org?.subregions || []).forEach((k) => (SUBREGIONS.find((s) => s[0] === k)?.[2] || []).forEach((c) => set.add(c)));
  return [...set];
}

// The regional bodies an organisation follows: the ones it chose, or (until it chooses) every body one of its
// countries belongs to
export function blocsFor(org, countries = countriesOf(org)) {
  if (rulesFor(org?.plan).blocs === false) return []; // the free plans cover one country and no regional bodies
  const all = BLOCS.filter(([, , members]) => members.some((c) => countries.includes(c))).map(([code]) => code);
  if (Array.isArray(org?.blocs)) return org.blocs.filter((b) => all.includes(b));
  return all;
}

// The jurisdictions whose matters an organisation sees: its countries and the regional bodies it follows
export const jurisdictionsFor = (org) => {
  const countries = countriesOf(org);
  return [...countries, ...blocsFor(org, countries)];
};

// ---- Regions (Toch, 20 December 2026: a company that pays for several regions keeps one account, with the regions
// counted: deep dives per region, a weekly policy report per region, and each person picks the regions they follow) ----
export const subregionName = (k) => (SUBREGIONS.find((s) => s[0] === k) || [k, k])[1];
export const regionCountries = (k) => (SUBREGIONS.find((s) => s[0] === k) || [])[2] || [];
// The regions a client pays for: only plans that cover whole subregions have any
export const regionsOf = (org) => (rulesFor(org?.plan).countries === 'subregion' ? (org?.subregions || []).filter((k) => SUBREGIONS.some((s) => s[0] === k)) : []);
export const regionCount = (org) => Math.max(1, regionsOf(org).length);
// The countries and regional bodies of some of a client's regions (all of them when keys is empty)
export function regionScope(org, keys) {
  const all = countriesOf(org);
  const want = new Set((keys || []).flatMap(regionCountries));
  const countries = want.size ? all.filter((c) => want.has(c)) : all;
  return { countries, jurisdictions: [...countries, ...blocsFor(org, countries)] };
}
// The regions a jurisdiction belongs to: a country's own, or those of a regional body's members
export function regionsOfPlace(code) {
  const bloc = BLOCS.find((b) => b[0] === code);
  const members = bloc ? bloc[2] : [code];
  return SUBREGIONS.filter((s) => s[2].some((c) => members.includes(c))).map((s) => s[0]);
}

// ---- Plans ----
// [key, name, who it is for]. Self sign-up starts on the free plan for each; the team moves a client to a paid plan.
export const PLANS = [
  ['tracker', 'Policy Tracker (free)', 'company'],
  ['advisory', 'Policy Advisory', 'company'],
  ['engagement', 'Policy Engagement', 'company'],
  ['desk-tracking', 'Association Policy Desk: free policy tracking', 'association'],
  ['desk-retainer', 'Association Policy Desk: annual retainer', 'association'],
];
export const planName = (k) => pick(PLANS, k);
export const planKind = (k) => (PLANS.find((p) => p[0] === k) || [])[2] || 'company';
export const isAssociationPlan = (k) => planKind(k) === 'association';
export const freePlanFor = (kind) => (kind === 'association' ? 'desk-tracking' : 'tracker');

// What each plan includes, as on the Corporate Policy Support and Association Policy Desk pages. Toch, 20 December 2026: Policy
// Tracker is one country with no regional bodies, at most seven policy matters (the rest flagged but blurred) and no
// questions; the free plans cover one country only; Policy Advisory has no free month (a client who wants it fills
// the form, we call within 48 hours, invoice and sign a contract, then switch the plan).
//   countries: how many countries the client picks itself (subregion: any in the subregions the team set)
//   blocs: false when the plan follows no regional bodies   matterLimit: how many policy matters the client sees
//   upgradeTo: the plan the upgrade button offers
//   deepDives: { per: 'month' | 'year', n }   responses: { per: 'year', n, extra }   responsePrice: without a retainer
//   asks: what the client can ask for from the portal
//   report: the weekly policy report (Toch, 20 December 2026: Policy Advisory and Policy Engagement; the Association Policy Desk
//   retainer too, since he said the company or the association picks its day)
export const PLAN_RULES = {
  tracker: { countries: 1, blocs: false, matterLimit: 7, asks: ['upgrade'], upgradeTo: 'Policy Advisory',
    includes: ['Policy Atlas for one country', 'Up to seven policy matters, with the policy news and events in your market', 'Flags for what could matter to you'],
    next: 'Policy Advisory adds every policy matter, every country in your subregion and its regional bodies, six deep dives a year and our specialists\' answers to your questions.' },
  advisory: { countries: 'subregion', deepDives: { per: 'year', n: 6 }, asks: ['deep-dive', 'question', 'upgrade'], upgradeTo: 'Policy Engagement', report: true,
    includes: ['Every country in your subregion and its regional bodies', 'A weekly policy report on the day you choose', 'Six deep dives a year, of four to eight pages each', 'Advice from our specialists'],
    next: 'Policy Engagement adds introductions to policymakers and meetings with them, and eight deep dives a year in place of six.' },
  // addRegions: Toch, 20 December 2026: on Policy Engagement a client can add regions from Policy Atlas, each at the
  // same price as the first
  engagement: { countries: 'subregion', deepDives: { per: 'year', n: 8 }, asks: ['deep-dive', 'introduction', 'question'], report: true,
    addRegions: true, regionPrice: 'US$70,000',
    includes: ['Everything in Policy Advisory', 'Eight deep dives a year, in place of six', 'Introductions to policymakers and meetings with them', 'Preparation for your leadership', 'One public report a year', 'More regions whenever you need them, each at the same price as the first'] },
  'desk-tracking': { countries: 1, blocs: false, responsePrice: 'US$5,000', asks: ['policy-response', 'question', 'upgrade'], upgradeTo: 'the annual retainer',
    includes: ['Policy Atlas for your country', 'Continuous tracking of policy matters, news and events', 'Flags for what could matter to your members'],
    next: 'The annual retainer includes 12 policy responses a year and two deep dives, with preparation for the regulator.' },
  'desk-retainer': { countries: 1, responses: { per: 'year', n: 12, extra: 'US$4,000' }, deepDives: { per: 'year', n: 2 }, asks: ['policy-response', 'deep-dive', 'question'], report: true,
    includes: ['Your country and its regional bodies', 'A weekly policy report on the day you choose', '12 policy responses a year', 'Two deep dives a year', 'Briefing notes and key messages for each regulator meeting', 'Further policy responses at US$4,000 each'] },
};
export const rulesFor = (plan) => PLAN_RULES[plan] || PLAN_RULES.tracker;
export const hasDeepDives = (plan) => !!rulesFor(plan).deepDives;
// The week a weekly policy report covers, in the portal and in its email: "14 to 20 Dec 2026",
// "28 Nov to 4 Dec 2026", "28 Dec 2026 to 3 Jan 2027"
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function weekSpan(from, to) {
  const day = (d) => `${Number(d.slice(8, 10))} ${SHORT_MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
  if (!from || !to) return from || to ? day(from || to) : '';
  const [y1, m1, d1] = from.split('-').map(Number);
  const [y2, m2, d2] = to.split('-').map(Number);
  if (y1 !== y2) return `${day(from)} to ${day(to)}`;
  if (m1 !== m2) return `${d1} ${SHORT_MONTHS[m1 - 1]} to ${d2} ${SHORT_MONTHS[m2 - 1]} ${y2}`;
  return `${d1} to ${d2} ${SHORT_MONTHS[m2 - 1]} ${y2}`;
}

// What a client can ask for, and what the team calls each request
export const REQUEST_KINDS = [
  ['deep-dive', 'Deep dive'],
  ['policy-response', 'Policy response'],
  ['introduction', 'Introduction or meeting'],
  ['question', 'Question'],
  ['upgrade', 'Plan upgrade'],
];
export const requestKindName = (k, region) => (region ? 'New region' : pick(REQUEST_KINDS, k));

// Where a request stands. The client sees these, with the team's updates.
export const REQUEST_STATUS = [
  ['received', 'Received'],
  ['scoping', 'Agreeing the scope'],
  ['drafting', 'Being written'],
  ['review', 'In review'],
  ['delivered', 'Delivered'],
  ['closed', 'Closed'],
];
// An upgrade has its own steps, under the same keys (Toch, 20 December 2026: we contact the client within 48 hours,
// send the invoice and the contract, set up the account, and switch the plan once the contract is signed)
export const UPGRADE_STATUS = [
  ['received', 'Received'],
  ['scoping', 'Contacted'],
  ['drafting', 'Invoice and contract sent'],
  ['review', 'Signed, setting up'],
  ['delivered', 'Plan switched'],
  ['closed', 'Closed'],
];
// Adding a region (an upgrade request that names the region) has the same steps, ending with the region added
export const REGION_STATUS = UPGRADE_STATUS.map(([k, t]) => [k, k === 'delivered' ? 'Region added' : t]);
export const statusesFor = (kind, region) => (kind === 'upgrade' ? (region ? REGION_STATUS : UPGRADE_STATUS) : REQUEST_STATUS);
export const requestStatusName = (k, kind, region) => pick(statusesFor(kind, region), k);
// The plan an upgrade request asks for, and how soon we promised to get in touch
export const UPGRADE_PLAN = { tracker: 'advisory', advisory: 'engagement', 'desk-tracking': 'desk-retainer' };
export const UPGRADE_CONTACT_HOURS = 48;

// Free email services: sign-up needs a work address, so that each organisation is set up once and colleagues join it
export const FREE_MAIL = ['gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.uk', 'yahoo.fr', 'ymail.com', 'outlook.com', 'hotmail.com', 'hotmail.co.uk', 'hotmail.fr', 'live.com', 'msn.com', 'icloud.com', 'me.com', 'aol.com', 'proton.me', 'protonmail.com', 'gmx.com', 'gmx.net', 'mail.com', 'yandex.com', 'zoho.com', 'rocketmail.com'];
export const emailDomain = (email) => String(email || '').toLowerCase().split('@')[1] || '';
export const isFreeMail = (email) => FREE_MAIL.includes(emailDomain(email));

// ---- The emails each person chooses (Settings) ----
// Toch, 20 December 2026: policy matter emails come by themselves when a policy matter is added or changes stage, if
// the person wants them; policy news comes as a roundup, as often as they choose, on the weekday or the date they pick.
export const NEWS_EVERY = [
  ['off', 'No news emails'],
  ['daily', 'Every day'],
  ['weekly', 'Every week'],
  ['2weeks', 'Every 2 weeks'],
  ['3weeks', 'Every 3 weeks'],
  ['4weeks', 'Every 4 weeks'],
  ['monthly', 'Every month'],
];
export const WEEKDAYS = [[1, 'Monday'], [2, 'Tuesday'], [3, 'Wednesday'], [4, 'Thursday'], [5, 'Friday'], [6, 'Saturday'], [7, 'Sunday']];
export const EMAIL_DEFAULTS = { matters: true, news: 'weekly', weekday: 1, monthday: 1, report: true };
// The weekly policy report goes to the whole organisation on the day it picks (Monday unless it chose another)
export const REPORT_DAY_DEFAULT = 1;
export const hasReport = (plan) => !!rulesFor(plan).report;
export const byWeek = (every) => ['weekly', '2weeks', '3weeks', '4weeks'].includes(every);
const ordinal = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;
// "every week, on Mondays", "every month, on the 5th"
export function newsEveryLabel(p) {
  if (!p || p.news === 'off') return 'no news emails';
  const every = pick(NEWS_EVERY, p.news).toLowerCase();
  if (byWeek(p.news)) return `${every}, on ${pick(WEEKDAYS, Number(p.weekday) || 1)}s`;
  if (p.news === 'monthly') return `${every}, on the ${ordinal(Number(p.monthday) || 1)}`;
  return every;
}
