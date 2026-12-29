// The site header (Toch, 17 December 2026: simpler, in the style of McKinsey and 60 Decibels). Five menus replace the
// eight links, About us first and What we do named Expertise (Toch, same day). Each opens a panel with the section's title and an arrow to its main page, its links in labelled
// columns and, for About us, Expertise and DPI Network, a grey Featured column on the right (Toch took it off Experience
// and Insights the same evening).
// The header is plain HTML (React only renders it at build time). Each menu is a <details> element, so it opens with
// a click, Enter or Space before any script has run. The small script after the header in Base.astro keeps one menu
// open at a time and closes it on a click outside, on Escape (focus goes back to the menu button) or when focus
// leaves it.
// Below 1100px the menu button opens a full-screen navy menu, the way McKinsey's works on a phone (Toch, 17 December
// 2026): the five sections in large white type, each opening its own white page of links with "Main menu" to go back,
// then Login, Schedule a meeting and the languages. Login (Toch, 20 December 2026, in place of Talk to us) opens /login/,
// every way into Open Republic's tools. It is a <dialog>, so the page behind it cannot be reached
// while it is open; the script in Base.astro opens it and moves between its pages.
import React from 'react';
import { NEWSLETTERS } from '../lib/newsletters.js';
import CopyEmail from './CopyEmail.jsx';

const WORKSTREAMS = ['Strategy', 'Policy', 'Programme management', 'Inclusion', 'Impact measurement', 'Research and insight'];

// Which menu the current page belongs to. Clients and partners pages say "about" but now sit under Experience.
const SECTION = { what: 'what', projects: 'projects', insights: 'insights', network: 'network', about: 'about', how: 'about', people: 'about', careers: 'about' };

function buildMenus(site) {
  const contact = [['Schedule a meeting', '/schedule-a-meeting/'], [site.email || 'hello@open-republic.co', '', { copy: true }]];
  if (site.linkedin) contact.push(['LinkedIn', site.linkedin]);
  return [
    {
      key: 'about', label: 'About us', href: '/about/',
      groups: [
        { label: 'Our firm', links: [['About Open Republic', '/about/'], ['How we work', '/how-we-work/'], ['People', '/people/'], ['Careers', '/careers/']] },
        // The full contact page, which the header's own button opened before it became Login (Toch, 22 December 2026)
        { label: 'Contact', links: contact, button: ['Contact us', '/contact/'] },
      ],
      featured: [
        { title: 'Have a project? Talk to us', text: 'Tell us what you are working on, and we will bring in the right specialists.', href: '/contact/' },
        { title: 'Apply for a job', text: 'Join our team of specialists, young professionals and business services staff, across our six hubs.', href: '/careers/#roles' },
      ],
    },
    {
      key: 'what', label: 'Expertise', href: '/what-we-do/',
      groups: [
        { label: 'Practices', links: [
          ['Payments and transaction banking', '/what-we-do/payments-and-transaction-banking/'],
          ['Digital financial services', '/what-we-do/digital-financial-services/'],
          ['Digital government', '/what-we-do/digital-government/'],
          ['Identity', '/what-we-do/identity/'],
          ['Open Economy', '/what-we-do/open-economy/'],
        ] },
        { label: 'Workstreams', links: [
          ['Strategy', '/what-we-do/strategy/'],
          ['Policy', '/what-we-do/policy/'],
          ['Programme management', '/what-we-do/programme-management/'],
          ['Inclusion', '/what-we-do/inclusion/'],
          ['Impact measurement', '/what-we-do/impact-measurement/'],
          ['Research and insight', '/what-we-do/research-and-insight/'],
          ['Artificial intelligence', '/what-we-do/ai/'],
        ] },
      ],
      featured: [
        { title: 'Corporate Policy Support', text: 'Policy tracking and advice for companies. Tracking in one country is free.', href: '/what-we-do/corporate-policy-support/' },
        { title: 'Association Policy Desk', text: 'A policy desk for fintech, payments and banking associations.', href: '/what-we-do/policy-desk/' },
        { title: 'Programme Co-Pilot', text: 'Our tool for running a programme: actions, meetings, reports and approvals in one place.', href: '/what-we-do/programme-management/#programme-co-pilot' },
        { title: 'Strategy Co-Pilot', text: 'Our platform for delivering a national strategy, with a specialist beside you if you want one.', href: '/what-we-do/strategy-co-pilot/' },
      ],
    },
    {
      key: 'projects', label: 'Experience', href: '/experience/',
      groups: [
        { label: 'Our work', links: [['All projects', '/experience/'], ['Clients and partners', '/partners/']] },
        { label: 'By workstream', links: WORKSTREAMS.map((w) => [w, `/experience/?ws=${encodeURIComponent(w)}`]) },
      ],
      featured: [],
    },
    {
      key: 'insights', label: 'Insights', href: '/insights/',
      groups: [
        { label: 'Our insights', links: [['All insights', '/insights/'], ['Newsletters', '/insights/newsletters/']] },
        // Newsletter names stay in English in every language
        { label: 'Weekly newsletters', links: NEWSLETTERS.map((n) => [n.name, `/insights/newsletters/${n.key}/`, { raw: true }]) },
      ],
      featured: [],
    },
    {
      key: 'network', label: 'DPI Network', title: 'Global South DPI Learning Network', href: '/learning-network/',
      // A short explainer, so that "Register your institution" makes sense (Toch, 17 December 2026). Same words as the
      // network page's introduction, so the translations already exist.
      intro: 'Countries building digital public infrastructure (DPI) learn fastest from the people and institutions that have already built it. Our Global South DPI Learning Network brings them into our projects as Senior Advisors and peer exchange partners, paid for their time, and brings members together every quarter to learn from each other.',
      groups: [
        { label: 'The network', links: [
          ['About the network', '/learning-network/'],
          ['Member institutions', '/learning-network/members/'],
          // Toch, 23 December 2026: "Learning sessions" and "Suggest a topic" taken out of the menu (the sections stay on the page)
        ] },
      ],
      featured: [
        { title: 'Register your institution', text: "Bring your institution's experience to our projects as a peer exchange partner, paid up to US$5,000 per assignment.", href: '/learning-network/register/' },
        { title: 'Join us as a Senior Advisor', text: 'Join our project teams, from start to end or for specific workstreams, at US$500 a day.', href: '/learning-network/#senior-advisors' },
      ],
    },
  ];
}

const Chevron = ({ size = 10 }) => (
  <svg className="or-mm-chev" width={size} height={Math.round(size * 0.6)} viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
);
const Arrow = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
);

const ChevronRight = ({ size = 16 }) => (
  <svg className="or-dr-chev" width={Math.round(size * 0.6)} height={size} viewBox="0 0 6 10" aria-hidden="true"><path d="M1 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
);
const ChevronLeft = ({ size = 14 }) => (
  <svg width={Math.round(size * 0.6)} height={size} viewBox="0 0 6 10" aria-hidden="true"><path d="M5 1L1 5l4 4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
);
const Globe = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M1.6 8h12.8M8 1.4c1.9 1.8 2.8 4 2.8 6.6S9.9 12.8 8 14.6M8 1.4C6.1 3.2 5.2 5.4 5.2 8s.9 4.8 2.8 6.6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
);

const LANGS = [['en', 'English'], ['fr', 'Français'], ['pt', 'Português']];

const isExternal = (href) => /^https?:\/\//.test(href);
const linkProps = (href) => (isExternal(href) ? { target: '_blank', rel: 'noopener' } : {});
// A link is the current page when its address (without a ?filter or #section) is the page's own
const current = (href, path) => (!/[?#]/.test(href) && href === path ? 'page' : undefined);

function Label({ children, raw }) {
  return raw ? <span translate="no">{children}</span> : children;
}

function Featured({ items }) {
  if (!items.length) return null;
  return (
    <div className="or-mm-feat">
      <p className="or-mm-label">Featured</p>
      <ul>
        {items.map((f) => (
          <li key={f.href}>
            <a className="or-mm-card" href={f.href} {...linkProps(f.href)}>
              {f.kicker ? <span className="or-mm-kicker">{f.kicker}</span> : null}
              <span className="or-mm-card-t">{f.title}</span>
              {f.text ? <span className="or-mm-card-d">{f.text}</span> : null}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Panel({ menu, path }) {
  return (
    <div className="or-mm-panel">
      <div className="or-mm-in">
        <div className="or-mm-main">
          <a className="or-mm-title" href={menu.href}>{menu.title || menu.label}<Arrow /></a>
          <div className="or-mm-groups">
            {menu.intro ? <p className="or-mm-intro">{menu.intro}</p> : null}
            {menu.groups.map((g) => {
              // Long lists run in two columns, filled top to bottom
              const rows = g.links.length > 4 ? Math.ceil(g.links.length / 2) : g.links.length;
              return (
                <div className="or-mm-group" key={g.label}>
                  <p className="or-mm-label">{g.label}</p>
                  <ul style={{ gridTemplateRows: `repeat(${rows}, auto)` }}>
                    {g.links.map(([label, href, o = {}]) => (
                      <li key={label}>{o.copy ? <CopyEmail email={label} /> : <a href={href} aria-current={current(href, path)} {...linkProps(href)}><Label raw={o.raw}>{label}</Label></a>}</li>
                    ))}
                  </ul>
                  {g.button ? <a className="or-mm-btn" href={g.button[1]}>{g.button[0]}</a> : null}
                </div>
              );
            })}
          </div>
        </div>
        <Featured items={menu.featured} />
      </div>
    </div>
  );
}

export default function Header({ active = 'home', launch = true, path = '/', site = {} }) {
  const here = String(path || '/').startsWith('/partners') ? 'projects' : SECTION[active];
  const menus = buildMenus(site);
  return (
    <header style={{ position: 'relative', fontFamily: "'Montserrat', system-ui, sans-serif", color: '#404041', background: '#ffffff', borderBottom: '1px solid #D5DDE5', width: '100%' }}>
      {launch !== false ? (
        <div className="or-launch" style={{ background: '#137BB0', color: '#ffffff' }}>
          <div style={{ maxWidth: '1296px', margin: '0 auto', padding: '6px clamp(20px, 4vw, 48px)', minHeight: '44px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '6px 18px', boxSizing: 'border-box' }}>
            <p style={{ margin: '0', fontSize: '14.5px', lineHeight: '1.4', fontWeight: '600', color: '#ffffff', textAlign: 'center' }}>Open Republic has launched.</p>
            <button type="button" data-welcome-open="true" className="or-launch-btn" style={{ border: '0', cursor: 'pointer', fontFamily: 'inherit', background: '#ffffff', color: '#092847', textDecoration: 'none', fontSize: '14px', fontWeight: '700', padding: '0 14px', height: '32px', display: 'inline-flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}>Be part of it <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg></button>
          </div>
        </div>
      ) : null}
      <div className="or-hrow" style={{ maxWidth: '1296px', margin: '0 auto', padding: '0 clamp(20px, 4vw, 48px)', height: '84px', display: 'flex', alignItems: 'center', gap: '20px', boxSizing: 'border-box' }}>
        <a href="/" aria-label="Open Republic, an AfricaNenda venture: home" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '7px', textDecoration: 'none', lineHeight: '1', flex: '0 0 auto' }}>
          <img src="/images/logo/wordmark-navy.svg" alt="" style={{ width: '165px', height: 'auto', display: 'block' }} />
          <span style={{ display: 'block', fontSize: '11.5px', fontWeight: '500', color: '#4F5B66', whiteSpace: 'nowrap', letterSpacing: '0.01em' }}>An AfricaNenda venture</span>
        </a>
        <nav aria-label="Main" className="or-nav">
          <ul>
            {menus.map((m) => (
              <li key={m.key}>
                <details className="or-mm">
                  <summary className={m.key === here ? 'is-on' : undefined} aria-current={m.key === here ? 'true' : undefined}>{m.label}<Chevron /></summary>
                  <Panel menu={m} path={path} />
                </details>
              </li>
            ))}
          </ul>
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: 'auto' }}>
          <details className="or-lang" translate="no">
            <summary aria-label="EN, language: English"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M1.6 8h12.8M8 1.4c1.9 1.8 2.8 4 2.8 6.6S9.9 12.8 8 14.6M8 1.4C6.1 3.2 5.2 5.4 5.2 8s.9 4.8 2.8 6.6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg><span data-lang-current="true">EN</span><svg className="or-lang-chev" width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg></summary>
            <ul>
              <li><a href="?lang=en" data-lang="en" lang="en" hrefLang="en"><span>English</span><span className="or-lang-code">EN</span></a></li>
              <li><a href="?lang=fr" data-lang="fr" lang="fr" hrefLang="fr"><span>Français</span><span className="or-lang-code">FR</span></a></li>
              <li><a href="?lang=pt" data-lang="pt" lang="pt" hrefLang="pt"><span>Português</span><span className="or-lang-code">PT</span></a></li>
            </ul>
          </details>
          <a className="dp-cta" href="/login/" style={{ background: '#092847', color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '600', padding: '0 22px', height: '46px', display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap' }}>Login</a>
          <button type="button" className="or-burger" aria-label="Open the menu" aria-haspopup="dialog" aria-expanded="false" aria-controls="or-drawer">
            <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><path d="M0 1h20M0 7h20M0 13h20" stroke="#092847" strokeWidth="2" /></svg>
          </button>
        </div>
      </div>
      <dialog id="or-drawer" className="or-drawer" aria-label="Main menu">
        <div className="or-dr-bar">
          <a href="/" className="or-dr-logo" aria-label="Open Republic, an AfricaNenda venture: home">
            <img src="/images/logo/wordmark-white.svg" alt="" width="150" height="23" />
            <span>An AfricaNenda venture</span>
          </a>
          <button type="button" className="or-dr-close" data-dr-close="true" aria-label="Close the menu">
            <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.8" /></svg>
          </button>
        </div>
        <div className="or-dr-main" data-dr-view="main">
          <ul className="or-dr-list">
            {menus.map((m) => (
              <li key={m.key}>
                <button type="button" className={m.key === here ? 'or-dr-item is-on' : 'or-dr-item'} data-dr-open={m.key} aria-controls={`or-dr-${m.key}`} aria-expanded="false">
                  <span>{m.label}</span><ChevronRight size={18} />
                </button>
              </li>
            ))}
          </ul>
          <div className="or-dr-ctas">
            <a className="or-dr-cta" href="/login/">Login</a>
            <a className="or-dr-cta or-dr-cta-line" href="/schedule-a-meeting/">Schedule a meeting</a>
          </div>
          <div className="or-dr-lang">
            <p><Globe /><span>Language</span></p>
            <ul translate="no">
              {LANGS.map(([code, name]) => (
                <li key={code}><a href={`?lang=${code}`} data-lang={code} lang={code} hrefLang={code}>{name}</a></li>
              ))}
            </ul>
          </div>
        </div>
        {menus.map((m) => (
          <div className="or-dr-sub" id={`or-dr-${m.key}`} data-dr-view={m.key} key={m.key} hidden>
            <div className="or-dr-back-row">
              <button type="button" className="or-dr-back" data-dr-back="true"><ChevronLeft /><span>Main menu</span></button>
            </div>
            <div className="or-dr-head">
              <a className="or-dr-title" href={m.href}>{m.title || m.label}<Arrow size={20} /></a>
              {m.intro ? <p className="or-dr-intro">{m.intro}</p> : null}
            </div>
            {m.groups.concat(m.featured.length ? [{ label: 'Featured', links: m.featured.map((f) => [f.title, f.href]) }] : []).map((g) => (
              <div className="or-dr-group" key={g.label}>
                <p className="or-dr-label">{g.label}</p>
                <ul>
                  {g.links.map(([label, href, o = {}]) => (
                    <li key={label}>{o.copy ? <CopyEmail email={label} /> : <a href={href} aria-current={current(href, path)} {...linkProps(href)}><Label raw={o.raw}>{label}</Label><ChevronRight size={14} /></a>}</li>
                  ))}
                </ul>
                {g.button ? <a className="or-dr-btn" href={g.button[1]}>{g.button[0]}</a> : null}
              </div>
            ))}
          </div>
        ))}
      </dialog>
    </header>
  );
}
