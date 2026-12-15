// Building blocks for the workstream pages (Programme management, Impact measurement, AI; 15 December 2026).
// They reproduce the styles of the Inclusion page, so the workstream pages look like one family.
import React from 'react';

const WRAP = { maxWidth: '1296px', margin: '0 auto', padding: '0 clamp(20px, 4vw, 48px)' };
const KICKER = { margin: '0', fontSize: '13px', fontWeight: '700', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#137BB0' };
const H2 = { margin: '0', fontSize: 'clamp(30px, 3.2vw, 44px)', lineHeight: '1.15', fontWeight: '700', color: '#092847' };
const LEAD = { margin: '8px 0 0', fontSize: '17px', lineHeight: '1.6' };

export const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
);

export const Mark = ({ colour = '#1A97D4' }) => (
  <svg width="14" height="24" viewBox="0 0 14 24" aria-hidden="true"><path d="M0 8.1L14 0V15.9L0 24Z" fill={colour} /></svg>
);

export const Hero = ({ crumb, kicker, title, intro, chips = [], stripColour = '#4EC2C2', chipsLabel }) => (
  <section style={{ background: '#092847', color: '#ffffff' }}>
    <div style={{ ...WRAP, display: 'flex', flexWrap: 'wrap', alignItems: 'stretch', gap: '48px' }}>
      <div style={{ flex: '1 1 640px', minWidth: '0', padding: 'clamp(43px, 5.0vw, 72px) 0 clamp(53px, 6.11vw, 88px)', display: 'flex', flexDirection: 'column', gap: '22px' }}>
        <nav aria-label="Breadcrumb" style={{ fontSize: '14px', fontWeight: '500', color: '#C9D6E3' }}>
          <a href="/what-we-do/" style={{ color: '#C9D6E3' }}>What we do</a> <span aria-hidden="true">/</span> {crumb}
        </nav>
        <p style={{ margin: '0', fontSize: '13px', fontWeight: '700', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#F7C941' }}>{kicker}</p>
        <h1 style={{ margin: '0', fontSize: 'clamp(36px, 4vw, 54px)', lineHeight: '1.1', fontWeight: '700', letterSpacing: '-0.02em', color: '#ffffff', maxWidth: '820px' }}>{title}</h1>
        {[].concat(intro).map((p, i) => (
          <p key={i} style={{ margin: '0', fontSize: 'clamp(17px, 1.4vw, 19px)', lineHeight: '1.6', color: '#C9D6E3', maxWidth: '720px' }}>{p}</p>
        ))}
        {chips.length ? (
          <ul aria-label={chipsLabel || 'On this page'} style={{ listStyle: 'none', padding: '0', margin: '4px 0 0', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {chips.map((c) => (
              <li key={c.href}><a href={c.href} style={{ display: 'inline-flex', alignItems: 'center', minHeight: '44px', padding: '0 16px', border: '1.5px solid #ffffff', color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '700' }}>{c.label}</a></li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="dp-wide" style={{ flex: '0 1 240px', minHeight: '280px', display: 'flex', background: stripColour }}>
        <img src="/images/patterns/hero-strip-weave.svg" alt="" style={{ width: '100%', objectFit: 'cover', objectPosition: 'left center', display: 'block' }} />
      </div>
    </div>
  </section>
);

// A section with a kicker, heading and optional lead paragraph, then its content.
export const Section = ({ id, bg = '#ffffff', kicker, title, lead, aside, children, kickerColour }) => (
  <section id={id} style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: bg }}>
    <div style={WRAP}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px 48px', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '44px' }}>
        <div style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {kicker ? <p style={{ ...KICKER, color: kickerColour || KICKER.color }}>{kicker}</p> : null}
          <h2 style={H2}>{title}</h2>
          {[].concat(lead || []).map((p, i) => <p key={i} style={LEAD}>{p}</p>)}
        </div>
        {aside || null}
      </div>
      {children}
    </div>
  </section>
);

export const MoreLink = ({ href, children }) => (
  <a href={href} style={{ color: '#092847', textDecoration: 'none', fontSize: '15px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px' }}>{children} <Arrow /></a>
);

// Cards with a coloured top border, a heading, a line and an optional list.
export const Cards = ({ items, min = 300, listTitle }) => (
  <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))`, gap: '24px' }}>
    {items.map((c) => (
      <div key={c.title} id={c.id} style={{ scrollMarginTop: '24px', background: '#ffffff', border: '1px solid #D5DDE5', borderTop: `4px solid ${c.colour || '#1A97D4'}`, padding: 'clamp(26px, 2.6vw, 34px)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {c.label ? <p style={{ margin: '0', fontSize: '13px', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#137BB0' }}>{c.label}</p> : null}
        <h3 style={{ margin: '0', fontSize: 'clamp(20px, 1.8vw, 24px)', lineHeight: '1.25', fontWeight: '700', color: '#092847' }}>{c.title}</h3>
        {c.text ? <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>{c.text}</p> : null}
        {c.list ? (
          <>
            {listTitle ? <p style={{ margin: '6px 0 0', fontSize: '13px', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#137BB0' }}>{listTitle}</p> : null}
            <ul style={{ margin: '0', padding: '0 0 0 20px', display: 'flex', flexDirection: 'column', gap: '9px', fontSize: '15.5px', lineHeight: '1.5', color: '#092847' }}>
              {c.list.map((l) => <li key={l}>{l}</li>)}
            </ul>
          </>
        ) : null}
        {c.href ? <span style={{ marginTop: 'auto' }}><MoreLink href={c.href}>{c.more || 'Find out more'}</MoreLink></span> : null}
      </div>
    ))}
  </div>
);

// Numbered steps on white tiles, for a pale blue section.
export const Steps = ({ items, min = 240 }) => (
  <ol style={{ listStyle: 'none', padding: '0', margin: '0', display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))`, gap: '16px' }}>
    {items.map((s, i) => (
      <li key={s.title} style={{ background: '#ffffff', padding: '26px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <p style={{ margin: '0', fontSize: '28px', fontWeight: '700', color: '#1A97D4', lineHeight: '1' }}>{String(i + 1).padStart(2, '0')}</p>
        <h3 style={{ margin: '0', fontSize: '19px', lineHeight: '1.3', fontWeight: '700', color: '#092847' }}>{s.title}</h3>
        <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{s.text}</p>
      </li>
    ))}
  </ol>
);

// "What it looks like in each practice": one small card per practice.
const PRACTICES = [
  { key: 'pay', name: 'Payments and digital financial services', href: '/what-we-do/payments-and-digital-financial-services/', colour: '#1A97D4' },
  { key: 'egov', name: 'E-government services', href: '/what-we-do/e-government-services/', colour: '#4EC2C2' },
  { key: 'id', name: 'Identity', href: '/what-we-do/identity/', colour: '#5FBF86' },
  { key: 'oe', name: 'Open Economy', href: '/what-we-do/open-economy/', colour: '#F7C941' },
];
export const PracticeCards = ({ lines }) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '24px' }}>
    {PRACTICES.map((p) => (
      <div key={p.key} style={{ background: '#ffffff', border: '1px solid #D5DDE5', padding: '26px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Mark colour={p.colour} />
        <h3 style={{ margin: '0', fontSize: '19px', lineHeight: '1.3', fontWeight: '700', color: '#092847' }}>{p.name}</h3>
        <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.6' }}>{lines[p.key]}</p>
        <span style={{ marginTop: 'auto' }}><MoreLink href={p.href}>Explore the practice</MoreLink></span>
      </div>
    ))}
  </div>
);

// "How it connects to our other workstreams"
const WORKSTREAM_LINKS = {
  'Strategy': { n: '01', colour: '#1A97D4' },
  'Policy': { n: '02', colour: '#1A97D4', href: '/what-we-do/policy-retainer/' },
  'Programme management': { n: '03', colour: '#4EC2C2', href: '/what-we-do/programme-management/' },
  'Inclusion': { n: '04', colour: '#4EC2C2', href: '/what-we-do/inclusion/' },
  'Impact measurement': { n: '05', colour: '#5FBF86', href: '/what-we-do/impact-measurement/' },
  'Research and insight': { n: '06', colour: '#5FBF86' },
  'AI': { n: '07', colour: '#F79B5A', href: '/what-we-do/ai/' },
};
export const Joined = ({ name, items }) => (
  <Section kicker="Joined up" title={`How ${name} connects to our other workstreams`} aside={<MoreLink href="/what-we-do/#workstreams">All seven workstreams</MoreLink>}>
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(${items.length > 5 ? 170 : 220}px, 100%), 1fr))`, gap: '20px' }}>
      {items.map(([ws, text]) => {
        const w = WORKSTREAM_LINKS[ws] || {};
        const inner = (
          <>
            <Mark colour={w.colour} />
            <h3 style={{ margin: '0', fontSize: '18px', lineHeight: '1.3', fontWeight: '700', color: '#092847' }}>{`${w.n} ${ws}`}</h3>
            <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.6' }}>{text}</p>
          </>
        );
        const box = { background: '#ffffff', border: '1px solid #D5DDE5', padding: '24px', display: 'flex', flexDirection: 'column', gap: '10px', color: '#404041', textDecoration: 'none' };
        return w.href && ws !== 'Policy'
          ? <a key={ws} className="ws-link" href={w.href} style={box}>{inner}</a>
          : <div key={ws} style={box}>{inner}</div>;
      })}
    </div>
  </Section>
);

export const Band = ({ text, button = 'Talk to us', href = '/contact/' }) => (
  <section className="dp-band" style={{ background: '#137BB0', color: '#ffffff' }}>
    <div style={{ maxWidth: '1296px', margin: '0 auto', padding: 'clamp(43px, 5.0vw, 72px) clamp(20px, 4vw, 48px)', display: 'flex', flexWrap: 'wrap', gap: '28px 64px', alignItems: 'center', justifyContent: 'space-between' }}>
      <h2 style={{ margin: '0', flex: '1 1 560px', fontSize: 'clamp(26px, 2.6vw, 36px)', lineHeight: '1.25', fontWeight: '700', color: '#ffffff' }}>{text}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
        <a href={href} style={{ background: '#092847', color: '#ffffff', textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 30px', height: '56px', display: 'inline-flex', alignItems: 'center' }}>{button}</a>
        <a href="/schedule-a-meeting/" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 24px', height: '56px', display: 'inline-flex', alignItems: 'center', border: '1.5px solid #ffffff' }}>Schedule a meeting</a>
      </div>
    </div>
  </section>
);

export const Page = ({ children }) => (
  <div style={{ fontFamily: "'Montserrat', system-ui, sans-serif", color: '#404041', background: '#ffffff', width: '100%' }}>{children}</div>
);
