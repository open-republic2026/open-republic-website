// Generated from the design canvas (Meet.dc.html) by dc2jsx.py, then kept as source.
import React from 'react';

export default class Meet extends React.Component {
constructor(props) {
super(props);
this.state = { lang: '', copied: '', failed: '' };
}

// "Copy email" on each card (Toch, 15 December 2026): copies the address so visitors can paste it into their own
// email, as on the profile pages. Falls back to showing the address when the browser will not copy.
copyEmail(key, email) {
const done = () => {
this.setState({ copied: key, failed: '' });
clearTimeout(this._ct);
this._ct = setTimeout(() => this.setState({ copied: '' }), 2500);
try { if (window.plausible) window.plausible('Email copied'); } catch (e) {}
};
const fallback = () => {
try {
const t = document.createElement('textarea');
t.value = email; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
document.body.appendChild(t); t.select();
const ok = document.execCommand('copy');
document.body.removeChild(t);
if (ok) { done(); return; }
} catch (e) {}
this.setState({ failed: key, copied: '' });
};
try { if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(email).then(done, fallback); return; } } catch (e) {}
fallback();
}

renderVals() {
const PEOPLE = this.props.people || [];
// practice labels and colours for "Talk to me about" (presidential delivery counts as a practice here)
const PRACTICES = {"pay": ["Payments and transaction banking", "#1A97D4"], "dfs": ["Digital financial services", "#F79B5A"], "egov": ["Digital government", "#4EC2C2"], "id": ["Identity", "#5FBF86"], "oe": ["Open Economy", "#F7C941"], "pd": ["Presidential delivery", "#137BB0"]};
const st = this.state;
const shown = PEOPLE.filter((p) => (!st.lang || p.langs.indexOf(st.lang) > -1)).map((p) => {
return {
name: p.name, title: p.title, photo: p.photo, href: p.href, book: p.book, target: p.target,
where: p.hub,
practiceList: (p.practices || []).filter((k) => PRACTICES[k]).map((k) => ({ label: PRACTICES[k][0], color: PRACTICES[k][1] })),
langText: p.langs.join(', '),
email: p.email || '', hasEmail: !!p.email,
copy: () => this.copyEmail(p.k, p.email),
copied: st.copied === p.k, notCopied: st.copied !== p.k,
copyLabel: st.failed === p.k ? p.email : (st.copied === p.k ? 'Email copied' : 'Copy email'),
copyStatus: st.copied === p.k ? 'Email address copied: ' + p.email : (st.failed === p.k ? 'Copy this address: ' + p.email : '')
};
});
const intro = this.props.introBookingUrl || '/contact/';
return {
introBook: intro, introTarget: /^https?:/.test(intro) ? '_blank' : '_self',
shown: shown, lang: st.lang,
count: shown.length === 1 ? 'Showing 1 specialist' : 'Showing ' + shown.length + ' specialists',
none: shown.length === 0,
onLang: (e) => this.setState({ lang: e.target.value }),
clear: () => this.setState({ lang: '' })
};
}

render() {
const v = this.renderVals() || {};
return (<><div style={{fontFamily: "'Montserrat', system-ui, sans-serif", color: "#404041", background: "#ffffff", width: "100%"}}>{" "}<section style={{background: "#092847", color: "#ffffff"}}><div style={{maxWidth: "1296px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 48px)", display: "flex", flexWrap: "wrap", alignItems: "stretch", gap: "48px"}}><div style={{flex: "1 1 640px", minWidth: "0", padding: "clamp(48px, 5.56vw, 80px) 0 clamp(53px, 6.11vw, 88px)", display: "flex", flexDirection: "column", gap: "22px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: "#F7C941"}}>{"Schedule a meeting"}</p><h1 style={{margin: "0", fontSize: "clamp(36px, 4vw, 54px)", lineHeight: "1.1", fontWeight: "700", letterSpacing: "-0.02em", color: "#ffffff", maxWidth: "820px"}}>{"Book time with the right specialist"}</h1><p style={{margin: "0", fontSize: "clamp(17px, 1.4vw, 19px)", lineHeight: "1.6", color: "#C9D6E3", maxWidth: "720px"}}>{"Choose who you would like to speak to, then pick a time that suits you in their calendar. Not sure who to choose? Book a general introduction below and we will bring in the right specialist."}</p></div><div className="dp-wide" style={{flex: "0 1 240px", minHeight: "280px", display: "flex"}}><img src="/images/patterns/insight-zigzag.svg" alt="" style={{width: "100%", objectFit: "cover", display: "block"}} /></div></div></section>{" "}<section style={{padding: "clamp(29px, 3.33vw, 48px) 0 clamp(62px, 7.22vw, 104px)", background: "#ffffff"}}><div style={{maxWidth: "1296px", margin: "0 auto", padding: "0 clamp(20px, 4vw, 48px)", display: "flex", flexDirection: "column", gap: "28px"}}><ol style={{listStyle: "none", margin: "0", padding: "0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: "16px"}}><li style={{background: "#E8F4FA", padding: "18px 20px", display: "flex", gap: "14px", alignItems: "flex-start"}}><span style={{flex: "none", width: "32px", height: "32px", background: "#092847", color: "#ffffff", fontWeight: "700", display: "inline-flex", alignItems: "center", justifyContent: "center"}}>{"1"}</span><span style={{fontSize: "15.5px", lineHeight: "1.5", color: "#092847"}}><span style={{fontWeight: "700"}}>{"Choose a specialist."}</span>{" Filter by meeting language if it helps."}</span></li><li style={{background: "#E8F4FA", padding: "18px 20px", display: "flex", gap: "14px", alignItems: "flex-start"}}><span style={{flex: "none", width: "32px", height: "32px", background: "#092847", color: "#ffffff", fontWeight: "700", display: "inline-flex", alignItems: "center", justifyContent: "center"}}>{"2"}</span><span style={{fontSize: "15.5px", lineHeight: "1.5", color: "#092847"}}><span style={{fontWeight: "700"}}>{"Pick a time."}</span>{" Their calendar opens, showing when they are free."}</span></li><li style={{background: "#E8F4FA", padding: "18px 20px", display: "flex", gap: "14px", alignItems: "flex-start"}}><span style={{flex: "none", width: "32px", height: "32px", background: "#092847", color: "#ffffff", fontWeight: "700", display: "inline-flex", alignItems: "center", justifyContent: "center"}}>{"3"}</span><span style={{fontSize: "15.5px", lineHeight: "1.5", color: "#092847"}}><span style={{fontWeight: "700"}}>{"Confirm."}</span>{" You receive a calendar invitation with the details."}</span></li></ol><div style={{display: "flex", flexWrap: "wrap", gap: "16px 24px", alignItems: "flex-end", justifyContent: "space-between", borderBottom: "1px solid #D5DDE5", paddingBottom: "16px"}}><div style={{display: "flex", flexDirection: "column", gap: "8px", flex: "0 1 280px", minWidth: "220px"}}><label htmlFor="mt-lang" style={{fontSize: "14px", fontWeight: "600", color: "#092847"}}>{"Meeting language"}</label><select id="mt-lang" value={v.lang} onChange={v.onLang} style={{height: "48px", padding: "0 12px", fontFamily: "inherit", fontSize: "16px", color: "#092847", border: "1.5px solid #6B7A8C", background: "#ffffff"}}><option value="">{"Any language"}</option><option value="English">{"English"}</option><option value="French">{"French"}</option><option value="Portuguese">{"Portuguese"}</option></select></div><p aria-live="polite" style={{margin: "0", fontSize: "15px", fontWeight: "600", color: "#092847"}}>{v.count}</p></div><div style={{display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(360px, 100%), 1fr))", gap: "24px"}}>{(v.shown || []).map((p, i1) => (<React.Fragment key={i1}><article className="mt-card" style={{border: "1px solid #D5DDE5", background: "#ffffff", padding: "26px", display: "flex", flexDirection: "column", gap: "16px"}}><div style={{display: "flex", gap: "18px", alignItems: "center"}}><img src={p?.photo} alt="" style={{width: "88px", height: "88px", flex: "none", borderRadius: "50%", objectFit: "cover", background: "#E8F4FA"}} /><div style={{display: "flex", flexDirection: "column", gap: "4px", minWidth: "0"}}><h2 style={{margin: "0", fontSize: "20px", lineHeight: "1.25", fontWeight: "700", color: "#092847"}}>{p?.name}</h2><p style={{margin: "0", fontSize: "15px", lineHeight: "1.4", fontWeight: "600", color: "#404041"}}>{p?.title}</p><p style={{margin: "0", fontSize: "14px", lineHeight: "1.4", color: "#4F5B66"}}>{p?.where}</p></div></div><div style={{display: "flex", flexDirection: "column", gap: "8px"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", color: "#137BB0"}}>{"Talk to me about"}</p><div style={{display: "flex", flexDirection: "column", gap: "6px"}}><ul style={{listStyle: "none", margin: "0", padding: "0", display: "flex", flexWrap: "wrap", gap: "6px"}}>{(p?.practiceList || []).map((a, i2) => (<React.Fragment key={i2}><li style={{fontSize: "13px", fontWeight: "600", color: "#092847", background: "#E8F4FA", padding: "6px 10px", display: "inline-flex", alignItems: "center", gap: "7px"}}><svg width="8" height="13" viewBox="0 0 10 17" aria-hidden="true" style={{flex: "none"}}><path d="M0 5.8L10 0V11.2L0 17Z" fill={a?.color} /></svg>{a?.label}</li></React.Fragment>))}</ul></div><p style={{margin: "2px 0 0", fontSize: "14px", color: "#4F5B66"}}><span style={{fontWeight: "600", color: "#404041"}}>{"Languages:"}</span>{" "}{p?.langText}</p></div><div style={{marginTop: "auto", paddingTop: "4px", display: "flex", flexWrap: "wrap", gap: "12px 20px", alignItems: "center"}}><a href={p?.book} target={p?.target} rel="noopener" style={{background: "#092847", color: "#ffffff", textDecoration: "none", fontSize: "15.5px", fontWeight: "700", padding: "0 22px", height: "48px", display: "inline-flex", alignItems: "center", gap: "10px"}}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M1.5 6.5h13M5 1v3M11 1v3" stroke="currentColor" strokeWidth="1.6" /></svg>{"Book a meeting"}</a><div style={{display: "flex", flexWrap: "wrap", gap: "4px 22px", alignItems: "center"}}>{p?.hasEmail ? (<><button type="button" onClick={p?.copy} title={p?.email} style={{padding: "0", border: "0", background: "none", fontFamily: "inherit", color: "#092847", fontSize: "15px", fontWeight: "700", minHeight: "44px", display: "inline-flex", alignItems: "center", gap: "8px", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "4px"}}>{p?.notCopied ? (<><svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true" style={{flex: "none"}}><rect x="5" y="5" width="9.5" height="9.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M11 3V2.5A1 1 0 0 0 10 1.5H2.5A1 1 0 0 0 1.5 2.5V10A1 1 0 0 0 2.5 11H3" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg></>) : null}{p?.copied ? (<><svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true" style={{flex: "none"}}><path d="M2.5 8.5l3.5 3.5 7.5-8" fill="none" stroke="#2E8B57" strokeWidth="2" /></svg></>) : null}{p?.copyLabel}</button><span role="status" style={{position: "absolute", width: "1px", height: "1px", margin: "-1px", padding: "0", overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: "0"}}>{p?.copyStatus}</span></>) : null}<a href={p?.href} style={{color: "#092847", fontSize: "15px", fontWeight: "700", textDecoration: "underline", textUnderlineOffset: "4px", minHeight: "44px", display: "inline-flex", alignItems: "center"}}>{"View profile"}</a></div></div></article></React.Fragment>))}</div>{v.none ? (<><div style={{background: "#E8F4FA", padding: "32px", display: "flex", flexDirection: "column", gap: "12px", alignItems: "flex-start"}}><p style={{margin: "0", fontSize: "20px", fontWeight: "700", color: "#092847"}}>{"No one offers meetings in that language yet."}</p><p style={{margin: "0", fontSize: "16px", lineHeight: "1.6"}}>{"Choose another language, or book a general introduction below."}</p><button type="button" className="mt-btn" onClick={v.clear} style={{fontFamily: "inherit", fontSize: "15px", fontWeight: "700", color: "#ffffff", background: "#092847", border: "none", padding: "0 22px", height: "46px", cursor: "pointer"}}>{"Show everyone"}</button></div></>) : null}<div style={{marginTop: "8px", background: "#092847", color: "#ffffff", padding: "clamp(28px, 3.5vw, 40px)", display: "flex", flexWrap: "wrap", gap: "20px 48px", alignItems: "center", justifyContent: "space-between"}}><div style={{flex: "1 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "8px"}}><p style={{margin: "0", fontSize: "22px", lineHeight: "1.3", fontWeight: "700"}}>{"Not sure who to speak to?"}</p><p style={{margin: "0", fontSize: "16px", lineHeight: "1.6", color: "#C9D6E3"}}>{"Book a short introductory call. We will listen to what you are working on and bring in the right specialist."}</p></div><div style={{display: "flex", flexWrap: "wrap", gap: "12px 20px", alignItems: "center"}}><a href={v.introBook} target={v.introTarget} rel="noopener" style={{background: "#137BB0", color: "#ffffff", textDecoration: "none", fontSize: "16px", fontWeight: "700", padding: "0 24px", height: "52px", display: "inline-flex", alignItems: "center"}}>{"Book an introduction"}</a><a href="/contact/" style={{color: "#ffffff", fontSize: "15px", fontWeight: "700", textDecoration: "underline", textUnderlineOffset: "4px", minHeight: "44px", display: "inline-flex", alignItems: "center"}}>{"Or send us a message"}</a></div></div></div></section>{" "}</div></>);
}
}
