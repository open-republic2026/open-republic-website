// The layout of a practice page, shared by Payments and transaction banking and Digital financial services (Toch split
// the one practice into these two on 29 December 2026). It follows the other practice pages section by section: what we
// help with, the seven workstreams, who we work with, experience and insights, the other practices, the practice lead.
import React from 'react';
import {
  NAVY, DEEP, SKY, LAGOON, LEAF, SUN, SUNSET, MIST, LINE, ON_NAVY, WRAP, kicker,
  Page, Section, LifecycleExamples, LeadBlock, MoreLink,
} from './WorkstreamParts.jsx';
import ExperienceSection from '../experience/ExperienceSection.jsx';

// The five practices in the order every page lists them
export const PRACTICE_LINKS = {
  pay: { name: 'Payments and transaction banking', href: '/what-we-do/payments-and-transaction-banking/', colour: SKY },
  dfs: { name: 'Digital financial services', href: '/what-we-do/digital-financial-services/', colour: SUNSET },
  egov: { name: 'Digital government', href: '/what-we-do/digital-government/', colour: LAGOON },
  id: { name: 'Identity', href: '/what-we-do/identity/', colour: LEAF },
  oe: { name: 'Open Economy', href: '/what-we-do/open-economy/', colour: SUN },
};

const Slant = ({ colour }) => (
  <svg width="14" height="24" viewBox="0 0 14 24" aria-hidden="true"><path d="M0 8.1L14 0V15.9L0 24Z" fill={colour} /></svg>
);

const PracticeHero = ({ title, lead, colour }) => (
  <section style={{ background: NAVY, color: '#ffffff' }}>
    <div style={{ ...WRAP, display: 'flex', flexWrap: 'wrap', alignItems: 'stretch', gap: '48px' }}>
      <div style={{ flex: '1 1 640px', minWidth: '0', padding: 'clamp(43px, 5.0vw, 72px) 0 clamp(53px, 6.11vw, 88px)', display: 'flex', flexDirection: 'column', gap: '22px' }}>
        <h1 style={{ margin: '0', fontSize: 'clamp(36px, 4vw, 54px)', lineHeight: '1.1', fontWeight: '700', letterSpacing: '-0.02em', color: '#ffffff', maxWidth: '820px' }}>{title}</h1>
        <p style={{ margin: '0', fontSize: 'clamp(17px, 1.4vw, 19px)', lineHeight: '1.6', color: ON_NAVY, maxWidth: '700px' }}>{lead}</p>
      </div>
      <div className="dp-wide" style={{ flex: '0 1 240px', minHeight: '280px', display: 'flex', background: colour }}>
        <img src="/images/patterns/hero-strip-weave.svg" alt="" style={{ width: '100%', objectFit: 'cover', objectPosition: 'left center', display: 'block' }} />
      </div>
    </div>
  </section>
);

// Services in named groups, so a visitor can tell the parts of the practice apart: { name, colour, items: [[title, text]] }
const ServiceGroups = ({ groups }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(40px, 4.4vw, 60px)' }}>
    {groups.map((g) => (
      <div key={g.name} style={{ borderTop: `2px solid ${NAVY}`, paddingTop: '24px' }}>
        <h3 style={{ margin: '0 0 24px', fontSize: 'clamp(22px, 2vw, 26px)', lineHeight: '1.25', fontWeight: '700', color: NAVY, display: 'flex', alignItems: 'center', gap: '14px' }}><Slant colour={g.colour} />{g.name}</h3>
        <div className="or-services" style={{ '--cols': g.items.length }}>
          {g.items.map(([title, text]) => (
            <div key={title} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <h4 style={{ margin: '0', fontSize: '18px', lineHeight: '1.35', fontWeight: '700', color: NAVY }}>{title}</h4>
              <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>{text}</p>
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

const NETWORK = "We connect clients with peers who have faced the same choices, central bank to central bank and operator to operator, directly, through our Global South DPI Learning Network and through AfricaNenda's network.";

// Heading and clients on the left, the network box beside them from the top, the two ending level: the same layout as
// Digital government, Identity and Open Economy (Toch, 29 December 2026: "Let the payments one look like the identity one")
const Clients = ({ title, items }) => (
  <section style={{ padding: 'clamp(58px, 6.67vw, 96px) 0', background: '#ffffff' }}>
    <div style={{ ...WRAP, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))', gap: '48px 64px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <p style={kicker(DEEP)}>Who we work with</p>
        <h2 style={{ margin: '0', fontSize: 'clamp(26px, 2.6vw, 34px)', lineHeight: '1.2', fontWeight: '700', color: NAVY }}>{title}</h2>
        <ul style={{ listStyle: 'none', padding: '0', margin: '8px 0 0', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {items.map((t) => <li key={t} style={{ fontSize: '14px', fontWeight: '600', color: NAVY, background: MIST, padding: '9px 14px' }}>{t}</li>)}
        </ul>
      </div>
      <div style={{ background: NAVY, color: '#ffffff', padding: 'clamp(32px, 4vw, 44px)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <p style={kicker(SUN)}>Global South DPI Learning Network</p>
        <h2 style={{ margin: '0', fontSize: 'clamp(24px, 2.2vw, 30px)', lineHeight: '1.25', fontWeight: '700', color: '#ffffff' }}>Learn from the institutions that went first</h2>
        <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6', color: ON_NAVY }}>{NETWORK}</p>
        <div style={{ marginTop: 'auto' }}><MoreLink href="/learning-network/" colour="#ffffff">Explore the network</MoreLink></div>
      </div>
    </div>
  </section>
);

// links: [practice key, how the two connect]
const JoinedUp = ({ title, links }) => (
  <Section kicker="Joined up" title={title}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(250px, 100%), 1fr))', gap: '24px' }}>
      {links.map(([key, text]) => {
        const p = PRACTICE_LINKS[key];
        return (
          <div key={key} style={{ background: '#ffffff', border: `1px solid ${LINE}`, padding: '26px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Slant colour={p.colour} />
            <h3 style={{ margin: '0', fontSize: '19px', lineHeight: '1.3', fontWeight: '700', color: NAVY }}>{p.name}</h3>
            <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.6' }}>{text}</p>
            <div style={{ marginTop: 'auto' }}><MoreLink href={p.href}>Explore the practice</MoreLink></div>
          </div>
        );
      })}
    </div>
  </Section>
);

export const PracticePage = ({ practice, hero, services, examples, clients, evidence, joined, person, bio, lead, experience, latest }) => (
  <Page>
    <PracticeHero title={hero.title} lead={hero.lead} colour={PRACTICE_LINKS[practice].colour} />
    <Section kicker="What we help with" title={services.title}><ServiceGroups groups={services.groups} /></Section>
    <LifecycleExamples title={examples.title} rows={examples.rows} />
    <Clients title={clients.title} items={clients.items} />
    <ExperienceSection title={evidence.title} projects={experience} latest={latest} showing="workstreams" allHref={`/experience/?practice=${practice}`} allLabel={evidence.all} />
    <JoinedUp title={joined.title} links={joined.links} />
    <LeadBlock kicker="Practice lead" person={person} bio={bio} lead={lead} />
  </Page>
);
