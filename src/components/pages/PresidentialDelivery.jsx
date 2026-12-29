// Presidential Delivery Unit page (Toch, 17 December 2026: "create a dedicated page for the Presidential Delivery
// Unit, and make me in charge of that to be the lead"), in the same style as the workstream pages. It grows out of
// the Presidential delivery section on What we do (29 November 2026), which now links here. As there: no clients,
// budgets, funders or track record are named or claimed. Tochukwu leads it; his block keeps "Copy email", so the page
// loads on the client.
import React from 'react';
import {
  NAVY, SKY, LAGOON, LEAF, SUN, SUNSET, MIST, LINE, ON_NAVY, WRAP, H2, LEAD, kicker,
  Page, Hero, Section, ListPanel, Badge, Chevron, Tick, Mark, Arrow, MoreLink, Band, LeadBlock,
} from './WorkstreamParts.jsx';

const WITHOUT = [
  ['Many owners', 'Each ministry and agency runs its own piece, and no one answers for the whole'],
  ['Slow decisions', 'Issues that cross ministries wait for meetings that never quite settle them'],
  ['Systems built apart', 'Identity, payments, data exchange and online services that do not connect'],
  ['Progress no one sees', 'Reports on activity, not on the results people notice'],
  ['Skills that leave', 'Know-how that walks out with each adviser and supplier'],
];

const WITH = [
  ['One plan', 'A short list of priorities, costed and sequenced, that everyone works to'],
  ['Fast decisions', 'A mandate from the head of state to resolve issues across ministries'],
  ['Joined-up systems', 'Identity, payments, data exchange and services designed to work together'],
  ['Visible results', 'A few clear measures, reported to the cabinet and the public'],
  ['Lasting capability', 'A permanent government team, trained from the first day, that takes over'],
];

const JOBS = [
  ['Sets the priorities', 'Agrees a short list of digital priorities with the head of state and turns them into a costed, sequenced roadmap.'],
  ['Aligns everyone behind one plan', 'Brings ministries, agencies and development partners behind the roadmap, with clear owners and fast decisions.'],
  ['Keeps delivery on track', 'Runs the programme office: tracks every commitment, manages suppliers against milestones and unblocks problems early.'],
  ['Joins up the building blocks', 'Connects digital identity, payments, data exchange and digital government so they work together for people and businesses.'],
  ['Shows the results', 'Reports progress to the head of state, the cabinet and the public with a small set of clear measures.'],
  ['Builds the team that takes over', 'Recruits and trains a permanent government unit from the first day, and hands over when it is ready.'],
];

// Programme Co-Pilot as the unit's programme office (Toch, 22 December 2026)
const COPILOT = [
  'Actions and decisions from every ministry in one place, each with an owner and a date',
  'What is overdue, blocked or waiting on someone, flagged early',
  'Meeting packs, minutes and status reports drafted for the unit to approve',
  'The full record passes to the permanent team at handover',
];

const PHASES = [
  { bg: SUNSET, label: 'Phase 1', title: 'Set up', text: 'We agree the mandate and the priorities with the head of state, bring in the unit and set up how it reports, decides and tracks progress.' },
  { bg: SUN, label: 'Phase 2', title: 'Deliver together', text: 'We run the unit side by side with the government team: the roadmap, the programme office, the problem solving and the reporting.' },
  { bg: LEAF, label: 'Phase 3', title: 'Hand over', text: 'The permanent unit leads and we step back to support it, with an exit plan agreed from the first day.' },
];

const PRINCIPLES = [
  ['At the centre of government', 'The unit reports to the president or prime minister, with the mandate to resolve issues across ministries.'],
  ['Ministries stay in charge', 'We reinforce the ministries and agencies that deliver. Ownership stays with them.'],
  ['Small and senior', 'A few experienced people who have delivered programmes like these, not a large team that runs in parallel to government.'],
  ['Built to hand over', 'Knowledge transfer and an exit plan start on day one, so the capability stays in government.'],
];

const PRACTICES = [
  { name: 'Payments and transaction banking', href: '/what-we-do/payments-and-transaction-banking/', colour: SKY, line: 'Government payments, revenue collection and the national payment system' },
  { name: 'Digital financial services', href: '/what-we-do/digital-financial-services/', colour: SUNSET, line: 'Social payments, savings and credit that reach people outside the banks' },
  { name: 'Digital government', href: '/what-we-do/digital-government/', colour: LAGOON, line: 'Public services online, from strategy to take-up' },
  { name: 'Identity', href: '/what-we-do/identity/', colour: LEAF, line: 'Digital identity that lets people reach services safely' },
  { name: 'Open Economy', href: '/what-we-do/open-economy/', colour: SUN, line: 'Data shared safely between agencies and providers, with consent' },
];

const WORKSTREAMS = [
  ['Strategy', '/what-we-do/strategy/'],
  ['Policy', '/what-we-do/policy/'],
  ['Programme management', '/what-we-do/programme-management/'],
  ['Inclusion', '/what-we-do/inclusion/'],
  ['Impact measurement', '/what-we-do/impact-measurement/'],
  ['Research and insight', '/what-we-do/research-and-insight/'],
  ['Artificial intelligence', '/what-we-do/ai/'],
];

export default function PresidentialDelivery({ lead }) {
  return (
    <Page>
      <Hero
        kicker="Presidential Delivery Unit · For presidents and prime ministers"
        title="Delivery units that turn a head of state's digital priorities into results"
        lead="Digital transformation cuts across ministries, agencies and funders, and large programmes often stall between them. We set up and run a small, senior delivery unit in the office of the president or prime minister, so the government's digital priorities are delivered, joined up and visible to the people they serve."
        strip={SUNSET}
      />

      <Section id="why" kicker="Why a delivery unit" title="One mandate, one plan, one place where problems get solved" lead="Every digital priority needs several ministries, agencies, suppliers and funders to move together. A delivery unit gives them a single plan and a direct line to the head of state.">
        <div className="or-split">
          <ListPanel
            id="without"
            dark
            accent={SUNSET}
            kicker="Without a delivery unit"
            title="Where digital programmes stall"
            rows={WITHOUT}
          />
          <ListPanel
            id="with"
            accent={LAGOON}
            kicker="With a delivery unit"
            title="What changes"
            rows={WITH}
            footer="Ministries and agencies stay in charge of delivery. The unit helps them deliver."
          />
        </div>
      </Section>

      <Section id="what" bg={MIST} kicker="What the unit does" title="Six jobs, from setting the priorities to handing over">
        <ol style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))', gap: '16px' }}>
          {JOBS.map(([t, d], i) => (
            <li key={t} style={{ background: '#ffffff', padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Badge n={String(i + 1).padStart(2, '0')} colour={[SUNSET, SUN, LEAF, LAGOON, SKY, SUNSET][i]} />
              <h3 style={{ margin: '0', fontSize: '19px', lineHeight: '1.3', fontWeight: '700', color: NAVY }}>{t}</h3>
              <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{d}</p>
            </li>
          ))}
        </ol>
        <div id="programme-co-pilot" className="or-split" style={{ scrollMarginTop: '24px', marginTop: '16px', gap: '28px 48px', background: NAVY, color: ON_NAVY, borderTop: `4px solid ${SUN}`, padding: 'clamp(26px, 3vw, 40px)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={kicker(SUN)}>The unit's programme office</p>
            <h3 style={{ margin: '0', fontSize: 'clamp(22px, 2vw, 26px)', lineHeight: '1.25', fontWeight: '700', color: '#ffffff' }}>Run on Programme Co-Pilot</h3>
            <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>Where a unit needs it, the programme office runs on Programme Co-Pilot, our own tool enabled by artificial intelligence (AI). It keeps every priority, action and decision on one record and shows what is on track and what is stuck.</p>
            <MoreLink href="/what-we-do/programme-management/#programme-co-pilot" colour="#ffffff">See what Programme Co-Pilot does</MoreLink>
          </div>
          <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '14px' }}>
            {COPILOT.map((t) => (
              <li key={t} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '16px', lineHeight: '1.5', color: '#ffffff' }}><Tick fill={SUN} stroke={NAVY} /><span>{t}</span></li>
            ))}
          </ul>
        </div>
      </Section>

      <section id="how-it-runs" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: NAVY, color: ON_NAVY }}>
        <div style={{ ...WRAP, display: 'flex', flexDirection: 'column', gap: '40px' }}>
          <div style={{ maxWidth: '720px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={kicker(SUN)}>How it runs</p>
            <h2 style={{ ...H2, color: '#ffffff' }}>Set up, deliver together, hand over</h2>
            <p style={{ ...LEAD, marginTop: '4px', color: ON_NAVY }}>The unit is built to make itself unnecessary. The government's own team runs more of it at every phase.</p>
          </div>
          <ol className="or-row" style={{ '--n': 3, listStyle: 'none', margin: '0', padding: '0' }}>
            {PHASES.map((p, i) => (
              <li key={p.title} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <Chevron first={i === 0} bg={p.bg} label={p.label} title={p.title} />
                <p style={{ margin: '0', paddingRight: '24px', fontSize: '15.5px', lineHeight: '1.55', color: ON_NAVY }}>{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Section id="principles" kicker="How the unit works" title="Small, senior and built to hand over">
        <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '32px' }}>
          {PRINCIPLES.map(([t, d]) => (
            <li key={t} style={{ borderTop: `2px solid ${NAVY}`, paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Tick fill={SUNSET} />
              <h3 style={{ margin: '0', fontSize: '19px', lineHeight: '1.3', fontWeight: '700', color: NAVY }}>{t}</h3>
              <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{d}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="behind-it" kicker="All our practices behind it" title="Specialists for every building block">
        <div className="or-split">
          <ul aria-label="What each practice brings" style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: MIST, borderTop: `4px solid ${SUNSET}`, padding: 'clamp(26px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <p style={kicker(NAVY)}>And our seven workstreams</p>
              <h3 style={{ margin: '0', fontSize: 'clamp(22px, 2vw, 26px)', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>From the strategy to the results</h3>
              <ul aria-label="Our seven workstreams" style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {WORKSTREAMS.map(([t, href]) => (
                  <li key={t}><a href={href} style={{ display: 'inline-flex', alignItems: 'center', minHeight: '40px', boxSizing: 'border-box', fontSize: '14.5px', fontWeight: '600', color: NAVY, background: '#ffffff', border: `1px solid ${LINE}`, padding: '8px 14px', textDecoration: 'none' }}>{t}</a></li>
                ))}
              </ul>
            </div>
            <div style={{ background: NAVY, color: ON_NAVY, padding: 'clamp(26px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={kicker(SUN)}>Global South DPI Learning Network</p>
              <h3 style={{ margin: '0', fontSize: 'clamp(22px, 2vw, 26px)', lineHeight: '1.25', fontWeight: '700', color: '#ffffff' }}>Learn from the governments that went first</h3>
              <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>We connect delivery units with peers who have built the same systems, centre of government to centre of government.</p>
              <MoreLink href="/learning-network/" colour="#ffffff">Explore the network</MoreLink>
            </div>
          </div>
        </div>
      </Section>

      <LeadBlock
        kicker="Presidential delivery lead"
        person={{ slug: 'tochukwu-egesi', name: 'Tochukwu Egesi', title: 'Managing Partner' }}
        lead={lead}
        bio="Tochukwu co-founded Open Republic and leads our presidential delivery work and our digital government practice. He has ten years of experience across more than 20 countries, leading national strategies, regional payment system programmes and impact measurement and learning partnerships with governments, central banks and development partners. Based in Dubai."
      />

      <Band text="Want your government's digital priorities delivered?" />
    </Page>
  );
}
