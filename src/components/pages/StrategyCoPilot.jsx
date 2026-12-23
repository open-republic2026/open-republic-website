// Strategy Co-Pilot (Toch, 23 December 2026): a product of the Strategy workstream, for the offices that deliver a
// national strategy once it is approved. Two sides, in Toch's words "the digital strategy copilot" and "the Open
// Republic staff copilot":
// - the Digital Co-Pilot, our online platform for the strategy office (the National Strategy Co-Pilot tool,
//   built in the program-copilot repository, folder strategy/): US$30,000 a year;
// - an Open Republic specialist who works side by side with the client's strategy office and coordinates the
//   Digital Co-Pilot, supported by our wider team of specialists: US$70,000 a year working remotely, or US$120,000
//   a year based in the client's office every working day.
// Toch's prices are in the plain figures he gave; US dollars like our other products. Toch, 23 December 2026, 15:35Z:
// both specialist packages include the Digital Co-Pilot ("it's not added or on top"), so US$70,000 and US$120,000
// are the whole price (Toch, 15:40Z: the specialist in the office is US$120,000, not 100,000).
// The features follow what the tool does and what Toch asked for on 23 December 2026 (setting an action aside or
// lowering its priority with a justification, data sheets for action owners, survey requests for indicators with no
// data, a news page for each strategy). Invented clients only in the tool's demo; name no clients here.
// Requests come in through the Netlify form "strategy-co-pilot" (tab "Strategy Co-Pilot" in the submissions sheet).
// The form preselects the plan from ?plan=, so the page loads on the client.
import React from 'react';
import {
  NAVY, DEEP, SKY, LAGOON, LEAF, SUN, MIST, LINE, MUTED, ON_NAVY, WRAP, H2, LEAD, CHIP, kicker,
  Page, Hero, Section, ListPanel, Chevron, Tick, Arrow, MoreLink, Band, LeadBlock,
} from './WorkstreamParts.jsx';
import CountryOptions from '../CountryOptions.jsx';
import CopyEmail from '../CopyEmail.jsx';

export const NAME = 'Strategy Co-Pilot';
export const HREF = '/what-we-do/strategy-co-pilot/';

// Shown here and, in short, on the Strategy page
export const PRICE_NOTE = 'Prices are in US dollars. Both packages with a specialist include the Digital Co-Pilot.';
export const PLANS = [
  {
    key: 'digital', name: 'Digital Co-Pilot', price: 'US$30,000', per: 'a year', value: 'Digital Co-Pilot (US$30,000 a year)',
    who: 'For strategy offices that want to run the strategy themselves.',
    short: 'Our online platform for the strategy office',
    plus: '',
    items: [
      'The Digital Co-Pilot for your strategy office, your action owners and the partners you invite',
      'Set up with you: the strategy, its governance and its reporting calendar',
      'Media watch, reports and evaluations included',
      'Ask us for a survey whenever an indicator has no data',
    ],
    cta: 'Ask for the Digital Co-Pilot',
  },
  {
    key: 'virtual', name: 'Virtual specialist', price: 'US$70,000', per: 'a year, Digital Co-Pilot included', value: 'Virtual specialist with the Digital Co-Pilot (US$70,000 a year)',
    who: 'For offices that want a dedicated member of our team, working with them remotely.',
    short: 'A dedicated specialist, working with you remotely',
    plus: 'The Digital Co-Pilot is included, with:',
    items: [
      'An Open Republic specialist dedicated to your strategy office, working with you remotely',
      'Coordinates the Digital Co-Pilot: follows up on updates, prepares the meetings and drafts the reports',
      'Supported by our specialists across Open Republic',
    ],
    cta: 'Ask for a virtual specialist',
  },
  {
    key: 'in-office', name: 'Specialist in your office', price: 'US$120,000', per: 'a year, Digital Co-Pilot included', value: 'Specialist in our office with the Digital Co-Pilot (US$120,000 a year)',
    who: 'For offices that want our specialist beside them every working day.',
    short: 'A specialist based in your office every working day',
    plus: 'The Digital Co-Pilot is included, with:',
    items: [
      'An Open Republic specialist based in your strategy office every working day',
      'Coordinates the Digital Co-Pilot: follows up on updates, prepares the meetings and drafts the reports',
      'Supported by our specialists across Open Republic',
    ],
    cta: 'Ask for a specialist in your office',
    featured: true,
  },
];

const DIGITAL = [
  ['The whole strategy in one place', 'Vision, objectives, pillars and actions, with the goals and the indicators behind them'],
  ['Actions that stay clear', 'Each with an owner, a budget, deadlines and dependencies, and the reasons for any change in priority'],
  ['Updates on your schedule', 'Action owners are reminded by email and update through a link, or by data sheet'],
  ['News on your strategy', 'What is published about the strategy, gathered for you and checked before it counts'],
  ['Meetings, reports and evaluations', 'From the monthly report to the end-term evaluation'],
];

const SPECIALIST = [
  ['Side by side with your team', 'Works with the strategy office to keep every action moving'],
  ['Coordinates the Digital Co-Pilot', 'Follows up on updates, prepares the meetings and drafts the reports'],
  ['In your office or remote', 'Based in your office every working day, or dedicated to you and working remotely'],
  ['Backed by our specialists', 'Supported by our specialists in strategy, policy, payments, identity, e-government and open economy'],
];

const FEATURES = [
  ['From vision to action', 'Set up the strategy as it was approved: the vision, objectives, pillars and actions, with the goals at the top and the indicators on each action.'],
  ['Actions that stay clear', 'Every action has an owner, a budget, deadlines and its dependencies. Lowering its priority or setting it aside takes a justification, which stays on record.'],
  ['Updates without chasing', 'Choose how often owners report: every one, two, three, six or 12 months. They get an email when it is time and update through a link.'],
  ['A data sheet for the rest', 'Where an owner prefers to send an update by email, the strategy office fills in a data sheet and uploads it, and each update goes into its action.'],
  ['News on your strategy', 'One page gathers the news on the strategy, its pillars and its actions. A figure or a launch that could update an indicator or an action waits for approval first.'],
  ['Meetings and decisions', 'The strategy\'s governance and meetings, with a calendar where every meeting shows who attended, the notes and the decisions.'],
  ['The reports you choose', 'Monthly, quarterly and annual reports, and the baseline, mid-term and end-term evaluations.'],
  ['A survey for missing data', 'Where an indicator has no data, the strategy office can ask Open Republic to run a survey, at the start, middle or end of the strategy.'],
  ['Your data stays yours', 'Each strategy office has its own database. Partners and funders see only what you open to them, and our staff only with your permission, with every visit logged.'],
];

const STEPS = [
  { bg: SKY, label: 'Step 1', title: 'Set up', text: 'We load your approved strategy with you: its actions, indicators and owners, its governance and its reporting calendar.' },
  { bg: LAGOON, label: 'Step 2', title: 'Update', text: 'Action owners report on the schedule you set, by link or data sheet, and the media watch adds what is published.' },
  { bg: LEAF, label: 'Step 3', title: 'Decide', text: 'Before each meeting, the strategy office sees what is on track, what is late and what needs a decision.' },
  { bg: SUN, label: 'Step 4', title: 'Report', text: 'Reports go out on the dates you chose, through to the mid-term and end-term evaluations.' },
];

const FOR = [
  'Strategy and delivery offices', 'Central banks', 'Ministries of communications and the digital economy', 'Ministries of finance',
  'Regulators and agencies', 'Development partners that fund a strategy',
];

const STRATEGIES = [
  'Digital economy strategies', 'National payment strategies', 'Financial inclusion strategies',
  'E-government and digital transformation strategies', 'Digital public infrastructure roadmaps',
];

const FAQ = [
  ['Do we need a specialist to use the Digital Co-Pilot?', 'No. Your strategy office can run the Digital Co-Pilot on its own. A specialist is for offices that want a dedicated person to keep the actions, meetings and reports moving.'],
  ['What is the difference between the two specialist options?', 'Both specialists are dedicated to your strategy office and coordinate the Digital Co-Pilot, and both are supported by our specialists across Open Republic. The virtual specialist works with you remotely; the other is based in your office every working day.'],
  ['Can we use it for a strategy you did not write?', 'Yes. The Digital Co-Pilot works with any approved strategy, whoever wrote it.'],
  ['What if an action owner does not log in?', 'The strategy office collects the update on a data sheet, by email or in a meeting, and uploads it. Each update goes into its action.'],
  ['What if an indicator has no data?', 'Ask us for a survey. Our research and insight team will propose how to collect the data, and when: at the start, the middle or the end of the strategy.'],
  ['Who can see our strategy?', 'Your strategy office decides. Each office has its own database; partners and funders see only what you open to them, and a public page shows progress only if you publish one. Our staff open your database only with your permission, and every visit is logged.'],
  ['Is the AI assistant required?', 'No. It stays off until your strategy office switches it on, and everything else works without it.'],
];

const label = { fontSize: '14px', fontWeight: '600', color: NAVY };
const req = <span aria-hidden="true" style={{ color: DEEP }}>{' *'}</span>;
const FIELD = '#6B7A8C';
const input = { height: '50px', padding: '0 14px', fontFamily: 'inherit', fontSize: '16px', color: NAVY, border: `1.5px solid ${FIELD}`, background: '#ffffff', boxSizing: 'border-box', width: '100%' };
const field = { display: 'flex', flexDirection: 'column', gap: '8px' };
const hint = { margin: '0', fontSize: '13.5px', lineHeight: '1.45', color: MUTED };
const h3caps = { margin: '0', fontSize: '14px', fontWeight: '700', letterSpacing: '0.12em', textTransform: 'uppercase', color: NAVY };

export default class StrategyCoPilot extends React.Component {
  constructor(props) {
    super(props);
    this.state = { choice: '' };
  }

  componentDidMount() {
    try {
      const t = new URLSearchParams(window.location.search).get('plan');
      const hit = PLANS.find((p) => p.key === t);
      if (hit) this.setState({ choice: hit.value });
    } catch (e) {}
  }

  render() {
    const email = this.props.email || 'hello@open-republic.co';
    const choice = this.state.choice;
    const opts = PLANS.map((p) => ({ id: `sc-plan-${p.key}`, value: p.value, name: p.key === 'digital' ? p.name : `Digital Co-Pilot and ${p.name.charAt(0).toLowerCase()}${p.name.slice(1)}`, price: p.key === 'digital' ? `${p.price} ${p.per}` : `${p.price} a year, Digital Co-Pilot included` }))
      .concat([{ id: 'sc-plan-unsure', value: 'Not sure yet', name: 'Not sure yet', price: 'We will help you choose' }]);

    return (
      <Page>
        <Hero
          crumb={NAME}
          parent={['Strategy', '/what-we-do/strategy/']}
          kicker={`${NAME} · Strategy workstream`}
          title="Keep a national strategy on track, from the first action to the final evaluation"
          lead="Strategy Co-Pilot helps the office in charge of a national strategy deliver it once it is approved. It has two parts: the Digital Co-Pilot, our online platform for following every action, indicator and meeting, and, if you want one, an Open Republic specialist who works side by side with your strategy office, in your office or remotely, and coordinates the platform for you."
          strip={SKY}
        />

        <Section id="two-parts" kicker="Two parts" title="A platform for the strategy office, and a specialist if you want one" lead="Take the Digital Co-Pilot on its own, or with an Open Republic specialist when your office wants a dedicated person beside it. The specialist packages include the Digital Co-Pilot.">
          <div className="or-split">
            <ListPanel id="digital" dark accent={SUN} kicker="The Digital Co-Pilot" title="Our online platform for the strategy office" rows={DIGITAL} footer="An assistant enabled by artificial intelligence (AI) answers questions about the strategy. It stays off until your office switches it on." />
            <ListPanel id="specialist" accent={SKY} kicker="An Open Republic specialist" title="A member of our team, working beside yours" rows={SPECIALIST} footer="The specialist becomes the coordinator of your Digital Co-Pilot." />
          </div>
        </Section>

        <Section id="features" bg={MIST} kicker="The Digital Co-Pilot" title="What the strategy office gets" lead="Everything the office needs to follow the strategy, prepare its meetings and report on progress.">
          <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(340px, 100%), 1fr))', gap: '16px' }}>
            {FEATURES.map(([t, d]) => (
              <li key={t} style={{ background: '#ffffff', padding: '22px 24px', display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <Tick />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <h3 style={{ margin: '0', fontSize: '17px', lineHeight: '1.35', fontWeight: '700', color: NAVY }}>{t}</h3>
                  <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55' }}>{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="plans" kicker="Ways to work with us" title="The platform on its own, or with a specialist" lead={PRICE_NOTE}>
          <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(330px, 100%), 1fr))', gap: '20px' }}>
            {PLANS.map((p) => (
              <li key={p.key} style={{ background: '#ffffff', border: `1px solid ${LINE}`, borderTop: `5px solid ${p.featured ? SUN : p.key === 'digital' ? SKY : LAGOON}`, padding: 'clamp(26px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <h3 style={{ margin: '0', fontSize: '24px', lineHeight: '1.25', fontWeight: '700', color: NAVY }}>{p.name}</h3>
                <p style={{ margin: '0', display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '8px', color: NAVY }}>
                  <span style={{ fontSize: '34px', fontWeight: '700', lineHeight: '1.1' }}>{p.price}</span>
                  <span style={{ fontSize: '16px', fontWeight: '600', color: MUTED }}>{p.per}</span>
                </p>
                <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.55' }}>{p.who}</p>
                {p.plus ? <p style={{ margin: '4px 0 0', fontSize: '15px', fontWeight: '700', color: NAVY }}>{p.plus}</p> : null}
                <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: '0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {p.items.map((t) => (
                    <li key={t} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '15.5px', lineHeight: '1.5', color: NAVY }}><Tick fill={p.featured ? SUN : MIST} stroke={NAVY} /><span>{t}</span></li>
                  ))}
                </ul>
                <a href={`?plan=${p.key}#request`} style={{ marginTop: 'auto', alignSelf: 'flex-start', background: p.featured ? NAVY : '#ffffff', color: p.featured ? '#ffffff' : NAVY, border: `1.5px solid ${NAVY}`, textDecoration: 'none', fontSize: '16px', fontWeight: '700', padding: '12px 22px', minHeight: '52px', boxSizing: 'border-box', lineHeight: '1.3', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>{p.cta} <Arrow /></a>
              </li>
            ))}
          </ul>
        </Section>

        <section id="how-it-works" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: NAVY, color: ON_NAVY }}>
          <div style={{ ...WRAP, display: 'flex', flexDirection: 'column', gap: '40px' }}>
            <div style={{ maxWidth: '720px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={kicker(SUN)}>How it works</p>
              <h2 style={{ ...H2, color: '#ffffff' }}>From the approved strategy to its final evaluation</h2>
              <p style={{ ...LEAD, marginTop: '4px', color: ON_NAVY }}>The same cycle every reporting period, with or without a specialist.</p>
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

        <Section id="who-for" kicker="Who it is for" title="The offices that deliver national strategies">
          <div className="or-split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h3 style={h3caps}>Who uses it</h3>
              <ul aria-label="Who uses it" style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {FOR.map((t) => <li key={t} style={CHIP}>{t}</li>)}
              </ul>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h3 style={h3caps}>Strategies it follows</h3>
              <ul aria-label="Strategies it follows" style={{ listStyle: 'none', margin: '0', padding: '0', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {STRATEGIES.map((t) => <li key={t} style={{ ...CHIP, background: '#ffffff', border: `1px solid ${LINE}` }}>{t}</li>)}
              </ul>
              <p style={{ margin: '4px 0 0', fontSize: '15.5px', lineHeight: '1.55' }}>Whoever wrote the strategy. If we wrote it, the same team can help deliver it.</p>
            </div>
          </div>
        </Section>

        <section id="request" aria-labelledby="sc-request-h" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: MIST }}>
          <div style={{ ...WRAP, display: 'flex', flexWrap: 'wrap', gap: '40px 64px', alignItems: 'flex-start' }}>
            <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '420px' }}>
              <p style={kicker(NAVY)}>Get started</p>
              <h2 id="sc-request-h" style={H2}>Tell us about your strategy</h2>
              <p style={LEAD}>Tell us which strategy your office is delivering and where it stands. We will show you the Digital Co-Pilot with your own strategy in mind and suggest the option that fits.</p>
              <div style={{ marginTop: '12px', background: '#ffffff', padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <h3 style={{ margin: '0', fontSize: '17px', fontWeight: '700', color: NAVY }}>Prefer to talk first?</h3>
                <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55' }}>Book a call with our strategy team, or email us at <CopyEmail email={email} underline style={{ color: NAVY, fontWeight: '600' }} />.</p>
                <a href="/schedule-a-meeting/" style={{ alignSelf: 'flex-start', marginTop: '4px', background: NAVY, color: '#ffffff', textDecoration: 'none', fontSize: '15px', fontWeight: '700', padding: '0 20px', height: '48px', display: 'inline-flex', alignItems: 'center' }}>Schedule a meeting</a>
              </div>
            </div>

            <form name="strategy-co-pilot" method="POST" action={`${HREF}thanks/`} data-netlify="true" netlify-honeypot="company-website" className="ln-form" style={{ flex: '2 1 560px', minWidth: '0', background: '#ffffff', padding: 'clamp(24px, 3.5vw, 40px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: '22px 24px' }}>
              <input type="hidden" name="form-name" value="strategy-co-pilot" />
              <p style={{ position: 'absolute', left: '-10000px', width: '1px', height: '1px', overflow: 'hidden' }} aria-hidden="true"><label>Leave this empty <input name="company-website" tabIndex="-1" autoComplete="off" /></label></p>

              <fieldset style={{ gridColumn: '1 / -1', border: '0', margin: '0', padding: '0', minWidth: '0' }}>
                <legend style={{ ...label, fontSize: '16px', marginBottom: '12px', padding: '0' }}>What are you interested in?{req}</legend>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: '12px' }}>
                  {opts.map((o) => (
                    <div key={o.id} style={{ position: 'relative', display: 'flex' }}>
                      <input type="radio" id={o.id} name="plan" value={o.value} required className="ln-mode-in" checked={choice === o.value} onChange={() => this.setState({ choice: o.value })} style={{ position: 'absolute', top: '20px', left: '20px', width: '1px', height: '1px', margin: '0', opacity: '0' }} />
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

              <div style={field}><label htmlFor="sc-name" style={label}>Your name{req}</label><input id="sc-name" name="name" type="text" autoComplete="name" required style={input} /></div>
              <div style={field}><label htmlFor="sc-title" style={label}>Job title</label><input id="sc-title" name="job_title" type="text" autoComplete="organization-title" style={input} /></div>
              <div style={field}><label htmlFor="sc-org" style={label}>Institution{req}</label><input id="sc-org" name="institution" type="text" autoComplete="organization" required style={input} /></div>
              <div style={field}><label htmlFor="sc-country" style={label}>Country{req}</label><select id="sc-country" name="country" autoComplete="country-name" required defaultValue="" data-sort-options="" style={input}><CountryOptions /></select></div>
              <div style={field}><label htmlFor="sc-email" style={label}>Work email{req}</label><input id="sc-email" name="email" type="email" autoComplete="email" required style={input} /></div>
              <div style={field}><label htmlFor="sc-phone" style={label}>Phone or WhatsApp (optional)</label><input id="sc-phone" name="phone" type="tel" autoComplete="tel" style={input} /></div>

              <div style={{ ...field, gridColumn: '1 / -1' }}><label htmlFor="sc-strategy" style={label}>Which strategy are you delivering, and where does it stand?</label><textarea id="sc-strategy" name="strategy" rows="5" style={{ ...input, height: 'auto', padding: '12px 14px', lineHeight: '1.5', resize: 'vertical' }}></textarea><p style={hint}>For example, a national payment strategy approved this year, with about 60 actions across five pillars.</p></div>

              <label style={{ gridColumn: '1 / -1', display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '14.5px', lineHeight: '1.5' }}><input type="checkbox" name="consent" value="yes" required style={{ width: '20px', height: '20px', margin: '1px 0 0', flex: 'none', accentColor: NAVY }} /><span>I agree that Open Republic may keep these details and contact me about this request, as set out in the <a href="/privacy/">privacy notice</a>.{req}</span></label>
              <div style={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: '14px 24px', alignItems: 'center' }}>
                <button type="submit" style={{ height: '54px', padding: '0 32px', fontFamily: 'inherit', fontSize: '16px', fontWeight: '700', color: '#ffffff', background: NAVY, border: 'none', cursor: 'pointer' }}>Send</button>
                <p style={hint}>Fields marked * are required.</p>
              </div>
            </form>
          </div>
        </section>

        <section aria-labelledby="sc-faq-h" style={{ padding: 'clamp(58px, 6.67vw, 96px) 0', background: '#ffffff' }}>
          <div style={{ ...WRAP, display: 'flex', flexWrap: 'wrap', gap: '32px 64px' }}>
            <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={kicker(DEEP)}>Questions</p>
              <h2 id="sc-faq-h" style={{ ...H2, fontSize: 'clamp(28px, 3vw, 40px)' }}>Good to know</h2>
              <MoreLink href="/what-we-do/strategy/">Our strategy work</MoreLink>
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

        {/* Lead: Chinonso, who leads the strategy workstream (Toch, 17 December 2026) */}
        <LeadBlock
          kicker="Strategy workstream lead"
          person={{ slug: 'chinonso-ezebuiro', name: 'Chinonso Ezebuiro', title: 'Senior Associate' }}
          lead={this.props.lead}
          bio="Chinonso leads our strategy workstream. He works on payments and financial services strategy and operating model design, with five years of experience advising payment switches, fintechs, banks and telecommunications operators in Nigeria and Ethiopia. He leads day-to-day delivery of the 15-year roadmap and five-year strategic plan for EthSwitch, Ethiopia's national payment switch. Based in Lagos."
        />

        <Band text="Delivering a national strategy?" />
      </Page>
    );
  }
}
