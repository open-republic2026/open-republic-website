// Digital financial services (/what-we-do/digital-financial-services/): its own practice since 29 December 2026 (Toch), for
// digital credit, savings, micro-savings, savings groups and insurance, agent banking, fintech, consumer protection and
// fraud. Payment systems and transaction banking are on the payments page.
import React from 'react';
import { SKY, LAGOON, LEAF } from './WorkstreamParts.jsx';
import { PracticePage } from './PracticeParts.jsx';

const SERVICES = [
  { name: 'Credit, savings and insurance', colour: SKY, items: [
    ['Digital credit', 'Loans for people and small businesses, designed around what borrowers can repay.'],
    ['Digital savings and micro-savings', 'Savings products for people with low or irregular incomes, and the reasons they start and keep saving.'],
    ['Digital savings groups', 'Records, accounts and services that take savings groups from paper to digital.'],
    ['Digital insurance', 'Market sizing, products and distribution for insurers and their digital partners.'],
  ] },
  { name: 'Channels and providers', colour: LAGOON, items: [
    ['Agent banking', 'Agent networks, shared agents, commissions and liquidity, so that agents stay in business and close to customers.'],
    ['Mobile money and digital banking', 'Strategies, products and customer experience for mobile money providers, banks and telecoms operators.'],
    ['Fintech and partnerships', 'Product development, market entry and bank partnerships for fintechs, and fintech strategies for banks.'],
  ] },
  { name: 'Trust and inclusion', colour: LEAF, items: [
    ['Consumer protection', 'Rules and practices for clear pricing, fair treatment and complaints that are resolved.'],
    ['Fraud', 'Ways for providers and regulators to find fraud early, share what they know and help customers avoid it.'],
    ['Financial inclusion', 'National strategies and provider plans that reach women, rural customers and small businesses.'],
  ] },
];

// Per workstream, in order: an example for the public sector and one for the private sector
const EXAMPLES = [
  ['A national financial inclusion strategy', 'A digital banking strategy for a commercial bank'],
  ['Consumer protection rules for digital lenders', 'Policy tracking and engagement for a fintech entering new markets'],
  ['A programme office to digitise savings groups across a country', 'An agent banking rollout for a commercial bank'],
  ['A financial inclusion plan for women and rural customers', "Agent commissions that keep a mobile money provider's rural agents in business"],
  ['An evaluation of a savings programme for people on low incomes', "An evaluation of what a digital loan changed for a lender's customers"],
  ['A study of how people save, borrow and insure themselves today', 'A market sizing for an insurer'],
  ['Tools that help a regulator spot fraud and misleading loan offers', "Data, privacy and regulatory advice on a bank's AI platform for its customers"],
];

const CLIENTS = [
  'Central banks and financial regulators', 'Commercial banks', 'Microfinance institutions and savings cooperatives', 'Insurers',
  'Digital lenders', 'Fintechs', 'Mobile money and telecoms operators', 'Development partners and funders',
];

export default function DigitalFinancialServices({ experience, insights, lead }) {
  return (
    <PracticePage
      practice="dfs"
      hero={{
        title: 'Financial services that people can reach, afford and trust',
        lead: 'Digital financial services (DFS) bring credit, savings and insurance to people and small businesses through their phones and local agents. We help providers design and grow services that people use, and help regulators keep customers and their money safe. Our work covers research and strategy, regulation, programme delivery, inclusion and impact measurement.',
      }}
      services={{ title: 'From a first savings account to a market that protects its customers', groups: SERVICES }}
      examples={{ title: 'What our seven workstreams look like in digital financial services', rows: EXAMPLES }}
      clients={{ title: 'Banks, fintechs, insurers, regulators and their partners', items: CLIENTS }}
      evidence={{ title: 'Digital financial services experience and insights', all: 'See all digital financial services experience' }}
      joined={{
        title: 'How digital financial services connects to our other practices',
        links: [
          ['pay', 'The payment systems, switches and scheme rules that move money between banks, wallets and agents.'],
          ['egov', 'Social payments and public services that reach people through the accounts and agents they already use.'],
          ['id', 'Digital identity that lets people open an account, borrow or insure themselves without a trip to a branch.'],
          ['oe', 'Data shared with consent, so that lenders and insurers can serve people with no credit history.'],
        ],
      }}
      person={{ slug: 'chinonso-ezebuiro', name: 'Chinonso Ezebuiro', title: 'Senior Associate' }}
      bio="Chinonso leads our digital financial services practice and our strategy workstream. He has five years of experience advising fintechs, banks, telecommunications operators and payment switches in Nigeria and Ethiopia. His work includes customer experience at FirstBank and United Capital, the product development lifecycle of the fintech infrastructure provider eTranzact, and MTN Nigeria's information technology strategy, including its mobile money business. Based in Lagos."
      experience={experience}
      insights={insights}
      lead={lead}
    />
  );
}
