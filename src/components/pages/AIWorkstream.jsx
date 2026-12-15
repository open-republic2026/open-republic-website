// AI workstream page (Toch, 15 December 2026): AI strategy and implementation support for clients, and the role of
// AI in payment and digital public infrastructure ecosystems.
import React from 'react';
import { Page, Hero, Section, Cards, Steps, PracticeCards, Joined, Band } from './WorkstreamParts.jsx';

const AREAS = [
  {
    id: 'for-your-institution', title: 'AI in your institution', colour: '#F79B5A',
    text: 'Helping central banks, ministries, agencies, operators and service providers decide where AI adds value, and put it to work safely.',
    list: [
      'AI strategy: where AI can help, what to do first and the business case',
      'Implementation support: choosing use cases, getting data ready and selecting vendors and tools',
      'Pilots that prove value before you scale',
      'Governance and responsible AI: policies, risk, data protection and human oversight',
      'Skills, operating models and change management for your teams',
    ],
  },
  {
    id: 'in-your-ecosystem', title: 'AI in your ecosystem', colour: '#1A97D4',
    text: 'Helping regulators, operators and their partners think through the role AI will play across payments and digital public infrastructure as a whole.',
    list: [
      'What AI means for payment systems: fraud detection, risk and dispute handling',
      'AI in identity: faster verification, and new risks from synthetic identities and deepfakes',
      'AI in public services: assistants in local languages and for people with low literacy',
      'Rules and supervision for AI used by banks, fintechs and public bodies',
      'Data sharing and consent when shared data trains AI models',
    ],
  },
];

const QUESTIONS = [
  { title: 'Where should we start?', text: 'Which problems AI can solve for us today, and which can wait.' },
  { title: 'Is our data ready?', text: 'What data we have, what we can use, and what we must protect.' },
  { title: 'Build, buy or partner?', text: 'How to choose vendors and tools, and what to keep in-house.' },
  { title: 'What are the risks?', text: 'Bias, fraud, privacy and over-reliance, and the safeguards for each.' },
  { title: 'What should we require of others?', text: 'What a regulator or operator should expect of AI used by the institutions it oversees.' },
  { title: 'Who gets left behind?', text: 'How to use AI in services without shutting out people who are offline or less confident.' },
];

const APPROACH = [
  { title: 'Assess readiness', text: 'Your data, systems, skills and rules, and the opportunities and risks they open.' },
  { title: 'Set the strategy', text: 'A short list of priorities, a roadmap and the governance to go with it.' },
  { title: 'Pilot and prove', text: 'Small, measured pilots that show what works before money is committed at scale.' },
  { title: 'Scale and govern', text: 'Support to roll out what works, with oversight and knowledge transfer to your team.' },
];

export default function AIWorkstream() {
  return (
    <Page>
      <Hero
        crumb="AI"
        kicker="Workstream 07 · Shape · Deliver"
        title="AI that works for the systems people rely on"
        intro="Artificial intelligence is changing how payment systems, identity and public services are built, run and used. We help our clients think through their AI strategy and support them to put it into practice, and we help whole ecosystems work out what role AI should play in payments and digital public infrastructure."
        chips={[
          { href: '#for-your-institution', label: 'AI in your institution' },
          { href: '#in-your-ecosystem', label: 'AI in your ecosystem' },
          { href: '#questions', label: 'Questions we help answer' },
        ]}
        stripColour="#F79B5A"
      />

      <Section kicker="Two areas" title="For your institution and for your ecosystem" lead="AI is a choice for each institution, and a shared question for every market. We work on both.">
        <Cards items={AREAS} min={420} listTitle="What we help with" />
      </Section>

      <Section id="questions" bg="#E8F4FA" kicker="Questions we help answer" title="Practical questions, before the technology">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '16px' }}>
          {QUESTIONS.map((q) => (
            <div key={q.title} style={{ background: '#ffffff', padding: '26px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h3 style={{ margin: '0', fontSize: '19px', lineHeight: '1.3', fontWeight: '700', color: '#092847' }}>{q.title}</h3>
              <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{q.text}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="approach" kicker="How we work" title="From readiness to responsible scale">
        <Steps items={APPROACH} min={240} />
      </Section>

      <Section id="across-practices" bg="#E8F4FA" kicker="Across our practices" title="What AI looks like in each practice">
        <PracticeCards lines={{
          pay: 'AI-assisted fraud detection and dispute handling for an instant payment system, and the rules that go with it.',
          egov: 'An AI strategy for citizen-facing public services, with assistants in local languages.',
          id: 'Safeguards for identity verification against synthetic identities and deepfakes.',
          oe: 'Rules for using shared data in AI models, with consent and data protection built in.',
        }} />
      </Section>

      <Joined name="AI" items={[
        ['Strategy', 'AI priorities written into national and institutional strategies.'],
        ['Policy', 'Rules and supervision for AI in financial services and government.'],
        ['Programme management', 'AI tools bought, piloted and rolled out like any other system.'],
        ['Inclusion', 'AI that widens access rather than shutting people out.'],
        ['Impact measurement', 'Evidence of what AI tools change, and for whom.'],
      ]} />

      <Band text="Thinking about AI in your institution or your market? Tell us where you are and we will bring the right specialists." />
    </Page>
  );
}
