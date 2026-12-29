// Generated from the design canvas (PersonProfile.dc.html) by dc2jsx.py, then kept as source.
import React from 'react';
import ExperienceSection from '../experience/ExperienceSection.jsx';

export default class PersonProfile extends React.Component {
constructor(props) {
super(props);
this.state = { copied: false, copyFailed: false };
}

// "Copy email": copies the address so visitors can paste it into their own email. Falls back to showing the address.
copyVals(email) {
const st = this.state || {};
const done = () => {
this.setState({ copied: true, copyFailed: false });
clearTimeout(this._ct);
this._ct = setTimeout(() => this.setState({ copied: false }), 2500);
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
this.setState({ copyFailed: true });
};
const copy = () => {
try { if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(email).then(done, fallback); return; } } catch (e) {}
fallback();
};
return {
email: email, hasEmail: !!email, copyEmail: copy, copied: !!st.copied, notCopied: !st.copied,
copyLabel: st.copyFailed ? email : (st.copied ? 'Email copied' : 'Copy email'),
copyStatus: st.copied ? 'Email address copied: ' + email : (st.copyFailed ? 'Copy this address: ' + email : '')
};
}

renderVals() {
const p = this.props.person || {};
return Object.assign({ p: p }, this.copyVals(p.email || ''));
}

render() {
const v = this.renderVals() || {};
return (<><div style={{fontFamily: "'Montserrat', system-ui, sans-serif", color: "#404041", background: "#ffffff", width: "100%"}}>{" "}<nav aria-label="Breadcrumb" style={{maxWidth: "1296px", margin: "0 auto", paddingLeft: "clamp(20px, 4vw, 48px)", paddingRight: "clamp(20px, 4vw, 48px)", paddingTop: "24px", fontSize: "14px", color: "#4F5B66"}}><a href="/people/" style={{color: "#137BB0", textDecoration: "none", fontWeight: "600"}}>{"People"}</a>{" "}<span aria-hidden="true">{"/"}</span>{" "}{v.p?.name}</nav>{" "}<section style={{maxWidth: "1296px", margin: "0 auto", paddingLeft: "clamp(20px, 4vw, 48px)", paddingRight: "clamp(20px, 4vw, 48px)", paddingTop: "40px", paddingBottom: "40px", display: "flex", flexWrap: "wrap", gap: "32px 48px", alignItems: "center"}}><img src={v.p?.photo} alt={v.p?.name} style={{width: "200px", height: "200px", flex: "none", borderRadius: "50%", border: "1px solid #D5DDE5", objectFit: "cover", display: "block"}} /><div style={{flex: "1 1 420px", minWidth: "0", display: "flex", flexDirection: "column", gap: "10px"}}><h1 style={{margin: "0", fontSize: "clamp(34px, 3.6vw, 48px)", lineHeight: "1.1", fontWeight: "700", letterSpacing: "-0.01em", color: "#092847"}}>{v.p?.name}</h1><p style={{margin: "0", fontSize: "18px", fontWeight: "600", color: "#404041"}}>{v.p?.title}</p>{v.p?.network ? (<><p style={{margin: "0", fontSize: "15px", color: "#4F5B66"}}>{"Member of the "}<a href="/learning-network/" style={{color: "#137BB0", fontWeight: "600"}}>{"Global South DPI Learning Network"}</a></p></>) : null}<p style={{margin: "0", fontSize: "16px", color: "#4F5B66", display: "flex", alignItems: "center", gap: "8px"}}><svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true"><path d="M7 1C3.7 1 1 3.6 1 6.9 1 11.3 7 17 7 17s6-5.7 6-10.1C13 3.6 10.3 1 7 1z" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="7" cy="7" r="2.2" fill="currentColor" /></svg>{" "}{v.p?.location}</p><div style={{marginTop: "12px", display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "center"}}>{v.p?.team ? (<><a href={v.p?.book} target={v.p?.bookTarget} rel="noopener" style={{background: "#092847", color: "#ffffff", textDecoration: "none", fontSize: "16px", fontWeight: "700", padding: "0 24px", height: "50px", display: "inline-flex", alignItems: "center", gap: "10px"}}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M1.5 6.5h13M5 1v3M11 1v3" stroke="currentColor" strokeWidth="1.6" /></svg>{"Schedule a meeting"}</a></>) : null}{v.hasEmail ? (<><button type="button" onClick={v.copyEmail} title={v.email} style={{background: "#ffffff", color: "#092847", border: "1.5px solid #092847", fontFamily: "inherit", fontSize: "16px", fontWeight: "700", padding: "0 22px", height: "50px", display: "inline-flex", alignItems: "center", gap: "10px", cursor: "pointer"}}>{v.notCopied ? (<><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="9.5" height="9.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M11 3V2.5A1 1 0 0 0 10 1.5H2.5A1 1 0 0 0 1.5 2.5V10A1 1 0 0 0 2.5 11H3" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg></>) : null}{v.copied ? (<><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2" /></svg></>) : null}{v.copyLabel}</button><span role="status" style={{position: "absolute", width: "1px", height: "1px", margin: "-1px", padding: "0", overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: "0"}}>{v.copyStatus}</span></>) : null}{v.p?.linkedin ? (<><a href={v.p?.linkedin} style={{color: "#092847", fontSize: "15px", fontWeight: "700", textDecoration: "none", minHeight: "44px", display: "inline-flex", alignItems: "center", gap: "8px"}}>{"LinkedIn "}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg></a></>) : null}</div></div></section>{" "}<section style={{maxWidth: "1296px", margin: "0 auto", paddingLeft: "clamp(20px, 4vw, 48px)", paddingRight: "clamp(20px, 4vw, 48px)"}}><div style={{borderTop: "1px solid #D5DDE5", borderBottom: "1px solid #D5DDE5", padding: "24px 0", display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "center"}}><p style={{margin: "0", fontSize: "13px", fontWeight: "700", letterSpacing: "0.14em", textTransform: "uppercase", color: "#137BB0"}}>{"Areas of expertise"}</p><ul style={{listStyle: "none", padding: "0", margin: "0", display: "flex", flexWrap: "wrap", gap: "10px"}}>{(v.p?.tags || []).map((t, i1) => (<React.Fragment key={i1}><li style={{fontSize: "14px", fontWeight: "600", color: "#092847", background: "#E8F4FA", padding: "8px 14px"}}>{t}</li></React.Fragment>))}</ul></div></section>{" "}<section style={{maxWidth: "1296px", margin: "0 auto", paddingLeft: "clamp(20px, 4vw, 48px)", paddingRight: "clamp(20px, 4vw, 48px)", paddingTop: "48px", paddingBottom: v.p?.projects?.length ? "0" : "96px"}}><div style={{maxWidth: "820px", display: "flex", flexDirection: "column", gap: "24px"}}><p style={{margin: "0", fontSize: "clamp(19px, 1.6vw, 22px)", lineHeight: "1.55", fontWeight: "500", color: "#092847"}}>{v.p?.intro}</p><div style={{display: "flex", flexDirection: "column", gap: "10px"}}><h2 style={{margin: "0", fontSize: "20px", fontWeight: "700", color: "#092847"}}>{"Education"}</h2><ul style={{margin: "0", paddingLeft: "20px", fontSize: "16px", lineHeight: "1.6", display: "flex", flexDirection: "column", gap: "4px"}}>{(v.p?.edu || []).map((ed, i2) => (<React.Fragment key={i2}><li>{ed}</li></React.Fragment>))}</ul></div>{(v.p?.bio || []).map((para, i3) => (<React.Fragment key={i3}><p style={{margin: "0", fontSize: "17px", lineHeight: "1.65"}}>{para}</p></React.Fragment>))}<p style={{margin: "0", fontSize: "15px", color: "#4F5B66"}}>{"Languages: "}{v.p?.langs}</p></div></section>{" "}
<ExperienceSection title="Experience highlights" projects={v.p?.projects} showing="role" allHref={v.p?.allProjects} allLabel="See all experience">
<a href="/people/" className="nw-link">Meet the rest of the team</a>
</ExperienceSection>
{" "}</div></>);
}
}
