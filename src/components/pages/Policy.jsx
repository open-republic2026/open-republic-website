// Policy workstream page (Toch, 17 December 2026): "a broader policy page like the other workstreams", in the same
// style, that includes Corporate Policy Support and links to its own page for the detail. Public-sector policy work (laws,
// regulations, scheme rules, oversight) comes first; Corporate Policy Support is for private companies only
// (Toch, 17 December 2026: not foundations, NGOs, development partners or governments). Its plans and policy areas come from CorporatePolicySupport.jsx, so the two pages
// stay in step. Experience cards come from cleared Experience entries tagged Policy. The Association Policy Desk
// (Toch, 17 December 2026) has a short section with Learn more; its offers come from PolicyDesk.jsx.
import React from 'react';
import {
  NAVY, SKY, LAGOON, LEAF, SUN, SUNSET, MIST, LINE, ON_NAVY, WRAP, H2, LEAD, kicker,
  Page, Hero, Section, ListPanel, Steps, ExperienceCards, MoreLink, WorkstreamStrip, Band, Chevron, Tick, Mark, Arrow, LeadBlock,
} from './WorkstreamParts.jsx';
import { PLANS, AREAS, POLICY_LEAD, POLICY_LEAD_BIO } from './CorporatePolicySupport.jsx';
import { NAME as DESK, HREF as DESK_HREF, OFFERS as DESK_OFFERS } from './PolicyDesk.jsx';

const RETAINER = '/what-we-do/corporate-policy-support/';

const NATIONAL = [
  ['Laws and regulations', 'Payment system laws, directives and regulations, from the first draft to the final text'],
  ['Oversight and licensing', 'Oversight frameworks, licensing regimes and cooperation between regulators'],
  ['Regional harmonisation', 'Common rules, passporting and oversight across the countries of a region'],
  ['Regulatory assessments', 'Where the rules help or hold back the market, benchmarked against international standards'],
  ['Guidance and tax', 'Guidance for new business models, and tax rules that keep digital payments affordable'],
];

const SCHEME = [
  ['Scheme rules', 'Governance, participation, operations, settlement and risk rules for instant payment systems and switches'],
  ['Service level agreements', 'The agreements between operators and the systems they run'],
  ['Governance', 'Boards, committees and decision rights for payment infrastructure, including regional oversight bodies'],
  ['Risk and operations', 'Operational and risk management frameworks for new systems'],
  ['Interoperability', 'Standards and rules that let every provider connect, including the move to ISO 20022'],
];

const APPROACH = [
  { title: 'Start from what is in place', colour: SKY, text: 'A review of the laws, rules and public institutions that exist, benchmarked against international standards and comparable countries.',
    outputs: ['Regulatory assessment', 'Benchmarks', 'Gap analysis'] },
  { title: 'Weigh the options', colour: LAGOON, text: 'Policy options with their costs, risks and effect on the market, including options that need no new law.',
    outputs: ['Options paper', 'Impact assessment', 'Stakeholder interviews'] },
  { title: 'Draft and consult', colour: LEAF, text: 'We draft the text with the authority, then test it with the market, other regulators and the people it affects.',
    outputs: ['Draft law or regulation', 'Consultation', 'Validation workshops'] },
  { title: 'Put it into practice', colour: SUN, text: 'Guidance, roadmaps and training so the rules are applied, and a review once they are in force.',
    outputs: ['Guidance and checklists', 'Implementation roadmap', 'Capacity building'] },
];

const RETAINER_STEPS = [
  { bg: SKY, label: 'Track', title: 'Policy Atlas', text: 'Every policy matter and policy story in your markets, as it happens. Free for one country.' },
  { bg: LAGOON, label: 'Understand', title: 'Deep dives', text: 'Four to eight pages on what a change means for you and what you could do next.' },
  { bg: LEAF, label: 'Flag', title: 'Aimed at you', text: 'What names your company, flagged apart from what affects the whole market.' },
  { bg: SUN, label: 'Engage', title: 'Policymaker engagement', text: 'Introductions, meetings set up for you and briefings for your leadership.' },
];

const PRACTICES = [
  { name: 'Payments and transaction banking', href: '/what-we-do/payments-and-transaction-banking/', colour: SKY, line: 'Payment system laws, scheme rules, oversight and cross-border arrangements' },
  { name: 'Digital financial services', href: '/what-we-do/digital-financial-services/', colour: SUNSET, line: 'Rules for digital lenders, agents, e-money and insurance, and for consumer protection and fraud' },
  { name: 'Digital government', href: '/what-we-do/digital-government/', colour: LAGOON, line: 'Policy and legal frameworks for online public services' },
  { name: 'Identity', href: '/what-we-do/identity/', colour: LEAF, line: 'Rules for digital identity, data protection and privacy' },
  { name: 'Open Economy', href: '/what-we-do/open-economy/', colour: SUN, line: 'Open banking, open finance and data-sharing rules, and the order to bring them in' },
];

const WHO = [
  'Central banks, regulators and supervisors',
  'Ministries and government agencies',
  'Regional bodies and economic communities',
  'Payment system operators and switches',
  'Payment companies, fintechs, mobile money providers and banks, through Corporate Policy Support',
  'Fintech, payments and banking associations, through the Association Policy Desk',
];

export default function Policy({ experience = [], lead }) {
  return (
    <Page>
      <Hero
        title="Policy that works in practice"
        lead="Laws, regulations, scheme rules and oversight frameworks for payments, digital financial services, identity, digital government and the open economy, drafted with the people who will apply them. For companies, Corporate Policy Support tracks the rules in their markets in Policy Atlas, as they change."
        strip={LAGOON}
      />

      <Section id="what" kicker="What we help shape" title="From national law to the rules of a payment scheme" lead="Our specialists have drafted laws and scheme rules and helped build the systems they govern, so every rule is written with how it will work on the ground in mind.">
        <div className="or-split">
          <ListPanel
            id="national"
            dark
            accent={SUN}
            kicker="For governments, regulators and regional bodies"
            title="Laws, regulations and oversight"
            text="For central banks, ministries, regulators and the regional bodies that set common rules."
            rows={NATIONAL}
            footer="Drafted with the authority, consulted on with the market."
          />
          <ListPanel
            id="schemes"
            accent={LAGOON}
            kicker="For payment systems and their operators"
            title="Scheme rules and governance"
            text="For switches, instant payment systems and the organisations that own and run them."
            rows={SCHEME}
            footer="Rules agreed with the participants who will follow them."
          />
        </div>
      </Section>

      <Section id="approach" bg={MIST} kicker="How we work" title="Drafted with the people who will apply them" lead="Every rule is tested with those who will apply it and those it affects, before it is final.">
        <Steps items={APPROACH} chipBg="#ffffff" />
      </Section>

      {/* Corporate Policy Support, in brief; the full offer, plans and sign-up are on its own page */}
      <section id="corporate-policy-support" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: NAVY, color: ON_NAVY }}>
        <div style={{ ...WRAP, display: 'flex', flexDirection: 'column', gap: '40px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 64px', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={kicker(SUN)}>Corporate Policy Support</p>
              <h2 style={{ ...H2, color: '#ffffff' }}>For companies: follow the rules in your markets as they change</h2>
              <p style={{ ...LEAD, marginTop: '4px', color: ON_NAVY }}>Central banks, regulators and governments are rewriting the rules for payments, open finance, identity and data. Corporate Policy Support tracks them in Policy Atlas as they happen, in the markets you choose, explains what matters to you and helps you engage the policymakers behind the decisions.</p>
              <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.6', color: ON_NAVY }}>For private companies working in the digital economy.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
              <a href={RETAINER} style={{ background: '#ffffff', color: NAVY, textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 26px', height: '54px', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>Explore Corporate Policy Support <Arrow /></a>
              <a href="/atlas/#/sign-up" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '16px', fontWeight: '600', padding: '0 24px', height: '54px', display: 'inline-flex', alignItems: 'center', border: '1.5px solid rgba(255,255,255,0.55)' }}>Sign up free</a>
            </div>
          </div>

          <ol className="or-row" style={{ '--n': 4, listStyle: 'none', margin: '0', padding: '0' }}>
            {RETAINER_STEPS.map((s, i) => (
              <li key={s.title} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <Chevron first={i === 0} bg={s.bg} label={s.label} title={s.title} />
                <p style={{ margin: '0', paddingRight: '24px', fontSize: '15.5px', lineHeight: '1.55', color: ON_NAVY }}>{s.text}</p>
              </li>
            ))}
          </ol>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.18)', paddingTop: '32px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <h3 style={{ margin: '0', fontSize: '14px', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#ffffff' }}>Three plans</h3>
            <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '16px' }}>
              {PLANS.map((p) => (
                <li key={p.key} style={{ background: 'rgba(255,255,255,0.06)', borderTop: `4px solid ${p.featured ? SUN : p.key === 'tracker' ? LAGOON : SKY}`, padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <h4 style={{ margin: '0', fontSize: '20px', lineHeight: '1.25', fontWeight: '700', color: '#ffffff' }}>{p.name}</h4>
                  <p style={{ margin: '0', display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '6px', color: '#ffffff' }}>
                    <span style={{ fontSize: '24px', fontWeight: '700' }}>{p.price}</span>
                    {p.per ? <span style={{ fontSize: '15px', color: ON_NAVY }}>{p.per}</span> : null}
                  </p>
                  {p.trial ? <p style={{ margin: '0', fontSize: '14.5px', fontWeight: '700', color: SUN }}>{p.trial}</p> : p.key === 'tracker' ? <p style={{ margin: '0', fontSize: '14.5px', fontWeight: '700', color: ON_NAVY }}>{p.note}</p> : null}
                  <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55', color: ON_NAVY }}>{p.who}</p>
                  <a href={p.href || `${RETAINER}?plan=${p.key}#sign-up`} className="or-next" style={{ marginTop: 'auto', paddingTop: '6px', color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px' }}><span>{p.cta}</span> <Arrow /></a>
                </li>
              ))}
            </ul>
            <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.6', color: ON_NAVY }}>Prices are in US dollars. <a href={`${RETAINER}#plans`} style={{ color: '#ffffff', fontWeight: '700' }}>Compare what each plan includes</a></p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ margin: '0', fontSize: '14px', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#ffffff' }}>Policy areas we track</h3>
            <ul aria-label="Policy areas we track" style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {AREAS.map((a) => <li key={a} style={{ fontSize: '14px', fontWeight: '600', color: '#ffffff', border: '1px solid rgba(255,255,255,0.35)', padding: '7px 12px' }}>{a}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* The Association Policy Desk, in brief; the full offer and the request form are on its own page */}
      <section id="associations" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: MIST }}>
        <div style={{ ...WRAP, display: 'flex', flexDirection: 'column', gap: '36px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 64px', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={kicker(NAVY)}>{DESK}</p>
              <h2 style={H2}>For industry associations: a policy team whenever policymakers act</h2>
              <p style={{ ...LEAD, marginTop: '4px' }}>When a government introduces a new policy, regulation or strategy, fintech, payments, digital financial services and banking associations have to respond for their members. We act as their policy desk, across the Global South, including Africa.</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
              <a href={DESK_HREF} style={{ background: NAVY, color: '#ffffff', textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 26px', height: '54px', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>Learn more <Arrow /></a>
              <a href={`${DESK_HREF}?type=response#request`} style={{ background: '#ffffff', color: NAVY, textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 24px', height: '54px', display: 'inline-flex', alignItems: 'center', border: `1.5px solid ${NAVY}` }}>Request a policy response</a>
            </div>
          </div>
          <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: '16px' }}>
            {DESK_OFFERS.map((o) => (
              <li key={o.key} style={{ background: '#ffffff', borderTop: `4px solid ${o.featured ? SUN : o.key === 'tracker' ? LAGOON : SKY}`, padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <h3 style={{ margin: '0', fontSize: '20px', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>{o.name}</h3>
                <p style={{ margin: '0', display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '6px', color: NAVY }}>
                  <span style={{ fontSize: '26px', fontWeight: '700' }}>{o.price}</span>
                  <span style={{ fontSize: '15px', fontWeight: '600', color: '#4F5B66' }}>{o.per}</span>
                </p>
                <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55', fontWeight: '600', color: NAVY }}>{o.who}</p>
                <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{o.short}</p>
              </li>
            ))}
          </ul>
          <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.6' }}>Prices are in US dollars. <a href={DESK_HREF} style={{ color: NAVY, fontWeight: '700' }}>See everything the Association Policy Desk includes</a></p>
        </div>
      </section>

      {experience.length ? (
        <Section id="experience" kicker="Selected experience" title="Policy work our specialists have led" aside={<MoreLink href="/experience/?ws=Policy">All policy experience</MoreLink>}>
          <ExperienceCards items={experience} />
        </Section>
      ) : null}

      <Section id="who-for" bg={MIST} kicker="Who we do it for" title="In every practice, and across the market">
        <div className="or-split">
          <ul aria-label="Policy in each practice" style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {PRACTICES.map((p) => (
              <li key={p.name}>
                <a className="ws-link" href={p.href} style={{ background: '#ffffff', border: `1px solid ${LINE}`, padding: '18px 20px', display: 'flex', gap: '16px', alignItems: 'center', color: NAVY, textDecoration: 'none' }}>
                  <Mark colour={p.colour} />
                  <span style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '17px', fontWeight: '700', lineHeight: '1.3' }}>{p.name}</span>
                    <span style={{ fontSize: '15px', lineHeight: '1.5', color: '#404041' }}>{p.line}</span>
                  </span>
                  <Arrow />
                </a>
              </li>
            ))}
          </ul>
          <div style={{ background: '#ffffff', borderTop: `4px solid ${SUNSET}`, padding: 'clamp(26px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={kicker(NAVY)}>Who we work with</p>
            <h3 style={{ margin: '0', fontSize: 'clamp(22px, 2vw, 26px)', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>Those who make the rules, and those who follow them</h3>
            <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>We draft rules with the authorities, and help the market understand and respond to them, always openly and with each country's interest first.</p>
            <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {WHO.map((t) => (
                <li key={t} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '15.5px', lineHeight: '1.5', color: NAVY }}><Tick fill={MIST} stroke={NAVY} /><span>{t}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* Workstream lead (Toch, 17 December 2026): Alexandra leads all of policy, including both products above.
          Leads come last on every practice and workstream page (Toch, 17 December 2026). */}
      <LeadBlock person={POLICY_LEAD} lead={lead} bio={POLICY_LEAD_BIO} bg="#ffffff" />

      <WorkstreamStrip current="Policy" />
      <Band text="Drafting a law, a regulation or the rules of a payment scheme?" />
    </Page>
  );
}
