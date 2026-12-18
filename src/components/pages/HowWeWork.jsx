// How we work (redesigned 15 December 2026, Toch: "improve the how we work page like you did for other pages"), in the
// same style as the workstream pages, using the shared parts in WorkstreamParts.jsx.
import React from 'react';
import {
  NAVY, SKY, LAGOON, LEAF, SUN, SUNSET, MIST, LINE, ON_NAVY, WRAP, H2, kicker,
  Page, Hero, Section, Badge, Chevron, MoreLink, Band, Arrow,
} from './WorkstreamParts.jsx';

const STAGES = [
  { title: 'Scope', colour: SKY, text: 'We agree the problem, the outcome and how we will all know it worked, with you and, where they are involved, your funders.',
    get: 'A clear scope, a named team and a results framework.' },
  { title: 'Mobilise', colour: LAGOON, text: 'The specialists who scoped the work join your team on site and get to know your people, priorities and constraints.',
    get: 'A team in place and a working plan you helped shape.' },
  { title: 'Deliver', colour: LEAF, text: 'We do the work alongside your people, whether it is a strategy, a study, a new regulation or a system going live, and report progress in plain terms.',
    get: 'Regular progress reviews and decisions made on time.' },
  { title: 'Close out', colour: SUN, text: 'We hand everything over in full, hold a close-out conversation and ask you to rate our work.',
    get: 'A complete handover, and a rating we act on.' },
  { title: 'Stay', colour: SUNSET, text: 'We check in after 90 days, stay available to your team and keep you connected to peers who have faced the same choices.',
    get: 'Post-project support and a peer network that outlasts the engagement.' },
];

// The lifecycle tags are the ones on each workstream page and on What we do
const POLICY = ['02', 'Policy', '/what-we-do/policy/'];
const STRATEGY = ['01', 'Strategy', '/what-we-do/strategy/'];
const PROGRAMMES = ['03', 'Programme management', '/what-we-do/programme-management/'];
const INCLUSION = ['04', 'Inclusion', '/what-we-do/inclusion/'];
const IMPACT = ['05', 'Impact measurement', '/what-we-do/impact-measurement/'];
const RESEARCH = ['06', 'Research and insight', '/what-we-do/research-and-insight/'];
const AI = ['07', 'Artificial intelligence', '/what-we-do/ai/'];
const LIFECYCLE = [
  { kicker: 'Shape', title: 'Set the direction', text: 'Research, strategy and policy that decide where to go and why.', colour: SKY, items: [STRATEGY, POLICY, RESEARCH, AI] },
  { kicker: 'Deliver', title: 'Make it happen', text: 'Programmes, rules and campaigns that put the plan into practice.', colour: LEAF, items: [POLICY, PROGRAMMES, INCLUSION, AI] },
  { kicker: 'Sustain', title: 'Prove and sustain the impact', text: 'Evidence of what changed, and the next plan built on it.', colour: SUN, items: [STRATEGY, INCLUSION, IMPACT, RESEARCH] },
];

const COMMITMENTS = [
  { title: 'Country first', text: 'Your country or region and its people come first, ahead of any other priority or interest, including our own.', colour: SKY },
  { title: 'Whole lifecycle', text: 'We stay with you from the first strategy, through delivery, to evidence of impact.', colour: LAGOON },
  { title: 'Continuity', text: 'The specialists who start the work with you see it through, so nothing is lost between stages.', colour: LEAF },
  { title: 'Alongside your team', text: 'We work inside your institution and transfer our knowledge to your people, so the capability stays with you when we leave.', colour: SUN },
  { title: 'Peers who have done it', text: "We connect you with institutions that have faced the same choices, through our Global South DPI Learning Network and AfricaNenda's network.", colour: SUNSET },
];

const KT_PHASES = [
  { bg: SKY, label: 'Phase 1', title: 'We lead, you work beside us', text: 'Your named counterparts join every meeting, analysis and decision.' },
  { bg: LAGOON, label: 'Phase 2', title: 'We do it together', text: 'Your team takes on more, with our specialists coaching and reviewing.' },
  { bg: LEAF, label: 'Phase 3', title: 'You lead, we support', text: 'By handover, your team already owns the work.' },
];

const DRAWS_ON = [
  { kicker: 'Global South DPI Learning Network', title: 'Peers on your project, from across the Global South', colour: LAGOON,
    text: "Institutions that have done this work in their own countries join your project as peer exchange partners. We also host quarterly learning sessions, make introductions between institutions working on the same problems and draw on AfricaNenda's network across Africa.",
    link: ['Explore the network', '/learning-network/'] },
  { kicker: 'Research and evidence', title: 'Evidence at every step', colour: SKY,
    text: 'We bring research and data into every engagement, from the diagnostic that shapes a strategy to the evaluation that shows what has changed.',
    link: ['Research and insight', '/what-we-do/research-and-insight/'] },
  { kicker: 'Working with funders', title: 'Programmes that last beyond one grant', colour: SUN,
    text: 'Many programmes we support are backed by development partners. We keep funders informed and aligned with you, so the work continues when one phase ends.',
    link: ['Programmes for funders', '/what-we-do/programme-management/#for-funders'] },
];

export default function HowWeWork() {
  return (
    <Page>
      <Hero
        crumb="How we work"
        parent={['About', '/about/']}
        kicker="How we work"
        title="From the first conversation to long after handover"
        lead="Clients choose us for specialists who have done this work before, who work alongside their teams and who stay with them across the whole life of a programme. This is how we work, and what you can hold us to."
        strip={SKY}
      />

      {/* Five stages: one chevron each, then what happens and what you get */}
      <Section id="stages" kicker="Five stages" title="How every engagement runs" lead="The same specialists take you through all five, so nothing is lost between them.">
        <ol className="or-row" style={{ '--n': 5, listStyle: 'none', margin: '0', padding: '0' }}>
          {STAGES.map((s, i) => (
            <li key={s.title} className="or-sub" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <Chevron first={i === 0} bg={s.colour} label={`Stage ${i + 1}`} title={s.title} />
              <p style={{ margin: '0', paddingRight: '18px', fontSize: '15.5px', lineHeight: '1.55' }}>{s.text}</p>
              <div style={{ marginRight: '18px', background: MIST, borderLeft: `4px solid ${s.colour}`, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '12px', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: NAVY }}>You get</span>
                <span style={{ fontSize: '14.5px', lineHeight: '1.5', fontWeight: '600', color: NAVY }}>{s.get}</span>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* Across the lifecycle: which workstreams serve each part of it */}
      <Section id="lifecycle" bg={MIST} kicker="Across the lifecycle" title="One team from setting the direction to proving the impact" lead="Our seven workstreams cover the whole lifecycle, so the team that helps you decide where to go can stay to deliver it and show what changed.">
        <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: '20px' }}>
          {LIFECYCLE.map((l) => (
            <li key={l.kicker} style={{ background: '#ffffff', borderTop: `4px solid ${l.colour}`, padding: '26px 26px 18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <p style={kicker('#137BB0')}>{l.kicker}</p>
              <h3 style={{ margin: '0', fontSize: '22px', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>{l.title}</h3>
              <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{l.text}</p>
              <ul aria-label={`${l.kicker}: workstreams`} style={{ listStyle: 'none', margin: '8px 0 0', padding: '0', display: 'flex', flexDirection: 'column' }}>
                {l.items.map(([n, name, href]) => (
                  <li key={n} style={{ borderTop: `1px solid ${LINE}` }}>
                    <a className="ws-link" href={href} style={{ display: 'flex', alignItems: 'center', gap: '12px', minHeight: '48px', color: NAVY, textDecoration: 'none', fontSize: '15.5px', fontWeight: '700' }}>
                      <span style={{ flex: 'none', width: '26px', fontSize: '13px', color: '#137BB0' }}>{n}</span>
                      <span style={{ flex: '1' }}>{name}</span>
                      <Arrow />
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      {/* Commitments, on navy */}
      <section id="commitments" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: NAVY, color: ON_NAVY }}>
        <div style={{ ...WRAP, display: 'flex', flexDirection: 'column', gap: '40px' }}>
          <div style={{ maxWidth: '720px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={kicker(SUN)}>Our commitments</p>
            <h2 style={{ ...H2, color: '#ffffff' }}>Five things you can hold us to</h2>
          </div>
          <ol style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(210px, 100%), 1fr))', gap: '16px' }}>
            {COMMITMENTS.map((c, i) => (
              <li key={c.title} style={{ background: 'rgba(255,255,255,0.06)', borderTop: `4px solid ${c.colour}`, padding: '22px 22px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Badge n={String(i + 1).padStart(2, '0')} colour={c.colour} />
                <h3 style={{ margin: '0', fontSize: '19px', lineHeight: '1.3', fontWeight: '700', color: '#ffffff' }}>{c.title}</h3>
                <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55', color: ON_NAVY }}>{c.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Knowledge transfer: the full version is on the programme management page */}
      <Section id="knowledge-transfer" kicker="Knowledge transfer" title="Built into every programme we deliver" lead="Building your team's capability is part of the job, not an add-on, so your people can run what we build together long after we leave." aside={<MoreLink href="/what-we-do/programme-management/#knowledge-transfer">How knowledge transfer works</MoreLink>}>
        <ol className="or-row" style={{ '--n': 3, listStyle: 'none', margin: '0', padding: '0' }}>
          {KT_PHASES.map((p, i) => (
            <li key={p.label} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <Chevron first={i === 0} bg={p.bg} label={p.label} title={p.title} />
              <p style={{ margin: '0', paddingRight: '24px', fontSize: '15.5px', lineHeight: '1.55' }}>{p.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* What every engagement draws on */}
      <Section id="draws-on" bg={MIST} kicker="What every engagement draws on" title="Peers, evidence and funders on the same page">
        <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: '20px' }}>
          {DRAWS_ON.map((d) => (
            <li key={d.title} style={{ background: '#ffffff', borderTop: `4px solid ${d.colour}`, padding: '26px 26px 18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <p style={kicker('#137BB0')}>{d.kicker}</p>
              <h3 style={{ margin: '0', fontSize: '22px', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>{d.title}</h3>
              <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.6' }}>{d.text}</p>
              <div style={{ marginTop: 'auto', paddingTop: '4px' }}><MoreLink href={d.link[1]} colour="#137BB0">{d.link[0]}</MoreLink></div>
            </li>
          ))}
        </ul>
      </Section>

      <Band text="Wherever you are in the journey, let us scope the next step with you." />
    </Page>
  );
}
