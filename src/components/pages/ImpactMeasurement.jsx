// Impact measurement workstream page (Toch, 15 December 2026; tightened the same day).
// Always "impact measurement", never "monitoring and evaluation". Covers digital public infrastructure (our
// distinction) and, beyond it, digital financial services (Toch, 15 December 2026).
import React from 'react';
import { NAVY, SKY, LAGOON, LEAF, SUN, SUNSET, MIST, ON_NAVY, Page, Hero, Section, ListPanel, Chevron, Steps, ExperienceCards, MoreLink, WorkstreamStrip, Band } from './WorkstreamParts.jsx';

const DPI = [
  ['Payment systems', 'Payment strategies, switches and instant payment systems'],
  ['Digital identity', 'Coverage, use and trust, and who is still missing'],
  ['Digital government', 'Services reached, time saved and costs cut'],
  ['Data sharing', 'Uptake and outcomes of open banking and open finance'],
  ['Readiness and maturity', 'Where a country stands, and how fast it is moving'],
];

const DFS = [
  ['Mobile money and agents', 'Reach, use and the health of agent networks'],
  ['Credit, savings and insurance', 'Who takes up digital products, and how they fare'],
  ['Merchant payments', 'Acceptance, costs and sales for small businesses'],
  ['Government payments', 'Social transfers paid digitally, and what changed for recipients'],
  ['Products and investments', 'What a product or a portfolio changed for customers, for companies and their investors'],
  ['Inclusion programmes', 'Programmes and facilities funded by donors and foundations'],
];

const CHAIN = [
  { title: 'Access', bg: SKY, text: 'Who can use the system or service, and who still cannot.' },
  { title: 'Use', bg: LAGOON, text: 'Who uses it, how often and for what.' },
  { title: 'Quality and trust', bg: LEAF, text: 'Whether it is reliable, affordable and safe, and whether people trust it.' },
  { title: 'Outcomes', bg: SUN, text: 'Time and money saved, income earned and services reached.' },
];

const APPROACH = [
  { title: 'Agree what success looks like', text: 'With you and your funders or investors, before the work starts.', colour: SKY,
    outputs: ['Theory of change', 'Results framework', 'Targets'] },
  { title: 'Set the baseline', text: 'Measure where things stand before anything changes.', colour: LAGOON,
    outputs: ['Baseline surveys', 'System data', 'Indices'] },
  { title: 'Track as you deliver', text: 'A few measures, reviewed often, so you can change course in time.', colour: LEAF,
    outputs: ['Dashboards', 'Learning reviews'] },
  { title: 'Evaluate and report', text: 'Show what changed, for whom and why, and shape the next strategy.', colour: SUN,
    outputs: ['Midterm and final evaluations', 'Impact evaluations', 'Reports for funders and the public'] },
];

export default function ImpactMeasurement({ experience = [] }) {
  return (
    <Page>
      <Hero
        title="Showing what has changed, and for whom"
        lead="Digital public infrastructure (DPI) and digital financial services (DFS) are built to change lives. We show whether they do, with baselines, results frameworks and evaluations that tell governments, regulators, companies, investors and funders what is working, for whom and why."
        strip={LEAF}
      />

      <Section id="where" kicker="Where we measure" title="DPI and DFS programmes" lead="Our specialists design and run DPI, so we know what to measure and where the data sits. We bring the same rigour to impact assessment across digital financial services, well beyond DPI.">
        <div className="or-split">
          <ListPanel
            id="dpi"
            dark
            accent={SUN}
            kicker="Digital public infrastructure"
            title="DPI impact assessment"
            text="For central banks, ministries, agencies, operators and their funders."
            rows={DPI}
            footer="Measured by specialists who also design DPI, so the measures fit the system."
          />
          <ListPanel
            id="dfs"
            accent={LEAF}
            kicker="Digital financial services"
            title="DFS impact assessment"
            text="For banks, providers, investors, regulators, foundations and donors."
            rows={DFS}
            footer="From a single product to a programme across several countries."
          />
        </div>
      </Section>

      <Section id="what-we-measure" bg={MIST} kicker="What we measure" title="From access to real change in people's lives" lead="A system that is live is not yet a system that is used. We measure the whole chain, so you can see where people drop out.">
        <ol className="or-row" style={{ '--n': 4, listStyle: 'none', margin: '0', padding: '0' }}>
          {CHAIN.map((c, i) => (
            <li key={c.title} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <Chevron first={i === 0} bg={c.bg} title={c.title} />
              <p style={{ margin: '0', paddingRight: '20px', fontSize: '15.5px', lineHeight: '1.55' }}>{c.text}</p>
            </li>
          ))}
        </ol>
        <div style={{ marginTop: '32px', background: NAVY, borderLeft: `6px solid ${SUNSET}`, padding: '20px 24px', display: 'flex', flexWrap: 'wrap', gap: '6px 24px', alignItems: 'baseline' }}>
          <span style={{ fontSize: '13px', fontWeight: '700', letterSpacing: '0.14em', textTransform: 'uppercase', color: SUN }}>Inclusion gaps</span>
          <span style={{ flex: '1 1 420px', fontSize: '16px', lineHeight: '1.55', color: ON_NAVY }}>At every step we break results down by gender, age, place and business size, to show who is being left behind.</span>
        </div>
      </Section>

      <Section id="approach" kicker="How we work" title="Planned with the programme, not added at the end">
        <Steps items={APPROACH} />
      </Section>

      {experience.length ? (
        <Section id="experience" bg={MIST} kicker="Selected experience" title="Impact measurement our specialists have led" aside={<MoreLink href="/experience/?ws=Impact%20measurement">All impact measurement experience</MoreLink>}>
          <ExperienceCards items={experience} />
        </Section>
      ) : null}

      <WorkstreamStrip current="Impact measurement" />
      <Band text="Need to show what your programme or product has changed?" />
    </Page>
  );
}
