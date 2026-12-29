// Generated from the design canvas (Footer.dc.html) by dc2jsx.py, then kept as source.
import React from 'react';
import { NEWSLETTERS, joinNames } from '../lib/newsletters.js';
import SocialLinks from './SocialLinks.jsx';
import CopyEmail from './CopyEmail.jsx';

// Footer links (Toch, 17 December 2026: simpler, like the header). Three short columns instead of 26 links, in the header's order:
// About us, Expertise (the What we do overview, the workstreams, the offers and the DPI Network) and Contact us.
// Toch, 22 December 2026: under the logo, one line on what Open Republic is and the social media logos; Contact us took
// the place of Insights. The phone number comes from Website settings and shows once it is filled in.
// Toch, 29 December 2026: the solutions fold into one "Solutions" row that opens in place, and the Nairobi address moved
// to "Our hubs" on the contact page, which "Offices" opens (Toch: "that's what people know").

// A new solution only needs a line here (and its translation, if its name is translated)
const SOLUTIONS = [
['Strategy Co-Pilot', '/what-we-do/strategy-co-pilot/'],
['Corporate Policy Support', '/what-we-do/corporate-policy-support/'],
['Association Policy Desk', '/what-we-do/policy-desk/'],
];

export default class Footer extends React.Component {
constructor(props) {
super(props);
// Newsletter sign-up: the email address, then a popup to choose the language, then the weekly newsletters (shown by
// name and practice). Subscribe sends the email, language and newsletters to the mailing list service (with a
// confirmation email, so only people who confirm are added).
this.state = { email: '', lang: 'English', sent: false, error: '', choosing: false, step: 'lang', picked: [], busy: false, dialogError: '' };
}
componentDidUpdate(prevProps, prevState) {
// Move focus into the newsletters step when it opens, so keyboard and screen reader users land on the first choice
if (this.state.choosing && this.state.step === 'pick' && prevState.step !== 'pick') {
try { const el = document.getElementById('ft-nl-' + NEWSLETTERS[0].key); if (el) el.focus(); } catch (e) {}
}
// and onto the confirmation once the sign-up has gone through
if (this.state.choosing && this.state.step === 'done' && prevState.step !== 'done') {
try { const el = document.getElementById('ft-done-title'); if (el) el.focus(); } catch (e) {}
}
}
renderVals() {
const st = this.state;
const ok = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const submit = () => {
if (!ok(st.email)) { this.setState({ error: st.email.trim() ? 'Enter an email address in the format name@organisation.org' : 'Enter your email address' }); return; }
this.setState({ choosing: true, step: 'lang', error: '', dialogError: '', email: st.email.trim() });
};
const pickLang = (lang) => { if (!st.busy) this.setState({ lang: lang, step: 'pick', dialogError: '' }); };
const toggle = (key) => {
const picked = st.picked.indexOf(key) > -1 ? st.picked.filter((k) => k !== key) : st.picked.concat([key]);
this.setState({ picked: picked, dialogError: '' });
};
const subscribe = async () => {
if (st.busy) return;
const picked = NEWSLETTERS.map((n) => n.key).filter((k) => st.picked.indexOf(k) > -1);
if (!picked.length) { this.setState({ dialogError: 'Choose at least one newsletter.' }); return; }
this.setState({ busy: true, dialogError: '' });
try {
const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: st.email.trim(), language: st.lang, newsletters: picked, source: 'footer' }) });
if (!r.ok) throw new Error('status ' + r.status);
// Keep the popup open on a confirmation step; Brevo is already sending the confirmation email
this.setState({ step: 'done', sent: true, busy: false, sentNames: joinNames(picked) });
try { if (window.plausible) window.plausible('Newsletter signup', { props: { source: 'footer', language: st.lang, newsletters: picked.join(',') } }); } catch (e2) {}
} catch (err) {
this.setState({ busy: false, dialogError: 'Sorry, that did not go through. Please try again.' });
}
};
const site = this.props.site || {};
const close = () => { if (!st.busy) this.setState({ choosing: false }); };
return {
email: st.email,
siteEmail: site.email || 'hello@open-republic.co',
phone: (site.phone || '').trim(),
tel: 'tel:+' + (site.phone || '').replace(/\D/g, ''),
lang: st.lang,
error: st.error,
invalid: st.error ? 'true' : 'false',
inputBorder: st.error ? '#F7C941' : '#ffffff',
formOn: !st.sent,
sent: st.sent,
choosing: !!st.choosing,
busy: !!st.busy,
busyText: st.busy ? 'Subscribing…' : '',
langStep: st.step !== 'pick' && st.step !== 'done',
doneStep: st.step === 'done',
pickStep: st.step === 'pick',
dialogTitle: st.step === 'done' ? 'ft-done-title' : st.step === 'pick' ? 'ft-pick-title' : 'ft-lang-title',
sentNames: st.sentNames || 'our newsletters',
langNote: st.lang !== 'English' ? 'The weekly newsletters are written in English for now.' : '',
newsletters: NEWSLETTERS.map((n) => { const on = st.picked.indexOf(n.key) > -1; return { id: 'ft-nl-' + n.key, name: n.name, practice: n.practice, on: on, toggle: () => toggle(n.key), border: on ? '#092847' : '#B8C4D0', bg: on ? '#E8F4FA' : '#ffffff' }; }),
confirm: () => subscribe(),
back: () => { if (!st.busy) this.setState({ step: 'lang', dialogError: '' }); },
dialogError: st.dialogError || '',
onEmail: (e) => this.setState({ email: e.target.value, error: '' }),
onKey: (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } },
submit: (e) => { if (e && e.preventDefault) e.preventDefault(); submit(); },
closeLang: close,
dialogKey: (e) => { if (e.key === 'Escape') close(); },
pickEn: () => pickLang('English'),
pickFr: () => pickLang('Français'),
pickPt: () => pickLang('Português'),
reset: () => this.setState({ sent: false, email: '', picked: [], step: 'lang' })
};
}

render() {
const v = this.renderVals() || {};
return (<><footer style={{fontFamily: "'Montserrat', system-ui, sans-serif", background: "#092847", color: "#C9D6E3", width: "100%"}}><div style={{maxWidth: "1296px", margin: "0 auto", padding: "clamp(43px, 5.0vw, 72px) clamp(20px, 4vw, 48px) 32px", boxSizing: "border-box"}}><div className="ft-top" style={{display: "flex", flexWrap: "wrap", gap: "48px 40px", justifyContent: "space-between"}}><div className="ft-brand" style={{flex: "1 1 200px", maxWidth: "300px", display: "flex", flexDirection: "column", gap: "14px"}}><img src="/images/logo/wordmark-white.svg" alt="Open Republic" style={{width: "187px", height: "auto", display: "block"}} /><p style={{margin: "0", fontSize: "14px", lineHeight: "1.6"}}>{"A specialist professional services firm for digital economy development and transformation."}</p><SocialLinks site={this.props.site} /></div><div className="ft-cols" style={{flex: "0 1 auto", display: "flex", flexWrap: "wrap", gap: "32px 44px"}}><div className="ft-col" style={{flex: "0 0 auto", display: "flex", flexDirection: "column", gap: "10px"}}><p style={{margin: "0 0 6px", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#ffffff"}}>{"About us"}</p><a href="/about/" style={{color: "#C9D6E3", textDecoration: "none", fontSize: "15px", lineHeight: "1.4"}}>{"About"}</a><a href="/how-we-work/" style={{color: "#C9D6E3", textDecoration: "none", fontSize: "15px", lineHeight: "1.4"}}>{"How we work"}</a><a href="/experience/" style={{color: "#C9D6E3", textDecoration: "none", fontSize: "15px", lineHeight: "1.4"}}>{"Experience"}</a><a href="/partners/" style={{color: "#C9D6E3", textDecoration: "none", fontSize: "15px", lineHeight: "1.4"}}>{"Clients"}</a><a href="/people/" style={{color: "#C9D6E3", textDecoration: "none", fontSize: "15px", lineHeight: "1.4"}}>{"People"}</a><a href="/careers/" style={{color: "#C9D6E3", textDecoration: "none", fontSize: "15px", lineHeight: "1.4"}}>{"Careers"}</a></div><div className="ft-col ft-col-wrap" style={{flex: "0 0 auto", display: "flex", flexDirection: "column", gap: "10px"}}><p style={{margin: "0 0 6px", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#ffffff"}}>{"Expertise"}</p><a href="/what-we-do/#practices" style={{color: "#C9D6E3", textDecoration: "none", fontSize: "15px", lineHeight: "1.4"}}>{"Practices"}</a><a href="/what-we-do/#workstreams" style={{color: "#C9D6E3", textDecoration: "none", fontSize: "15px", lineHeight: "1.4"}}>{"Workstreams"}</a><a href="/what-we-do/presidential-delivery/" style={{color: "#C9D6E3", textDecoration: "none", fontSize: "15px", lineHeight: "1.4"}}>{"Presidential delivery"}</a><a href="/learning-network/" style={{color: "#C9D6E3", textDecoration: "none", fontSize: "15px", lineHeight: "1.4"}}>{"DPI Network"}</a><details className="ft-sol"><summary>{"Solutions"}<svg className="ft-sol-chev" width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" fill="none" /></svg></summary><ul>{SOLUTIONS.map(([name, href]) => (<li key={href}><a href={href}>{name}</a></li>))}</ul></details></div><div className="ft-col ft-col-contact" style={{flex: "0 0 auto", display: "flex", flexDirection: "column", gap: "10px"}}><p style={{margin: "0 0 6px", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#ffffff"}}>{"Contact us"}</p><CopyEmail email={v.siteEmail} style={{color: "#C9D6E3", fontSize: "15px", lineHeight: "1.4"}} /><a href="/schedule-a-meeting/" style={{color: "#C9D6E3", textDecoration: "none", fontSize: "15px", lineHeight: "1.4"}}>{"Schedule a meeting"}</a>{v.phone ? (<><a href={v.tel} translate="no" style={{color: "#C9D6E3", textDecoration: "none", fontSize: "15px", lineHeight: "1.4"}}>{v.phone}</a></>) : null}<a href="/contact/#our-hubs" style={{color: "#C9D6E3", textDecoration: "none", fontSize: "15px", lineHeight: "1.4"}}>{"Offices"}</a></div></div><div className="ft-nl" style={{flex: "1 1 280px", maxWidth: "360px", marginLeft: "auto", display: "flex", flexDirection: "column", gap: "10px"}}><p id="ft-nl-title" style={{margin: "0 0 6px", fontSize: "13px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase", color: "#ffffff"}}>{"Newsletter"}</p><a href="/insights/newsletters/" className="ft-more"><span>{"Weekly newsletters"}</span><svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6h13M9 1l5 5-5 5" stroke="currentColor" strokeWidth="2" fill="none" /></svg></a>{v.formOn ? (<><form aria-labelledby="ft-nl-title" style={{margin: "4px 0 0", display: "flex", flexDirection: "column", gap: "10px"}}><label htmlFor="ft-nl-email" style={{position: "absolute", width: "1px", height: "1px", margin: "-1px", padding: "0", overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: "0"}}>{"Email address"}</label><div style={{display: "flex", flexWrap: "wrap", gap: "8px"}}><input id="ft-nl-email" type="email" autoComplete="email" placeholder="Your email address" value={v.email} onChange={v.onEmail} onKeyDown={v.onKey} aria-invalid={v.invalid} aria-describedby="ft-nl-error" style={{flex: "1 1 150px", minWidth: "0", height: "46px", padding: "0 14px", fontFamily: "inherit", fontSize: "15px", color: "#092847", background: "#ffffff", border: `2px solid ${v.inputBorder ?? ""}`, boxSizing: "border-box"}} /><button type="button" className="ft-sub" onClick={v.submit} aria-haspopup="dialog" style={{flex: "0 0 auto", height: "46px", padding: "0 20px", fontFamily: "inherit", fontSize: "15px", fontWeight: "700", color: "#ffffff", background: "#137BB0", border: "none", cursor: "pointer"}}>{"Subscribe"}</button></div><p id="ft-nl-error" role="alert" style={{margin: "0", fontSize: "13.5px", lineHeight: "1.4", color: "#F7C941"}}>{v.error}</p></form></>) : null}{v.sent ? (<><div role="status" style={{margin: "4px 0 0", padding: "14px 16px", borderLeft: "3px solid #1A97D4", background: "rgba(255,255,255,0.06)", display: "flex", flexDirection: "column", gap: "8px"}}><p style={{margin: "0", fontSize: "15px", fontWeight: "700", color: "#ffffff"}}>{"Thank you for subscribing"}</p><p style={{margin: "0", fontSize: "14px", lineHeight: "1.55"}}>{"We have sent a confirmation link to "}{v.email}{". Open it to start receiving "}{v.sentNames}{"."}</p><button type="button" onClick={v.reset} style={{alignSelf: "flex-start", fontFamily: "inherit", fontSize: "14px", fontWeight: "600", color: "#ffffff", background: "none", border: "none", padding: "0", minHeight: "36px", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "3px"}}>{"Use a different email address"}</button></div></>) : null}{v.choosing ? (<><div style={{position: "fixed", top: "0", right: "0", bottom: "0", left: "0", zIndex: "1000", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", fontFamily: "'Montserrat', system-ui, sans-serif"}}><div onClick={v.closeLang} style={{position: "absolute", top: "0", right: "0", bottom: "0", left: "0", background: "rgba(9, 40, 71, 0.6)"}}></div><div role="dialog" aria-modal="true" aria-labelledby={v.dialogTitle} onKeyDown={v.dialogKey} style={{position: "relative", width: "100%", maxWidth: "420px", maxHeight: "calc(100vh - 40px)", overflowY: "auto", boxSizing: "border-box", background: "#ffffff", color: "#404041", padding: "32px 28px 26px", display: "flex", flexDirection: "column", gap: "14px", boxShadow: "0 24px 60px rgba(9, 40, 71, 0.35)"}}><button type="button" onClick={v.closeLang} aria-label="Close" style={{position: "absolute", top: "10px", right: "10px", width: "44px", height: "44px", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#092847", background: "none", border: "none", cursor: "pointer"}}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" /></svg></button>{v.langStep ? (<><p id="ft-lang-title" style={{margin: "0", paddingRight: "32px", fontSize: "22px", lineHeight: "1.25", fontWeight: "700", color: "#092847"}}>{"Choose your language"}</p><p style={{margin: "0", fontSize: "15px", lineHeight: "1.55"}}>{"We will send our insights to "}{v.email}{" in the language you choose."}</p><div style={{display: "flex", flexDirection: "column", gap: "10px", marginTop: "4px"}}><button type="button" className="nl-lang-btn" autoFocus="true" onClick={v.pickEn} disabled={v.busy} style={{width: "100%", height: "52px", padding: "0 18px", fontFamily: "inherit", fontSize: "16px", fontWeight: "700", color: "#092847", background: "#ffffff", border: "1.5px solid #092847", cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between"}}>{"English"}<svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true"><path d="M1.5 1L6.5 6L1.5 11" stroke="currentColor" strokeWidth="2" fill="none" /></svg></button><button type="button" className="nl-lang-btn" onClick={v.pickFr} disabled={v.busy} lang="fr" style={{width: "100%", height: "52px", padding: "0 18px", fontFamily: "inherit", fontSize: "16px", fontWeight: "700", color: "#092847", background: "#ffffff", border: "1.5px solid #092847", cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between"}}>{"Français"}<svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true"><path d="M1.5 1L6.5 6L1.5 11" stroke="currentColor" strokeWidth="2" fill="none" /></svg></button><button type="button" className="nl-lang-btn" onClick={v.pickPt} disabled={v.busy} lang="pt" style={{width: "100%", height: "52px", padding: "0 18px", fontFamily: "inherit", fontSize: "16px", fontWeight: "700", color: "#092847", background: "#ffffff", border: "1.5px solid #092847", cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between"}}>{"Português"}<svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true"><path d="M1.5 1L6.5 6L1.5 11" stroke="currentColor" strokeWidth="2" fill="none" /></svg></button></div></>) : null}{v.pickStep ? (<><p id="ft-pick-title" style={{margin: "0", paddingRight: "32px", fontSize: "22px", lineHeight: "1.25", fontWeight: "700", color: "#092847"}}>{"Choose your newsletters"}</p><p style={{margin: "0", fontSize: "15px", lineHeight: "1.55"}}>{"Weekly round-ups from our practices. Choose one or more to send to "}{v.email}{"."}</p><fieldset style={{border: "0", margin: "4px 0 0", padding: "0", minWidth: "0", display: "flex", flexDirection: "column", gap: "10px"}}><legend style={{position: "absolute", width: "1px", height: "1px", margin: "-1px", padding: "0", overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: "0"}}>{"Newsletters"}</legend>{(v.newsletters || []).map((n, i9) => (<React.Fragment key={i9}><label htmlFor={n?.id} className="nl-pick" style={{display: "flex", alignItems: "center", gap: "14px", minHeight: "60px", padding: "10px 16px", border: `1.5px solid ${n?.border ?? ""}`, background: n?.bg, cursor: "pointer", boxSizing: "border-box"}}><input id={n?.id} type="checkbox" checked={!!n?.on} onChange={n?.toggle} disabled={v.busy} style={{width: "20px", height: "20px", margin: "0", flex: "0 0 auto", accentColor: "#092847", cursor: "pointer"}} /><span style={{display: "flex", flexDirection: "column", gap: "2px", textAlign: "left"}}><span style={{fontSize: "16px", lineHeight: "1.3", fontWeight: "700", color: "#092847"}}>{n?.name}</span><span style={{fontSize: "13.5px", lineHeight: "1.4", color: "#4F5B66"}}>{n?.practice}</span></span></label></React.Fragment>))}</fieldset>{v.langNote ? (<><p style={{margin: "0", fontSize: "13.5px", lineHeight: "1.5", color: "#4F5B66"}}>{v.langNote}</p></>) : null}<button type="button" onClick={v.confirm} disabled={v.busy} style={{width: "100%", height: "52px", marginTop: "4px", padding: "0 18px", fontFamily: "inherit", fontSize: "16px", fontWeight: "700", color: "#ffffff", background: "#092847", border: "none", cursor: "pointer"}}>{"Subscribe"}</button><button type="button" onClick={v.back} disabled={v.busy} style={{alignSelf: "flex-start", fontFamily: "inherit", fontSize: "14px", fontWeight: "600", color: "#092847", background: "none", border: "none", padding: "0", minHeight: "36px", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "3px"}}>{"Change language ("}{v.lang}{")"}</button></>) : null}{v.doneStep ? (<><span aria-hidden="true" style={{width: "48px", height: "48px", borderRadius: "50%", background: "#E8F4FA", display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "0 0 auto"}}><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#092847" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg></span><p id="ft-done-title" tabIndex={-1} style={{margin: "0", paddingRight: "32px", fontSize: "22px", lineHeight: "1.25", fontWeight: "700", color: "#092847", outline: "none"}}>{"Sign-up complete"}</p><p style={{margin: "0", fontSize: "15px", lineHeight: "1.55"}}>{"Thank you. We have sent a confirmation email to "}<span style={{fontWeight: "700", color: "#092847"}}>{v.email}</span>{". Click the link in it to start receiving "}{v.sentNames}{"."}</p><p style={{margin: "0", fontSize: "13.5px", lineHeight: "1.5", color: "#4F5B66"}}>{"If it has not arrived within a few minutes, check your spam or promotions folder."}</p><button type="button" onClick={v.closeLang} style={{width: "100%", height: "52px", marginTop: "4px", padding: "0 18px", fontFamily: "inherit", fontSize: "16px", fontWeight: "700", color: "#ffffff", background: "#092847", border: "none", cursor: "pointer"}}>{"Done"}</button></>) : null}<p role="status" style={{margin: "0", fontSize: "14px", color: "#092847"}}>{v.busyText}</p><p role="alert" style={{margin: "0", fontSize: "14px", lineHeight: "1.45", color: "#A3342C"}}>{v.dialogError}</p><p style={{margin: "0", fontSize: "13px", lineHeight: "1.5", color: "#4F5B66"}}>{"We will email you a link to confirm. "}<a href="/privacy/" style={{color: "#092847"}}>{"Privacy notice"}</a></p></div></div></>) : null}</div></div>{" "}<div style={{marginTop: "56px", paddingTop: "24px", borderTop: "1px solid rgba(255,255,255,0.15)", display: "flex", flexWrap: "wrap", gap: "12px 32px", justifyContent: "space-between", fontSize: "13px"}}><p style={{margin: "0"}}>{"© 2027 Open Republic."}</p><div className="ft-legal" style={{display: "flex", flexWrap: "wrap", gap: "24px"}}><a href="/privacy/" style={{color: "#C9D6E3", textDecoration: "none"}}>{"Privacy"}</a><a href="/cookies/" style={{color: "#C9D6E3", textDecoration: "none"}}>{"Cookies"}</a><a href="/terms/" style={{color: "#C9D6E3", textDecoration: "none"}}>{"Terms"}</a></div></div></div></footer></>);
}
}
