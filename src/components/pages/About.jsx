// Generated from the design canvas (About.dc.html) by dc2jsx.py, then kept as source.
import React from 'react';
import MediaStrip from './MediaStrip.jsx';
import { NAVY, SKY, LAGOON, LEAF, SUN, MIST, LINE, ON_NAVY, MUTED, WRAP, H2, kicker, Mark, Arrow, MoreLink } from './WorkstreamParts.jsx';

// Design touches (Toch, 17 December 2026: "look at that and see if it needs any design touches"), in the style of the
// newer pages: "Our work" and "Our story" lose their pattern pictures (Toch found pattern pictures on cards clunky) and
// sit in the layout of the presidential delivery page's last section; "Our people" shows each person, not only a row
// of small photos.
const PRACTICES = [
  ['Payments and digital financial services', '/what-we-do/payments-and-digital-financial-services/', SKY],
  ['E-government services', '/what-we-do/e-government-services/', LAGOON],
  ['Identity', '/what-we-do/identity/', LEAF],
  ['Open Economy', '/what-we-do/open-economy/', SUN],
];
const CARD_H = { margin: '0', fontSize: 'clamp(22px, 2vw, 26px)', lineHeight: '1.25', fontWeight: '700' };

const WorkAndStory = () => (
  <div className="or-split">
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <h3 style={{ ...CARD_H, color: NAVY }}>Our work</h3>
      <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>We work alongside governments, regulators and service providers to design, build and run the systems and ecosystems their digital economies depend on: payments, identity, open data and digital government.</p>
      <ul aria-label="Our four practices" style={{ listStyle: 'none', margin: '4px 0 0', padding: '0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {PRACTICES.map(([name, href, colour]) => (
          <li key={href}>
            <a className="ws-link" href={href} style={{ background: '#ffffff', border: `1px solid ${LINE}`, padding: '16px 20px', display: 'flex', gap: '16px', alignItems: 'center', color: NAVY, textDecoration: 'none' }}>
              <Mark colour={colour} />
              <span style={{ flex: '1', fontSize: '17px', fontWeight: '700', lineHeight: '1.3' }}>{name}</span>
              <Arrow />
            </a>
          </li>
        ))}
      </ul>
      <MoreLink href="/what-we-do/">Explore our expertise</MoreLink>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ background: MIST, borderTop: `4px solid ${SUN}`, padding: 'clamp(26px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <h3 style={{ ...CARD_H, color: NAVY }}>Our story</h3>
        <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>Open Republic was founded by specialists who have spent their careers helping countries build their digital economies, and is backed by the AfricaNenda Foundation, to put that experience at the service of every country that needs it.</p>
        <MoreLink href="/people/">Meet our specialists</MoreLink>
      </div>
      <div style={{ background: NAVY, color: ON_NAVY, padding: 'clamp(26px, 3vw, 36px)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <p style={kicker(SUN)}>How we work</p>
        <h3 style={{ ...CARD_H, color: '#ffffff' }}>From the first conversation to long after handover</h3>
        <p style={{ margin: '0', fontSize: '16px', lineHeight: '1.6' }}>How one team scopes, delivers and closes out your project, and what you can hold us to.</p>
        <MoreLink href="/how-we-work/" colour="#ffffff">See how we work</MoreLink>
      </div>
    </div>
  </div>
);

const People = ({ people }) => (
  <section id="people" style={{ scrollMarginTop: '24px', padding: 'clamp(58px, 6.67vw, 96px) 0', background: MIST }}>
    <div style={WRAP}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px 64px', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '40px' }}>
        <div style={{ maxWidth: '720px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={kicker(NAVY)}>Our people</p>
          <h2 style={H2}>Led by specialists who have done this work before</h2>
        </div>
        <MoreLink href="/people/">Meet the team</MoreLink>
      </div>
      <ul style={{ listStyle: 'none', margin: '0', padding: '0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(250px, 100%), 1fr))', gap: '16px' }}>
        {people.map((p) => (
          <li key={p.href} style={{ minWidth: '0' }}>
            <a className="ws-link" href={p.href} style={{ height: '100%', boxSizing: 'border-box', background: '#ffffff', border: '1px solid #ffffff', padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px', color: NAVY, textDecoration: 'none' }}>
              <img src={p.photo} alt="" width="88" height="88" loading="lazy" style={{ width: '88px', height: '88px', borderRadius: '50%', border: `1px solid ${LINE}`, objectFit: 'cover', display: 'block' }} />
              <span style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <span style={{ fontSize: '19px', lineHeight: '1.3', fontWeight: '700' }}>{p.name}</span>
                <span style={{ fontSize: '15px', lineHeight: '1.4', fontWeight: '500', color: MUTED }}>{p.title}</span>
                {p.location ? <span style={{ fontSize: '14px', lineHeight: '1.4', color: MUTED }}>{p.location}</span> : null}
              </span>
              <span className="ws-more" style={{ marginTop: 'auto', fontSize: '15px', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>View profile <Arrow /></span>
            </a>
          </li>
        ))}
        <li style={{ minWidth: '0', background: NAVY, color: ON_NAVY, padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={kicker(SUN)}>Global South DPI Learning Network</p>
          <h3 style={{ margin: '0', fontSize: '20px', lineHeight: '1.3', fontWeight: '700', color: '#ffffff' }}>Peers on your project, from across the Global South</h3>
          <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.55' }}>Senior Advisors and institutions that have done this work in their own countries join our project teams.</p>
          <div style={{ marginTop: 'auto' }}><MoreLink href="/learning-network/" colour="#ffffff">Explore the network</MoreLink></div>
        </li>
      </ul>
    </div>
  </section>
);

export default class About extends React.Component {
renderVals() {
const hubs = (this.props.hubs || []).map((h) => h.city);
const cities = hubs.length > 1 ? hubs.slice(0, -1).join(', ') + ' and ' + hubs[hubs.length - 1] : hubs.join('');
return { people: this.props.people || [], mentions: this.props.mentions || [], hubCount: String(hubs.length), hubCities: cities };
}

render() {
const v = this.renderVals() || {};
return (<><div style={{fontFamily: "'Montserrat', system-ui, sans-serif", color: "#404041", background: "#ffffff", width: "100%"}}>{" "}<section style={{background: "#092847", color: "#ffffff"}}><div style={{maxWidth: "1296px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 48px)", display: "flex", flexWrap: "wrap", alignItems: "stretch", gap: "48px"}}><div style={{flex: "1 1 640px", minWidth: "0", padding: "clamp(53px, 6.11vw, 88px) 0 clamp(58px, 6.67vw, 96px)", display: "flex", flexDirection: "column", gap: "24px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: "#F7C941"}}>{"About us"}</p><h1 style={{margin: "0", fontSize: "clamp(40px, 4.6vw, 62px)", lineHeight: "1.08", fontWeight: "700", letterSpacing: "-0.02em", color: "#ffffff"}}>{"About Open Republic"}</h1><p style={{margin: "0", fontSize: "clamp(17px, 1.4vw, 20px)", lineHeight: "1.6", color: "#C9D6E3", maxWidth: "680px"}}>{"Open Republic is a specialist professional services firm for digital economy development and the digital transformation of societies, backed by the AfricaNenda Foundation and working across emerging markets, from the first strategy to lasting impact."}</p><div style={{display: "flex", flexWrap: "wrap", gap: "16px", marginTop: "8px"}}><a href="/people/" style={{background: "#ffffff", color: "#092847", textDecoration: "none", fontSize: "16px", fontWeight: "700", padding: "0 28px", height: "54px", display: "inline-flex", alignItems: "center"}}>{"Meet the team"}</a><a href="/contact/" style={{color: "#ffffff", textDecoration: "none", fontSize: "16px", fontWeight: "600", padding: "0 26px", height: "54px", display: "inline-flex", alignItems: "center", border: "1.5px solid rgba(255,255,255,0.55)"}}>{"Talk to us"}</a></div></div><div className="dp-wide" style={{flex: "0 1 320px", minHeight: "320px", display: "flex"}}><img src="/images/patterns/hero-strip-weave.svg" alt="" style={{width: "100%", objectFit: "cover", display: "block"}} /></div></div></section>{" "}<nav aria-label="Within About" style={{borderBottom: "1px solid #D5DDE5", background: "#ffffff"}}><div style={{maxWidth: "1296px", margin: "0 auto", padding: "20px clamp(20px, 4vw, 48px)", display: "flex", flexWrap: "wrap", gap: "8px 32px", alignItems: "center"}}><p style={{margin: "0 8px 0 0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: "#4F5B66"}}>{"Within About"}</p><a href="#mission" style={{color: "#092847", fontSize: "16px", fontWeight: "600", textUnderlineOffset: "6px", minHeight: "44px", display: "inline-flex", alignItems: "center"}}>{"Our mission"}</a><a href="#purpose" style={{color: "#092847", fontSize: "16px", fontWeight: "600", textUnderlineOffset: "6px", minHeight: "44px", display: "inline-flex", alignItems: "center"}}>{"Why we exist"}</a><a href="#africanenda" style={{color: "#092847", fontSize: "16px", fontWeight: "600", textUnderlineOffset: "6px", minHeight: "44px", display: "inline-flex", alignItems: "center"}}>{"AfricaNenda"}</a><a href="#people" style={{color: "#092847", fontSize: "16px", fontWeight: "600", textUnderlineOffset: "6px", minHeight: "44px", display: "inline-flex", alignItems: "center"}}>{"Our people"}</a><a href="/partners/" style={{color: "#092847", fontSize: "16px", fontWeight: "600", textUnderlineOffset: "6px", minHeight: "44px", display: "inline-flex", alignItems: "center"}}>{"Our clients and partners"}</a></div></nav>{" "}<section style={{padding: "clamp(43px, 5.0vw, 72px) 0", background: "#ffffff"}}><div style={{maxWidth: "1296px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 48px)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: "40px 32px"}}><div style={{borderTop: "3px solid #1A97D4", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "8px"}}><p style={{margin: "0", fontSize: "clamp(44px, 4.4vw, 60px)", lineHeight: "1", fontWeight: "700", color: "#092847"}}>{"4"}</p><p style={{margin: "0", fontSize: "17px", fontWeight: "700", color: "#092847"}}>{"Practices"}</p><p style={{margin: "0", fontSize: "15px", lineHeight: "1.55"}}>{"Payments and digital financial services, e-government services, identity and Open Economy."}</p></div><div style={{borderTop: "3px solid #4EC2C2", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "8px"}}><p style={{margin: "0", fontSize: "clamp(44px, 4.4vw, 60px)", lineHeight: "1", fontWeight: "700", color: "#092847"}}>{"7"}</p><p style={{margin: "0", fontSize: "17px", fontWeight: "700", color: "#092847"}}>{"Workstreams"}</p><p style={{margin: "0", fontSize: "15px", lineHeight: "1.55"}}>{"From research and strategy to impact measurement and artificial intelligence, in every practice."}</p></div><div style={{borderTop: "3px solid #5FBF86", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "8px"}}><p style={{margin: "0", fontSize: "clamp(44px, 4.4vw, 60px)", lineHeight: "1", fontWeight: "700", color: "#092847"}}>{v.hubCount}</p><p style={{margin: "0", fontSize: "17px", fontWeight: "700", color: "#092847"}}>{"Hubs"}</p><p style={{margin: "0", fontSize: "15px", lineHeight: "1.55"}}>{v.hubCities}{"."}</p></div><div style={{borderTop: "3px solid #F7C941", paddingTop: "20px", display: "flex", flexDirection: "column", gap: "8px"}}><p style={{margin: "0", fontSize: "clamp(44px, 4.4vw, 60px)", lineHeight: "1", fontWeight: "700", color: "#092847"}}>{"40+"}</p><p style={{margin: "0", fontSize: "17px", fontWeight: "700", color: "#092847"}}>{"Countries"}</p><p style={{margin: "0", fontSize: "15px", lineHeight: "1.55"}}>{"Where our team has worked, across Africa, Asia and Europe."}</p></div></div></section>{" "}<section id="mission" style={{scrollMarginTop: "24px", padding: "clamp(58px, 6.67vw, 96px) 0", background: "#ffffff", borderTop: "1px solid #D5DDE5"}}><div style={{maxWidth: "1296px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 48px)", display: "flex", flexDirection: "column", gap: "clamp(44px, 5vw, 72px)"}}><div style={{maxWidth: "1060px", margin: "0 auto", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "24px"}}><h2 style={{margin: "0", fontSize: "clamp(30px, 3.8vw, 52px)", lineHeight: "1.2", fontWeight: "700", letterSpacing: "-0.015em", color: "#092847", textWrap: "balance"}}>{"Our mission is a world where "}<span style={{color: "#137BB0"}}>{"every person"}</span>{" can pay, prove who they are and reach public services, "}<span style={{color: "#137BB0"}}>{"simply and safely"}</span>{"."}</h2><div style={{display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", maxWidth: "780px"}}><p style={{margin: "0", padding: "3px 10px", background: "#F7C941", color: "#092847", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase"}}>{"Our goal"}</p><p style={{margin: "0", fontSize: "clamp(20px, 1.8vw, 24px)", lineHeight: "1.35", fontWeight: "700", color: "#092847"}}>{"One republic, open to all"}</p><p style={{margin: "0", fontSize: "18px", lineHeight: "1.6", color: "#404041", textWrap: "balance"}}>{"That every citizen, wherever they live, can pay, prove who they are and reach public services in a few taps."}</p></div></div><WorkAndStory /></div></section>{" "}<section id="purpose" style={{scrollMarginTop: "24px", padding: "clamp(58px, 6.67vw, 96px) 0", background: "#E8F4FA"}}><div style={{maxWidth: "1296px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 48px)", display: "flex", flexWrap: "wrap", gap: "40px 72px"}}><div style={{flex: "1 1 400px", display: "flex", flexDirection: "column", gap: "14px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: "#092847"}}>{"Why we exist"}</p><h2 style={{margin: "0", fontSize: "clamp(30px, 3.2vw, 44px)", lineHeight: "1.15", fontWeight: "700", color: "#092847"}}>{"Closing the gap between the plan and the people"}</h2></div><div style={{flex: "1.2 1 480px", display: "flex", flexDirection: "column", gap: "20px"}}><p style={{margin: "0", fontSize: "17px", lineHeight: "1.65"}}>{"Digital economies can change how people live: how they pay, prove who they are, reach public services and share their data, and how businesses grow. Too often the promise stalls between the plan and the people: strategies are written but not implemented, reforms are launched but not used, and advisers leave once the report is delivered."}</p><p style={{margin: "0", fontSize: "17px", lineHeight: "1.65"}}>{"We exist to close that gap. Our specialists work alongside the institutions that own these reforms through the whole lifecycle of a transformation, and bring strategy, research, policy and delivery together in one team."}</p></div></div></section>{" "}<section id="africanenda" style={{scrollMarginTop: "24px", background: "#092847", color: "#ffffff"}}><div style={{maxWidth: "1296px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 48px)", display: "flex", flexWrap: "wrap", alignItems: "stretch", gap: "56px"}}><div style={{flex: "1 1 560px", minWidth: "0", padding: "clamp(58px, 6.67vw, 96px) 0", display: "flex", flexDirection: "column", gap: "18px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: "#F7C941"}}>{"An AfricaNenda venture"}</p><h2 style={{margin: "0", fontSize: "clamp(30px, 3.2vw, 44px)", lineHeight: "1.15", fontWeight: "700", color: "#ffffff"}}>{"Backed by AfricaNenda, operating independently"}</h2><p style={{margin: "0", fontSize: "17px", lineHeight: "1.65", color: "#C9D6E3", maxWidth: "640px"}}>{"The AfricaNenda Foundation works to accelerate inclusive digital public infrastructure across Africa."}</p><p style={{margin: "0", fontSize: "17px", lineHeight: "1.65", color: "#C9D6E3", maxWidth: "640px"}}>{"Open Republic is backed by the AfricaNenda Foundation to put the expertise the foundation has built over years of work on digital public infrastructure at the service of governments, service providers and the wider digital economy."}</p><p style={{margin: "0", fontSize: "17px", lineHeight: "1.65", color: "#C9D6E3", maxWidth: "640px"}}>{"We operate as a separate and independent firm."}</p><p style={{margin: "0", fontSize: "14px", color: "#C9D6E3"}}>{"Incorporated in Mauritius and the United Arab Emirates."}</p><a href="https://africanenda.org" style={{marginTop: "4px", color: "#ffffff", textDecoration: "none", fontSize: "15px", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "8px", minHeight: "44px"}}>{"About AfricaNenda "}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg></a></div><div style={{flex: "1 1 360px", minWidth: "0", minHeight: "clamp(200px, 25vw, 360px)", display: "flex"}}><img src="/images/patterns/hubs-field.svg" alt="" style={{width: "100%", minHeight: "clamp(200px, 25vw, 360px)", objectFit: "cover", display: "block"}} /></div></div></section>{" "}<People people={v.people || []} />{" "}<MediaStrip mentions={v.mentions} />{" "}<section className="dp-band" style={{background: "#137BB0", color: "#ffffff"}}><div style={{maxWidth: "1296px", margin: "0 auto", padding: "clamp(43px, 5.0vw, 72px) clamp(20px, 4vw, 48px)", display: "flex", flexWrap: "wrap", gap: "28px 64px", alignItems: "center", justifyContent: "space-between"}}><h2 style={{margin: "0", flex: "1 1 520px", fontSize: "clamp(26px, 2.6vw, 36px)", lineHeight: "1.25", fontWeight: "700", color: "#ffffff"}}>{"Work with us, or join us."}</h2><div style={{display: "flex", flexWrap: "wrap", gap: "16px"}}><a href="/contact/" style={{background: "#092847", color: "#ffffff", textDecoration: "none", fontSize: "16px", fontWeight: "700", padding: "0 30px", height: "56px", display: "inline-flex", alignItems: "center"}}>{"Talk to us"}</a><a href="/careers/" style={{color: "#ffffff", textDecoration: "none", fontSize: "16px", fontWeight: "700", padding: "0 28px", height: "56px", display: "inline-flex", alignItems: "center", border: "2px solid #ffffff"}}>{"See open roles"}</a></div></div></section>{" "}</div></>);
}
}
