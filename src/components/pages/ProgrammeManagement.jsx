// Programme management workstream page (Toch, 15 December 2026): what programme management and delivery mean at
// Open Republic, from the first diagnostic to transition and close-out, across all four practices. Knowledge
// transfer moved here from How we work. Modelled on national payment switch programmes our specialists run today.
import React from 'react';
import { Page, Hero, Section, Cards, Steps, PracticeCards, Joined, Band, MoreLink, Mark } from './WorkstreamParts.jsx';

const LIFECYCLE = [
  {
    id: 'diagnose', label: 'Stage 1', title: 'Diagnose', colour: '#1A97D4',
    text: 'Research and diagnostics that tell you where you stand and what the programme has to solve.',
    list: ['Research and diagnostics', 'Technology approach assessment', 'Business strategy and needs assessment'],
  },
  {
    id: 'plan', label: 'Stage 2', title: 'Plan and align', colour: '#1A97D4',
    text: 'One programme strategy, one plan and the rules it needs, agreed with everyone who has a stake in it.',
    list: ['Programme strategy and alignment', 'Programme implementation planning', 'Legal and regulatory frameworks', 'Risk management frameworks', 'Legal, regulatory and risk assessment'],
  },
  {
    id: 'procure', label: 'Stage 3', title: 'Procure', colour: '#4EC2C2',
    text: 'Buying the right technology, from the right vendor, on the right terms.',
    list: ['Requests for proposals for technology', 'Vendor selection', 'Support through contracting', 'Evaluation of vendors and the contracting process'],
  },
  {
    id: 'deliver', label: 'Stage 4', title: 'Deliver and operationalise', colour: '#4EC2C2',
    text: 'Running the programme and its vendors day to day, and getting the institution and the ecosystem ready for go-live.',
    list: ['Vendor and programme management', 'An operationalisation plan for the operating unit, and putting it into effect, recruitment included', 'Organisational readiness and change management for ecosystem stakeholders, ecosystem players and end users', 'Go-to-market strategy', 'Go-to-market implementation'],
  },
  {
    id: 'handover', label: 'Stage 5', title: 'Transfer and close', colour: '#5FBF86',
    text: 'Leaving behind a team that owns the system and can run it without us.',
    list: ['Knowledge transfer, throughout the programme', 'Transition', 'Close-out'],
  },
];

const EXAMPLE = [
  { title: 'Assess the options', text: 'A technology approach assessment, a business strategy and an assessment of the institutions that will connect, so the switch is designed for the market it will serve.' },
  { title: 'Select the technology', text: 'Requests for proposals, evaluation and selection of the switch vendor, and support through to a signed contract.' },
  { title: 'Align and plan', text: 'A programme strategy agreed with the central bank and the industry, and an implementation plan with owners, milestones and budgets.' },
  { title: 'Get everyone ready', text: 'Change management and organisational readiness for the central bank, the banks, mobile money providers and fintechs that will connect, and the people who will use it.' },
  { title: 'Set the rules', text: 'Legal, regulatory and risk management frameworks for the switch, its participants and its users.' },
  { title: 'Stand up the operator', text: 'An operationalisation plan for the unit that will run the switch, and support to put it in place, recruitment included.' },
  { title: 'Manage delivery', text: 'Vendor and programme management through build, testing, pilot and go-live, with a go-to-market strategy and its roll-out.' },
  { title: 'Hand over', text: 'Knowledge transfer from the first day, then transition and close-out, so the operator runs the switch on its own.' },
];

const KT_PHASES = [
  { title: 'We lead, your team works beside us', text: 'Our specialists lead the work, with your named counterparts in every meeting, analysis and decision, so they see how it is done and why.' },
  { title: 'We do it together', text: 'Your team takes on more of the work, with our specialists coaching, reviewing and stepping in where needed.' },
  { title: 'You lead, we support', text: 'Your team leads and we advise from the side. By handover, they already own the work.' },
];

const KT_INCLUDES = [
  'A knowledge transfer plan agreed at the start, with a named counterpart for every workstream',
  'Working side by side inside your institution, not delivering from a distance',
  'Hands-on training and workshops built around your own systems, rules and cases',
  'Playbooks, templates and operating procedures written for your team to keep using',
  'A full handover of everything we produce, including models, data and working files',
  "A check on your team's skills and confidence at the start and at handover, so progress is visible",
];

export default function ProgrammeManagement() {
  return (
    <Page>
      <Hero
        crumb="Programme management"
        kicker="Workstream 03 · Deliver"
        title="Programme management from the first diagnostic to handover"
        intro={[
          'A national payment switch, a digital identity roll-out or a government data exchange brings together a public institution, several vendors, funders and a whole ecosystem of users. Programmes like these succeed or stall on how well they are run.',
          'Our programme management workstream runs them with you, end to end: we diagnose the problem, help you choose and buy the technology, manage the vendors and the programme, get the institution and the ecosystem ready, and hand over a team that can run what was built.',
        ]}
        chips={[
          { href: '#lifecycle', label: 'What it covers' },
          { href: '#in-practice', label: 'A programme in practice' },
          { href: '#knowledge-transfer', label: 'Knowledge transfer' },
          { href: '#for-funders', label: 'For foundations and donors' },
        ]}
        stripColour="#4EC2C2"
      />

      <Section
        id="lifecycle"
        kicker="What programme management means"
        title="One team, from diagnosis to close-out"
        lead="Programme management at Open Republic is more than a programme office. It covers the whole life of a programme, in five stages. You can bring us in for all of them, or for the stages where you need us most."
      >
        <Cards items={LIFECYCLE} min={200} listTitle="What we do" />
      </Section>

      <section id="in-practice" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: '#E8F4FA' }}>
        <div style={{ maxWidth: '1296px', margin: '0 auto', padding: '0 clamp(20px, 4vw, 48px)', display: 'flex', flexWrap: 'wrap', gap: '48px 64px' }}>
          <div style={{ flex: '1 1 340px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ margin: '0', fontSize: '13px', fontWeight: '700', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#092847' }}>A programme in practice</p>
            <h2 style={{ margin: '0', fontSize: 'clamp(30px, 3.2vw, 44px)', lineHeight: '1.15', fontWeight: '700', color: '#092847' }}>A national electronic payment switch, end to end</h2>
            <p style={{ margin: '8px 0 0', fontSize: '17px', lineHeight: '1.6' }}>Our specialists manage programmes of this kind today: the design, procurement, development, implementation and sustainability of a national electronic payment switch for a central bank, the retail payment infrastructure that lets every bank, mobile money provider and fintech in a country pay each other.</p>
            <p style={{ margin: '0', fontSize: '17px', lineHeight: '1.6' }}>The programme runs as a set of linked workstreams over about eighteen months, overseen by a steering committee chaired by the central bank. Some run one after the other, others side by side.</p>
          </div>
          <div style={{ flex: '2 1 600px' }}>
            <Steps items={EXAMPLE} min={250} />
          </div>
        </div>
      </section>

      <Section
        id="across-practices"
        kicker="Across our practices"
        title="Programme management in every practice"
        lead="The same approach works wherever a country is building shared digital infrastructure: payments, identity, digital government and data sharing."
      >
        <PracticeCards lines={{
          pay: 'A national payment switch or instant payment system, from technology selection to go-live and handover to its operator.',
          egov: 'A government service platform or data exchange, delivered across the ministries and agencies that will use it.',
          id: 'A digital identity roll-out, from vendor selection to registration, use and the agency that runs it.',
          oe: 'An open banking or open finance roll-out, from standards and rules to the first institutions sharing data.',
        }} />
      </Section>

      <section id="knowledge-transfer" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: '#092847', color: '#ffffff' }}>
        <div style={{ maxWidth: '1296px', margin: '0 auto', padding: '0 clamp(20px, 4vw, 48px)', display: 'flex', flexDirection: 'column', gap: '44px' }}>
          <div style={{ maxWidth: '780px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={{ margin: '0', fontSize: '13px', fontWeight: '700', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#F7C941' }}>Knowledge transfer</p>
            <h2 style={{ margin: '0', fontSize: 'clamp(30px, 3.2vw, 44px)', lineHeight: '1.15', fontWeight: '700', color: '#ffffff' }}>Central to every programme we deliver</h2>
            <p style={{ margin: '0', fontSize: '17px', lineHeight: '1.6', color: '#C9D6E3' }}>When we help deliver a programme, a system or a reform, building your team's capability is part of the job, not an add-on. We plan it, staff it and track it from the first day to transition and close-out, so your people can run, maintain and improve what we build together long after we leave.</p>
          </div>
          <ol style={{ listStyle: 'none', padding: '0', margin: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '20px' }}>
            {KT_PHASES.map((p, i) => (
              <li key={p.title} style={{ background: 'rgba(255,255,255,0.06)', borderTop: '3px solid #1A97D4', padding: '26px 26px 28px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <p style={{ margin: '0', fontSize: '14px', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#4EC2C2' }}>{`Phase ${i + 1}`}</p>
                <h3 style={{ margin: '0', fontSize: '19px', lineHeight: '1.3', fontWeight: '700', color: '#ffffff' }}>{p.title}</h3>
                <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.6', color: '#C9D6E3' }}>{p.text}</p>
              </li>
            ))}
          </ol>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '32px 64px', alignItems: 'flex-start' }}>
            <div style={{ flex: '2 1 520px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ margin: '0', fontSize: '14px', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#ffffff' }}>What it includes</h3>
              <ul style={{ listStyle: 'none', padding: '0', margin: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {KT_INCLUDES.map((l) => (
                  <li key={l} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', fontSize: '16.5px', lineHeight: '1.6', color: '#ffffff' }}>
                    <svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true" style={{ flex: 'none', marginTop: '3px' }}><path d="M0 6.8L12 0V13.2L0 20Z" fill="#4EC2C2" /></svg>
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p style={{ flex: '1 1 300px', margin: '0', fontSize: 'clamp(22px, 2vw, 28px)', lineHeight: '1.35', fontWeight: '700', color: '#ffffff', borderLeft: '4px solid #F7C941', paddingLeft: '24px' }}>Success is when your team no longer needs us for the work we did together.</p>
          </div>
        </div>
      </section>

      <Section
        id="for-funders"
        kicker="For foundations, donors and development partners"
        title="We implement programmes on your behalf"
        lead="Foundations, donors and development partners can also ask us to implement a programme for them, in one country or across several. We can do so under a grant or under a contract, as the case may be."
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '24px' }}>
          {[
            ['As your implementing partner', 'We run the programme on the ground with the countries and institutions you fund, from the first diagnostic to close-out.'],
            ['Under a grant or a contract', 'We work under the arrangement that suits your programme and your rules, as a grantee or as a contracted firm.'],
            ['With results you can report', 'Our impact measurement workstream sets the baseline and the results framework at the start, so you can see what your funding has changed.'],
          ].map(([t, x]) => (
            <div key={t} style={{ borderTop: '2px solid #092847', paddingTop: '22px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Mark colour="#4EC2C2" />
              <h3 style={{ margin: '0', fontSize: '20px', fontWeight: '700', color: '#092847' }}>{t}</h3>
              <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>{x}</p>
            </div>
          ))}
        </div>
        <div style={{ marginTop: '32px' }}><MoreLink href="/experience/?ws=Programme%20management">All programme management experience</MoreLink></div>
      </Section>

      <Joined name="programme management" items={[
        ['Strategy', 'The programme strategy and the business case behind it.'],
        ['Policy', 'The legal, regulatory and risk frameworks the new system needs.'],
        ['Inclusion', 'Plans that bring end users in alongside go-live, not after it.'],
        ['Impact measurement', 'Baselines and results frameworks that show what the programme has changed.'],
        ['Research and insight', 'The diagnostics that open every programme.'],
        ['AI', 'Where AI fits in the system being built, and the safeguards it needs.'],
      ]} />

      <Band text="Planning a programme? Tell us where it stands and we will scope the next step with you." />
    </Page>
  );
}
