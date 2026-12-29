// Inclusion workstream page. Redesigned on 15 December 2026 (Toch) to match the Programme management, Impact
// measurement and AI pages: the same hero, panels, phase arrows, linked rows, workstream strip and band
// (WorkstreamParts.jsx). The workstream lead block (Betty, from 17 December 2026) keeps "Copy email", so the page
// still loads on the client.
import React from 'react';
import {
  NAVY, SKY, MIST, SUN, LAGOON, LEAF, SUNSET, LINE, ON_NAVY, kicker,
  Page, Hero, Section, ListPanel, Chevron, Tick, Mark, Arrow, MoreLink, ExperienceCards, WorkstreamStrip, Band, LeadBlock,
} from './WorkstreamParts.jsx';

const DIGITAL = [
  ['Take-up plans', 'For public services as they move online'],
  ['Assisted channels', 'Agents and help for people who are offline or less confident'],
  ['Identity access', 'Registration for the people hardest to reach'],
  ['Inclusive design', 'Services for basic phones, local languages and low literacy'],
  ['Trust and skills', 'Awareness, trust and digital skills campaigns'],
];

const FINANCIAL = [
  ['Strategies', 'Financial inclusion strategies and roadmaps'],
  ['Merchant payments', 'Digital payments for merchants and first-time users'],
  ['Active customers', 'Turning registered accounts and wallets into ones people use'],
  ['Agent networks', 'Cash-in and cash-out close to where people live'],
  ['Government payments', 'Social transfers and other payments made to people digitally'],
  ['Closing gaps', 'Products and marketing that reach women, rural communities and small businesses'],
];

const STEPS = [
  { title: 'Map the journey', bg: SKY, text: 'We follow people and merchants through every step of a service, to see where they drop off and why.' },
  { title: 'Diagnose the behaviour', bg: LAGOON, text: 'We separate what people cannot do from what they choose not to do.' },
  { title: 'Design the intervention', bg: LEAF, text: 'Defaults, prompts, pricing, messages and changes to the service, each aimed at a barrier we found.' },
  { title: 'Test and measure', bg: SUN, text: 'We test with the people it is for, and track take-up and use with our impact measurement team.' },
];

const PRACTICES = [
  { name: 'Payments and transaction banking', href: '/what-we-do/payments-and-transaction-banking/', colour: SKY, line: 'A plan for a central bank or a bank to bring in small merchants' },
  { name: 'Digital financial services', href: '/what-we-do/digital-financial-services/', colour: SUNSET, line: 'Savings, credit and insurance designed with women, rural customers and people on low incomes' },
  { name: 'Digital government', href: '/what-we-do/digital-government/', colour: LAGOON, line: 'A digital inclusion plan for a newly digitised public service' },
  { name: 'Identity', href: '/what-we-do/identity/', colour: LEAF, line: 'A registration and use plan for the people hardest to reach' },
  { name: 'Open Economy', href: '/what-we-do/open-economy/', colour: SUN, line: 'Use cases that bring small businesses into open finance' },
];

const INSTITUTIONS = [
  'Central banks and financial regulators',
  'Ministries and digital government agencies',
  'Identity authorities',
  'Payment switch operators',
  'Banks, mobile money providers and fintechs',
  'Development partners and funders',
];

export default function Inclusion({ lead, experience = [], insight = false }) {
  return (
    <Page>
      <Hero
        title="Getting everyone using digital and financial services"
        lead="Digital and financial services help people only once they use them. We help governments, regulators, banks, mobile money providers and their development partners bring people and merchants in, and keep them there, with behavioural economics behind every plan."
        strip={SUNSET}
      />

      <Section id="what-we-do" kicker="What we do" title="Two areas of inclusion, one aim" lead="The two go together: people need to be online, and able to prove who they are, before they can pay, save, borrow or receive money digitally.">
        <div className="or-split">
          <ListPanel
            id="digital-inclusion"
            accent={LAGOON}
            kicker="Digital inclusion"
            title="Bringing people online and into digital public services"
            text="So no one is left behind as services move online."
            rows={DIGITAL}
          />
          <ListPanel
            id="financial-inclusion"
            dark
            accent={SUN}
            kicker="Financial inclusion"
            title="Bringing people and businesses into the financial system"
            text="People, merchants and small businesses, and helping them use it."
            rows={FINANCIAL}
          />
        </div>
      </Section>

      <Section id="behavioural-economics" bg={MIST} kicker="Behavioural economics" title="Designed around how people behave" lead="Access is not the same as use. Many people who could use a digital service do not, because of trust, habit, cost, confidence or convenience. We find those reasons and design around them.">
        <ol className="or-row" style={{ '--n': 4, listStyle: 'none', margin: '0', padding: '0' }}>
          {STEPS.map((s, i) => (
            <li key={s.title} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <Chevron first={i === 0} bg={s.bg} label={`Step ${i + 1}`} title={s.title} />
              <p style={{ margin: '0', paddingRight: '20px', fontSize: '15.5px', lineHeight: '1.55' }}>{s.text}</p>
            </li>
          ))}
        </ol>
        <div style={{ marginTop: '32px', background: NAVY, borderLeft: `6px solid ${SUNSET}`, padding: '20px 24px', display: 'flex', flexWrap: 'wrap', gap: '6px 24px', alignItems: 'baseline' }}>
          <span style={{ fontSize: '13px', fontWeight: '700', letterSpacing: '0.14em', textTransform: 'uppercase', color: SUN }}>COM-B</span>
          <span style={{ flex: '1 1 420px', fontSize: '16px', lineHeight: '1.55', color: ON_NAVY }}>Our diagnosis uses the capability, opportunity, motivation and behaviour framework, so every intervention answers a barrier we have found, not one we assumed.</span>
        </div>
      </Section>

      <Section id="who-for" kicker="Who we do it for" title="In every practice, with the organisations that reach people">
        <div className="or-split">
          <ul aria-label="Inclusion in each practice" style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {PRACTICES.map((p) => (
              <li key={p.name}>
                <a className="ws-link" href={p.href} style={{ border: `1px solid ${LINE}`, padding: '18px 20px', display: 'flex', gap: '16px', alignItems: 'center', color: NAVY, textDecoration: 'none' }}>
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
          <div style={{ background: MIST, borderTop: `4px solid ${SUN}`, padding: 'clamp(26px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={kicker(NAVY)}>Who we work with</p>
            <h3 style={{ margin: '0', fontSize: 'clamp(22px, 2vw, 26px)', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>The organisations that bring services to people</h3>
            <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '12px 24px' }}>
              {INSTITUTIONS.map((t) => (
                <li key={t} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '15.5px', lineHeight: '1.5', color: NAVY }}><Tick fill="#ffffff" stroke={NAVY} /><span>{t}</span></li>
              ))}
            </ul>
            <p style={{ margin: '8px 0 0', paddingTop: '16px', borderTop: `1px solid ${LINE}`, fontSize: '15.5px', lineHeight: '1.55' }}>We also connect you with peers who have brought people into digital and financial services in their own countries, through our Global South DPI Learning Network.</p>
            <div style={{ marginTop: 'auto' }}><MoreLink href="/learning-network/">Explore the network</MoreLink></div>
          </div>
        </div>
      </Section>

      {experience.length || insight ? (
        <Section
          id="experience"
          kicker="Selected experience"
          title="Inclusion work our specialists have led"
          aside={(
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 28px' }}>
              <MoreLink href="/experience/?ws=Inclusion">All inclusion experience</MoreLink>
              <MoreLink href="/insights/">All insights</MoreLink>
            </div>
          )}
        >
          <ExperienceCards items={experience} min={260}>
            {insight ? (
              <a className="ws-link" href="/insights/what-makes-an-instant-payment-system-inclusive/" style={{ background: NAVY, padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: '10px', color: ON_NAVY, textDecoration: 'none' }}>
                <p style={{ margin: '0', fontSize: '13px', fontWeight: '600', color: SUN }}>Research · Payments</p>
                <h3 style={{ margin: '0', fontSize: '19px', lineHeight: '1.35', fontWeight: '700', color: '#ffffff' }}>What makes an instant payment system inclusive?</h3>
                <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55' }}>A fast, widely connected system can still leave people out. Inclusion depends on who can take part, what it costs and which payments it carries.</p>
                <span className="ws-more" style={{ marginTop: 'auto', paddingTop: '6px', color: '#ffffff', fontSize: '15px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>Read the research <Arrow /></span>
              </a>
            ) : null}
          </ExperienceCards>
        </Section>
      ) : null}

      <LeadBlock
        person={{ slug: 'betty-chiwayu', name: 'Betty Chiwayu', title: 'Partner' }}
        lead={lead}
        bio="Betty leads our inclusion and programme management workstreams. Her financial inclusion work includes the design of Uganda's second National Financial Inclusion Strategy, the National Bank of Rwanda's roadmap for digitising savings groups and CGAP research on how payment choice affects women who receive government payments. She led AfricaNenda's State of Inclusive Instant Payment Systems in Africa 2026 report. Based in Harare."
      />

      <WorkstreamStrip current="Inclusion" />
      <Band text="Want more people using your service?" />
    </Page>
  );
}
