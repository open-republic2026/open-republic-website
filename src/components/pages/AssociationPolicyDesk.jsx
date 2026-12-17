// Association Policy Desk (Toch, 17 December 2026): policy support for fintech, payments, digital financial services
// and banking associations across the Global South, including Africa. "If the government has increased the mobile money
// tax ... they can engage us to write a policy brief in response ... a flat fee of 5,000. Or they can pay us an annual
// retainer of 70,000, and we can track for them their country ... request a deep dive ... support in preparation for
// engaging with the regulator." It sits under the Policy workstream: the Policy page has a short section with Learn
// more, and this page has the detail and a request form (Netlify form "association-policy", copied to the submissions
// sheet). The name and address are in NAME and HREF, so a rename is one change here and one in the .astro file.
// The request form preselects the choice from ?type=response or ?type=retainer, so the page loads on the client.
import React from 'react';
import {
  NAVY, DEEP, SKY, LAGOON, LEAF, SUN, SUNSET, MIST, LINE, MUTED, ON_NAVY, WRAP, H2, LEAD, CHIP, kicker,
  Page, Hero, Section, ListPanel, Chevron, Tick, Arrow, MoreLink, Band,
} from './WorkstreamParts.jsx';
import { AREAS } from './PolicyRetainer.jsx';

export const NAME = 'Association Policy Desk';
export const HREF = '/what-we-do/association-policy-desk/';

// The two ways to work with us. Shown here and, in short, on the Policy page.
export const OFFERS = [
  {
    key: 'response', name: 'Policy response', price: 'US$5,000', per: 'flat fee', value: 'Policy response (US$5,000 flat fee)',
    who: 'For a single issue, when your association needs to respond.',
    short: 'A policy brief or consultation response in your association\'s name, or support to prepare for a meeting with the regulator.',
    items: [
      'A policy brief or consultation response, written for your association to submit in its own name',
      'What the proposal means for your members, with evidence and examples from other countries',
      'Or support to prepare for a meeting with the regulator: a briefing note, key messages and a rehearsal',
    ],
    cta: 'Request a policy response',
  },
  {
    key: 'retainer', name: 'Annual retainer', price: 'US$70,000', per: 'a year', value: 'Annual retainer (US$70,000 a year)',
    who: 'For associations that want a policy team on hand all year.',
    short: 'Your country tracked every week, deep dives on request, briefs as issues come up and support to engage the regulator.',
    items: [
      'Policy in your country tracked every week, with anything that stands out flagged to you',
      'Deep dives on request, on any issue that matters to your members',
      'Policy briefs and consultation responses as issues come up',
      'Support to prepare for your engagement with the regulator, from briefing notes to rehearsals',
    ],
    cta: 'Choose the annual retainer',
    featured: true,
  },
];

const WHEN = [
  ['A new tax', 'A levy on mobile money or digital payments, like those introduced in Uganda and Zambia'],
  ['A draft regulation', 'A consultation on new rules, often with only a few weeks to respond'],
  ['Licensing and capital', 'New licence categories, capital requirements or fees for your members'],
  ['Market rules', 'Changes to interoperability, pricing, agents or scheme rules'],
  ['Data and consumers', 'Data protection, consumer protection or cybersecurity rules that change how members operate'],
];

const GET = [
  ['A clear position', 'What the change means for your members, and what your association should ask for'],
  ['Evidence behind it', 'Data, international standards and how other countries handled the same question'],
  ['A brief in your name', 'Written for your association to submit to the government or the regulator'],
  ['Ready for the meeting', 'Briefing notes, key messages and a rehearsal before you meet the regulator'],
  ['A team on hand', 'With the annual retainer, your country tracked every week and deep dives when you need them'],
];

const STEPS = [
  { bg: SKY, label: 'Step 1', title: 'Tell us', text: 'You share the issue, the deadline and what your members are saying.' },
  { bg: LAGOON, label: 'Step 2', title: 'Analyse', text: 'We study the proposal, its effect on your members and how other countries handled it.' },
  { bg: LEAF, label: 'Step 3', title: 'Write', text: 'We draft the brief or response in your association\'s name and revise it with you.' },
  { bg: SUN, label: 'Step 4', title: 'Engage', text: 'We prepare your leadership to meet the regulator, with briefing notes, key messages and a rehearsal.' },
];

const FOR = [
  'Fintech associations', 'Payments associations', 'Digital financial services associations',
  'Mobile money associations', 'Banking associations',
];

const PRINCIPLES = [
  ['Your voice, not ours', 'Every brief carries your association\'s position and goes out in its name.'],
  ['Grounded in evidence', 'Data, international standards and the experience of other countries, not opinion.'],
  ['Constructive with regulators', 'We help you make your case openly, with each country\'s interest in mind as well as your members\'.'],
  ['Specialists who know the rules', 'Our specialists have drafted payment laws, regulations and scheme rules with central banks and regulators.'],
];

const FAQ = [
  ['Can we start with one policy response?', 'Yes. Many associations start with a single issue, such as a new tax or a consultation, for a flat fee of US$5,000. You can move to the annual retainer at any time.'],
  ['Whose name goes on the brief?', 'Yours. We write the brief or response for your association to submit in its own name, as your association\'s position.'],
  ['How quickly can you respond?', 'We agree the timeline with you when you send the request, so the response is ready before the consultation or the decision closes.'],
  ['Which countries do you cover?', 'Countries across the Global South, including Africa. The annual retainer tracks policy in your association\'s country.'],
  ['How is this different from the Policy Retainer?', 'The Policy Retainer is for individual companies, foundations and development partners that want to follow policy across a region. The Association Policy Desk is for industry associations that need to respond for their members.'],
];

const label = { fontSize: '14px', fontWeight: '600', color: NAVY };
const req = <span aria-hidden="true" style={{ color: DEEP }}>{' *'}</span>;
const FIELD = '#6B7A8C';
const input = { height: '50px', padding: '0 14px', fontFamily: 'inherit', fontSize: '16px', color: NAVY, border: `1.5px solid ${FIELD}`, background: '#ffffff', boxSizing: 'border-box', width: '100%' };
const field = { display: 'flex', flexDirection: 'column', gap: '8px' };
const hint = { margin: '0', fontSize: '13.5px', lineHeight: '1.45', color: MUTED };

export default class AssociationPolicyDesk extends React.Component {
  constructor(props) {
    super(props);
    this.state = { choice: '' };
  }

  componentDidMount() {
    try {
      const t = new URLSearchParams(window.location.search).get('type');
      const hit = OFFERS.find((o) => o.key === t);
      if (hit) this.setState({ choice: hit.value });
    } catch (e) {}
  }

  render() {
    const email = this.props.email || 'hello@open-republic.co';
    const choice = this.state.choice;
    const opts = OFFERS.map((o) => ({ id: `ap-type-${o.key}`, value: o.value, name: o.name, price: `${o.price} ${o.per}` }))
      .concat([{ id: 'ap-type-unsure', value: 'Not sure yet', name: 'Not sure yet', price: 'We will help you choose' }]);

    return (
      <Page>
        <Hero
          crumb={NAME}
          parent={['Policy', '/what-we-do/policy/']}
          kicker={`${NAME} · For industry associations`}
          title="Your association's policy team, whenever the rules change"
          lead="When a government taxes mobile money or a regulator drafts new rules, your members expect their association to respond, often within weeks and without a policy team of its own. We act as your policy secretariat: we write the brief, track your country and prepare you to engage the regulator. For fintech, payments, digital financial services and banking associations across the Global South, including Africa."
          strip={SUN}
        />

        <Section id="when" kicker="When to call us" title="When a policy change lands on your members" lead="One brief, written fast and backed by evidence, can change the outcome of a consultation or a budget decision.">
          <div className="or-split">
            <ListPanel id="triggers" dark accent={SUNSET} kicker="When the rules change" title="What associations face" rows={WHEN} />
            <ListPanel id="you-get" accent={LAGOON} kicker="What you get" title="A response your members can stand behind" rows={GET} />
          </div>
        </Section>

        <Section id="ways" bg={MIST} kicker="Two ways to work with us" title="Pay for one issue, or have a policy team all year" lead="Prices are in US dollars.">
          <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(380px, 100%), 1fr))', gap: '20px' }}>
            {OFFERS.map((o) => (
              <li key={o.key} style={{ background: '#ffffff', borderTop: `5px solid ${o.featured ? SUN : SKY}`, padding: 'clamp(26px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <h3 style={{ margin: '0', fontSize: '24px', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>{o.name}</h3>
                <p style={{ margin: '0', display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '8px', color: NAVY }}>
                  <span style={{ fontSize: '34px', fontWeight: '700', lineHeight: '1.1' }}>{o.price}</span>
                  <span style={{ fontSize: '16px', fontWeight: '600', color: MUTED }}>{o.per}</span>
                </p>
                <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.55' }}>{o.who}</p>
                <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {o.items.map((t) => (
                    <li key={t} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '15.5px', lineHeight: '1.5', color: NAVY }}><Tick fill={o.featured ? SUN : MIST} stroke={NAVY} /><span>{t}</span></li>
                  ))}
                </ul>
                <a href={`?type=${o.key}#request`} style={{ marginTop: 'auto', alignSelf: 'flex-start', background: o.featured ? NAVY : '#ffffff', color: o.featured ? '#ffffff' : NAVY, border: `1.5px solid ${NAVY}`, textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '0 22px', height: '52px', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>{o.cta} <Arrow /></a>
              </li>
            ))}
          </ul>
        </Section>

        <section id="how-it-works" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: NAVY, color: ON_NAVY }}>
          <div style={{ ...WRAP, display: 'flex', flexDirection: 'column', gap: '40px' }}>
            <div style={{ maxWidth: '720px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={kicker(SUN)}>How it works</p>
              <h2 style={{ ...H2, color: '#ffffff' }}>From the first call to the meeting with the regulator</h2>
              <p style={{ ...LEAD, marginTop: '4px', color: ON_NAVY }}>The same four steps for a single policy response or for every issue in the year.</p>
            </div>
            <ol className="or-row" style={{ '--n': 4, listStyle: 'none', margin: '0', padding: '0' }}>
              {STEPS.map((s, i) => (
                <li key={s.title} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <Chevron first={i === 0} bg={s.bg} label={s.label} title={s.title} />
                  <p style={{ margin: '0', paddingRight: '24px', fontSize: '15.5px', lineHeight: '1.55', color: ON_NAVY }}>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Section id="who-for" kicker="Who it is for" title="Associations that speak for the digital economy">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
            <div className="or-split">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <h3 style={{ margin: '0', fontSize: '14px', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: NAVY }}>Associations we support</h3>
                <ul aria-label="Associations we support" style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {FOR.map((t) => <li key={t} style={CHIP}>{t}</li>)}
                </ul>
                <p style={{ margin: '4px 0 0', fontSize: '15.5px', lineHeight: '1.55' }}>Across the Global South, including Africa.</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <h3 style={{ margin: '0', fontSize: '14px', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: NAVY }}>Policy areas we cover</h3>
                <ul aria-label="Policy areas we cover" style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {AREAS.map((t) => <li key={t} style={{ ...CHIP, background: '#ffffff', border: `1px solid ${LINE}` }}>{t}</li>)}
                </ul>
              </div>
            </div>
            <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '32px' }}>
              {PRINCIPLES.map(([t, d]) => (
                <li key={t} style={{ borderTop: `2px solid ${NAVY}`, paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <Tick fill={SUN} />
                  <h3 style={{ margin: '0', fontSize: '19px', lineHeight: '1.3', fontWeight: '700', color: NAVY }}>{t}</h3>
                  <p style={{ margin: '0', fontSize: '15.5px', lineHeight: '1.55' }}>{d}</p>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <section id="request" aria-labelledby="ap-request-h" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: MIST }}>
          <div style={{ ...WRAP, display: 'flex', flexWrap: 'wrap', gap: '40px 64px', alignItems: 'flex-start' }}>
            <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '420px' }}>
              <p style={kicker(NAVY)}>Get started</p>
              <h2 id="ap-request-h" style={H2}>Tell us what your association is facing</h2>
              <p style={LEAD}>Send us the issue and any deadline. We will reply with how we would approach it and, for a policy response, when the brief will be ready.</p>
              <div style={{ marginTop: '12px', background: '#ffffff', padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <h3 style={{ margin: '0', fontSize: '17px', fontWeight: '700', color: NAVY }}>Prefer to talk first?</h3>
                <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55' }}>Book a call with our policy team, or email us at <a href={`mailto:${email}`} style={{ color: NAVY, fontWeight: '600' }}>{email}</a>.</p>
                <a href="/schedule-a-meeting/" style={{ alignSelf: 'flex-start', marginTop: '4px', background: NAVY, color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '700', padding: '0 20px', height: '48px', display: 'inline-flex', alignItems: 'center' }}>Schedule a meeting</a>
              </div>
            </div>

            <form name="association-policy" method="POST" action={`${HREF}thanks/`} data-netlify="true" netlify-honeypot="company-website" className="ln-form" style={{ flex: '2 1 560px', minWidth: '0', background: '#ffffff', padding: 'clamp(24px, 3.5vw, 40px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '22px 24px' }}>
              <input type="hidden" name="form-name" value="association-policy" />
              <p style={{ position: 'absolute', left: '-10000px', width: '1px', height: '1px', overflow: 'hidden' }} aria-hidden="true"><label>Leave this empty <input name="company-website" tabIndex="-1" autoComplete="off" /></label></p>

              <fieldset style={{ gridColumn: '1 / -1', border: '0', margin: '0', padding: '0', minWidth: '0' }}>
                <legend style={{ ...label, fontSize: '16px', marginBottom: '12px', padding: '0' }}>What do you need?{req}</legend>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: '12px' }}>
                  {opts.map((o) => (
                    <div key={o.id} style={{ position: 'relative', display: 'flex' }}>
                      <input type="radio" id={o.id} name="choice" value={o.value} required className="ln-mode-in" checked={choice === o.value} onChange={() => this.setState({ choice: o.value })} style={{ position: 'absolute', top: '20px', left: '20px', width: '1px', height: '1px', margin: '0', opacity: '0' }} />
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

              <div style={field}><label htmlFor="ap-name" style={label}>Your name{req}</label><input id="ap-name" name="name" type="text" autoComplete="name" required style={input} /></div>
              <div style={field}><label htmlFor="ap-title" style={label}>Job title</label><input id="ap-title" name="job_title" type="text" autoComplete="organization-title" style={input} /></div>
              <div style={field}><label htmlFor="ap-org" style={label}>Association{req}</label><input id="ap-org" name="association" type="text" autoComplete="organization" required style={input} /></div>
              <div style={field}><label htmlFor="ap-country" style={label}>Country{req}</label><input id="ap-country" name="country" type="text" autoComplete="country-name" required style={input} /></div>
              <div style={field}><label htmlFor="ap-email" style={label}>Work email{req}</label><input id="ap-email" name="email" type="email" autoComplete="email" required style={input} /></div>
              <div style={field}><label htmlFor="ap-phone" style={label}>Phone or WhatsApp (optional)</label><input id="ap-phone" name="phone" type="tel" autoComplete="tel" style={input} /></div>

              <div style={{ ...field, gridColumn: '1 / -1' }}><label htmlFor="ap-issue" style={label}>What is the issue, and is there a deadline?{req}</label><textarea id="ap-issue" name="issue" rows="5" required style={{ ...input, height: 'auto', padding: '12px 14px', lineHeight: '1.5', resize: 'vertical' }}></textarea><p style={hint}>For example, a proposed tax on mobile money in next year's budget, with comments due in three weeks.</p></div>

              <label style={{ gridColumn: '1 / -1', display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '14.5px', lineHeight: '1.5' }}><input type="checkbox" name="consent" value="yes" required style={{ width: '20px', height: '20px', margin: '1px 0 0', flex: 'none', accentColor: NAVY }} /><span>I agree that Open Republic may keep these details and contact me about this request, as set out in the <a href="/privacy/">privacy notice</a>.{req}</span></label>
              <div style={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: '14px 24px', alignItems: 'center' }}>
                <button type="submit" style={{ height: '54px', padding: '0 32px', fontFamily: 'inherit', fontSize: '16px', fontWeight: '700', color: '#ffffff', background: NAVY, border: 'none', cursor: 'pointer' }}>Send</button>
                <p style={hint}>Fields marked * are required.</p>
              </div>
            </form>
          </div>
        </section>

        <section aria-labelledby="ap-faq-h" style={{ padding: 'clamp(58px, 6.67vw, 96px) 0', background: '#ffffff' }}>
          <div style={{ ...WRAP, display: 'flex', flexWrap: 'wrap', gap: '32px 64px' }}>
            <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={kicker(DEEP)}>Questions</p>
              <h2 id="ap-faq-h" style={{ ...H2, fontSize: 'clamp(28px, 3vw, 40px)' }}>Good to know</h2>
              <MoreLink href="/what-we-do/policy/">Our policy work</MoreLink>
            </div>
            <div style={{ flex: '2 1 600px', display: 'flex', flexDirection: 'column' }}>
              {FAQ.map(([q, a]) => (
                <details key={q} className="pr-faq" style={{ borderTop: `1px solid ${LINE}`, padding: '0' }}>
                  <summary style={{ cursor: 'pointer', padding: '20px 44px 20px 0', position: 'relative', fontSize: '18px', lineHeight: '1.4', fontWeight: '700', color: NAVY }}>{q}</summary>
                  <p style={{ margin: '0 0 22px', fontSize: '16px', lineHeight: '1.6', maxWidth: '760px' }}>{a}</p>
                </details>
              ))}
              <div style={{ borderTop: `1px solid ${LINE}` }}></div>
            </div>
          </div>
        </section>

        <Band text="Facing a policy change that affects your members?" />
      </Page>
    );
  }
}
