// The newsletter sign-up popup used on the newsletters pages: email (when not typed on the page already), then the
// language, then the weekly newsletters, then a confirmation. Same steps, wording and Brevo call as the footer and
// Insights sign-ups (/api/subscribe, double opt-in). Newsletters passed in `preselect` start ticked.
import React, { useEffect, useRef, useState } from 'react';
import { NEWSLETTERS, joinNames } from '../lib/newsletters.js';

const NAVY = '#092847';
const okEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v || '').trim());
const chevron = (
  <svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true"><path d="M1.5 1L6.5 6L1.5 11" stroke="currentColor" strokeWidth="2" fill="none" /></svg>
);
const title = { margin: 0, paddingRight: '32px', fontSize: '22px', lineHeight: 1.25, fontWeight: 700, color: NAVY, outline: 'none' };
const text = { margin: 0, fontSize: '15px', lineHeight: 1.55 };
const primary = { width: '100%', height: '52px', marginTop: '4px', padding: '0 18px', fontFamily: 'inherit', fontSize: '16px', fontWeight: 700, color: '#ffffff', background: NAVY, border: 'none', cursor: 'pointer' };
const langBtn = { width: '100%', height: '52px', padding: '0 18px', fontFamily: 'inherit', fontSize: '16px', fontWeight: 700, color: NAVY, background: '#ffffff', border: `1.5px solid ${NAVY}`, cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between' };
const linkBtn = { alignSelf: 'flex-start', fontFamily: 'inherit', fontSize: '14px', fontWeight: 600, color: NAVY, background: 'none', border: 'none', padding: 0, minHeight: '36px', cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: '3px' };

export default function SubscribeDialog({ startStep = 'email', email: email0 = '', preselect = [], source = 'newsletters', onClose }) {
  const [step, setStep] = useState(startStep);
  const [email, setEmail] = useState(email0);
  const [emailError, setEmailError] = useState('');
  const [lang, setLang] = useState('English');
  const [picked, setPicked] = useState(preselect.slice());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sentNames, setSentNames] = useState('');
  const box = useRef(null);
  const back = useRef(null);
  const id = useRef('sd' + Math.random().toString(36).slice(2, 8)).current;

  // Remember what had focus, keep the page from scrolling behind the popup, and give focus back on close
  useEffect(() => {
    back.current = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      try { if (back.current && back.current.focus) back.current.focus({ preventScroll: true }); } catch (e) {}
    };
  }, []);
  // Move focus to the first control of each step
  useEffect(() => {
    const el = box.current && box.current.querySelector(step === 'done' ? `#${id}-done` : step === 'pick' ? 'input[type=checkbox]' : step === 'lang' ? '.nl-lang-btn' : 'input[type=email]');
    try { if (el) el.focus(); } catch (e) {}
  }, [step]);

  const close = () => { if (!busy && onClose) onClose(); };
  const onKey = (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab' || !box.current) return;
    // Keep keyboard focus inside the popup
    const f = Array.from(box.current.querySelectorAll('button, input, a[href], [tabindex="0"]')).filter((x) => !x.disabled && x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  };
  const goOn = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!okEmail(email)) { setEmailError(email.trim() ? 'Enter an email address in the format name@organisation.org' : 'Enter your email address'); return; }
    setEmail(email.trim()); setEmailError(''); setStep('lang');
  };
  const toggle = (key) => { setError(''); setPicked((p) => (p.indexOf(key) > -1 ? p.filter((k) => k !== key) : p.concat([key]))); };
  const subscribe = async () => {
    if (busy) return;
    const chosen = NEWSLETTERS.map((n) => n.key).filter((k) => picked.indexOf(k) > -1);
    if (!chosen.length) { setError('Choose at least one newsletter.'); return; }
    setBusy(true); setError('');
    try {
      const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.trim(), language: lang, newsletters: chosen, source }) });
      if (!r.ok) throw new Error('status ' + r.status);
      setSentNames(joinNames(chosen)); setBusy(false); setStep('done');
      try { if (window.plausible) window.plausible('Newsletter signup', { props: { source, language: lang, newsletters: chosen.join(',') } }); } catch (e2) {}
    } catch (err) {
      setBusy(false); setError('Sorry, that did not go through. Please try again.');
    }
  };
  const named = joinNames(preselect);
  // Each newsletter has its own day; one named newsletter says its day, otherwise the four days together
  const one = preselect.length === 1 ? NEWSLETTERS.find((n) => n.key === preselect[0]) : null;
  const when = one ? `Every ${one.day}, by email.` : 'By email, one newsletter a day from Monday to Thursday.';

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: "'Montserrat', system-ui, sans-serif" }}>
      <div onClick={close} style={{ position: 'absolute', inset: 0, background: 'rgba(9, 40, 71, 0.6)' }}></div>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} onKeyDown={onKey} style={{ position: 'relative', width: '100%', maxWidth: '440px', maxHeight: 'calc(100vh - 40px)', overflowY: 'auto', boxSizing: 'border-box', background: '#ffffff', color: '#404041', padding: '32px 28px 26px', display: 'flex', flexDirection: 'column', gap: '14px', boxShadow: '0 24px 60px rgba(9, 40, 71, 0.35)', textAlign: 'left' }}>
        <button type="button" onClick={close} aria-label="Close" style={{ position: 'absolute', top: '10px', right: '10px', width: '44px', height: '44px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: NAVY, background: 'none', border: 'none', cursor: 'pointer' }}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" /></svg>
        </button>

        {step === 'email' && (
          <form onSubmit={goOn} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px', margin: 0 }}>
            <p id={`${id}-title`} style={title}>{named ? `Subscribe to ${named}` : 'Subscribe to our newsletters'}</p>
            <p style={text}>{named ? `${when} Enter your address, then choose your language. You can add our other newsletters on the next step.` : `${when} Enter your address, then choose your language and newsletters.`}</p>
            <label htmlFor={`${id}-email`} style={{ fontSize: '14px', fontWeight: 600, color: NAVY, marginTop: '4px' }}>Email address</label>
            <input id={`${id}-email`} type="email" autoComplete="email" placeholder="name@organisation.org" value={email} onChange={(e) => { setEmail(e.target.value); setEmailError(''); }} aria-invalid={emailError ? 'true' : 'false'} aria-describedby={`${id}-email-error`} style={{ height: '52px', padding: '0 16px', fontFamily: 'inherit', fontSize: '16px', color: NAVY, border: `1.5px solid ${emailError ? '#A3342C' : '#6B7A8C'}`, background: '#ffffff', boxSizing: 'border-box', width: '100%' }} />
            <p id={`${id}-email-error`} role="alert" style={{ margin: 0, fontSize: '14px', lineHeight: 1.4, color: '#A3342C' }}>{emailError}</p>
            <button type="submit" style={{ ...primary, marginTop: 0 }}>Continue</button>
          </form>
        )}

        {step === 'lang' && (
          <>
            <p id={`${id}-title`} style={title}>Choose your language</p>
            <p style={text}>We will send our insights to {email} in the language you choose.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
              {[['English', 'en'], ['Français', 'fr'], ['Português', 'pt']].map(([l, code]) => (
                <button key={code} type="button" className="nl-lang-btn" lang={code} onClick={() => { setLang(l); setError(''); setStep('pick'); }} style={langBtn}>{l}{chevron}</button>
              ))}
            </div>
            {startStep === 'email' && <button type="button" onClick={() => setStep('email')} style={linkBtn}>Change email address</button>}
          </>
        )}

        {step === 'pick' && (
          <>
            <p id={`${id}-title`} style={title}>Choose your newsletters</p>
            <p style={text}>A weekly round-up from each of our practices. Choose one or more to send to {email}.</p>
            <fieldset style={{ border: 0, margin: '4px 0 0', padding: 0, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <legend style={{ position: 'absolute', width: '1px', height: '1px', margin: '-1px', padding: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }}>Newsletters</legend>
              {NEWSLETTERS.map((n) => {
                const on = picked.indexOf(n.key) > -1;
                return (
                  <label key={n.key} htmlFor={`${id}-${n.key}`} className="nl-pick" style={{ display: 'flex', alignItems: 'center', gap: '14px', minHeight: '60px', padding: '10px 16px', border: `1.5px solid ${on ? NAVY : '#B8C4D0'}`, background: on ? '#E8F4FA' : '#ffffff', cursor: 'pointer', boxSizing: 'border-box' }}>
                    <input id={`${id}-${n.key}`} type="checkbox" checked={on} onChange={() => toggle(n.key)} disabled={busy} style={{ width: '20px', height: '20px', margin: 0, flex: '0 0 auto', accentColor: NAVY, cursor: 'pointer' }} />
                    <span style={{ display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'left' }}>
                      <span style={{ fontSize: '16px', lineHeight: 1.3, fontWeight: 700, color: NAVY }}>{n.name}</span>
                      <span style={{ fontSize: '13.5px', lineHeight: 1.4, color: '#4F5B66' }}>{n.practice}</span>
                    </span>
                  </label>
                );
              })}
            </fieldset>
            {lang !== 'English' && <p style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.5, color: '#4F5B66' }}>The weekly newsletters are written in English for now.</p>}
            <button type="button" onClick={subscribe} disabled={busy} style={primary}>Subscribe</button>
            <button type="button" onClick={() => { if (!busy) { setError(''); setStep('lang'); } }} disabled={busy} style={linkBtn}>Change language ({lang})</button>
          </>
        )}

        {step === 'done' && (
          <>
            <span aria-hidden="true" style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#E8F4FA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <p id={`${id}-done`} tabIndex={-1} style={title}><span id={`${id}-title`}>Sign-up complete</span></p>
            <p style={text}>Thank you. We have sent a confirmation email to <span style={{ fontWeight: 700, color: NAVY }}>{email}</span>. Click the link in it to start receiving {sentNames || 'our newsletters'}.</p>
            <p style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.5, color: '#4F5B66' }}>If it has not arrived within a few minutes, check your spam or promotions folder.</p>
            <button type="button" onClick={close} style={primary}>Done</button>
          </>
        )}

        <p role="status" style={{ margin: 0, fontSize: '14px', color: NAVY }}>{busy ? 'Subscribing…' : ''}</p>
        <p role="alert" style={{ margin: 0, fontSize: '14px', lineHeight: 1.45, color: '#A3342C' }}>{error}</p>
        <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5, color: '#4F5B66' }}>We will email you a link to confirm. <a href="/privacy/" style={{ color: NAVY }}>Privacy notice</a></p>
      </div>
    </div>
  );
}
