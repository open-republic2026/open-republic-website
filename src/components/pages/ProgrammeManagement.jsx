// Programme management workstream page (Toch, 15 December 2026; tightened the same day): what programme management
// means at Open Republic, from the first diagnostic to transition and close-out, across all five practices.
// Knowledge transfer moved here from How we work. The roadmap shows a typical technology-based programme (payment
// system, identity system or open economy); Toch asked that no client or country be named there.
// Betty leads the workstream (Toch, 17 December 2026); her block keeps "Copy email", so the page loads on the client.
// Toch, 22 December 2026: the page also says we can place resident staff in the country for programmes that need it,
// and that we also provide Programme Co-Pilot, our AI-enabled programme office tool (copilot.open-republic.co).
import React from 'react';
import {
  NAVY, DEEP, SKY, MIST, SUN, LAGOON, LEAF, SUNSET, MUTED, LINE, ON_NAVY, WRAP, CHIP, kicker, H2, LEAD,
  Page, Hero, Section, Badge, Chevron, Tick, Mark, Arrow, MoreLink, WorkstreamStrip, Band, LeadBlock,
} from './WorkstreamParts.jsx';
import ExperienceSection from '../experience/ExperienceSection.jsx';

const STAGES = [
  { n: '01', colour: SKY, title: 'Diagnose', text: 'Know where you stand and what the programme has to solve.',
    items: ['Research and diagnostics', 'Technology approach assessment', 'Business strategy and needs assessment'] },
  { n: '02', colour: LAGOON, title: 'Plan and align', text: 'One strategy and one plan, agreed by everyone with a stake.',
    items: ['Programme strategy and alignment', 'Implementation planning', 'Legal and regulatory risk', 'Legal and regulatory frameworks', 'Risk management frameworks'] },
  { n: '03', colour: LEAF, title: 'Procure', text: 'Choose the technology and the vendor, and agree terms that protect you.',
    items: ['Requests for proposals for technology', 'Vendor selection', 'Contracting support', 'Evaluation of vendors and the contracting process'] },
  { n: '04', colour: SUN, title: 'Deliver and operationalise', text: 'Run the programme and get the whole ecosystem ready for go-live.',
    items: ['Vendor and programme management', 'Operating unit plan, set-up and recruitment', 'Change management for ecosystem players and end users', 'Go-to-market strategy and roll-out'] },
  { n: '05', colour: SUNSET, title: 'Transfer and close', text: 'Leave a team that owns the system and runs it without us.',
    items: ['Knowledge transfer', 'Transition', 'Close-out'] },
];

// A typical technology-based programme: a payment switch, an identity system or an open economy platform.
// Durations are typical ranges; phases 1 and 2 overlap.
const PHASES = [
  { label: 'Phase 0', title: 'Inception', when: '1 to 2 months', bg: NAVY, fg: '#ffffff', accent: NAVY,
    groups: [{ items: ['Programme inception', 'Governance and work plan'] }] },
  { label: 'Phase 1', title: 'Assess and plan', when: '4 to 6 months', bg: DEEP, fg: '#ffffff', accent: DEEP,
    groups: [
      { label: 'Technology and strategy', items: ['Technology approach assessment', 'Business strategy and needs assessment', 'Assessment of participants and users', 'Technology selection'] },
      { label: 'Programme and ecosystem', items: ['Programme strategy and alignment', 'Implementation planning', 'Change management'] },
    ] },
  { label: 'Phase 2', title: 'Procure and prepare', when: '9 to 12 months', bg: LAGOON, fg: NAVY, accent: LAGOON,
    groups: [
      { label: 'Technology and vendors', items: ['Requests for proposals and vendor selection', 'Contracting support', 'Vendor and programme management'] },
      { label: 'Programme and ecosystem', items: ['Legal, regulatory and risk frameworks', 'Setting up the operating unit', 'Organisational readiness', 'Go-to-market strategy'] },
    ] },
  { label: 'Phase 3', title: 'Hand over', when: '2 to 3 months', bg: LEAF, fg: NAVY, accent: LEAF,
    groups: [{ items: ['Knowledge transfer', 'Transition and close-out', 'Handover to the operating unit'] }] },
];

const KT_PHASES = [
  { bg: SKY, label: 'Phase 1', title: 'We lead, you work beside us', text: 'Your named counterparts join every meeting, analysis and decision.' },
  { bg: LAGOON, label: 'Phase 2', title: 'We do it together', text: 'Your team takes on more, with our specialists coaching and reviewing.' },
  { bg: LEAF, label: 'Phase 3', title: 'You lead, we support', text: 'By handover, your team already owns the work.' },
];

const KT_INCLUDES = [
  'A knowledge transfer plan, with a named counterpart for every workstream',
  'Our specialists working inside your organisation',
  'Training built around your own systems, rules and cases',
  'Playbooks, templates and operating procedures your team keeps',
  'A full handover of models, data and working files',
  'A skills check at the start and at handover, so progress is visible',
];

const RESIDENT = [
  'Based in your organisation, working beside your programme team every day',
  'Day-to-day follow-up with vendors, participants and government agencies',
  'Issues raised in person and resolved the same day, so decisions keep pace',
  'Knowledge transfer every day, not only at handover',
];

const COPILOT = [
  'Keeps every document, meeting and decision in one record your whole team can search',
  'Reads minutes and reports and proposes the actions and decisions in them, for your team to confirm',
  'Chases actions and decisions, and flags what is overdue, blocked or waiting on someone',
  'Prepares meeting packs, minutes and status reports for steering committees and funders',
  'Answers questions about the programme in plain language, with the source behind every answer',
  'Shows each person only what their role allows, and nothing leaves the programme without approval',
];

const PRACTICES = [
  { name: 'Payments and transaction banking', href: '/what-we-do/payments-and-transaction-banking/', colour: SKY, line: 'A payment switch, an instant payment system or a bank\'s new payment platform' },
  { name: 'Digital financial services', href: '/what-we-do/digital-financial-services/', colour: SUNSET, line: 'An agent network, a savings group programme or a new digital credit product' },
  { name: 'Digital government', href: '/what-we-do/digital-government/', colour: LAGOON, line: 'A government system, service platform or data exchange' },
  { name: 'Identity', href: '/what-we-do/identity/', colour: LEAF, line: 'A digital identity system and the agency that runs it' },
  { name: 'Open Economy', href: '/what-we-do/open-economy/', colour: SUN, line: 'An open banking, open finance or open data implementation' },
];

// Companies first (Toch, 25 December 2026: more for the private sector), then foundations and donors
const AUDIENCES = [
  { id: 'for-companies', colour: SKY, kicker: 'For banks and payment companies', title: 'We run the programmes behind your payments business',
    text: 'As your programme office, or beside your own.',
    points: [
      'Moving to a new payment switch or platform, from the request for proposals to go-live',
      'Joining an instant payment system or a card scheme: rules, certification, testing and launch',
      'Rolling out agents, merchants and point-of-sale devices',
    ],
    link: ['See a bank switch migration', '/experience/co-op-bank-switch-emv/'] },
  { id: 'for-funders', colour: SUN, kicker: 'For foundations, donors and development partners', title: 'We implement programmes on your behalf',
    text: 'In one country or several, under a grant or a contract, as the case may be.',
    points: [
      'We run the programme on the ground with the organisations you fund',
      'A baseline and results framework from our impact measurement team, from the start',
      'Regular, plain reporting to you and to the countries you support',
    ],
    link: ['All programme management experience', '/experience/?ws=Programme%20management'] },
];

export default function ProgrammeManagement({ lead, experience = [], latest = [] }) {
  return (
    <Page>
      <Hero
        title="Programme management, from diagnosis to handover"
        lead="Payment systems, digital financial services (DFS) programmes, identity systems, digital government solutions and open economy implementations bring together public institutions, banks and payment companies, vendors, funders and a whole ecosystem of users. We run these programmes with you from the first assessment to close-out, and leave behind a team that can run what was built."
        strip={LAGOON}
      />

      {/* What we do: the five stages */}
      <Section id="what-we-do" kicker="What we do" title="Five stages, one team" lead="Bring us in for the whole programme, or for the stages where you need us most.">
        <ol style={{ listStyle: 'none', margin: '0', padding: '0', borderTop: `1px solid ${LINE}` }}>
          {STAGES.map((s) => (
            <li key={s.n} className="or-stage" style={{ padding: '24px 0', borderBottom: `1px solid ${LINE}` }}>
              <div style={{ display: 'flex', gap: '18px', alignItems: 'flex-start' }}>
                <Badge n={s.n} colour={s.colour} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <h3 style={{ margin: '0', fontSize: '21px', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>{s.title}</h3>
                  <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.5' }}>{s.text}</p>
                </div>
              </div>
              <ul aria-label={`${s.title}: what we do`} style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {s.items.map((t) => <li key={t} style={CHIP}>{t}</li>)}
              </ul>
            </li>
          ))}
        </ol>
      </Section>

      {/* A typical technology programme: the roadmap */}
      <section id="in-practice" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: MIST }}>
        <div style={WRAP}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 48px', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '40px' }}>
            <div style={{ maxWidth: '700px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={kicker(NAVY)}>A programme in practice</p>
              <h2 style={H2}>What a typical technology programme looks like</h2>
              <p style={{ ...LEAD, marginTop: '4px' }}>A payment switch, an identity system or an open finance platform brings together the organisation that owns it, public or private, the providers who will connect to it, technology vendors and funders, usually under a steering committee the client chairs. A typical programme runs in four phases, with technology and the wider ecosystem moving side by side.</p>
              <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55', color: MUTED }}>Programmes without a technology build follow a different flow, which we shape with you.</p>
            </div>
            <ul aria-label="The programme at a glance" style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', gap: '32px' }}>
              {[['4', 'phases'], ['2', 'parallel tracks'], ['18 to 24', 'months']].map(([n, l]) => (
                <li key={l} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontSize: 'clamp(36px, 3.6vw, 48px)', fontWeight: '700', lineHeight: '1', color: NAVY, whiteSpace: 'nowrap' }}>{n}</span>
                  <span style={{ fontSize: '14px', fontWeight: '600', color: MUTED }}>{l}</span>
                </li>
              ))}
            </ul>
          </div>
          {/* Desktop: one column per phase, the two lanes of phases 1 and 2 on shared rows so they line up.
              Phones: the cells fall back into reading order, phase by phase (global.css). */}
          <div className="or-road">
            {PHASES.flatMap((p, i) => {
              const col = i + 1;
              const lanes = p.groups.length > 1;
              return [
                <div key={`${p.label}-head`} style={{ gridColumn: col, gridRow: 1, minWidth: '0' }}><Chevron first={i === 0} bg={p.bg} fg={p.fg} label={p.label} title={p.title} /></div>,
                <p key={`${p.label}-when`} style={{ gridColumn: col, gridRow: 2, margin: '0', fontSize: '13.5px', fontWeight: '600', color: MUTED }}>{p.when}</p>,
                ...p.groups.map((g, j) => (
                  <div key={`${p.label}-${j}`} className={j ? 'or-lane2' : undefined} style={{ gridColumn: col, gridRow: lanes ? 3 + j : '3 / span 2', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {g.label ? <p style={{ margin: '0', fontSize: '12px', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', color: NAVY }}>{g.label}</p> : null}
                    <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: g.label ? 'repeat(auto-fill, minmax(min(190px, 100%), 1fr))' : '1fr', gap: '8px' }}>
                      {g.items.map((t) => (
                        <li key={t} style={{ background: '#ffffff', borderLeft: `4px solid ${p.accent}`, padding: '11px 12px', fontSize: '14.5px', fontWeight: '600', lineHeight: '1.35', color: NAVY }}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )),
              ];
            })}
          </div>
        </div>
      </section>

      {/* How we support delivery: resident staff and Programme Co-Pilot, each where the programme needs it */}
      <Section
        id="support"
        kicker="How we support delivery"
        title="People in the country, and a co-pilot for the whole programme"
        lead="Where a programme needs them, our staff work in the country beside your team, and Programme Co-Pilot, our programme office tool enabled by artificial intelligence (AI), keeps the record and the follow-up in one place."
      >
        <div className="or-split">
          <div id="resident-staff" style={{ scrollMarginTop: '24px', border: `1px solid ${LINE}`, borderTop: `4px solid ${LAGOON}`, padding: 'clamp(26px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={kicker(DEEP)}>Resident staff</p>
            <h3 style={{ margin: '0', fontSize: 'clamp(22px, 2vw, 26px)', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>Open Republic staff on the ground</h3>
            <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>For programmes that require it, we place resident staff in the country for the life of the programme to support delivery. Whether a programme needs them depends on its scale and pace, and we agree it with you at inception.</p>
            <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {RESIDENT.map((t) => (
                <li key={t} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '15.5px', lineHeight: '1.5', color: NAVY }}><Tick /><span>{t}</span></li>
              ))}
            </ul>
            <div style={{ marginTop: 'auto', paddingTop: '6px' }}><MoreLink href="/contact/">Talk to us about resident staff</MoreLink></div>
          </div>
          <div id="programme-co-pilot" style={{ scrollMarginTop: '24px', background: NAVY, color: ON_NAVY, borderTop: `4px solid ${SUN}`, padding: 'clamp(26px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={kicker(SUN)}>AI-enabled programme office</p>
            <h3 style={{ margin: '0', fontSize: 'clamp(22px, 2vw, 26px)', lineHeight: '1.25', fontWeight: '700', color: '#ffffff' }}>Programme Co-Pilot</h3>
            <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>Our own programme office tool. It keeps the programme's memory and takes on the routine work, so your team and ours spend their time on delivery.</p>
            <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {COPILOT.map((t) => (
                <li key={t} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '15.5px', lineHeight: '1.5', color: '#ffffff' }}><Tick fill={SUN} stroke={NAVY} /><span>{t}</span></li>
              ))}
            </ul>
            <p style={{ margin: '4px 0 0', fontSize: '14.5px', lineHeight: '1.55' }}>The AI assistant is switched on only once you have agreed to it. Everything else works without it.</p>
            <div style={{ marginTop: 'auto', paddingTop: '6px' }}><MoreLink href="https://copilot.open-republic.co/" colour="#ffffff">Log in to Programme Co-Pilot</MoreLink></div>
          </div>
        </div>
      </Section>

      {/* Knowledge transfer (moved here from How we work) */}
      <section id="knowledge-transfer" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: NAVY, color: ON_NAVY }}>
        <div style={{ ...WRAP, display: 'flex', flexDirection: 'column', gap: '40px' }}>
          <div style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={kicker(SUN)}>Knowledge transfer</p>
            <h2 style={{ ...H2, color: '#ffffff' }}>Success is when your team no longer needs us</h2>
            <p style={{ ...LEAD, marginTop: '4px', color: ON_NAVY }}>Knowledge transfer is central to every programme we deliver. We plan it, staff it and track it from the first day to close-out, so your people can run and improve what we build together.</p>
          </div>
          <ol className="or-row" style={{ '--n': 3, listStyle: 'none', margin: '0', padding: '0' }}>
            {KT_PHASES.map((p, i) => (
              <li key={p.label} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <Chevron first={i === 0} bg={p.bg} label={p.label} title={p.title} />
                <p style={{ margin: '0', paddingRight: '24px', fontSize: '15.5px', lineHeight: '1.55', color: ON_NAVY }}>{p.text}</p>
              </li>
            ))}
          </ol>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.18)', paddingTop: '32px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <h3 style={{ margin: '0', fontSize: '14px', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#ffffff' }}>What it includes</h3>
            <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(380px, 100%), 1fr))', gap: '14px 48px' }}>
              {KT_INCLUDES.map((t) => (
                <li key={t} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', fontSize: '16px', lineHeight: '1.55', color: '#ffffff' }}><Tick fill={LAGOON} stroke={NAVY} /><span>{t}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Who we do it for: every practice, banks and payment companies, and foundations and donors */}
      <Section id="who-for" kicker="Who we do it for" title="In every practice, for public institutions, companies and funders">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <ul aria-label="Programme management in each practice" style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(440px, 100%), 1fr))', gap: '10px 24px' }}>
            {PRACTICES.map((p) => (
              <li key={p.name}>
                <a className="ws-link" href={p.href} style={{ height: '100%', boxSizing: 'border-box', border: `1px solid ${LINE}`, padding: '18px 20px', display: 'flex', gap: '16px', alignItems: 'center', color: NAVY, textDecoration: 'none' }}>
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
          <div className="or-split">
            {AUDIENCES.map((g) => (
              <div key={g.id} id={g.id} style={{ scrollMarginTop: '24px', background: MIST, borderTop: `4px solid ${g.colour}`, padding: 'clamp(26px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <p style={kicker(NAVY)}>{g.kicker}</p>
                <h3 style={{ margin: '0', fontSize: 'clamp(22px, 2vw, 26px)', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>{g.title}</h3>
                <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>{g.text}</p>
                <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {g.points.map((t) => (
                    <li key={t} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '15.5px', lineHeight: '1.5', color: NAVY }}><Tick fill="#ffffff" stroke={NAVY} /><span>{t}</span></li>
                  ))}
                </ul>
                <div style={{ marginTop: 'auto', paddingTop: '6px' }}><MoreLink href={g.link[1]}>{g.link[0]}</MoreLink></div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <ExperienceSection title="Programmes our specialists have helped deliver" projects={experience} latest={latest} allHref="/experience/?ws=Programme%20management" allLabel="See all programme management experience" />

      <LeadBlock
        person={{ slug: 'betty-chiwayu', name: 'Betty Chiwayu', title: 'Partner' }}
        lead={lead}
        bio="Betty leads our programme management and inclusion workstreams. She manages complex payments and financial inclusion programmes, including the 15-year roadmap and five-year strategic plan for EthSwitch, Ethiopia's national switch, and the design of Uganda's second National Financial Inclusion Strategy. She also brings financial modelling, market sizing and evaluation experience. Based in Harare."
      />

      <WorkstreamStrip current="Programme management" />
      <Band text="Planning a programme?" />
    </Page>
  );
}
