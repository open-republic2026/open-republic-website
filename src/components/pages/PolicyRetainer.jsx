// Policy Retainer (Toch, 14 December 2026): a product for companies (payments, open banking, fintech), foundations,
// NGOs and development partners working on digital public infrastructure. Three plans: Policy Tracker (free, up to
// two countries), Policy Advisory (US$60,000 a year, a whole subregion, one deep dive a month) and Policy Engagement
// (US$100,000 a year, adds policymaker introductions, meetings, leadership preparation and one public report a year).
// Written in the code, not Sanity. The sign-up is the Netlify form "policy-retainer" (copied to the Google Sheet tab
// "Policy Retainer" by netlify/lib/sheets.mjs); visitors land on /what-we-do/policy-retainer/thanks/.
import React from 'react';

const NAVY = '#092847';
const DEEP = '#137BB0';
const SKY = '#1A97D4';
const LIGHT = '#E8F4FA';
const SUN = '#F7C941';
const TEXT = '#404041';
const MUTED = '#4F5B66';
const LINE = '#D5DDE5';
const FIELD = '#6B7A8C';

const wrap = { maxWidth: '1296px', margin: '0 auto', padding: '0 clamp(20px, 4vw, 48px)' };
const kicker = (color) => ({ margin: '0', fontSize: '13px', fontWeight: '700', letterSpacing: '0.14em', textTransform: 'uppercase', color });
const h2 = { margin: '0', fontSize: 'clamp(30px, 3.2vw, 44px)', lineHeight: '1.15', fontWeight: '700', color: NAVY };
const lead = { margin: '8px 0 0', fontSize: '17px', lineHeight: '1.6' };
const chip = { fontSize: '14px', fontWeight: '600', color: NAVY, background: LIGHT, padding: '9px 14px' };
const label = { fontSize: '14px', fontWeight: '600', color: NAVY };
const req = <span aria-hidden="true" style={{ color: DEEP }}>{' *'}</span>;
const input = { height: '50px', padding: '0 14px', fontFamily: 'inherit', fontSize: '16px', color: NAVY, border: `1.5px solid ${FIELD}`, background: '#ffffff', boxSizing: 'border-box', width: '100%' };
const field = { display: 'flex', flexDirection: 'column', gap: '8px' };
const hint = { margin: '0', fontSize: '13.5px', lineHeight: '1.45', color: MUTED };
const arrow = (<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg>);
const tick = (fill, stroke) => (<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true" style={{ flex: 'none', marginTop: '2px' }}><circle cx="11" cy="11" r="11" fill={fill} /><path d="M6.5 11.2L9.6 14.2L15.5 8" stroke={stroke} strokeWidth="2.2" fill="none" /></svg>);

export const PLANS = [
  {
    key: 'tracker', name: 'Policy Tracker', price: 'Free', per: '', note: 'For up to two countries', value: 'Policy Tracker (free)',
    who: 'For teams that want to follow policy in one or two markets.',
    plus: '',
    items: [
      'A weekly policy tracking email',
      'Up to two countries in one region',
      'Built around your teams and your policy focus areas',
      'Deep dives on issues in your two countries, on request',
    ],
    cta: 'Start free tracking',
  },
  {
    key: 'advisory', name: 'Policy Advisory', price: 'US$60,000', per: 'a year', note: 'A year, for a whole subregion', value: 'Policy Advisory (US$60,000 a year)',
    who: 'For organisations working across a whole region.',
    plus: 'Everything in Policy Tracker, plus:',
    items: [
      'Every country in your chosen subregion, for example all of East Africa',
      'One deep dive a month, usually four pages',
      'Policy advice and support from our specialists',
    ],
    cta: 'Choose Policy Advisory',
  },
  {
    key: 'engagement', name: 'Policy Engagement', price: 'US$100,000', per: 'a year', note: 'A year, for a whole subregion', value: 'Policy Engagement (US$100,000 a year)',
    who: 'For organisations that want to help shape policy, not only follow it.',
    plus: 'Everything in Policy Advisory, plus:',
    items: [
      'Introductions to the policymakers in your markets',
      'Meetings with them, set up on your behalf',
      'Preparing your leadership for those meetings',
      'One public report a year, built from a deep dive you want to share',
    ],
    cta: 'Choose Policy Engagement',
    featured: true,
  },
];

const AREAS = [
  'Payments and digital financial services', 'Open banking and open finance', 'Open data and data sharing',
  'Digital identity', 'Data protection and privacy', 'E-government services', 'Virtual assets',
  'Cross-border payments', 'Licensing and market entry', 'Consumer protection',
];
const REGIONS = ['East Africa', 'West Africa', 'Southern Africa', 'Central Africa', 'North Africa'];
const WHO = [
  'Payment companies and switches', 'Open banking and open finance providers', 'Fintechs and mobile money providers',
  'Banks and card schemes', 'Technology providers', 'Foundations and NGOs', 'Development partners and funders',
];
const ORG_TYPES = [
  'Payment company or switch', 'Open banking or open finance provider', 'Fintech or mobile money provider',
  'Bank or card scheme', 'Technology provider', 'Foundation', 'Non-governmental organisation (NGO)',
  'Development partner or funder', 'Other',
];

export default class PolicyRetainer extends React.Component {
  constructor(props) {
    super(props);
    this.state = { plan: '' };
  }

  componentDidMount() {
    try {
      const p = new URLSearchParams(window.location.search).get('plan');
      const hit = PLANS.find((x) => x.key === p);
      if (hit) this.setState({ plan: hit.value });
    } catch (e) {}
  }

  pick(value) {
    this.setState({ plan: value });
  }

  render() {
    const book = (this.props.lead && this.props.lead.book) || '/contact/';
    const bookTarget = /^https?:/.test(book) ? '_blank' : '_self';
    const email = this.props.email || 'hello@open-republic.co';
    const plan = this.state.plan;
    const planOpts = PLANS.map((p) => ({ id: `pr-plan-${p.key}`, value: p.value, name: p.name, price: p.per ? `${p.price} ${p.per}` : p.price }))
      .concat([{ id: 'pr-plan-unsure', value: 'Not sure yet', name: 'Not sure yet', price: 'We will help you choose' }]);

    return (<><div style={{ fontFamily: "'Montserrat', system-ui, sans-serif", color: TEXT, background: '#ffffff', width: '100%' }}>

      {/* Hero */}
      <section style={{ background: NAVY, color: '#ffffff' }}>
        <div style={{ ...wrap, display: 'flex', flexWrap: 'wrap', alignItems: 'stretch', gap: '48px' }}>
          <div style={{ flex: '1 1 640px', minWidth: '0', padding: 'clamp(43px, 5.0vw, 72px) 0 clamp(53px, 6.11vw, 88px)', display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <nav aria-label="Breadcrumb" style={{ fontSize: '14px', fontWeight: '500', color: '#C9D6E3' }}><a href="/what-we-do/" style={{ color: '#C9D6E3' }}>{'What we do'}</a>{' '}<span aria-hidden="true">{'/'}</span>{' Policy Retainer'}</nav>
            <p style={kicker(SUN)}>{'Policy Retainer'}</p>
            <h1 style={{ margin: '0', fontSize: 'clamp(36px, 4vw, 54px)', lineHeight: '1.1', fontWeight: '700', letterSpacing: '-0.02em', color: '#ffffff', maxWidth: '820px', textWrap: 'balance' }}>{'Stay ahead of the policy that shapes your markets'}</h1>
            <p style={{ margin: '0', fontSize: 'clamp(17px, 1.4vw, 19px)', lineHeight: '1.6', color: '#C9D6E3', maxWidth: '720px' }}>{'Central banks, regulators and governments are rewriting the rules for payments, open finance, identity and data. Our Policy Retainer keeps you ahead of them: every week we track the policy activity in the markets you care about, we write deep dives on what matters to you and, when you are ready, we help you engage the people who make the decisions.'}</p>
            <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6', color: '#C9D6E3', maxWidth: '720px' }}>{'For payment companies, open banking and fintech firms, and the foundations, non-governmental organisations (NGOs) and development partners working on digital public infrastructure. Policy tracking in up to two countries is free.'}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', marginTop: '6px' }}>
              <a href="#sign-up" onClick={() => this.pick(PLANS[0].value)} style={{ background: '#ffffff', color: NAVY, textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 28px', height: '54px', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>{'Start free policy tracking '}{arrow}</a>
              <a href="#plans" style={{ color: '#ffffff', textDecoration: 'none', fontSize: '16px', fontWeight: '600', padding: '0 26px', height: '54px', display: 'inline-flex', alignItems: 'center', border: '1.5px solid rgba(255,255,255,0.55)' }}>{'Compare the plans'}</a>
            </div>
          </div>
          <div className="dp-wide" style={{ flex: '0 1 240px', minHeight: '280px', display: 'flex', background: '#4EC2C2' }}><img src="/images/patterns/hero-strip-weave.svg" alt="" style={{ width: '100%', objectFit: 'cover', objectPosition: 'left center', display: 'block' }} /></div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: LIGHT }}>
        <div style={{ ...wrap, display: 'flex', flexWrap: 'wrap', gap: '48px 64px' }}>
          <div style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={kicker(NAVY)}>{'How it works'}</p>
            <h2 style={h2}>{'From the weekly list to the room where decisions are made'}</h2>
            <p style={lead}>{'You choose a region and the policy areas that matter to your teams. We do the watching, the reading and the explaining, and we help you act when it counts.'}</p>
          </div>
          <ol style={{ flex: '2 1 600px', listStyle: 'none', padding: '0', margin: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '16px' }}>
            {[
              ['01', 'Agree your focus', 'We start with a call to agree your region, your countries and the policy areas your teams care about, so we track what matters to you.'],
              ['02', 'Weekly policy tracking', 'Every week we email you the policy activity in your markets: laws and bills, regulations, guidelines, consultations, strategies and statements from central banks, regulators and ministries.'],
              ['03', 'Deep dives on request', 'If something on the list matters to you, tell us. We write a deep dive, usually four pages, on what has changed, what it means for you and what you could do next.'],
              ['04', 'Engage the policymakers', 'When you want to act, we introduce you to the policymakers involved, set up the meetings and prepare your leadership for them.'],
            ].map(([n, t, d]) => (
              <li key={n} style={{ background: '#ffffff', padding: '26px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <p style={{ margin: '0', fontSize: '28px', fontWeight: '700', color: SKY, lineHeight: '1' }}>{n}</p>
                <h3 style={{ margin: '0', fontSize: '19px', fontWeight: '700', color: NAVY }}>{t}</h3>
                <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Plans */}
      <section id="plans" aria-labelledby="pr-plans-h" style={{ scrollMarginTop: '24px', padding: 'clamp(62px, 7.22vw, 104px) 0 clamp(58px, 6.67vw, 96px)', background: '#ffffff' }}>
        <div style={wrap}>
          <div style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '48px' }}>
            <p style={kicker(DEEP)}>{'Plans'}</p>
            <h2 id="pr-plans-h" style={h2}>{'Start free, and grow as you need'}</h2>
            <p style={lead}>{'Every plan starts with a call to agree your markets and your focus areas. The free plan covers up to two countries; the paid plans cover every country in your subregion.'}</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: '24px', alignItems: 'stretch' }}>
            {PLANS.map((p) => {
              const dark = !!p.featured;
              return (
                <article key={p.key} id={`plan-${p.key}`} style={{ background: dark ? NAVY : '#ffffff', color: dark ? '#C9D6E3' : TEXT, border: `1px solid ${dark ? NAVY : LINE}`, borderTop: `4px solid ${dark ? SUN : (p.key === 'tracker' ? '#4EC2C2' : SKY)}`, padding: 'clamp(28px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h3 style={{ margin: '0', fontSize: '24px', lineHeight: '1.2', fontWeight: '700', color: dark ? '#ffffff' : NAVY }}>{p.name}</h3>
                  <p style={{ margin: '0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <span style={{ fontSize: 'clamp(34px, 3.4vw, 44px)', lineHeight: '1', fontWeight: '700', letterSpacing: '-0.02em', color: dark ? '#ffffff' : NAVY, fontVariantNumeric: 'tabular-nums' }}>{p.price}</span>
                    <span style={{ fontSize: '14.5px', fontWeight: '600', color: dark ? '#C9D6E3' : MUTED }}>{p.note}</span>
                  </p>
                  <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.55', color: dark ? '#ffffff' : TEXT }}>{p.who}</p>
                  <div style={{ borderTop: `1px solid ${dark ? 'rgba(255,255,255,0.18)' : LINE}`, paddingTop: '18px', display: 'flex', flexDirection: 'column', gap: '12px', flex: '1' }}>
                    {p.plus ? <p style={{ margin: '0', fontSize: '14px', fontWeight: '700', color: dark ? '#ffffff' : NAVY }}>{p.plus}</p> : null}
                    <ul style={{ listStyle: 'none', padding: '0', margin: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {p.items.map((it) => (
                        <li key={it} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '15.5px', lineHeight: '1.5', color: dark ? '#ffffff' : NAVY }}>{tick(dark ? '#4EC2C2' : LIGHT, NAVY)}<span>{it}</span></li>
                      ))}
                    </ul>
                  </div>
                  <a href="#sign-up" onClick={() => this.pick(p.value)} style={{ marginTop: '8px', background: dark ? '#ffffff' : NAVY, color: dark ? NAVY : '#ffffff', textDecoration: 'none', fontSize: '15.5px', fontWeight: '700', padding: '12px 16px', minHeight: '52px', boxSizing: 'border-box', textAlign: 'center', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>{p.cta}{' '}{arrow}</a>
                </article>
              );
            })}
          </div>
          <p style={{ margin: '24px 0 0', fontSize: '14px', lineHeight: '1.55', color: MUTED, maxWidth: '900px' }}>{'Prices are in US dollars. Deep dives on the free plan, and introductions and meetings on Policy Engagement, depend on our capacity and our reach in each market; we will always tell you what we can do before we start.'}</p>
        </div>
      </section>

      {/* What you receive */}
      <section id="what-you-receive" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: LIGHT }}>
        <div style={wrap}>
          <div style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '40px' }}>
            <p style={kicker(NAVY)}>{'What you receive'}</p>
            <h2 style={h2}>{'A clear weekly picture, and depth when you need it'}</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))', gap: '24px' }}>
            {/* Weekly email */}
            <div style={{ background: '#ffffff', border: `1px solid ${LINE}`, display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '22px 26px', borderBottom: `1px solid ${LINE}`, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <p style={kicker(DEEP)}>{'Every week'}</p>
                <h3 style={{ margin: '0', fontSize: '22px', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>{'Your policy tracking email'}</h3>
                <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{'Every item names the market and the authority, says what it is and why it may matter to you.'}</p>
              </div>
              <ul style={{ listStyle: 'none', padding: '8px 26px', margin: '0', display: 'flex', flexDirection: 'column' }}>
                {[
                  ['Consultation', 'What is proposed, who it affects and the deadline for comments'],
                  ['New law or regulation', 'What changes, for whom and from when'],
                  ['Guideline or circular', 'What firms are now expected to do'],
                  ['Strategy or roadmap', 'Where the market is heading and what it signals'],
                  ['Statement or speech', 'What a regulator or minister said, and why it may matter'],
                ].map(([t, d], i) => (
                  <li key={t} style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', alignItems: 'baseline', padding: '14px 0', borderTop: i ? `1px solid ${LINE}` : 'none' }}>
                    <span style={{ flex: '0 0 190px', fontSize: '14px', fontWeight: '700', color: NAVY }}>{t}</span>
                    <span style={{ flex: '1 1 220px', fontSize: '15px', lineHeight: '1.5' }}>{d}</span>
                  </li>
                ))}
              </ul>
              <p style={{ margin: 'auto 0 0', padding: '16px 26px', background: '#F4F8FB', borderTop: `1px solid ${LINE}`, fontSize: '14.5px', lineHeight: '1.5', color: NAVY, fontWeight: '600' }}>{'Want a deep dive on any of these? Reply to the email.'}</p>
            </div>
            {/* Deep dive */}
            <div style={{ background: NAVY, color: '#C9D6E3', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '22px 26px', borderBottom: '1px solid rgba(255,255,255,0.18)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <p style={kicker(SUN)}>{'On request'}</p>
                <h3 style={{ margin: '0', fontSize: '22px', lineHeight: '1.25', fontWeight: '700', color: '#ffffff' }}>{'A deep dive, usually four pages'}</h3>
                <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{'Written by our specialists for your leadership and your teams.'}</p>
              </div>
              <ol style={{ listStyle: 'none', padding: '8px 26px', margin: '0', display: 'flex', flexDirection: 'column' }}>
                {[
                  ['1', 'What happened', 'The policy, who issued it and the facts that matter'],
                  ['2', 'Why it matters to you', 'The effect on your products, your licences and your plans'],
                  ['3', 'What happens next', 'Timelines, deadlines and who decides'],
                  ['4', 'What you could do', 'Your options, and who to engage'],
                ].map(([n, t, d], i) => (
                  <li key={n} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', padding: '14px 0', borderTop: i ? '1px solid rgba(255,255,255,0.18)' : 'none' }}>
                    <span style={{ flex: 'none', width: '32px', height: '32px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: SUN, color: NAVY, fontSize: '15px', fontWeight: '700' }}>{n}</span>
                    <span style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontSize: '16px', fontWeight: '700', color: '#ffffff' }}>{t}</span>
                      <span style={{ fontSize: '15px', lineHeight: '1.5' }}>{d}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p style={{ margin: 'auto 0 0', padding: '16px 26px', borderTop: '1px solid rgba(255,255,255,0.18)', fontSize: '14.5px', lineHeight: '1.5', color: '#ffffff', fontWeight: '600' }}>{'With Policy Engagement, one deep dive a year can become a public report.'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* What we track, regions and who it is for */}
      <section style={{ padding: 'clamp(62px, 7.22vw, 104px) 0 clamp(58px, 6.67vw, 96px)', background: '#ffffff' }}>
        <div style={{ ...wrap, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))', gap: '56px 64px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={kicker(DEEP)}>{'What we track'}</p>
            <h2 style={{ ...h2, fontSize: 'clamp(26px, 2.6vw, 34px)', lineHeight: '1.2' }}>{'The policy behind digital public infrastructure'}</h2>
            <p style={{ margin: '0', fontSize: '16.5px', lineHeight: '1.6' }}>{'We follow the areas your teams choose, across all four of our practices.'}</p>
            <ul style={{ listStyle: 'none', padding: '0', margin: '6px 0 0', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>{AREAS.map((a) => <li key={a} style={chip}>{a}</li>)}</ul>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={kicker(DEEP)}>{'Where we track'}</p>
            <h2 style={{ ...h2, fontSize: 'clamp(26px, 2.6vw, 34px)', lineHeight: '1.2' }}>{'Choose your region'}</h2>
            <p style={{ margin: '0', fontSize: '16.5px', lineHeight: '1.6' }}>{'Start with up to two countries for free, or cover every country in a subregion with Policy Advisory or Policy Engagement.'}</p>
            <ul style={{ listStyle: 'none', padding: '0', margin: '6px 0 0', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>{REGIONS.map((r) => <li key={r} style={{ ...chip, background: '#ffffff', border: `1.5px solid ${NAVY}`, padding: '8px 14px' }}>{r}</li>)}</ul>
            <p style={{ margin: '4px 0 0', fontSize: '15px', lineHeight: '1.55', color: MUTED }}>{'Working in other emerging markets? '}<a href="#sign-up" style={{ color: NAVY, fontWeight: '600' }}>{'Tell us where'}</a>{'.'}</p>
          </div>
        </div>
        <div style={{ ...wrap, marginTop: '56px' }}>
          <div style={{ borderTop: `1px solid ${LINE}`, paddingTop: '48px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))', gap: '40px 64px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <p style={kicker(DEEP)}>{'Who it is for'}</p>
              <h2 style={{ ...h2, fontSize: 'clamp(26px, 2.6vw, 34px)', lineHeight: '1.2' }}>{'Anyone whose work depends on the rules'}</h2>
              <ul style={{ listStyle: 'none', padding: '0', margin: '6px 0 0', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>{WHO.map((w) => <li key={w} style={chip}>{w}</li>)}</ul>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {[
                ['Specialists who work with policymakers', 'Our specialists have spent their careers alongside central banks, regulators and governments on the systems and rules this retainer follows.'],
                ['Reach across the ecosystem', 'Through our clients, our partners and our Global South DPI Learning Network, we know the institutions behind the decisions.'],
                ['Constructive engagement', 'We help you engage policymakers openly and constructively, in line with our commitment to put each country and its people first.'],
              ].map(([t, d]) => (
                <div key={t} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  {tick('#4EC2C2', NAVY)}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <h3 style={{ margin: '0', fontSize: '17px', lineHeight: '1.35', fontWeight: '700', color: NAVY }}>{t}</h3>
                    <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.6' }}>{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Sign-up */}
      <section id="sign-up" aria-labelledby="pr-signup-h" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: LIGHT }}>
        <div style={{ ...wrap, display: 'flex', flexWrap: 'wrap', gap: '40px 64px', alignItems: 'flex-start' }}>
          <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '420px' }}>
            <p style={kicker(NAVY)}>{'Get started'}</p>
            <h2 id="pr-signup-h" style={h2}>{'Start your Policy Retainer'}</h2>
            <p style={lead}>{'Tell us about your organisation and the markets you care about. We will set up a short call to agree your countries and focus areas; your weekly policy tracking starts once we have agreed them.'}</p>
            <div style={{ marginTop: '12px', background: '#ffffff', padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h3 style={{ margin: '0', fontSize: '17px', fontWeight: '700', color: NAVY }}>{'Prefer to talk first?'}</h3>
              <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55' }}>{'Book a call with Tochukwu Egesi, our Managing Partner, or email us at '}<a href={`mailto:${email}`} style={{ color: NAVY, fontWeight: '600' }}>{email}</a>{'.'}</p>
              <a href={book} target={bookTarget} rel={bookTarget === '_blank' ? 'noopener' : undefined} style={{ alignSelf: 'flex-start', marginTop: '4px', background: NAVY, color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '700', padding: '0 20px', height: '48px', display: 'inline-flex', alignItems: 'center', gap: '10px' }}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="3" width="13" height="11.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M1.5 6.5h13M5 1v3.5M11 1v3.5" stroke="currentColor" strokeWidth="1.6" /></svg>{'Schedule a meeting'}</a>
            </div>
          </div>

          <form name="policy-retainer" method="POST" action="/what-we-do/policy-retainer/thanks/" data-netlify="true" netlify-honeypot="company-website" className="ln-form" style={{ flex: '2 1 560px', minWidth: '0', background: '#ffffff', padding: 'clamp(24px, 3.5vw, 40px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '22px 24px' }}>
            <input type="hidden" name="form-name" value="policy-retainer" />
            <p style={{ position: 'absolute', left: '-10000px', width: '1px', height: '1px', overflow: 'hidden' }} aria-hidden="true"><label>{'Leave this empty '}<input name="company-website" tabIndex="-1" autoComplete="off" /></label></p>

            <fieldset style={{ gridColumn: '1 / -1', border: '0', margin: '0', padding: '0', minWidth: '0' }}>
              <legend style={{ ...label, fontSize: '16px', marginBottom: '12px', padding: '0' }}>{'Which plan are you interested in?'}{req}</legend>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: '12px' }}>
                {planOpts.map((o) => (
                  <div key={o.id} style={{ position: 'relative', display: 'flex' }}>
                    <input type="radio" id={o.id} name="plan" value={o.value} required className="ln-mode-in" checked={plan === o.value} onChange={() => this.pick(o.value)} style={{ position: 'absolute', top: '20px', left: '20px', width: '1px', height: '1px', margin: '0', opacity: '0' }} />
                    <label htmlFor={o.id} className="ln-mode-card" style={{ flex: '1', display: 'flex', gap: '14px', alignItems: 'flex-start', padding: '16px 18px', background: '#ffffff', border: `1.5px solid ${FIELD}`, cursor: 'pointer' }}>
                      <span className="ln-mode-dot" aria-hidden="true" style={{ width: '20px', height: '20px', marginTop: '1px', flex: 'none', borderRadius: '50%', border: `2px solid ${FIELD}`, background: '#ffffff' }}></span>
                      <span style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '16px', lineHeight: '1.3', fontWeight: '700', color: NAVY }}>{o.name}</span>
                        <span style={{ fontSize: '14px', lineHeight: '1.4', color: MUTED }}>{o.price}</span>
                      </span>
                    </label>
                  </div>
                ))}
              </div>
            </fieldset>

            <div style={field}><label htmlFor="pr-name" style={label}>{'Your name'}{req}</label><input id="pr-name" name="name" type="text" autoComplete="name" required style={input} /></div>
            <div style={field}><label htmlFor="pr-title" style={label}>{'Job title'}</label><input id="pr-title" name="job_title" type="text" autoComplete="organization-title" style={input} /></div>
            <div style={field}><label htmlFor="pr-org" style={label}>{'Organisation'}{req}</label><input id="pr-org" name="organisation" type="text" autoComplete="organization" required style={input} /></div>
            <div style={field}><label htmlFor="pr-type" style={label}>{'Type of organisation'}{req}</label><select id="pr-type" name="type" required defaultValue="" style={input}><option value="">{'Choose one'}</option>{ORG_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
            <div style={field}><label htmlFor="pr-email" style={label}>{'Work email'}{req}</label><input id="pr-email" name="email" type="email" autoComplete="email" required style={input} /></div>
            <div style={field}><label htmlFor="pr-phone" style={label}>{'Phone or WhatsApp (optional)'}</label><input id="pr-phone" name="phone" type="tel" autoComplete="tel" style={input} /></div>
            <div style={field}><label htmlFor="pr-region" style={label}>{'Region'}{req}</label><select id="pr-region" name="region" required defaultValue="" style={input}><option value="">{'Choose one'}</option>{REGIONS.map((r) => <option key={r}>{r}</option>)}<option>{'More than one region'}</option><option>{'Another region'}</option></select></div>
            <div style={field}><label htmlFor="pr-countries" style={label}>{'Countries to track'}</label><input id="pr-countries" name="countries" type="text" aria-describedby="pr-countries-hint" style={input} /><p id="pr-countries-hint" style={hint}>{'For the free plan, up to two. For the paid plans, leave it blank and we will cover the whole subregion.'}</p></div>

            <fieldset style={{ gridColumn: '1 / -1', border: '0', margin: '0', padding: '0', minWidth: '0' }}>
              <legend style={{ ...label, marginBottom: '12px', padding: '0' }}>{'Policy areas your teams care about'}</legend>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(250px, 100%), 1fr))', gap: '10px 20px' }}>
                {AREAS.map((a, i) => (
                  <label key={a} htmlFor={`pr-area-${i}`} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '15px', lineHeight: '1.4', color: NAVY, cursor: 'pointer' }}><input id={`pr-area-${i}`} type="checkbox" name="areas" value={a} style={{ width: '20px', height: '20px', margin: '0', flex: 'none', accentColor: NAVY }} /><span>{a}</span></label>
                ))}
              </div>
            </fieldset>

            <div style={{ ...field, gridColumn: '1 / -1' }}><label htmlFor="pr-message" style={label}>{'Anything else we should know?'}</label><textarea id="pr-message" name="message" rows="4" style={{ ...input, height: 'auto', padding: '12px 14px', lineHeight: '1.5', resize: 'vertical' }}></textarea><p style={hint}>{'For example, a policy you are already following, or a decision you are preparing for.'}</p></div>

            <label style={{ gridColumn: '1 / -1', display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '14.5px', lineHeight: '1.5' }}><input type="checkbox" name="consent" value="yes" required style={{ width: '20px', height: '20px', margin: '1px 0 0', flex: 'none', accentColor: NAVY }} /><span>{'I agree that Open Republic may keep these details and contact me about the Policy Retainer, as set out in the '}<a href="/privacy/">{'privacy notice'}</a>{'.'}{req}</span></label>
            <div style={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: '14px 24px', alignItems: 'center' }}>
              <button type="submit" style={{ height: '54px', padding: '0 32px', fontFamily: 'inherit', fontSize: '16px', fontWeight: '700', color: '#ffffff', background: NAVY, border: 'none', cursor: 'pointer' }}>{'Send'}</button>
              <p style={hint}>{'Fields marked * are required.'}</p>
            </div>
          </form>
        </div>
      </section>

      {/* Questions */}
      <section aria-labelledby="pr-faq-h" style={{ padding: 'clamp(58px, 6.67vw, 96px) 0', background: '#ffffff' }}>
        <div style={{ ...wrap, display: 'flex', flexWrap: 'wrap', gap: '32px 64px' }}>
          <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={kicker(DEEP)}>{'Questions'}</p>
            <h2 id="pr-faq-h" style={{ ...h2, fontSize: 'clamp(28px, 3vw, 40px)' }}>{'Good to know'}</h2>
          </div>
          <div style={{ flex: '2 1 600px', display: 'flex', flexDirection: 'column' }}>
            {[
              ['Is this the same as your newsletters?', 'No. Our weekly newsletters are public round-ups for each of our practices. The Policy Retainer is tracking built around your own markets and focus areas, sent only to your team, with deep dives and engagement on top.'],
              ['What does the free plan include?', 'A weekly policy tracking email for up to two countries in one region, built around your focus areas, and deep dives on issues in those countries when you ask, as our capacity allows. To cover more than two countries, move to Policy Advisory, which covers every country in your subregion.'],
              ['Can we change our countries or focus areas?', 'Yes. Tell us what has changed in your business and we will adjust what we track.'],
              ['How do introductions to policymakers work?', 'With Policy Engagement, we introduce you to the policymakers involved in the issues that matter to you, set up the meetings and prepare your leadership with a briefing beforehand. Introductions depend on our capacity and our reach in each market.'],
              ['What is the public report?', 'Sometimes a deep dive is worth sharing more widely. With Policy Engagement, we turn one deep dive a year into a public report on the issue, published with you.'],
            ].map(([q, a]) => (
              <details key={q} className="pr-faq" style={{ borderTop: `1px solid ${LINE}`, padding: '0' }}>
                <summary style={{ cursor: 'pointer', padding: '20px 44px 20px 0', position: 'relative', fontSize: '18px', lineHeight: '1.4', fontWeight: '700', color: NAVY }}>{q}</summary>
                <p style={{ margin: '0 0 22px', fontSize: '16px', lineHeight: '1.6', maxWidth: '760px' }}>{a}</p>
              </details>
            ))}
            <div style={{ borderTop: `1px solid ${LINE}` }}></div>
          </div>
        </div>
      </section>

      {/* Closing band */}
      <section className="dp-band" style={{ background: DEEP, color: '#ffffff' }}>
        <div style={{ ...wrap, padding: 'clamp(43px, 5.0vw, 72px) clamp(20px, 4vw, 48px)', display: 'flex', flexWrap: 'wrap', gap: '28px 64px', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: '0', flex: '1 1 560px', fontSize: 'clamp(26px, 2.6vw, 36px)', lineHeight: '1.25', fontWeight: '700', color: '#ffffff' }}>{'The rules are changing every week. Know which changes matter to you.'}</h2>
          <a href="#sign-up" onClick={() => this.pick(PLANS[0].value)} style={{ background: NAVY, color: '#ffffff', textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 30px', height: '56px', display: 'inline-flex', alignItems: 'center' }}>{'Start free policy tracking'}</a>
        </div>
      </section>
    </div></>);
  }
}
