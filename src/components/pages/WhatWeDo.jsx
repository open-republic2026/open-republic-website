// Expertise (/what-we-do/), redesigned 17 December 2026 (the practices keep their earlier rows, Toch 18 December) (Toch: "can be better designed, just following the styles that
// we have in the most recent pages") with the shared parts the workstream, policy and presidential delivery pages use.
// The practice and workstream copy is the page's earlier copy, and the presidential delivery and policy blocks reuse
// the words of their own pages and the homepage, so most of it is already translated. As on the presidential delivery
// page: no clients, budgets or funders; the rows for companies link to one published project each, by its title.
// Corporate Policy Support is for private companies only.
import React from 'react';
import {
  NAVY, DEEP, SKY, LAGOON, LEAF, SUN, SUNSET, MIST, LINE, ON_NAVY, TEXT, MUTED, WRAP, H2, LEAD, kicker,
  Page, Hero, PageNav, Section, Badge, Chevron, Arrow, MoreLink, Band,
} from './WorkstreamParts.jsx';

// The lifecycle, as on How we work
const LIFECYCLE = [
  { bg: SKY, label: 'Shape', title: 'Set the direction', text: 'Research, strategy and policy that decide where to go and why.' },
  { bg: LEAF, label: 'Deliver', title: 'Make it happen', text: 'Programmes, rules and campaigns that put the plan into practice.' },
  { bg: SUN, label: 'Sustain', title: 'Prove and sustain the impact', text: 'Evidence of what changed, and the next plan built on it.' },
];

const WORKSTREAMS = [
  { n: '01', name: 'Strategy', stages: 'Shape · Sustain', colour: SKY, href: '/what-we-do/strategy/', more: 'Explore strategy',
    text: 'National and corporate strategies, roadmaps, business cases and operating models.' },
  { n: '02', name: 'Policy', stages: 'Shape · Deliver', colour: LAGOON, href: '/what-we-do/policy/', more: 'Explore policy',
    text: 'Laws, regulations and scheme rules, drafted with the people who will apply them, and policy support for companies.' },
  { n: '03', name: 'Programme management', stages: 'Deliver', colour: LEAF, href: '/what-we-do/programme-management/', more: 'Explore programme management',
    text: 'Running complex programmes end to end, from diagnostics and vendor selection to delivery, knowledge transfer and close-out.' },
  { n: '04', name: 'Inclusion', stages: 'Deliver · Sustain', colour: SUN, href: '/what-we-do/inclusion/', more: 'Explore inclusion',
    text: 'Plans and campaigns that get everyone using digital and financial services.', chips: ['Digital inclusion', 'Financial inclusion'] },
  { n: '05', name: 'Impact measurement', stages: 'Sustain', colour: SUNSET, href: '/what-we-do/impact-measurement/', more: 'Explore impact measurement',
    text: 'Baselines, results frameworks and evaluations that show what is working, for you, your funders and your investors.' },
  { n: '06', name: 'Research and insight', stages: 'Shape · Sustain', colour: SKY, href: '/what-we-do/research-and-insight/', more: 'Explore research and insight',
    text: 'Market studies, market sizing, surveys and data analysis, for public decisions and business ones.' },
  { n: '07', name: 'Artificial intelligence', stages: 'Shape · Deliver', colour: LAGOON, href: '/what-we-do/ai/', more: 'Explore AI',
    text: 'AI strategy and implementation support for our clients, and the role of AI across payments, identity and the wider digital economy.' },
];

// What we do for each kind of company, with one published project each (Toch, 25 December 2026: "consider the private
// sector ... how can we be of value"). Project titles only, so no client is named on this page.
const COMPANIES = [
  { name: 'Banks', project: 'access-bank-sa-strategy',
    text: 'Payments, retail and business banking strategies, plans for entering new markets, and the programmes that replace switches and payment platforms.' },
  { name: 'Payment companies and fintechs', project: 'etranzact-product-lifecycle',
    text: 'Product development, partnerships with banks, market sizing, and policy tracking in every market you work in.' },
  { name: 'Mobile money and telecoms operators', project: 'mtn-nigeria-it-strategy',
    text: 'Technology strategy, agent networks, open banking, and plans to turn registered customers into active ones.' },
  { name: 'Switches and card networks', project: 'namclear-ips-sla',
    text: 'Business plans, operating models, scheme rules, service level agreements and policy support.' },
  { name: 'Insurers, lenders and investors', project: 'king-price-insurance-sizing',
    text: 'Market sizing, payment costs, customer research, and evidence of what a product or an investment has changed.' },
];

// The presidential delivery page's three phases
const PD_PHASES = [
  { bg: SUNSET, label: 'Phase 1', title: 'Set up', text: 'We agree the mandate and the priorities with the head of state, bring in the unit and set up how it reports, decides and tracks progress.' },
  { bg: SUN, label: 'Phase 2', title: 'Deliver together', text: 'We run the unit side by side with the government team: the roadmap, the programme office, the problem solving and the reporting.' },
  { bg: LEAF, label: 'Phase 3', title: 'Hand over', text: 'The permanent unit leads and we step back to support it, with an exit plan agreed from the first day.' },
];

// Policy solutions (Toch, 17 December 2026): companies on the left, associations on the right. Only here: Toch took the
// band off the homepage the same evening ("too early to sell there").
const POLICY = [
  {
    kicker: 'For companies', name: 'Corporate Policy Support', colour: SUN,
    text: 'For payment companies, fintechs, mobile money providers and banks. We track the policy matters that affect your business, explain what they mean for you and help you engage the policymakers behind the decisions.',
    rows: [['Policy Tracker', 'Free forever, for one country'], ['Policy Advisory', 'A whole subregion, with deep dives and advice'], ['Policy Engagement', 'Meetings with the policymakers in your markets']],
    primary: ['Start free policy tracking', '/what-we-do/corporate-policy-support/?plan=tracker#sign-up'],
    secondary: ['See the plans', '/what-we-do/corporate-policy-support/'],
  },
  {
    kicker: 'For associations', name: 'Association Policy Desk', colour: LAGOON,
    text: 'For fintech, payments, digital financial services and banking associations. When a government introduces a new policy, regulation or strategy, we act as your policy desk and help you respond for your members.',
    rows: [['Policy tracking', 'Free and continuous, on Policy Atlas'], ['Policy response', 'US$5,000 flat fee'], ['Annual retainer', '12 policy responses a year, with preparation for the regulator meeting on each']],
    primary: ['Learn more', '/what-we-do/policy-desk/'],
    secondary: ['Request a policy response', '/what-we-do/policy-desk/?type=response#request'],
  },
];

// Who leads what (Toch, 17 December 2026), in the order the page shows the practices and workstreams. Names and
// titles come from Sanity (people), so a new title shows here too.
const LEADS = [
  ['judith-mwangoe', [['Payments and transaction banking', '/what-we-do/payments-and-transaction-banking/']]],
  ['chinonso-ezebuiro', [['Digital financial services', '/what-we-do/digital-financial-services/'], ['Strategy', '/what-we-do/strategy/'], ['Strategy Co-Pilot', '/what-we-do/strategy-co-pilot/']]],
  ['tochukwu-egesi', [['Digital government', '/what-we-do/digital-government/'], ['Presidential delivery', '/what-we-do/presidential-delivery/']]],
  ['ashish-chakrabarti', [['Identity', '/what-we-do/identity/']]],
  ['monica-fluke', [['Open Economy', '/what-we-do/open-economy/'], ['Research and insight', '/what-we-do/research-and-insight/']]],
  ['alexandra-essirard', [['Policy', '/what-we-do/policy/'], ['Corporate Policy Support', '/what-we-do/corporate-policy-support/'], ['Association Policy Desk', '/what-we-do/policy-desk/']]],
  ['betty-chiwayu', [['Programme management', '/what-we-do/programme-management/'], ['Inclusion', '/what-we-do/inclusion/']]],
];

const BTN = { textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '12px 24px', minHeight: '52px', boxSizing: 'border-box', lineHeight: '1.3', display: 'inline-flex', alignItems: 'center', gap: '10px' };

const WorkstreamCard = ({ w }) => (
  <li style={{ minWidth: '0' }}>
    <a className="ws-link" href={w.href} style={{ height: '100%', boxSizing: 'border-box', background: '#ffffff', border: `1px solid ${LINE}`, padding: '24px 24px 20px', display: 'flex', flexDirection: 'column', gap: '10px', color: TEXT, textDecoration: 'none' }}>
      <Badge n={w.n} colour={w.colour} />
      <h3 style={{ margin: '6px 0 0', fontSize: '20px', lineHeight: '1.3', fontWeight: '700', color: NAVY }}>{w.name}</h3>
      <p style={{ margin: '0', fontSize: '13px', fontWeight: '700', color: DEEP }}>{w.stages}</p>
      <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55' }}>{w.text}</p>
      {w.chips ? (
        <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {w.chips.map((c) => <li key={c} style={{ fontSize: '13px', fontWeight: '600', color: NAVY, background: MIST, padding: '5px 9px' }}>{c}</li>)}
        </ul>
      ) : null}
      <span className="ws-more" style={{ marginTop: 'auto', paddingTop: '8px', color: NAVY, fontSize: '15px', lineHeight: '1.4', fontWeight: '700' }}>{w.more}<span style={{ display: 'inline-block', marginLeft: '8px', verticalAlign: '-3px' }}><Arrow /></span></span>
    </a>
  </li>
);

const PolicyCard = ({ p }) => (
  <article style={{ background: '#ffffff', border: `1px solid ${LINE}`, borderTop: `4px solid ${p.colour}`, padding: 'clamp(24px, 2.8vw, 36px)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
    <p style={kicker(DEEP)}>{p.kicker}</p>
    <h3 style={{ margin: '0', fontSize: 'clamp(23px, 2.1vw, 28px)', lineHeight: '1.2', fontWeight: '700', color: NAVY }}>{p.name}</h3>
    <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>{p.text}</p>
    <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: '0', borderBottom: `1px solid ${LINE}` }}>
      {p.rows.map(([t, d]) => (
        <li key={t} style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 16px', alignItems: 'baseline', padding: '12px 0', borderTop: `1px solid ${LINE}` }}>
          <span style={{ flex: '0 0 180px', fontSize: '16px', fontWeight: '700', color: NAVY }}>{t}</span>
          <span style={{ flex: '1 1 220px', fontSize: '15px', lineHeight: '1.5' }}>{d}</span>
        </li>
      ))}
    </ul>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: 'auto', paddingTop: '10px' }}>
      <a href={p.primary[1]} style={{ ...BTN, background: NAVY, color: '#ffffff' }}>{p.primary[0]} <Arrow /></a>
      <a href={p.secondary[1]} style={{ ...BTN, fontWeight: '600', padding: '12px 22px', color: NAVY, border: `1.5px solid ${NAVY}` }}>{p.secondary[0]}</a>
    </div>
  </article>
);

const LeadCard = ({ person, leads }) => (
  <li style={{ minWidth: '0', background: '#ffffff', padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
    <a href={`/people/${person.slug}/`} style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: NAVY, textDecoration: 'none' }}>
      <img src={`/images/team/${person.slug}.webp`} alt="" width="88" height="88" loading="lazy" style={{ width: '88px', height: '88px', borderRadius: '50%', border: `1px solid ${LINE}`, objectFit: 'cover', display: 'block' }} />
      <span style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: '0' }}>
        <span style={{ fontSize: '19px', lineHeight: '1.3', fontWeight: '700' }}>{person.name}</span>
        <span style={{ fontSize: '15px', lineHeight: '1.4', fontWeight: '500', color: MUTED }}>{person.title}</span>
      </span>
    </a>
    <div style={{ borderTop: `1px solid ${LINE}`, paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <p style={{ margin: '0', fontSize: '12.5px', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: MUTED }}>Leads</p>
      <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexDirection: 'column' }}>
        {leads.map(([t, href]) => (
          <li key={href}><a href={href} style={{ color: NAVY, fontSize: '15px', fontWeight: '600', lineHeight: '1.4', textUnderlineOffset: '4px', display: 'inline-flex', alignItems: 'center', minHeight: '32px' }}>{t}</a></li>
        ))}
      </ul>
    </div>
  </li>
);

export default function WhatWeDo({ pdLead, people = [], projects = [] }) {
  const pdBook = (pdLead && pdLead.book) || '/contact/?to=tochukwu-egesi';
  const leads = LEADS
    .map(([slug, areas]) => {
      const p = people.find((x) => x.slug === slug);
      return p ? { person: p, leads: areas } : null;
    })
    .filter(Boolean);

  return (
    <Page>
      <Hero
        kicker="Expertise"
        title="Five practices, seven workstreams and specialists in each"
        lead="We help governments, regulators, banks, payment companies and development partners design, build and run the systems and ecosystems that digital economies depend on."
        strip={SKY}
      />

      <PageNav links={[
        ['Practices', '#practices'],
        ['Workstreams', '#workstreams'],
        ['For companies', '#companies'],
        ['Presidential delivery', '#presidential-delivery'],
        ['Policy solutions', '#policy-solutions'],
        ['Our leads', '#leads'],
      ]} />

      {/* The practices as they were before the redesign (Toch, 18 December 2026: "this part of this page should go back to how it was before") */}
      <section id="practices" style={{scrollMarginTop: "24px", padding: "clamp(58px, 6.67vw, 96px) 0 clamp(43px, 5.0vw, 72px)", background: "#ffffff"}}><div style={{maxWidth: "1296px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 48px)", display: "flex", flexDirection: "column", gap: "0"}}><div id="payments" style={{borderTop: "2px solid #092847", padding: "40px 0 48px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "32px 48px"}}><div style={{display: "flex", flexDirection: "column", gap: "14px"}}><svg width="20" height="34" viewBox="0 0 20 34" aria-hidden="true"><path d="M0 11.5L20 0V22.5L0 34Z" fill="#1A97D4" /></svg><h2 style={{margin: "0", fontSize: "28px", lineHeight: "1.2", fontWeight: "700", color: "#092847"}}>{"Payments and transaction banking"}</h2><p style={{margin: "0", fontSize: "16px", lineHeight: "1.6"}}>{"Payments that every person and business can use, simply and safely. We help public institutions shape payment systems that serve everyone, and help banks and payment companies run the payment, cash management and trade services that businesses depend on."}</p><a href="/what-we-do/payments-and-transaction-banking/" style={{color: "#092847", textDecoration: "none", fontSize: "15px", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "44px"}}>{"Explore the practice "}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg></a></div><div style={{display: "flex", flexDirection: "column", gap: "12px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#137BB0"}}>{"We help with"}</p><ul style={{margin: "0", paddingLeft: "18px", fontSize: "15.5px", lineHeight: "1.55", display: "flex", flexDirection: "column", gap: "8px"}}><li>{"National payment strategies and roadmaps"}</li><li>{"Payment law, regulation and scheme rules"}</li><li>{"Implementation support for instant payment systems and switches"}</li><li>{"Payments strategies for banks, payment companies and switches"}</li><li>{"Cards, merchant payments and cross-border payments"}</li><li>{"Transaction banking: cash management, collections and trade finance"}</li></ul></div><div style={{display: "flex", flexDirection: "column", gap: "12px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#137BB0"}}>{"We work with"}</p><ul style={{margin: "0", paddingLeft: "18px", fontSize: "15.5px", lineHeight: "1.55", display: "flex", flexDirection: "column", gap: "8px"}}><li>{"Central banks and regional monetary bodies"}</li><li>{"Public and private switches"}</li><li>{"Commercial banks and payment companies"}</li><li>{"Card schemes and money transfer operators"}</li><li>{"Development partners and funders"}</li></ul></div></div><div id="digital-financial-services" style={{borderTop: "2px solid #092847", padding: "40px 0 48px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "32px 48px"}}><div style={{display: "flex", flexDirection: "column", gap: "14px"}}><svg width="20" height="34" viewBox="0 0 20 34" aria-hidden="true"><path d="M0 11.5L20 0V22.5L0 34Z" fill="#F79B5A" /></svg><h2 style={{margin: "0", fontSize: "28px", lineHeight: "1.2", fontWeight: "700", color: "#092847"}}>{"Digital financial services"}</h2><p style={{margin: "0", fontSize: "16px", lineHeight: "1.6"}}>{"Credit, savings and insurance that people can reach, afford and trust, through their phones and local agents. We help providers design and grow services that people use, and help regulators keep customers safe."}</p><a href="/what-we-do/digital-financial-services/" style={{color: "#092847", textDecoration: "none", fontSize: "15px", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "44px"}}>{"Explore the practice "}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg></a></div><div style={{display: "flex", flexDirection: "column", gap: "12px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#137BB0"}}>{"We help with"}</p><ul style={{margin: "0", paddingLeft: "18px", fontSize: "15.5px", lineHeight: "1.55", display: "flex", flexDirection: "column", gap: "8px"}}><li>{"Digital credit"}</li><li>{"Digital savings, micro-savings and savings groups"}</li><li>{"Digital insurance"}</li><li>{"Agent banking, mobile money and digital banking"}</li><li>{"Fintech strategies and partnerships"}</li><li>{"Consumer protection and fraud"}</li><li>{"Financial inclusion strategies"}</li></ul></div><div style={{display: "flex", flexDirection: "column", gap: "12px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#137BB0"}}>{"We work with"}</p><ul style={{margin: "0", paddingLeft: "18px", fontSize: "15.5px", lineHeight: "1.55", display: "flex", flexDirection: "column", gap: "8px"}}><li>{"Central banks and financial regulators"}</li><li>{"Banks, microfinance institutions and savings cooperatives"}</li><li>{"Insurers and digital lenders"}</li><li>{"Fintechs, mobile money and telecoms operators"}</li><li>{"Development partners and funders"}</li></ul></div></div><div id="digital-government" style={{borderTop: "2px solid #092847", padding: "40px 0 48px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "32px 48px"}}><div style={{display: "flex", flexDirection: "column", gap: "14px"}}><svg width="20" height="34" viewBox="0 0 20 34" aria-hidden="true"><path d="M0 11.5L20 0V22.5L0 34Z" fill="#4EC2C2" /></svg><h2 style={{margin: "0", fontSize: "28px", lineHeight: "1.2", fontWeight: "700", color: "#092847"}}>{"Digital government"}</h2><p style={{margin: "0", fontSize: "16px", lineHeight: "1.6"}}>{"Strategy, delivery units and policy support for public services that people can reach, trust and use online."}</p><a href="/what-we-do/digital-government/" style={{color: "#092847", textDecoration: "none", fontSize: "15px", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "44px"}}>{"Explore the practice "}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg></a></div><div style={{display: "flex", flexDirection: "column", gap: "12px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#137BB0"}}>{"We help with"}</p><ul style={{margin: "0", paddingLeft: "18px", fontSize: "15.5px", lineHeight: "1.55", display: "flex", flexDirection: "column", gap: "8px"}}><li>{"Digital government strategies"}</li><li>{"Policy and legal frameworks"}</li><li>{"Service design and redesign"}</li><li>{"Delivery and programme offices"}</li><li>{"Take-up, inclusion and evaluation"}</li></ul></div><div style={{display: "flex", flexDirection: "column", gap: "12px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#137BB0"}}>{"We work with"}</p><ul style={{margin: "0", paddingLeft: "18px", fontSize: "15.5px", lineHeight: "1.55", display: "flex", flexDirection: "column", gap: "8px"}}><li>{"Ministries and digital government agencies"}</li><li>{"Revenue and public service agencies"}</li><li>{"Offices at the centre of government"}</li><li>{"Technology companies that serve governments"}</li><li>{"Development partners and funders"}</li></ul></div></div><div id="identity" style={{borderTop: "2px solid #092847", padding: "40px 0 48px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "32px 48px"}}><div style={{display: "flex", flexDirection: "column", gap: "14px"}}><svg width="20" height="34" viewBox="0 0 20 34" aria-hidden="true"><path d="M0 11.5L20 0V22.5L0 34Z" fill="#5FBF86" /></svg><h2 style={{margin: "0", fontSize: "28px", lineHeight: "1.2", fontWeight: "700", color: "#092847"}}>{"Identity"}</h2><p style={{margin: "0", fontSize: "16px", lineHeight: "1.6"}}>{"Policy, strategy and inclusion support for digital identity that everyone can get, trust and use, as the foundation for payments, public services and data sharing."}</p><a href="/what-we-do/identity/" style={{color: "#092847", textDecoration: "none", fontSize: "15px", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "44px"}}>{"Explore the practice "}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg></a></div><div style={{display: "flex", flexDirection: "column", gap: "12px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#137BB0"}}>{"We help with"}</p><ul style={{margin: "0", paddingLeft: "18px", fontSize: "15.5px", lineHeight: "1.55", display: "flex", flexDirection: "column", gap: "8px"}}><li>{"Identity strategies and policy"}</li><li>{"Inclusive registration and use"}</li><li>{"Data protection and trust frameworks"}</li><li>{"Customer onboarding for banks and mobile operators"}</li><li>{"Impact measurement"}</li></ul></div><div style={{display: "flex", flexDirection: "column", gap: "12px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#137BB0"}}>{"We work with"}</p><ul style={{margin: "0", paddingLeft: "18px", fontSize: "15.5px", lineHeight: "1.55", display: "flex", flexDirection: "column", gap: "8px"}}><li>{"National identity authorities"}</li><li>{"Ministries and regulators"}</li><li>{"Banks, fintechs and mobile operators that rely on identity"}</li><li>{"Development partners and funders"}</li></ul></div></div><div id="open-economy" style={{borderTop: "2px solid #092847", padding: "40px 0 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "32px 48px"}}><div style={{display: "flex", flexDirection: "column", gap: "14px"}}><svg width="20" height="34" viewBox="0 0 20 34" aria-hidden="true"><path d="M0 11.5L20 0V22.5L0 34Z" fill="#F7C941" /></svg><h2 style={{margin: "0", fontSize: "28px", lineHeight: "1.2", fontWeight: "700", color: "#092847"}}>{"Open Economy"}</h2><p style={{margin: "0", fontSize: "16px", lineHeight: "1.6"}}>{"From open banking to open finance, open data and an open economy: the policy and standards that let data move safely, with consent, and the products banks and fintechs build on them."}</p><a href="/what-we-do/open-economy/" style={{color: "#092847", textDecoration: "none", fontSize: "15px", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "44px"}}>{"Explore the practice "}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg></a></div><div style={{display: "flex", flexDirection: "column", gap: "12px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#137BB0"}}>{"We help with"}</p><ul style={{margin: "0", paddingLeft: "18px", fontSize: "15.5px", lineHeight: "1.55", display: "flex", flexDirection: "column", gap: "8px"}}><li>{"Open banking and open finance frameworks"}</li><li>{"Data sharing standards"}</li><li>{"Consent and data protection"}</li><li>{"Open data policy"}</li><li>{"Open banking strategies and products for banks and fintechs"}</li></ul></div><div style={{display: "flex", flexDirection: "column", gap: "12px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#137BB0"}}>{"We work with"}</p><ul style={{margin: "0", paddingLeft: "18px", fontSize: "15.5px", lineHeight: "1.55", display: "flex", flexDirection: "column", gap: "8px"}}><li>{"Central banks and financial regulators"}</li><li>{"Data protection authorities"}</li><li>{"Banks, fintechs and data users"}</li><li>{"Development partners and funders"}</li></ul></div></div></div></section>

      <Section id="workstreams" bg={MIST} kicker="In every practice" title="Seven workstreams across the whole lifecycle" lead="One team can carry your work from the first research to evidence of impact.">
        <ol className="or-row" aria-label="The lifecycle" style={{ '--n': 3, listStyle: 'none', margin: '0 0 40px', padding: '0' }}>
          {LIFECYCLE.map((s, i) => (
            <li key={s.label} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Chevron first={i === 0} bg={s.bg} label={s.label} title={s.title} />
              <p style={{ margin: '0', paddingRight: '24px', fontSize: '15.5px', lineHeight: '1.55' }}>{s.text}</p>
            </li>
          ))}
        </ol>
        <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '16px' }}>
          {WORKSTREAMS.map((w) => <WorkstreamCard key={w.n} w={w} />)}
          <li style={{ minWidth: '0' }}>
            <a className="ws-link" href="/how-we-work/" style={{ height: '100%', boxSizing: 'border-box', background: NAVY, color: ON_NAVY, border: `1px solid ${NAVY}`, padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', textDecoration: 'none' }}>
              <p style={kicker(SUN)}>How we work</p>
              <h3 style={{ margin: '0', fontSize: '20px', lineHeight: '1.3', fontWeight: '700', color: '#ffffff' }}>From the first conversation to long after handover</h3>
              <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55' }}>How one team scopes, delivers and closes out your project, and what you can hold us to.</p>
              <span className="ws-more" style={{ marginTop: 'auto', paddingTop: '8px', color: '#ffffff', fontSize: '15px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '32px' }}>See how we work <Arrow /></span>
            </a>
          </li>
        </ul>
      </Section>

      <Section id="companies" kicker="For companies" title="What we do for banks, payment companies and other businesses" lead="Our specialists have worked for banks, fintechs, telecoms operators and insurers across Africa, at Open Republic and in previous roles." aside={<MoreLink href="/experience/">All experience</MoreLink>}>
        <ul style={{ listStyle: 'none', margin: '0', padding: '0', borderBottom: `1px solid ${LINE}` }}>
          {COMPANIES.map((c) => {
            const project = projects.find((p) => p.slug === c.project);
            return (
              <li key={c.name} className="or-company">
                <h3 style={{ margin: '0', fontSize: '20px', lineHeight: '1.3', fontWeight: '700', color: NAVY }}>{c.name}</h3>
                <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>{c.text}</p>
                {project ? (
                  <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.5' }}>
                    <span style={{ display: 'block', fontSize: '13.5px', fontWeight: '700', color: MUTED }}>From our experience</span>
                    <a href={`/experience/${project.slug}/`} style={{ color: NAVY, fontWeight: '600', textUnderlineOffset: '4px' }}>{project.title}</a>
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Section>

      <section id="presidential-delivery" aria-labelledby="pd-h" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: NAVY, color: ON_NAVY }}>
        <div style={{ ...WRAP, display: 'flex', flexDirection: 'column', gap: '40px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 64px', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div style={{ flex: '1 1 620px', maxWidth: '780px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={kicker(SUN)}>Presidential Delivery Unit · For presidents and prime ministers</p>
              <h2 id="pd-h" style={{ ...H2, color: '#ffffff' }}>Delivery units that turn a head of state's digital priorities into results</h2>
              <p style={{ ...LEAD, marginTop: '4px', color: ON_NAVY }}>Digital transformation cuts across ministries, agencies and funders, and large programmes often stall between them. We set up and run a small, senior delivery unit in the office of the president or prime minister, so the government's digital priorities are delivered, joined up and visible to the people they serve.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <a href="/what-we-do/presidential-delivery/" style={{ ...BTN, background: '#ffffff', color: NAVY }}>Explore presidential delivery <Arrow /></a>
              <a href={pdBook} target={/^https?:/.test(pdBook) ? '_blank' : '_self'} rel="noopener" style={{ ...BTN, fontWeight: '600', padding: '12px 22px', color: '#ffffff', border: '1.5px solid rgba(255,255,255,0.55)' }}>Schedule a meeting</a>
            </div>
          </div>
          <ol className="or-row" aria-label="How the unit runs" style={{ '--n': 3, listStyle: 'none', margin: '0', padding: '0' }}>
            {PD_PHASES.map((p, i) => (
              <li key={p.title} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <Chevron first={i === 0} bg={p.bg} label={p.label} title={p.title} />
                <p style={{ margin: '0', paddingRight: '24px', fontSize: '15.5px', lineHeight: '1.55', color: ON_NAVY }}>{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Section
        id="policy-solutions"
        kicker="Policy workstream"
        title="Policy solutions"
        lead="Central banks, regulators and governments are rewriting the rules for payments, digital financial services and the wider digital economy. We help companies and industry associations keep track of the changes and respond to them."
        aside={<MoreLink href="/what-we-do/policy/">Explore policy</MoreLink>}
      >
        <div className="or-split">
          {POLICY.map((p) => <PolicyCard key={p.name} p={p} />)}
        </div>
      </Section>

      {leads.length ? (
        <Section id="leads" bg={MIST} kicker="Our leads" title="The specialists who lead each practice and workstream" aside={<MoreLink href="/people/">Meet the team</MoreLink>}>
          <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(270px, 100%), 1fr))', gap: '16px' }}>
            {leads.map((l) => <LeadCard key={l.person.slug} person={l.person} leads={l.leads} />)}
            <li style={{ minWidth: '0', background: NAVY, color: ON_NAVY, padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={kicker(SUN)}>Global South DPI Learning Network</p>
              <h3 style={{ margin: '0', fontSize: '20px', lineHeight: '1.3', fontWeight: '700', color: '#ffffff' }}>Peers on your project, from across the Global South</h3>
              <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55' }}>Senior Advisors and institutions that have done this work in their own countries join our project teams.</p>
              <div style={{ marginTop: 'auto' }}><MoreLink href="/learning-network/" colour="#ffffff">Explore the network</MoreLink></div>
            </li>
          </ul>
        </Section>
      ) : null}

      <Band text="Not sure which practice fits?" />
    </Page>
  );
}
