// Building blocks for the workstream pages (Strategy, Programme management, Inclusion, Impact measurement, Research and
// insight, AI; 15 December 2026).
// Colours, type and spacing follow the rest of the site; the chevrons and grids that change on phones are
// classes in global.css (or-chev, or-row, or-road, or-stage, or-split).
import React, { useEffect, useRef, useState } from 'react';

export const NAVY = '#092847';
export const DEEP = '#137BB0';
export const SKY = '#1A97D4';
export const MIST = '#E8F4FA';
export const SUN = '#F7C941';
export const LAGOON = '#4EC2C2';
export const LEAF = '#5FBF86';
export const SUNSET = '#F79B5A';
export const TEXT = '#404041';
export const MUTED = '#4F5B66';
export const LINE = '#D5DDE5';
export const ON_NAVY = '#C9D6E3';
export const LINE_ON_NAVY = 'rgba(255,255,255,0.18)';

export const WRAP = { maxWidth: '1296px', margin: '0 auto', padding: '0 clamp(20px, 4vw, 48px)' };
export const kicker = (color) => ({ margin: '0', fontSize: '13px', fontWeight: '700', letterSpacing: '0.14em', textTransform: 'uppercase', color });
export const H2 = { margin: '0', fontSize: 'clamp(30px, 3.2vw, 44px)', lineHeight: '1.15', fontWeight: '700', color: NAVY };
export const LEAD = { margin: '0', fontSize: '17px', lineHeight: '1.6' };
export const CHIP = { fontSize: '14.5px', fontWeight: '600', lineHeight: '1.35', color: NAVY, background: MIST, padding: '9px 14px' };

export const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
);

export const Mark = ({ colour = SKY }) => (
  <svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true" style={{ flex: 'none', marginTop: '2px' }}><path d="M0 6.8L12 0V13.2L0 20Z" fill={colour} /></svg>
);

export const Tick = ({ fill = LAGOON, stroke = NAVY }) => (
  <svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true" style={{ flex: 'none', marginTop: '2px' }}><circle cx="11" cy="11" r="11" fill={fill} /><path d="M6.5 11.2L9.6 14.2L15.5 8" stroke={stroke} strokeWidth="2.2" fill="none" /></svg>
);

// A square number badge: navy figures on a brand colour (each pair passes 4.5:1).
export const Badge = ({ n, colour = SUN }) => (
  <span aria-hidden="true" style={{ flex: 'none', width: '40px', height: '40px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: colour, color: NAVY, fontSize: '16px', fontWeight: '700' }}>{n}</span>
);

// A phase arrow. The arrow shape is a class, so phones can drop it when the phases stack.
export const Chevron = ({ first, bg, fg = NAVY, label, title, minHeight = '68px' }) => (
  <div className={first ? 'or-chev or-chev-first' : 'or-chev'} style={{ background: bg, color: fg, minHeight, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '2px' }}>
    {label ? <span style={{ fontSize: '12px', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase' }}>{label}</span> : null}
    <span style={{ fontSize: '17px', fontWeight: '700', lineHeight: '1.25' }}>{title}</span>
  </div>
);

export const Page = ({ children }) => (
  <div className="or-ws" style={{ fontFamily: "'Montserrat', system-ui, sans-serif", color: TEXT, background: '#ffffff', width: '100%' }}>{children}</div>
);

// No breadcrumb and no "Workstream 0X" line above the title: Toch removed both as clutter on 24 December 2026.
// The kicker is for a product's name, where the title does not carry it.
export const Hero = ({ kicker: k, title, lead, strip = LAGOON }) => (
  <section style={{ background: NAVY, color: '#ffffff' }}>
    <div style={{ ...WRAP, display: 'flex', flexWrap: 'wrap', alignItems: 'stretch', gap: '48px' }}>
      <div style={{ flex: '1 1 640px', minWidth: '0', padding: 'clamp(43px, 5.0vw, 72px) 0 clamp(53px, 6.11vw, 88px)', display: 'flex', flexDirection: 'column', gap: '22px' }}>
        {k ? <p style={kicker(SUN)}>{k}</p> : null}
        <h1 style={{ margin: '0', fontSize: 'clamp(36px, 4vw, 54px)', lineHeight: '1.1', fontWeight: '700', letterSpacing: '-0.02em', color: '#ffffff', maxWidth: '820px' }}>{title}</h1>
        <p style={{ margin: '0', fontSize: 'clamp(17px, 1.4vw, 19px)', lineHeight: '1.6', color: ON_NAVY, maxWidth: '700px' }}>{lead}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '6px' }}>
          <a href="/contact/" style={{ background: '#ffffff', color: NAVY, textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 26px', height: '54px', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>Talk to us <Arrow /></a>
          <a href="/schedule-a-meeting/" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '16px', fontWeight: '600', padding: '0 24px', height: '54px', display: 'inline-flex', alignItems: 'center', border: '1.5px solid rgba(255,255,255,0.55)' }}>Schedule a meeting</a>
        </div>
      </div>
      <div className="dp-wide" style={{ flex: '0 1 240px', minHeight: '280px', display: 'flex', background: strip }}>
        <img src="/images/patterns/hero-strip-weave.svg" alt="" style={{ width: '100%', objectFit: 'cover', objectPosition: 'left center', display: 'block' }} />
      </div>
    </div>
  </section>
);

// Links to the sections of a long page, under the hero (the same bar as "Within About" on About).
export const PageNav = ({ label = 'On this page', links }) => (
  <nav aria-label={label} style={{ borderBottom: `1px solid ${LINE}`, background: '#ffffff' }}>
    <div style={{ ...WRAP, paddingTop: '20px', paddingBottom: '20px', display: 'flex', flexWrap: 'wrap', gap: '8px 32px', alignItems: 'center' }}>
      <p style={{ margin: '0 8px 0 0', fontSize: '13px', fontWeight: '700', letterSpacing: '0.14em', textTransform: 'uppercase', color: MUTED }}>{label}</p>
      {links.map(([t, href]) => (
        <a key={href} href={href} style={{ color: NAVY, fontSize: '16px', fontWeight: '600', textUnderlineOffset: '6px', minHeight: '44px', display: 'inline-flex', alignItems: 'center' }}>{t}</a>
      ))}
    </div>
  </nav>
);

// A page section: kicker, heading and an optional lead on the left, an optional aside on the right, then the content.
export const Section = ({ id, bg = '#ffffff', kicker: k, title, lead, aside, children }) => (
  <section id={id} style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: bg }}>
    <div style={WRAP}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px 64px', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '40px' }}>
        <div style={{ maxWidth: '720px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {k ? <p style={kicker(bg === '#ffffff' ? DEEP : NAVY)}>{k}</p> : null}
          <h2 style={H2}>{title}</h2>
          {lead ? <p style={{ ...LEAD, marginTop: '4px' }}>{lead}</p> : null}
        </div>
        {aside || null}
      </div>
      {children}
    </div>
  </section>
);

export const MoreLink = ({ href, children, colour = NAVY }) => (
  <a href={href} style={{ color: colour, textDecoration: 'none', fontSize: '15px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '8px', minHeight: '44px' }}>{children} <Arrow /></a>
);

// A panel with a header and a list of rows (term and description), white or navy.
export const ListPanel = ({ dark, accent = SKY, kicker: k, title, text, rows, footer, id }) => {
  const rule = dark ? LINE_ON_NAVY : LINE;
  return (
    <div id={id} style={{ scrollMarginTop: '24px', background: dark ? NAVY : '#ffffff', color: dark ? ON_NAVY : TEXT, border: dark ? 'none' : `1px solid ${LINE}`, borderTop: `4px solid ${accent}`, display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '26px 28px 22px', borderBottom: `1px solid ${rule}`, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <p style={kicker(dark ? SUN : DEEP)}>{k}</p>
        <h3 style={{ margin: '0', fontSize: 'clamp(22px, 2vw, 26px)', lineHeight: '1.25', fontWeight: '700', color: dark ? '#ffffff' : NAVY }}>{title}</h3>
        {text ? <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{text}</p> : null}
      </div>
      <ul style={{ listStyle: 'none', padding: '6px 28px', margin: '0', display: 'flex', flexDirection: 'column' }}>
        {rows.map(([t, d], i) => (
          <li key={t} style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px', alignItems: 'baseline', padding: '14px 0', borderTop: i ? `1px solid ${rule}` : 'none' }}>
            <span style={{ flex: '0 0 170px', fontSize: '15px', fontWeight: '700', color: dark ? '#ffffff' : NAVY }}>{t}</span>
            <span style={{ flex: '1 1 220px', fontSize: '15px', lineHeight: '1.5' }}>{d}</span>
          </li>
        ))}
      </ul>
      {footer ? <div style={{ marginTop: 'auto', padding: '16px 28px', borderTop: `1px solid ${rule}`, background: dark ? 'rgba(255,255,255,0.06)' : MIST, fontSize: '14.5px', lineHeight: '1.5', fontWeight: '600', color: dark ? '#ffffff' : NAVY }}>{footer}</div> : null}
    </div>
  );
};

// Numbered steps under a navy rule, with optional "what you get" chips.
export const Steps = ({ items, chipBg = MIST, as: H = 'h3' }) => (
  <ol style={{ listStyle: 'none', padding: '0', margin: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(230px, 100%), 1fr))', gap: '32px' }}>
    {items.map((s, i) => (
      <li key={s.title} style={{ borderTop: `2px solid ${NAVY}`, paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Badge n={String(i + 1).padStart(2, '0')} colour={s.colour || SUN} />
        <H style={{ margin: '0', fontSize: '19px', lineHeight: '1.3', fontWeight: '700', color: NAVY }}>{s.title}</H>
        <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{s.text}</p>
        {s.outputs ? (
          <ul aria-label={`${s.title}: what you get`} style={{ listStyle: 'none', padding: '0', margin: '2px 0 0', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {s.outputs.map((o) => <li key={o} style={{ fontSize: '13px', fontWeight: '600', color: NAVY, background: chipBg, padding: '6px 10px' }}>{o}</li>)}
          </ul>
        ) : null}
      </li>
    ))}
  </ol>
);

// Experience entries from Sanity (only cleared entries reach the page); each card opens its entry.
// Extra cards (an insight, say) can follow as children; min sets the narrowest card.
export const ExperienceCards = ({ items, min = 320, children }) => (
  <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))`, gap: '20px' }}>
    {items.map((p) => (
      <a key={p.slug} className="ws-link" href={`/experience/${p.slug}/`} style={{ background: '#ffffff', border: `1px solid ${LINE}`, padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: '10px', color: TEXT, textDecoration: 'none' }}>
        <p style={{ margin: '0', fontSize: '13px', fontWeight: '600', color: MUTED }}>{`Experience · ${p.meta}`}</p>
        <h3 style={{ margin: '0', fontSize: '19px', lineHeight: '1.35', fontWeight: '700', color: NAVY }}>{p.title}</h3>
        <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55' }}>{p.summary}</p>
        <span className="ws-more" style={{ marginTop: 'auto', paddingTop: '6px', color: DEEP, fontSize: '15px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>View details <Arrow /></span>
      </a>
    ))}
    {children}
  </div>
);

// All seven workstreams, with the current one marked: a quick way across to the others. AI is spelled out here,
// since on most pages this is its first mention (Toch: "artificial intelligence" first, then AI).
const WORKSTREAMS = [
  ['01', 'Strategy', '/what-we-do/strategy/'],
  ['02', 'Policy', '/what-we-do/policy/'],
  ['03', 'Programme management', '/what-we-do/programme-management/'],
  ['04', 'Inclusion', '/what-we-do/inclusion/'],
  ['05', 'Impact measurement', '/what-we-do/impact-measurement/'],
  ['06', 'Research and insight', '/what-we-do/research-and-insight/'],
  ['07', 'Artificial intelligence', '/what-we-do/ai/'],
];
// The row of numbered boxes, shared with the homepage. There no page is current, so every box is a link.
export const WorkstreamBoxes = ({ current }) => (
  <ul className="or-strip" style={{ listStyle: 'none', padding: '0', margin: '0' }}>
    {WORKSTREAMS.map(([n, name, href]) => {
      const here = name === current;
      const style = { height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '4px', minHeight: '76px', padding: '12px 14px', fontSize: '15px', lineHeight: '1.3', fontWeight: '700', textDecoration: 'none', border: `1.5px solid ${here ? NAVY : LINE}`, background: here ? NAVY : '#ffffff', color: here ? '#ffffff' : NAVY };
      const num = <span style={{ fontSize: '13px', color: here ? SUN : DEEP }}>{n}</span>;
      return (
        <li key={n}>
          {here
            ? <span aria-current="page" style={style}>{num}{name}</span>
            : <a className="ws-link" href={href} style={style}>{num}{name}</a>}
        </li>
      );
    })}
  </ul>
);
export const WorkstreamStrip = ({ current }) => (
  <nav aria-label="Our seven workstreams" style={{ background: '#ffffff', borderTop: `1px solid ${LINE}` }}>
    <div style={{ ...WRAP, paddingTop: '36px', paddingBottom: '44px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <p style={kicker(DEEP)}>Our seven workstreams</p>
      <WorkstreamBoxes current={current} />
    </div>
  </nav>
);

// What the seven workstreams look like in one practice: an example for the public sector beside one for the private
// sector, in workstream order (Toch, 25 December 2026: the examples were all for public institutions). On phones the
// rows stack, and each cell shows its own label instead of the column heading.
export const LifecycleExamples = ({ title, rows }) => (
  <Section bg={MIST} kicker="Across the lifecycle" title={title} lead="An example of the work we take on in each workstream, for public institutions and for companies. One team can take on several in turn.">
    <table className="or-examples">
      <thead>
        <tr><th scope="col">Workstream</th><th scope="col">Public sector</th><th scope="col">Private sector</th></tr>
      </thead>
      <tbody>
        {rows.map(([forPublic, forPrivate], i) => {
          const [n, name, href] = WORKSTREAMS[i];
          return (
            <tr key={n}>
              <th scope="row"><a href={href}><span className="or-ex-n">{n}</span> <span>{name}</span></a></th>
              <td><span className="or-ex-label">Public sector</span><span>{forPublic}</span></td>
              <td><span className="or-ex-label">Private sector</span><span>{forPrivate}</span></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </Section>
);

export const Band = ({ text }) => (
  <section className="dp-band" style={{ background: DEEP, color: '#ffffff' }}>
    <div style={{ maxWidth: '1296px', margin: '0 auto', padding: 'clamp(43px, 5.0vw, 72px) clamp(20px, 4vw, 48px)', display: 'flex', flexWrap: 'wrap', gap: '28px 64px', alignItems: 'center', justifyContent: 'space-between' }}>
      <h2 style={{ margin: '0', flex: '1 1 560px', fontSize: 'clamp(26px, 2.6vw, 36px)', lineHeight: '1.25', fontWeight: '700', color: '#ffffff' }}>{text}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
        <a href="/contact/" style={{ background: NAVY, color: '#ffffff', textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 30px', height: '56px', display: 'inline-flex', alignItems: 'center' }}>Talk to us</a>
        <a href="/schedule-a-meeting/" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 24px', height: '56px', display: 'inline-flex', alignItems: 'center', border: '1.5px solid #ffffff' }}>Schedule a meeting</a>
      </div>
    </div>
  </section>
);

const HIDDEN = { position: 'absolute', width: '1px', height: '1px', margin: '-1px', padding: '0', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: '0' };

// "Copy email": copies the address so visitors can paste it into their own email; falls back to showing it.
function useCopy(email) {
  const [state, setState] = useState('idle');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const done = () => {
    setState('copied');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2500);
    try { if (window.plausible) window.plausible('Email copied'); } catch (e) { /* analytics is optional */ }
  };
  const fallback = () => {
    try {
      const t = document.createElement('textarea');
      t.value = email; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(t);
      if (ok) { done(); return; }
    } catch (e) { /* fall through to showing the address */ }
    setState('failed');
  };
  const copy = () => {
    try { if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(email).then(done, fallback); return; } } catch (e) { /* use the fallback */ }
    fallback();
  };
  const label = state === 'failed' ? email : (state === 'copied' ? 'Email copied' : 'Copy email');
  const status = state === 'copied' ? `Email address copied: ${email}` : (state === 'failed' ? `Copy this address: ${email}` : '');
  return { copy, copied: state === 'copied', label, status };
}

// Workstream lead (Toch, 17 December 2026: Betty leads Programme management and Inclusion, Monica leads Research and
// insight): photo, name, title and a short bio, with "Schedule a meeting", "Copy email" and the profile link.
// `lead` comes from practiceLead() in content.js. The page must load on the client (client:load) for "Copy email".
// The lead's section comes last on every practice and workstream page, just before the workstream strip and the
// closing band, so readers finish on the person to contact (Toch, 17 December 2026).
export const LeadBlock = ({ person, bio, lead, kicker: k = 'Workstream lead', bg = MIST }) => {
  const email = (lead && lead.email) || '';
  const book = (lead && lead.book) || '/contact/';
  const c = useCopy(email);
  return (
    <section id="lead" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: bg }}>
      <div style={{ ...WRAP, display: 'flex', flexWrap: 'wrap', gap: '28px 48px', alignItems: 'center' }}>
        <img src={`/images/team/${person.slug}.webp`} alt={person.name} width="168" height="168" loading="lazy" style={{ width: '168px', height: '168px', borderRadius: '50%', border: `1px solid ${LINE}`, objectFit: 'cover', display: 'block' }} />
        <div style={{ flex: '1 1 420px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <p style={kicker(NAVY)}>{k}</p>
          <h2 style={{ margin: '0', fontSize: '28px', fontWeight: '700', color: NAVY }}>{person.name}</h2>
          <p style={{ margin: '0', fontSize: '16px', fontWeight: '600' }}>{person.title}</p>
          <p style={{ margin: '4px 0 0', fontSize: '16px', lineHeight: '1.6', maxWidth: '760px' }}>{bio}</p>
          <div style={{ marginTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '12px 16px', alignItems: 'center' }}>
            <a className="pl-book" href={book} target={/^https?:/.test(book) ? '_blank' : '_self'} rel="noopener" style={{ background: NAVY, color: '#ffffff', textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 24px', height: '50px', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M1.5 6.5h13M5 1v3M11 1v3" stroke="currentColor" strokeWidth="1.6" /></svg>
              Schedule a meeting
            </a>
            {email ? (
              <>
                <button type="button" onClick={c.copy} title={email} style={{ background: '#ffffff', color: NAVY, border: `1.5px solid ${NAVY}`, fontFamily: 'inherit', fontSize: '16px', fontWeight: '700', padding: '0 22px', height: '50px', display: 'inline-flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  {c.copied
                    ? <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
                    : <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="9.5" height="9.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M11 3V2.5A1 1 0 0 0 10 1.5H2.5A1 1 0 0 0 1.5 2.5V10A1 1 0 0 0 2.5 11H3" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>}
                  {c.label}
                </button>
                <span role="status" style={HIDDEN}>{c.status}</span>
              </>
            ) : null}
            <MoreLink href={`/people/${person.slug}/`}>View profile</MoreLink>
          </div>
        </div>
      </div>
    </section>
  );
};

// Turns Experience entries into card data, keeping only the ones that are published.
export const pickExperience = (projects, slugs) => slugs
  .map((s) => (projects || []).find((p) => p.slug === s))
  .filter(Boolean)
  .map((p) => ({ slug: p.slug, title: p.title, summary: p.summary || '', meta: [(p.countries || []).join(', '), p.years].filter(Boolean).join(' · ') }));
