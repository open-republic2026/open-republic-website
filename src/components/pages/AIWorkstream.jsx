// Artificial intelligence workstream page (Toch, 15 December 2026; tightened the same day). The first mention on the
// page is spelled out, then AI. AI strategy and implementation support for
// clients, and the role AI will play in payments, identity and digital public infrastructure as a whole.
import React from 'react';
import { NAVY, SUNSET, SUN, MIST, LAGOON, LEAF, SKY, Page, Hero, Section, ListPanel, Steps, WorkstreamStrip, Band } from './WorkstreamParts.jsx';
import ExperienceSection from '../experience/ExperienceSection.jsx';

const INSTITUTION = [
  ['AI strategy', 'Where AI pays for itself, what comes first and the business case'],
  ['Use cases and data', 'Use cases worth doing, and the data they need'],
  ['Vendors and pilots', 'Choosing tools and partners, and proving value before you scale'],
  ['Governance', 'Policies, risk, data protection and human oversight'],
  ['Skills', 'Training and new ways of working for your teams'],
];

const ECOSYSTEM = [
  ['Payments', 'Fraud detection, risk scoring and dispute handling across the system'],
  ['Identity', 'Faster verification, and defences against synthetic identities and deepfakes'],
  ['Public services', 'Assistants in local languages and for people with low literacy'],
  ['Data sharing', 'Consent and data protection when shared data trains AI models'],
  ['Rules and supervision', 'What regulators expect of AI used by the companies they oversee'],
];

const QUESTIONS = [
  ['Where should we start?', 'The problems AI can solve for you now, and the ones that can wait.'],
  ['Is our data ready?', 'What you have, what you can use and what you must protect.'],
  ['Build, buy or partner?', 'How to choose tools and vendors, and what to keep in-house.'],
  ['What could go wrong?', 'Bias, fraud, privacy and over-reliance, and a safeguard for each.'],
  ['What should we expect of others?', 'Rules for AI used by the banks, fintechs and agencies you oversee.'],
  ['Who could be left out?', 'How to use AI in services without shutting out people who are offline.'],
];

const APPROACH = [
  { title: 'Assess readiness', text: 'Your data, systems, skills and rules, and the risks they carry.', colour: SKY },
  { title: 'Set the strategy', text: 'A short list of priorities, a roadmap and the governance to match.', colour: LAGOON },
  { title: 'Pilot and prove', text: 'Small, measured pilots before you commit at scale.', colour: LEAF },
  { title: 'Scale and hand over', text: 'Roll-out with oversight, and knowledge transfer to your team.', colour: SUN },
];

export default function AIWorkstream({ ethiopia = false, firstbank = false, experience = [], latest = [] }) {
  return (
    <Page>
      <Hero
        title="Making artificial intelligence work for the digital economy"
        lead="We help our clients set their artificial intelligence (AI) strategy and put it into practice. We also help whole ecosystems work out what role AI should play in payments, identity and public services, and the rules it needs."
        strip={SUNSET}
      />

      <Section id="what-we-do" kicker="What we do" title="For your organisation and for your ecosystem">
        <div className="or-split">
          <ListPanel
            id="for-your-institution"
            accent={SUNSET}
            kicker="For your organisation"
            title="AI strategy and implementation support"
            text="For central banks, ministries, agencies, banks, payment companies and mobile operators."
            rows={INSTITUTION}
            footer={(
              <>
                <span style={{ display: 'block' }}>Knowledge transfer is part of every engagement, so your team can run what we set up together.</span>
                {firstbank ? <span style={{ display: 'block', marginTop: '10px' }}>At FirstBank Nigeria, our specialists advised on the data, privacy and regulatory limits of an AI-powered customer platform. <a href="/experience/firstbank-cx-ai-platform/" style={{ color: NAVY }}>View the experience</a></span> : null}
              </>
            )}
          />
          <ListPanel
            id="in-your-ecosystem"
            dark
            accent={SUN}
            kicker="For your ecosystem"
            title="The role of AI in the digital economy"
            text="For regulators, operators and the partners who build with them."
            rows={ECOSYSTEM}
            footer={ethiopia ? (
              <span>Our specialists developed Ethiopia's National Digital Payments Strategy 2.0, which brings in new technologies including AI. <a href="/experience/ethiopia-ndps-2/" style={{ color: '#ffffff' }}>View the experience</a></span>
            ) : null}
          />
        </div>
      </Section>

      <Section id="questions" bg={MIST} kicker="Questions we help answer" title="Practical questions come before the technology">
        <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '32px 40px' }}>
          {QUESTIONS.map(([q, a]) => (
            <li key={q} style={{ borderTop: `2px solid ${NAVY}`, paddingTop: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <h3 style={{ margin: '0', fontSize: '19px', lineHeight: '1.3', fontWeight: '700', color: NAVY }}>{q}</h3>
              <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{a}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="approach" kicker="How we work" title="From readiness to responsible scale">
        <Steps items={APPROACH} />
      </Section>

      <ExperienceSection title="AI projects our specialists have worked on" projects={experience} latest={latest} allHref="/experience/?ws=AI" allLabel="See all AI experience" />

      <WorkstreamStrip current="Artificial intelligence" />
      <Band text="Thinking about AI in your organisation or your market?" />
    </Page>
  );
}
