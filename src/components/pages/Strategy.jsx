// Strategy workstream page (Toch, 15 December 2026), in the same style as Programme management and Impact measurement.
// Experience cards come from cleared Experience entries tagged Strategy; nothing here names a client that is not on the site.
// Chinonso leads the workstream (Toch, 17 December 2026); his block keeps "Copy email", so the page loads on the client.
// Strategy Co-Pilot (Toch, 23 December 2026) has its own page; this page has a short section with its options.
// Toch, 23 December 2026: "Institutional strategy" is now "Corporate strategy", and it includes functional strategies.
import React from 'react';
import { NAVY, SKY, LAGOON, LEAF, SUN, SUNSET, MIST, ON_NAVY, LINE_ON_NAVY, Page, Hero, Section, ListPanel, Steps, ExperienceCards, MoreLink, WorkstreamStrip, Band, Tick, Arrow, LeadBlock } from './WorkstreamParts.jsx';
import { PLANS, PRICE_NOTE, HREF as COPILOT } from './StrategyCoPilot.jsx';

const NATIONAL = [
  ['Payment strategies', 'National payment and e-payments strategies, from the diagnostic to the action plan'],
  ['Financial inclusion', 'Strategies that bring more people and small businesses into formal finance'],
  ['Digital government and DPI', 'Roadmaps that make identity, payments, data sharing and online services work together'],
  ['Open economy', 'The order in which to open up banking, finance and data, and the rules each step needs'],
  ['Regional integration', 'Joining up payment infrastructure across the countries of a region'],
];

const CORPORATE = [
  ['Business plans', 'For switches and instant payment systems, including those becoming companies of their own'],
  ['Strategic plans', 'Five- to fifteen-year plans for operators, development banks and providers'],
  ['Payments strategies', "For a commercial bank's payments department or a lender: products, pricing, costs and partnerships"],
  ['Functional strategies', 'For each part of the organisation, such as technology, risk, people and finance, in line with the strategic plan'],
  ['Operating models', 'The structure, governance, people and processes that deliver the plan'],
  ['Growth and market entry', 'Where to compete, with which products and partners, and the costs, benefits and risks of each option'],
];

const CONTAINS = [
  ['A diagnostic built on data', 'Where the market, the infrastructure and the law stand today, and who is left out.'],
  ['Lessons from comparable markets', 'What worked elsewhere, and what will and will not travel.'],
  ['Choices, not wish lists', 'A short set of priorities, with the options weighed and the reasons on record.'],
  ['A costed action plan', 'Every action with an owner, a cost, a sequence and a deadline.'],
  ['Governance that works', 'Who steers, who decides and how problems get solved between the organisations involved.'],
  ['A results framework', 'Baselines and targets from the first year, so progress can be shown.'],
];

const APPROACH = [
  { title: 'Start from the evidence', text: 'A diagnostic of the market, the infrastructure, the law and the people the strategy must serve. Where there was a strategy before, we evaluate it first.', colour: SKY,
    outputs: ['Diagnostic', 'Evaluation of the last strategy', 'Benchmarks'] },
  { title: 'Agree the direction', text: 'A vision and a few priorities, tested with the teams that will deliver them.', colour: LAGOON,
    outputs: ['Vision and pillars', 'Options analysis', 'Validation workshops'] },
  { title: 'Plan the delivery', text: 'Actions with owners, costs and a sequence, and the governance to keep them moving.', colour: LEAF,
    outputs: ['Action plan', 'Costing', 'Governance and operating model'] },
  { title: 'Measure and renew', text: 'A results framework from day one, and reviews that keep the strategy current.', colour: SUN,
    outputs: ['Results framework', 'Midterm review', 'End-term evaluation'] },
];

const NEXT = [
  ['Programme management', 'Running the programmes that deliver it, for governments, companies, foundations and donors.', '/what-we-do/programme-management/'],
  ['Inclusion', 'Plans and campaigns that get everyone using what the strategy promises.', '/what-we-do/inclusion/'],
  ['Impact measurement', 'Showing what has changed, and shaping the next strategy.', '/what-we-do/impact-measurement/'],
];

export default function Strategy({ experience = [], lead }) {
  return (
    <Page>
      <Hero
        title="Strategies that public institutions and companies can deliver"
        lead="National and corporate strategies, roadmaps, business plans and operating models for central banks, ministries, banks, fintechs, payment system operators and funders. Each one comes with the costs, owners and results framework that turn it into action."
        strip={SKY}
      />

      <Section id="what" kicker="What we help shape" title="Strategies for countries, and for the companies that serve them" lead="Our specialists have written national strategies, and strategies for the banks, fintechs and switches that work within them, so each side is shaped with the other in mind.">
        <div className="or-split">
          <ListPanel
            id="national"
            dark
            accent={SUN}
            kicker="For governments and regulators"
            title="National strategies and roadmaps"
            text="For central banks, ministries, agencies and the development partners who fund them."
            rows={NATIONAL}
            footer="Where there was a strategy before, we start by evaluating it."
          />
          <ListPanel
            id="corporate"
            accent={SKY}
            kicker="For companies, operators and funders"
            title="Corporate strategy"
            text="For banks, fintechs, mobile money providers, insurers, switches and development finance institutions."
            rows={CORPORATE}
            footer="Plans that boards can approve, funders can back and teams can deliver."
          />
        </div>
      </Section>

      <Section id="contains" bg={MIST} kicker="Built to be delivered" title="What every strategy we write includes" lead="Each of these is in every strategy we write, so the office that owns it can deliver it.">
        <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))', gap: '16px' }}>
          {CONTAINS.map(([t, d]) => (
            <li key={t} style={{ background: '#ffffff', padding: '22px 24px', display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <Tick />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <h3 style={{ margin: '0', fontSize: '17px', lineHeight: '1.35', fontWeight: '700', color: NAVY }}>{t}</h3>
                <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55' }}>{d}</p>
              </div>
            </li>
          ))}
        </ul>
        <div style={{ marginTop: '32px', background: NAVY, borderLeft: `6px solid ${SUNSET}`, padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <p style={{ margin: '0', fontSize: '13px', fontWeight: '700', letterSpacing: '0.14em', textTransform: 'uppercase', color: SUN }}>After the strategy</p>
          <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.55', color: ON_NAVY, maxWidth: '820px' }}>The same team can carry the work on into delivery.</p>
          <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '12px 32px' }}>
            {NEXT.map(([t, d, href]) => (
              <li key={t}>
                <a href={href} className="or-next" style={{ display: 'flex', flexDirection: 'column', gap: '4px', color: '#ffffff', textDecoration: 'none', minHeight: '44px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: '700' }}>{t} <Arrow /></span>
                  <span style={{ fontSize: '14.5px', lineHeight: '1.5', color: ON_NAVY }}>{d}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="strategy-co-pilot" kicker="Strategy Co-Pilot" title="Once the strategy is approved, keep it on track" lead="Strategy Co-Pilot helps the office in charge of a national strategy deliver it: the Digital Co-Pilot, our online platform for following every action, indicator and meeting, and an Open Republic specialist beside your team if you want one." aside={<MoreLink href={COPILOT}>Explore Strategy Co-Pilot</MoreLink>}>
        <div style={{ background: NAVY, color: ON_NAVY, borderTop: `4px solid ${SUN}`, padding: 'clamp(26px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '16px 32px' }}>
            {PLANS.map((p) => (
              <li key={p.key} style={{ borderTop: `1px solid ${LINE_ON_NAVY}`, paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '18px', fontWeight: '700', color: '#ffffff' }}>{p.name}</span>
                <span style={{ fontSize: '15px', lineHeight: '1.5' }}>{p.short}</span>
                <span style={{ fontSize: '15px', fontWeight: '700', color: SUN }}>{`${p.price} a year`}</span>
              </li>
            ))}
          </ul>
          <p style={{ margin: '0', fontSize: '14.5px', lineHeight: '1.5' }}>{PRICE_NOTE}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <a href={COPILOT} style={{ background: '#ffffff', color: NAVY, textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '12px 24px', minHeight: '52px', boxSizing: 'border-box', lineHeight: '1.3', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>Explore Strategy Co-Pilot <Arrow /></a>
            <a href={`${COPILOT}#request`} style={{ color: '#ffffff', border: '1.5px solid rgba(255,255,255,0.55)', textDecoration: 'none', fontSize: '16px', fontWeight: '600', padding: '12px 22px', minHeight: '52px', boxSizing: 'border-box', lineHeight: '1.3', display: 'inline-flex', alignItems: 'center' }}>Ask for a demonstration</a>
          </div>
        </div>
      </Section>

      <Section id="approach" kicker="How we work" title="Written with the people who will deliver it">
        <Steps items={APPROACH} />
      </Section>

      {experience.length ? (
        <Section id="experience" kicker="Selected experience" title="Strategies our specialists have shaped" aside={<MoreLink href="/experience/?ws=Strategy">All strategy experience</MoreLink>}>
          <ExperienceCards items={experience} />
        </Section>
      ) : null}

      <LeadBlock
        person={{ slug: 'chinonso-ezebuiro', name: 'Chinonso Ezebuiro', title: 'Senior Associate' }}
        lead={lead}
        bio="Chinonso leads our strategy workstream and our digital financial services practice. He works on payments and financial services strategy and operating model design, with five years of experience advising payment switches, fintechs, banks and telecommunications operators in Nigeria and Ethiopia. He leads day-to-day delivery of the 15-year roadmap and five-year strategic plan for EthSwitch, Ethiopia's national payment switch. Based in Lagos."
      />

      <WorkstreamStrip current="Strategy" />
      <Band text="Planning a national strategy, a corporate strategy or a business plan?" />
    </Page>
  );
}
