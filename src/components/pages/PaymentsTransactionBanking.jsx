// Payments and transaction banking (/what-we-do/payments-and-transaction-banking/). Until 29 December 2026 this practice
// also covered digital financial services, which now has its own page. Toch named it after BCG's practice of the same name;
// the story runs from the national payment system to the accounts businesses and governments run on.
import React from 'react';
import { SKY, LAGOON, LEAF } from './WorkstreamParts.jsx';
import { PracticePage } from './PracticeParts.jsx';

const SERVICES = [
  { name: 'Payment systems', colour: SKY, items: [
    ['National payment strategies', "Diagnostics, visions and implementation roadmaps for a country's whole payment system."],
    ['Instant payments and switches', 'Support from design and procurement to review, for the operator of an instant payment system or a switch and for the banks and payment companies that join it.'],
    ['Regulation and scheme rules', 'Payment system laws, oversight frameworks, scheme rules and virtual assets policy, and advice for companies on what new rules mean for them.'],
  ] },
  { name: 'Payments business', colour: LAGOON, items: [
    ['Payments strategy for banks and providers', "Products, pricing, partnerships and growth plans for a bank's payments department, a payment company or a switch."],
    ['Cards and merchant payments', 'Card programmes, QR codes and point of sale, for banks, card schemes and the merchants they serve.'],
    ['Cross-border payments and remittances', 'Regional payment systems, oversight across borders, and new corridors for banks and money transfer operators.'],
  ] },
  { name: 'Transaction banking', colour: LEAF, items: [
    ['Transaction banking strategy', 'Which businesses and public bodies a bank should serve, what they need from it, and how to price and sell it.'],
    ['Cash management and collections', 'Accounts, collections, payouts and liquidity services for companies and governments, from paying salaries to collecting revenue.'],
    ['Trade and supply chain finance', 'Trade services and finance for importers, exporters and their suppliers, built on evidence of how they trade and pay.'],
  ] },
];

// Per workstream, in order: an example for the public sector and one for the private sector
const EXAMPLES = [
  ['A national payment strategy for a central bank', "A strategy for a commercial bank's payments and transaction banking departments"],
  ['Scheme rules for a new instant payment system', 'Policy tracking and engagement for a card network across several markets'],
  ['A programme office for a regional payment system', 'A payment switch migration for a commercial bank'],
  ['A plan that brings small merchants onto instant payments', "Affordable ways for a bank's smallest merchants to accept digital payments"],
  ['A baseline and results framework for a regional payments plan', "A review of what a new payment service has changed for a bank's business customers"],
  ['A market study of how people pay today', "A market sizing for a bank's business banking team"],
  ['An AI readiness assessment for a national payment operator', "Cash flow forecasts that help a bank's business customers plan their payments"],
];

const CLIENTS = [
  'Central banks', 'Regional monetary bodies', 'Public and private switches', 'Commercial banks', 'Payment companies',
  'Card schemes', 'Money transfer operators', 'Development partners and funders',
];

const INSIGHTS = [
  { slug: 'what-makes-an-instant-payment-system-inclusive', meta: 'Research · Payments', title: 'What makes an instant payment system inclusive?',
    text: 'An instant payment system can be fast, cheap to run and widely connected, and still leave people out. Inclusion depends on choices about who can take part, what it costs and which payments it carries.',
    by: 'Written by Betty Chiwayu and Tochukwu Egesi' },
  { slug: 'five-questions-before-procuring-a-national-switch', meta: 'Research · Payments', title: 'Five questions to ask before you procure a national switch',
    text: 'A national switch is a long-term investment. These five questions help central banks and their partners get the foundations right before they go to market.',
    by: 'Written by Judith Mwangoe and Betty Chiwayu' },
];

export default function PaymentsTransactionBanking({ experience, published, lead }) {
  return (
    <PracticePage
      practice="pay"
      hero={{
        title: 'Payments that reach every person and every business',
        lead: 'We help countries build payment systems that everyone can use. We also help banks and payment companies run the payment, cash management and trade services that businesses and governments depend on. Our work covers research and strategy, regulation, programme delivery, inclusion and impact measurement.',
      }}
      services={{ title: "From the national payment system to a company's bank account", groups: SERVICES }}
      examples={{ title: 'What our seven workstreams look like in payments and transaction banking', rows: EXAMPLES }}
      clients={{ title: 'Public institutions, banks, payment companies and their partners', items: CLIENTS }}
      evidence={{ title: 'Payments experience and insights', insights: INSIGHTS }}
      joined={{
        title: 'How payments connects to our other practices',
        links: [
          ['dfs', 'Credit, savings, insurance and agent networks that run on the payment systems we help build.'],
          ['egov', 'Government payments and revenue collection, built into digital public services.'],
          ['id', 'Identity for opening accounts, know-your-customer checks and paying government benefits to the right person.'],
          ['oe', 'Open banking and open finance, built on the payment systems and the accounts people already use.'],
        ],
      }}
      person={{ slug: 'judith-mwangoe', name: 'Judith Mwangoe', title: 'Principal' }}
      bio="Judith leads our payments and transaction banking practice. She has 15 years of experience in payment technology, instant payments and digital financial services, from running bank payment switches to designing regional payment infrastructure. She led the industry-wide rollout of PesaLink, Kenya's instant payment system, and has directed technical assistance on regional payment infrastructure across West Africa. Based in Nairobi."
      experience={experience}
      published={published}
      lead={lead}
    />
  );
}
