// Impact measurement workstream page (Toch, 15 December 2026). Always "impact measurement", never "monitoring and evaluation".
import React from 'react';
import { Page, Hero, Section, Cards, Steps, PracticeCards, Joined, Band, MoreLink } from './WorkstreamParts.jsx';

const SERVICES = [
  { id: 'frameworks', title: 'Theories of change and results frameworks', colour: '#1A97D4', text: 'A clear chain from what the programme does to what changes for people, with the indicators and targets to track it.' },
  { id: 'baselines', title: 'Baselines and targets', colour: '#1A97D4', text: 'Where things stand before the work starts, so progress can be shown rather than claimed.' },
  { id: 'data', title: 'Data systems and dashboards', colour: '#4EC2C2', text: 'Measures drawn from the systems themselves, such as payment switch transactions or identity registrations, alongside surveys, and reported in one place.' },
  { id: 'evaluations', title: 'Evaluations', colour: '#4EC2C2', text: 'Mid-term, final, process and impact evaluations that show what worked, for whom and why.' },
  { id: 'learning', title: 'Learning reviews', colour: '#5FBF86', text: 'Regular reviews that feed what we learn back into delivery, while there is still time to change course.' },
  { id: 'reporting', title: 'Reporting to funders and the public', colour: '#5FBF86', text: 'Clear, honest reporting for boards, funders, cabinets and citizens, built on the same small set of measures.' },
];

const MEASURES = [
  { title: 'Access', text: 'Who can use the system or service, and who still cannot.' },
  { title: 'Use', text: 'Who actually uses it, how often and for what, not only who signed up.' },
  { title: 'Quality and trust', text: 'Whether it is reliable, affordable and safe, and whether people trust it.' },
  { title: 'Inclusion gaps', text: 'The difference between women and men, rural and urban users, and small and large businesses.' },
  { title: 'Outcomes', text: 'What changes in people\'s lives and businesses: time and money saved, income, and access to public services.' },
];

const APPROACH = [
  { title: 'Agree what success looks like', text: 'At the start of the work, with you and, where they are involved, your funders.' },
  { title: 'Set the baseline', text: 'Measure where things stand before anything changes.' },
  { title: 'Track as you deliver', text: 'A small set of measures, reviewed often, that show early whether the work is on course.' },
  { title: 'Evaluate and learn', text: 'Show what has changed and why, and use it to shape the next phase or the next strategy.' },
];

export default function ImpactMeasurement() {
  return (
    <Page>
      <Hero
        crumb="Impact measurement"
        kicker="Workstream 05 · Sustain"
        title="Showing what has changed, and for whom"
        intro="Digital public infrastructure is built to change people's lives. Impact measurement shows whether it does. We design the baselines, results frameworks and evaluations that tell governments, regulators, service providers and their funders what is working, for whom and why, and we use what we learn to shape the next strategy."
        chips={[
          { href: '#what-we-do', label: 'What we do' },
          { href: '#what-we-measure', label: 'What we measure' },
          { href: '#approach', label: 'How we work' },
        ]}
        stripColour="#5FBF86"
      />

      <Section id="what-we-do" kicker="What we do" title="Evidence built into the work from the first day" lead="Impact measurement works best when it is planned with the programme, not added at the end. We can measure a programme we deliver, or one delivered by others.">
        <Cards items={SERVICES} min={300} />
      </Section>

      <section id="what-we-measure" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: '#E8F4FA' }}>
        <div style={{ maxWidth: '1296px', margin: '0 auto', padding: '0 clamp(20px, 4vw, 48px)', display: 'flex', flexWrap: 'wrap', gap: '48px 64px' }}>
          <div style={{ flex: '1 1 340px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ margin: '0', fontSize: '13px', fontWeight: '700', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#092847' }}>What we measure</p>
            <h2 style={{ margin: '0', fontSize: 'clamp(30px, 3.2vw, 44px)', lineHeight: '1.15', fontWeight: '700', color: '#092847' }}>From access to real change in people's lives</h2>
            <p style={{ margin: '8px 0 0', fontSize: '17px', lineHeight: '1.6' }}>A system that is live is not yet a system that is used. We measure the whole chain, so you can see where people drop out and what to do about it.</p>
          </div>
          <div style={{ flex: '2 1 600px' }}><Steps items={MEASURES} min={240} /></div>
        </div>
      </section>

      <Section id="approach" kicker="How we work" title="Four steps, planned with the programme">
        <Steps items={APPROACH} min={240} />
        <div style={{ marginTop: '32px' }}><MoreLink href="/experience/?ws=Impact%20measurement">All impact measurement experience</MoreLink></div>
      </Section>

      <Section id="across-practices" bg="#E8F4FA" kicker="Across our practices" title="What impact measurement looks like in each practice">
        <PracticeCards lines={{
          pay: 'A results framework for a funder-backed payments programme, tracking use by people and merchants.',
          egov: 'A results framework for a digital government programme, tracking take-up of the services people need most.',
          id: 'An evaluation of identity coverage and use, and who is still left out.',
          oe: 'A results framework for an open finance programme, from data shared to the people and businesses it serves.',
        }} />
      </Section>

      <Joined name="impact measurement" items={[
        ['Strategy', 'Targets and measures written into the strategy from the start.'],
        ['Programme management', 'Results frameworks that track the programme as it is delivered.'],
        ['Inclusion', 'Measures of who uses a service, not only who can.'],
        ['Research and insight', 'Surveys and diagnostics that set the baseline.'],
        ['AI', 'Evidence of what AI tools change, and for whom.'],
      ]} />

      <Band text="Need to show what your programme has changed? Tell us about it and the right specialist will get back to you." />
    </Page>
  );
}
