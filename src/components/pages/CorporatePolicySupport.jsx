// Corporate Policy Support (Toch, 14 December 2026): a product for private companies only (payment companies and private
// switches, fintechs including open banking, mobile money providers, banks and card schemes). Toch, 17 December 2026:
// companies only, not foundations, NGOs, development partners or governments. Three plans: Policy Tracker
// (free forever, Policy Atlas for one country, no deep dives; Toch, 17 Dec 2026: one country, not two; 20 Dec 2026:
// "Policy Atlas is free" for companies, and they sign up and set it up on their own at /atlas/#/sign-up), Policy
// Advisory (US$55,000 a year: a whole subregion, six deep dives a year of four to eight pages, a weekly policy report
// on the day the client chooses, advice; Toch, 20 Dec
// 2026: no free month, and Policy Tracker is one country with no regional bodies, up to seven policy matters and no
// questions; moving up means the form, a call within 48 hours, an invoice and a contract) and Policy Engagement (US$70,000 a year: adds policymaker introductions, meetings, leadership preparation,
// eight deep dives a year in place of six, and one public report a year). The form below is for the paid plans. Never say
// "weekly" for free Policy Atlas tracking; the paid "weekly policy report" is Toch's own name (20 December 2026).
// Called the Policy Retainer until Toch renamed it on 18 December 2026; /what-we-do/policy-retainer/ redirects here.
// Policy Atlas sign-up, for the free plan: the portal's own page, no form and no call.
export const ATLAS_SIGN_UP = '/atlas/#/sign-up';
// Written in the code, not Sanity. The sign-up is still the Netlify form "policy-retainer" (copied to the Google Sheet tab
// "Policy Retainer" by netlify/lib/sheets.mjs; internal names, kept so nothing breaks); visitors land on
// /what-we-do/corporate-policy-support/thanks/.
import React from 'react';
import { LeadBlock } from './WorkstreamParts.jsx';
import CountryOptions from '../CountryOptions.jsx';
import CopyEmail from '../CopyEmail.jsx';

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
    key: 'tracker', name: 'Policy Tracker', price: 'Free', per: '', note: 'Forever, for one country', value: 'Policy Tracker (free)',
    formPrice: 'Free forever',
    who: 'For teams that want to follow policy in one market.',
    plus: '',
    items: [
      'Policy Atlas, your online policy portal, for one country',
      'Up to seven policy matters, chosen for what matters most to you',
      'Policy news as it comes in, and the events policymakers attend',
      'Flags on what is aimed at your company and what touches your topics',
      'Set it up yourself in a few minutes',
    ],
    cta: 'Sign up free', href: '/atlas/#/sign-up',
  },
  {
    key: 'advisory', name: 'Policy Advisory', price: 'US$55,000', per: 'a year', note: 'A year, for a whole subregion', value: 'Policy Advisory (US$55,000 a year)',
    formPrice: 'US$55,000 a year',
    who: 'For companies working across a whole region.',
    plus: 'Everything in Policy Tracker, plus:',
    items: [
      'Every policy matter in every country of your chosen subregion, for example all of East Africa, and its regional bodies',
      'A weekly policy report on the day you choose: the news, the policy matters still open, what changed and what it means for you',
      'Six deep dives a year, of four to eight pages each, delivered in Policy Atlas',
      'Answers to your questions, and policy advice and support from our specialists',
    ],
    cta: 'Choose Policy Advisory',
  },
  {
    key: 'engagement', name: 'Policy Engagement', price: 'US$70,000', per: 'a year', note: 'A year, for a whole subregion', value: 'Policy Engagement (US$70,000 a year)',
    who: 'For companies that want to help shape policy, not only follow it.',
    plus: 'Everything in Policy Advisory, plus:',
    items: [
      'Eight deep dives a year, in place of six',
      'Introductions to the policymakers in your markets',
      'Meetings with them, set up on your behalf',
      'Preparing your leadership for those meetings',
      'One public report a year, built from a deep dive you want to share',
      'More regions whenever you need them, added from Policy Atlas, each at the same price as the first',
    ],
    cta: 'Choose Policy Engagement',
    featured: true,
  },
];

// Alexandra Essirard leads the whole policy workstream, Corporate Policy Support and the Association Policy Desk (Toch,
// 17 December 2026: "the overall lead for policy ... put her across the three"). The Policy page and the Association
// Association Policy Desk page show the same lead section.
export const POLICY_LEAD = { slug: 'alexandra-essirard', name: 'Alexandra Essirard', title: 'Manager' };
export const POLICY_LEAD_BIO = 'Alexandra leads our policy workstream, including Corporate Policy Support and the Association Policy Desk. She specialises in digital finance, financial inclusion and digital public infrastructure in Africa, working in French and English with central banks, regulators and development partners. She managed technical assistance on harmonising payment system infrastructure across the Economic Community of West African States (ECOWAS) for the West African Monetary Agency. Based in Abidjan.';

export const AREAS = [
  'Payments and digital financial services', 'Open banking and open finance', 'Open data and data sharing',
  'Digital identity', 'Data protection and privacy', 'E-government services', 'Virtual assets',
  'Cross-border payments', 'Licensing and market entry', 'Consumer protection',
];
const REGIONS = ['East Africa', 'West Africa', 'Southern Africa', 'Central Africa', 'North Africa'];
const WHO = [
  'Payment companies and private switches', 'Fintechs, including open banking and open finance', 'Mobile money providers',
  'Banks and card schemes',
];
const ORG_TYPES = [
  'Payment company or private switch', 'Fintech, including open banking and open finance', 'Mobile money provider',
  'Bank or card scheme', 'Other company',
];

export default class CorporatePolicySupport extends React.Component {
  constructor(props) {
    super(props);
    this.state = { plan: '' };
  }

  componentDidMount() {
    try {
      const p = new URLSearchParams(window.location.search).get('plan');
      const hit = PLANS.find((x) => x.key === p);
      if (hit && !hit.href) this.setState({ plan: hit.value });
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
    const planOpts = PLANS.filter((p) => !p.href).map((p) => ({ id: `pr-plan-${p.key}`, value: p.value, name: p.name, price: p.formPrice || (p.per ? `${p.price} ${p.per}` : p.price) }))
      .concat([{ id: 'pr-plan-unsure', value: 'Not sure yet', name: 'Not sure yet', price: 'We will help you choose' }]);

    return (<><div style={{ fontFamily: "'Montserrat', system-ui, sans-serif", color: TEXT, background: '#ffffff', width: '100%' }}>

      {/* Hero */}
      <section style={{ background: NAVY, color: '#ffffff' }}>
        <div style={{ ...wrap, display: 'flex', flexWrap: 'wrap', alignItems: 'stretch', gap: '48px' }}>
          <div style={{ flex: '1 1 640px', minWidth: '0', padding: 'clamp(43px, 5.0vw, 72px) 0 clamp(53px, 6.11vw, 88px)', display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <nav aria-label="Breadcrumb" style={{ fontSize: '14px', fontWeight: '500', color: '#C9D6E3' }}><a href="/what-we-do/" style={{ color: '#C9D6E3' }}>{'Expertise'}</a>{' '}<span aria-hidden="true">{'/'}</span>{' '}<a href="/what-we-do/policy/" style={{ color: '#C9D6E3' }}>{'Policy'}</a>{' '}<span aria-hidden="true">{'/'}</span>{' Corporate Policy Support'}</nav>
            <p style={kicker(SUN)}>{'Corporate Policy Support'}</p>
            <h1 style={{ margin: '0', fontSize: 'clamp(36px, 4vw, 54px)', lineHeight: '1.1', fontWeight: '700', letterSpacing: '-0.02em', color: '#ffffff', maxWidth: '820px', textWrap: 'balance' }}>{'Follow the policy that shapes your markets'}</h1>
            <p style={{ margin: '0', fontSize: 'clamp(17px, 1.4vw, 19px)', lineHeight: '1.6', color: '#C9D6E3', maxWidth: '720px' }}>{'Central banks, regulators and governments are rewriting the rules for payments, open finance, identity and data. Corporate Policy Support helps you keep up: Policy Atlas follows every policy matter and policy story in the markets you care about, we write deep dives on what matters to you and, when you are ready, we help you engage the people who make the decisions.'}</p>
            <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6', color: '#C9D6E3', maxWidth: '720px' }}>{'For private companies working in the digital economy. Policy Atlas is free for one country, and you can set it up yourself in a few minutes.'}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', marginTop: '6px' }}>
              <a href={ATLAS_SIGN_UP} style={{ background: '#ffffff', color: NAVY, textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 28px', height: '54px', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>{'Sign up free '}{arrow}</a>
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
            <h2 style={h2}>{'From Policy Atlas to a meeting with the policymakers'}</h2>
            <p style={lead}>{'You choose a region and the policy areas that matter to your teams. We follow the news, read the texts and explain what they mean for you, and we help you act before a decision is taken.'}</p>
          </div>
          <ol style={{ flex: '2 1 600px', listStyle: 'none', padding: '0', margin: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '16px' }}>
            {[
              ['01', 'Set up your tracking', 'Sign up with your work email and tell Policy Atlas what your company does, the topics your teams care about, and your markets. It takes a few minutes, and you can change it at any time.'],
              ['02', 'Policy Atlas', 'Policy Atlas brings together every policy matter in your markets, from the past year and now: laws and bills, regulations, guidelines, consultations, strategies and decisions aimed at named companies. The news comes in as it happens, and what is aimed at you is flagged apart from what affects everyone.'],
              ['03', 'Deep dives on request', 'On a paid plan, if a policy matter is important to you, ask for a deep dive from the matter itself. We write four to eight pages on what has changed, what it means for you and what you could do next, and deliver it in Policy Atlas.'],
              ['04', 'Engage the policymakers', 'With Policy Engagement, when you want to act, we introduce you to the policymakers involved, set up the meetings and prepare your leadership for them.'],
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
            <p style={lead}>{'Policy Atlas is free for one country, for as long as you like, and you set it up yourself. The paid plans cover every policy matter in every country of your subregion and its regional bodies, and add a weekly policy report, deep dives and advice from our specialists.'}</p>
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
                  {p.trial ? <p style={{ margin: '0', alignSelf: 'flex-start', background: '#FDF3D0', color: NAVY, fontSize: '14px', fontWeight: '700', padding: '6px 12px' }}>{p.trial}</p> : null}
                  <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.55', color: dark ? '#ffffff' : TEXT }}>{p.who}</p>
                  <div style={{ borderTop: `1px solid ${dark ? 'rgba(255,255,255,0.18)' : LINE}`, paddingTop: '18px', display: 'flex', flexDirection: 'column', gap: '12px', flex: '1' }}>
                    {p.plus ? <p style={{ margin: '0', fontSize: '14px', fontWeight: '700', color: dark ? '#ffffff' : NAVY }}>{p.plus}</p> : null}
                    <ul style={{ listStyle: 'none', padding: '0', margin: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {p.items.map((it) => (
                        <li key={it} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '15.5px', lineHeight: '1.5', color: dark ? '#ffffff' : NAVY }}>{tick(dark ? '#4EC2C2' : LIGHT, NAVY)}<span>{it}</span></li>
                      ))}
                    </ul>
                  </div>
                  <a href={p.href || '#sign-up'} onClick={p.href ? undefined : () => this.pick(p.value)} style={{ marginTop: '8px', background: dark ? '#ffffff' : NAVY, color: dark ? NAVY : '#ffffff', textDecoration: 'none', fontSize: '15.5px', fontWeight: '700', padding: '12px 16px', minHeight: '52px', boxSizing: 'border-box', textAlign: 'center', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>{p.cta}{' '}{arrow}</a>
                </article>
              );
            })}
          </div>
          <p style={{ margin: '24px 0 0', fontSize: '14px', lineHeight: '1.55', color: MUTED, maxWidth: '900px' }}>{'Prices are in US dollars. Introductions and meetings on Policy Engagement depend on our capacity and our reach in each market; we will always tell you what we can do before we start.'}</p>
        </div>
      </section>

      {/* What you receive */}
      <section id="what-you-receive" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: LIGHT }}>
        <div style={wrap}>
          <div style={{ maxWidth: '760px', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '40px' }}>
            <p style={kicker(NAVY)}>{'What you receive'}</p>
            <h2 style={{ ...h2, textWrap: 'balance' }}>{'As it happens, in depth and over time'}</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))', gap: '24px' }}>
            {/* Policy news in Policy Atlas */}
            <div style={{ background: '#ffffff', border: `1px solid ${LINE}`, display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '22px 26px', borderBottom: `1px solid ${LINE}`, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <p style={kicker(DEEP)}>{'As it happens'}</p>
                <h3 style={{ margin: '0', fontSize: '22px', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>{'Policy news, linked to your policy matters'}</h3>
                <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{'Every story names the market and the source, says what it is and why it may matter to you, and links to the policy matter it moves.'}</p>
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
              <p style={{ margin: 'auto 0 0', padding: '16px 26px', background: '#F4F8FB', borderTop: `1px solid ${LINE}`, fontSize: '14.5px', lineHeight: '1.5', color: NAVY, fontWeight: '600' }}>{'On a paid plan? Ask for a deep dive on any of these, from Policy Atlas.'}</p>
            </div>
            {/* Deep dive */}
            <div style={{ background: NAVY, color: '#C9D6E3', display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '22px 26px', borderBottom: '1px solid rgba(255,255,255,0.18)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <p style={kicker(SUN)}>{'Paid plans, on request'}</p>
                <h3 style={{ margin: '0', fontSize: '22px', lineHeight: '1.25', fontWeight: '700', color: '#ffffff' }}>{'A deep dive of four to eight pages'}</h3>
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
            {/* Policy Atlas: the policy portal, free for one country */}
          <div id="policy-atlas" style={{ scrollMarginTop: '24px', marginTop: '24px', background: '#ffffff', border: `1px solid ${LINE}`, borderTop: `4px solid ${SUN}`, display: 'flex', flexWrap: 'wrap', alignItems: 'stretch' }}>
            <div style={{ flex: '1 1 380px', minWidth: '0', padding: 'clamp(26px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={kicker(DEEP)}>{'Every plan · Online'}</p>
              <h3 style={{ margin: '0', fontSize: '24px', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>{'Policy Atlas, your policy portal'}</h3>
              <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>{'Policy Atlas keeps every policy matter in your markets in one place, from the first announcement to where it stands today, with the news that moves it and the events where policymakers meet. It is free for one country; the paid plans cover your whole subregion and its regional bodies.'}</p>
              <ul style={{ listStyle: 'none', padding: '0', margin: '6px 0 0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  'Every policy matter in your markets, from the first announcement to the final rule',
                  'What is aimed at your company by name, flagged apart from what affects the whole market',
                  'Your deep dives and requests alongside the matters they cover',
                ].map((t) => (
                  <li key={t} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '15.5px', lineHeight: '1.5', color: NAVY }}>{tick(LIGHT, NAVY)}<span>{t}</span></li>
                ))}
              </ul>
              <a href={ATLAS_SIGN_UP} style={{ alignSelf: 'flex-start', marginTop: '6px', background: NAVY, color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '700', padding: '0 22px', height: '48px', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>{'Sign up free '}{arrow}</a>
            </div>
            <div role="img" aria-label="Illustration of Policy Atlas: policy matters listed by type, policy area and status, with filters for country, policy area and date" style={{ flex: '1 1 460px', minWidth: '0', background: '#F4F8FB', borderLeft: `1px solid ${LINE}`, padding: 'clamp(20px, 2.6vw, 32px)', display: 'flex', alignItems: 'center' }}>
              <div aria-hidden="true" style={{ width: '100%', background: '#ffffff', border: `1px solid ${LINE}`, boxShadow: '0 12px 32px rgba(9, 40, 71, 0.10)' }}>
                <div style={{ background: NAVY, color: '#ffffff', padding: '12px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                  <span style={{ fontSize: '15px', fontWeight: '700' }}>{'Policy Atlas'}</span>
                  <span style={{ fontSize: '12.5px', color: '#C9D6E3' }}>{'Open Republic'}</span>
                </div>
                <div style={{ padding: '12px 18px', display: 'flex', flexWrap: 'wrap', gap: '8px', borderBottom: `1px solid ${LINE}` }}>
                  {['All countries', 'All policy areas', 'Last 12 months'].map((f) => (
                    <span key={f} style={{ fontSize: '12.5px', fontWeight: '600', color: NAVY, border: `1px solid ${FIELD}`, padding: '5px 10px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>{f}<svg width="9" height="6" viewBox="0 0 9 6"><path d="M1 1l3.5 3.5L8 1" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg></span>
                  ))}
                </div>
                {[
                  ['Consultation', 'Payments', 'Open for comment', SUN, NAVY, '78%'],
                  ['New regulation', 'Open finance', 'In force', '#4EC2C2', NAVY, '64%'],
                  ['Guideline', 'Data protection', 'Draft', LIGHT, NAVY, '72%'],
                  ['Strategy', 'Digital identity', 'Announced', LIGHT, NAVY, '56%'],
                ].map(([t, a, st, bg, fg, wd], i) => (
                  <div key={t} style={{ padding: '12px 18px', borderTop: i ? `1px solid ${LINE}` : 'none', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 14px' }}>
                    <span style={{ flex: '0 0 116px', fontSize: '12.5px', fontWeight: '700', color: NAVY }}>{t}</span>
                    <span style={{ flex: '1 1 120px', display: 'flex', flexDirection: 'column', gap: '6px' }}><span style={{ display: 'block', height: '8px', width: wd, background: '#D5DDE5' }}></span><span style={{ fontSize: '12px', color: MUTED }}>{a}</span></span>
                    <span style={{ fontSize: '11.5px', fontWeight: '700', color: fg, background: bg, padding: '4px 8px', whiteSpace: 'nowrap' }}>{st}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What we track, regions and who it is for */}
      <section style={{ padding: 'clamp(62px, 7.22vw, 104px) 0 clamp(58px, 6.67vw, 96px)', background: '#ffffff' }}>
        <div style={{ ...wrap, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))', gap: '56px 64px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={kicker(DEEP)}>{'What we track'}</p>
            <h2 style={{ ...h2, fontSize: 'clamp(26px, 2.6vw, 34px)', lineHeight: '1.2' }}>{'The policy behind the digital economy'}</h2>
            <p style={{ margin: '0', fontSize: '16.5px', lineHeight: '1.6' }}>{'We follow the areas your teams choose, across all four of our practices.'}</p>
            <ul style={{ listStyle: 'none', padding: '0', margin: '6px 0 0', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>{AREAS.map((a) => <li key={a} style={chip}>{a}</li>)}</ul>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p style={kicker(DEEP)}>{'Where we track'}</p>
            <h2 style={{ ...h2, fontSize: 'clamp(26px, 2.6vw, 34px)', lineHeight: '1.2' }}>{'Choose your region'}</h2>
            <p style={{ margin: '0', fontSize: '16.5px', lineHeight: '1.6' }}>{'Track one country free, for as long as you like, or cover every country in a subregion, and its regional bodies, with Policy Advisory or Policy Engagement.'}</p>
            <ul style={{ listStyle: 'none', padding: '0', margin: '6px 0 0', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>{REGIONS.map((r) => <li key={r} style={{ ...chip, background: '#ffffff', border: `1.5px solid ${NAVY}`, padding: '8px 14px' }}>{r}</li>)}</ul>
            <p style={{ margin: '4px 0 0', fontSize: '15px', lineHeight: '1.55', color: MUTED }}>{'Working in other emerging markets? '}<a href="#sign-up" style={{ color: NAVY, fontWeight: '600' }}>{'Tell us where'}</a>{'.'}</p>
          </div>
        </div>
        <div style={{ ...wrap, marginTop: '56px' }}>
          <div style={{ borderTop: `1px solid ${LINE}`, paddingTop: '48px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))', gap: '40px 64px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <p style={kicker(DEEP)}>{'Who it is for'}</p>
              <h2 style={{ ...h2, fontSize: 'clamp(26px, 2.6vw, 34px)', lineHeight: '1.2' }}>{'Built for the private sector'}</h2>
              <ul style={{ listStyle: 'none', padding: '0', margin: '6px 0 0', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>{WHO.map((w) => <li key={w} style={chip}>{w}</li>)}</ul>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {[
                ['Specialists who work with policymakers', 'Our specialists have spent their careers alongside central banks, regulators and governments on the systems and rules this service follows.'],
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
            <h2 id="pr-signup-h" style={h2}>{'Get started with Corporate Policy Support'}</h2>
            <p style={lead}>{'Policy Tracker is free and you set it up yourself: sign up for Policy Atlas with your work email, then choose your topics and your country.'}</p>
            <a href={ATLAS_SIGN_UP} style={{ alignSelf: 'flex-start', background: NAVY, color: '#ffffff', textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 24px', height: '52px', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>{'Sign up for Policy Atlas '}{arrow}</a>
            <p style={{ ...lead, margin: '8px 0 0' }}>{'For Policy Advisory or Policy Engagement, tell us about your company and the markets you care about. We will contact you within 48 hours, set up your account, and send the invoice and the contract. It usually takes about a week. Already on Policy Advisory? Ask to move to Policy Engagement from Policy Atlas.'}</p>
            <div style={{ marginTop: '12px', background: '#ffffff', padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h3 style={{ margin: '0', fontSize: '17px', fontWeight: '700', color: NAVY }}>{'Prefer to talk first?'}</h3>
              <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55' }}>{'Book a call with Alexandra Essirard, who leads Corporate Policy Support, or email us at '}<CopyEmail email={email} underline style={{ color: NAVY, fontWeight: '600' }} />{'.'}</p>
              <a href={book} target={bookTarget} rel={bookTarget === '_blank' ? 'noopener' : undefined} style={{ alignSelf: 'flex-start', marginTop: '4px', background: NAVY, color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '700', padding: '0 20px', height: '48px', display: 'inline-flex', alignItems: 'center', gap: '10px' }}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="3" width="13" height="11.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M1.5 6.5h13M5 1v3.5M11 1v3.5" stroke="currentColor" strokeWidth="1.6" /></svg>{'Schedule a meeting'}</a>
            </div>
          </div>

          <form name="policy-retainer" method="POST" action="/what-we-do/corporate-policy-support/thanks/" data-netlify="true" netlify-honeypot="company-website" className="ln-form" style={{ flex: '2 1 560px', minWidth: '0', background: '#ffffff', padding: 'clamp(24px, 3.5vw, 40px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '22px 24px' }}>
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
            <div style={field}><label htmlFor="pr-org" style={label}>{'Company'}{req}</label><input id="pr-org" name="organisation" type="text" autoComplete="organization" required style={input} /></div>
            <div style={field}><label htmlFor="pr-type" style={label}>{'Type of company'}{req}</label><select id="pr-type" name="type" required defaultValue="" style={input}><option value="">{'Choose one'}</option>{ORG_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
            <div style={field}><label htmlFor="pr-email" style={label}>{'Work email'}{req}</label><input id="pr-email" name="email" type="email" autoComplete="email" required style={input} /></div>
            <div style={field}><label htmlFor="pr-phone" style={label}>{'Phone or WhatsApp (optional)'}</label><input id="pr-phone" name="phone" type="tel" autoComplete="tel" style={input} /></div>
            <div style={field}><label htmlFor="pr-region" style={label}>{'Region'}{req}</label><select id="pr-region" name="region" required defaultValue="" style={input}><option value="">{'Choose one'}</option>{REGIONS.map((r) => <option key={r}>{r}</option>)}<option>{'More than one region'}</option><option>{'Another region'}</option></select></div>
            <div style={field}><label htmlFor="pr-countries" style={label}>{'Main country'}</label><select id="pr-countries" name="countries" defaultValue="" aria-describedby="pr-countries-hint" data-sort-options="" style={input}><CountryOptions /></select><p id="pr-countries-hint" style={hint}>{'The paid plans cover every country in your subregion. Name the country that matters most, or leave this blank.'}</p></div>

            <fieldset style={{ gridColumn: '1 / -1', border: '0', margin: '0', padding: '0', minWidth: '0' }}>
              <legend style={{ ...label, marginBottom: '12px', padding: '0' }}>{'Policy areas your teams care about'}</legend>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(250px, 100%), 1fr))', gap: '10px 20px' }}>
                {AREAS.map((a, i) => (
                  <label key={a} htmlFor={`pr-area-${i}`} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '15px', lineHeight: '1.4', color: NAVY, cursor: 'pointer' }}><input id={`pr-area-${i}`} type="checkbox" name="areas" value={a} style={{ width: '20px', height: '20px', margin: '0', flex: 'none', accentColor: NAVY }} /><span>{a}</span></label>
                ))}
              </div>
            </fieldset>

            <div style={{ ...field, gridColumn: '1 / -1' }}><label htmlFor="pr-message" style={label}>{'Anything else we should know?'}</label><textarea id="pr-message" name="message" rows="4" style={{ ...input, height: 'auto', padding: '12px 14px', lineHeight: '1.5', resize: 'vertical' }}></textarea><p style={hint}>{'For example, a policy you are already following, or a decision you are preparing for.'}</p></div>

            <label style={{ gridColumn: '1 / -1', display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '14.5px', lineHeight: '1.5' }}><input type="checkbox" name="consent" value="yes" required style={{ width: '20px', height: '20px', margin: '1px 0 0', flex: 'none', accentColor: NAVY }} /><span>{'I agree that Open Republic may keep these details and contact me about Corporate Policy Support, as set out in the '}<a href="/privacy/">{'privacy notice'}</a>{'.'}{req}</span></label>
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
              ['Is this the same as your newsletters?', 'No. Our weekly newsletters are public round-ups for each of our practices. Corporate Policy Support is tracking built around your own markets and topics, in Policy Atlas, for your team only, with deep dives and engagement on top.'],
              ['What does the free plan include?', 'Policy Atlas for one country, free for as long as you want it: up to seven policy matters in that country, chosen for what matters most to you, the policy news as it comes in, the events policymakers attend, and flags on what is aimed at you. You set it up yourself. Every policy matter, every country in your subregion and its regional bodies, deep dives and answers from our specialists come with Policy Advisory and Policy Engagement.'],
              ['How do we move to Policy Advisory?', 'Ask from Policy Atlas, or fill in the form on this page. We contact you within 48 hours, set up your account, and send the invoice and the contract. Once it is signed, we switch you to Policy Advisory, usually within a week. Moving from Policy Advisory to Policy Engagement works the same way, with a new contract or an addendum.'],
              ['What is Policy Atlas?', 'Policy Atlas is our online policy portal. It keeps every policy matter in your markets in one place, from the past year and now, with where each one stands, the news that moves it and the events where policymakers meet. It flags what is aimed at your company by name apart from what affects the whole market. It is free for one country; the paid plans cover your subregion and keep your deep dives alongside the matters they cover.'],
              ['Can we change our countries or topics?', 'Yes. Change your topics and markets in Policy Atlas at any time, and it re-checks everything against them at once. Colleagues with the same email domain can join your account.'],
              ['How do introductions to policymakers work?', 'With Policy Engagement, we introduce you to the policymakers involved in the policy matters that are important to you, set up the meetings and prepare your leadership with a briefing beforehand. Introductions depend on our capacity and our reach in each market.'],
              ['What is in the weekly policy report?', 'On Policy Advisory and Policy Engagement, you get a short report every week, on the day you choose: the policy news of the week and of the month, the policy matters still open in your markets, what changed on them, what it all means for your company and anything you need to act on that week. It runs to two or three pages, our team reviews it before it goes out at the end of that day, and every report stays in Policy Atlas.'],
              ['How many deep dives do we get?', 'Six a year on Policy Advisory and eight a year on Policy Engagement, each of four to eight pages. Ask for one from any policy matter in Policy Atlas, which shows how many you have used this plan year.'],
              ['Can we cover more than one region?', 'Yes. With Policy Engagement, add a region from Policy Atlas whenever you need it, at the same price as your first: US$70,000 a year. Each region brings its countries and regional bodies, eight more deep dives a year and its own weekly policy report. We contact you within 48 hours and send an addendum to your contract; once it is signed, we add the region. Your colleagues keep one account, and each person chooses the regions they follow.'],
              ['What is the public report?', 'Sometimes a deep dive is worth sharing more widely. With Policy Engagement, we turn one deep dive a year into a public report on the subject, published with you.'],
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

      {/* Corporate Policy Support lead: Alexandra, who leads the whole policy workstream (see POLICY_LEAD above) */}
      <LeadBlock kicker="Corporate Policy Support lead" person={POLICY_LEAD} lead={this.props.lead} bio={POLICY_LEAD_BIO} />

      {/* Closing band */}
      <section className="dp-band" style={{ background: DEEP, color: '#ffffff' }}>
        <div style={{ ...wrap, padding: 'clamp(43px, 5.0vw, 72px) clamp(20px, 4vw, 48px)', display: 'flex', flexWrap: 'wrap', gap: '28px 64px', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ margin: '0', flex: '1 1 560px', fontSize: 'clamp(26px, 2.6vw, 36px)', lineHeight: '1.25', fontWeight: '700', color: '#ffffff' }}>{'The rules keep changing. Know which changes matter to you.'}</h2>
          <a href={ATLAS_SIGN_UP} style={{ background: NAVY, color: '#ffffff', textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 30px', height: '56px', display: 'inline-flex', alignItems: 'center' }}>{'Sign up free'}</a>
        </div>
      </section>
    </div></>);
  }
}
