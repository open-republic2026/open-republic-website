// Research and insight workstream page (Toch, 15 December 2026), in the same style as Programme management and
// Impact measurement. The figures in the "primary data" callout come from published Experience entries
// (State of Inclusive Instant Payment Systems in Africa 2026 and the Africa Trade Barometer); keep them in step.
// Monica leads the workstream (Toch, 17 December 2026); her block keeps "Copy email", so the page loads on the client.
import React from 'react';
import { NAVY, DEEP, SKY, LAGOON, LEAF, SUN, SUNSET, MIST, LINE, ON_NAVY, Page, Hero, Section, ListPanel, Steps, ExperienceCards, MoreLink, WorkstreamStrip, Band, Mark, Arrow, LeadBlock } from './WorkstreamParts.jsx';
import { NEWSLETTERS, newsletterHref } from '../../lib/newsletters.js';

const PUBLIC = [
  ['Landscape studies', 'How systems are designed, governed and funded across a region'],
  ['Market diagnostics', 'Where a market stands before a strategy, a reform or a new programme'],
  ['Readiness assessments', 'Whether a place, system or institution is ready for a change'],
  ['Gender and inclusion', 'Who is left out and why, from social norms to product design'],
  ['Competition and affordability', 'Market structure, fees and what they mean for the people who pay them'],
];

const MARKET = [
  ['Market sizing', 'How big a market is, who serves it and how fast it is growing'],
  ['Customer research', 'What people and businesses need, do and will pay for'],
  ['Sector reports', 'Reports and barometers that track a sector over time'],
  ['Opportunity scans', 'Where to enter, partner or invest, across several markets'],
  ['Behavioural insight', 'Testing what changes behaviour, then scaling what works'],
];

const METHODS = [
  ['Surveys', 'Of households, businesses, agents and institutions, designed to be repeated.', SKY],
  ['Interviews and focus groups', 'With regulators, operators, providers and the people they serve.', LAGOON],
  ['System and market data', 'Transaction, supervisory and market data, cleaned and analysed.', LEAF],
  ['Desk review and benchmarks', 'What has been published, and how other countries compare.', SUN],
  ['Indices and scorecards', 'Measures that track progress year on year, such as a digital payments index.', SUNSET],
  ['Validation', 'Findings tested with the people who know the market, before they are final.', SKY],
];

const APPROACH = [
  { title: 'Frame the question', text: 'Agree the decision the research must inform, and what evidence would change it.', colour: SKY,
    outputs: ['Research questions', 'Inception report'] },
  { title: 'Gather the evidence', text: 'Published sources first, then primary data where the answer is not yet known.', colour: LAGOON,
    outputs: ['Desk review', 'Surveys', 'Interviews', 'System data'] },
  { title: 'Analyse and test', text: 'Analysis that holds up, tested with the people who know the market.', colour: LEAF,
    outputs: ['Data analysis', 'Validation workshops'] },
  { title: 'Make it usable', text: 'Short findings and clear recommendations, with the data behind them.', colour: SUN,
    outputs: ['Reports and briefs', 'Dashboards', 'Datasets'] },
];

export default function ResearchInsight({ experience = [], lead }) {
  return (
    <Page>
      <Hero
        crumb="Research and insight"
        kicker="Workstream 06 · Shape · Sustain"
        title="Evidence behind every decision"
        lead="Market studies, diagnostics, surveys and data analysis for central banks, governments, development partners, foundations and companies. We collect primary data where it matters, and we write for the people who have to decide."
        strip={SUN}
      />

      <Section id="what" kicker="What we research" title="For public decisions and for business ones" lead="The same specialists who design payment, identity and data-sharing systems run the research, so they know which questions matter and where the data sits.">
        <div className="or-split">
          <ListPanel
            id="public"
            dark
            accent={SUN}
            kicker="For governments and development partners"
            title="Research for policy and programmes"
            text="For central banks, regulators, ministries, foundations and donors."
            rows={PUBLIC}
            footer="Written for the people who must decide, with the evidence in the annex."
          />
          <ListPanel
            id="market"
            accent={LAGOON}
            kicker="For providers and investors"
            title="Research for business decisions"
            text="For banks, payment companies, fintechs, insurers and investors."
            rows={MARKET}
            footer="From a single market to studies across the continent."
          />
        </div>
      </Section>

      <Section id="methods" bg={MIST} kicker="How we gather evidence" title="Primary data where the answer is not yet known" lead="We start with what has already been published. Where it falls short, we go and collect the evidence ourselves.">
        <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))', gap: '16px' }}>
          {METHODS.map(([t, d, c]) => (
            <li key={t} style={{ background: '#ffffff', padding: '22px 24px', display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <Mark colour={c} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <h3 style={{ margin: '0', fontSize: '17px', lineHeight: '1.35', fontWeight: '700', color: NAVY }}>{t}</h3>
                <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55' }}>{d}</p>
              </div>
            </li>
          ))}
        </ul>
        <div style={{ marginTop: '32px', background: NAVY, borderLeft: `6px solid ${SUNSET}`, padding: '20px 24px', display: 'flex', flexWrap: 'wrap', gap: '6px 24px', alignItems: 'baseline' }}>
          <span style={{ fontSize: '13px', fontWeight: '700', letterSpacing: '0.14em', textTransform: 'uppercase', color: SUN }}>At scale</span>
          <span style={{ flex: '1 1 420px', fontSize: '16px', lineHeight: '1.55', color: ON_NAVY }}>Our specialists have drawn on primary data from 18 markets for a continental report on instant payment systems, and surveyed more than 2,500 businesses for a barometer of trade across Africa.</span>
        </div>
      </Section>

      <Section id="approach" kicker="How we work" title="Research that answers the question you have to decide">
        <Steps items={APPROACH} />
      </Section>

      {experience.length ? (
        <Section id="experience" bg={MIST} kicker="Selected experience" title="Research our specialists have led" aside={<MoreLink href="/experience/?ws=Research%20and%20insight">All research experience</MoreLink>}>
          <ExperienceCards items={experience} />
        </Section>
      ) : null}

      <Section id="newsletters" kicker="Insight every week" title="Four newsletters from our practices" lead="Every Monday, each of our practices picks the development that mattered most for Africa that week and explains why, then rounds up the rest of the week's news." aside={<MoreLink href="/insights/newsletters/">All newsletters</MoreLink>}>
        <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '16px' }}>
          {NEWSLETTERS.map((n) => (
            <li key={n.key}>
              <a href={newsletterHref(n.key)} className="ws-link" style={{ height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '8px', padding: '20px 22px 22px', background: '#ffffff', border: `1px solid ${LINE}`, borderTop: `5px solid ${n.colour}`, color: NAVY, textDecoration: 'none' }}>
                <span style={{ fontSize: '20px', lineHeight: '1.25', fontWeight: '700' }}>{n.name}</span>
                <span style={{ fontSize: '15px', lineHeight: '1.5', color: '#404041' }}>{n.tagline}</span>
                <span className="ws-more" style={{ marginTop: 'auto', paddingTop: '6px', fontSize: '15px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '8px', color: DEEP }}>Read and subscribe <Arrow /></span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <LeadBlock
        person={{ slug: 'monica-fluke', name: 'Monica Fluke', title: 'Manager' }}
        lead={lead}
        bio="Monica leads our research and insight workstream. She led a landscape study of instant payment systems in Africa for the Alliance for Financial Inclusion, managed a GSMA white paper on how open banking can strengthen mobile money ecosystems and contributed to AfricaNenda's State of Inclusive Instant Payment Systems in Africa reports. She brings behavioural science to her research, from customer journey mapping to the design of behavioural interventions. Based in Johannesburg."
      />

      <WorkstreamStrip current="Research and insight" />
      <Band text="Need evidence before a big decision? Tell us the question and the right specialist will get back to you." />
    </Page>
  );
}
