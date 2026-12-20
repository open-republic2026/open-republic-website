// Policy Atlas: ask Open Republic for a deep dive, a policy response, an introduction, an answer or a plan upgrade, on
// one policy matter or in general. The request is saved (the client follows it on Requests, the team updates it from
// the Clients page) and emailed to the team (netlify/functions/atlas.mjs).
import React, { useEffect, useRef, useState } from 'react';
import { api, place } from './ui.jsx';

function kinds(org) {
  const u = org?.usage || {};
  const responseHelp = u.responses
    ? (u.responses.used >= u.responses.n
      ? `You have used the ${u.responses.n} policy responses in your retainer this plan year, so this one is ${u.responses.extra}. We will confirm the scope and timeline first.`
      : `This is one of the ${u.responses.n} policy responses in your retainer (${u.responses.used} used this plan year). Tell us your members' view and the deadline; we will confirm the scope and the timeline, and prepare the briefing note and key messages for the regulator meeting.`)
    : `Tell us your members' view and the deadline. We will confirm the scope and the timeline before we start. The policy response is a flat fee of ${u.responsePrice || 'US$5,000'}.`;
  const dd = u.deepDives;
  const deepHelp = dd
    ? `${dd.per === 'month' ? `Your plan includes ${dd.n} deep ${dd.n === 1 ? 'dive' : 'dives'} a month` : `Your ${u.responses ? 'retainer' : 'plan'} includes ${dd.n} deep dives a year`} (${dd.used} of ${dd.n} used ${dd.per === 'month' ? 'this month' : 'this plan year'}). Tell us what you need to know and who will read it; we will confirm the scope and the date.${dd.used >= dd.n ? ' You have used this period\'s allowance, so we will come back to you on timing or a fee.' : ''}`
    : 'Tell us what you need to know and who will read it. We will confirm the scope and the date with you.';
  return {
    'deep-dive': ['Ask for a deep dive', deepHelp],
    'policy-response': ['Request a policy response', responseHelp],
    introduction: ['Ask for an introduction', 'Tell us whom you would like to meet, or the decision you want to influence, and why now. We will come back with who we suggest and how.'],
    question: ['Ask us a question', 'Our policy team will answer by email.'],
    upgrade: [org?.rules?.upgradeTo ? `Upgrade to ${org.rules.upgradeTo}` : 'Ask about upgrading', upgradeHelp(org)],
  };
}

// How moving up works (Toch, 20 December 2026): nothing is switched on the spot. We contact the client within 48 hours,
// then the invoice and the contract (an addendum for a client already on Policy Advisory); the plan is switched once it
// is signed, usually within a week.
function upgradeHelp(org) {
  const plan = org?.plan;
  if (plan === 'advisory') return `${org.rules.next} Tell us what you have in mind. We will contact you within 48 hours and agree a new contract or an addendum to your current one; once it is signed, we switch you to Policy Engagement.`;
  if (plan === 'desk-tracking') return `${org.rules.next} Tell us about your association. We will contact you within 48 hours, set up the retainer and send the invoice and the contract; once it is signed, we switch you over. It usually takes about a week.`;
  if (plan === 'tracker') return `${org.rules.next} Tell us which countries or subregion you need. We will contact you within 48 hours, set up your account and send the invoice and the contract; once it is signed, we switch you to Policy Advisory. It usually takes about a week.`;
  return `${org?.rules?.next || ''} Tell us what you need and we will contact you within 48 hours.`.trim();
}

export default function RequestDialog({ kind, matter, preset, data, as, onClose, onSent }) {
  const [message, setMessage] = useState(preset || ''); // preset: from an expert's card, with their name
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const box = useRef(null);
  const all = kinds(data.org);
  const [title, help] = all[kind] || all.question;

  useEffect(() => {
    const before = document.activeElement;
    const t = box.current?.querySelector('textarea');
    t?.focus();
    if (t) t.selectionStart = t.selectionEnd = t.value.length; // after an expert's name, ready to add more
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); before?.focus?.(); };
  }, [onClose]);

  const send = async (e) => {
    e.preventDefault();
    setState('sending');
    const r = await api('request', { method: 'POST', as, body: { kind, matter: matter?.slug || '', message } });
    if (r.ok) { setState('sent'); onSent?.(); return; }
    setState('idle');
    setError(r.data.error || 'Your request could not be sent. Please try again.');
  };

  return (
    <div className="pa-dialog" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pa-dialog-box" role="dialog" aria-modal="true" aria-labelledby="pa-dlg-h" ref={box}>
        <div className="pa-card-h" style={{ alignItems: 'center' }}>
          <h2 id="pa-dlg-h" className="pa-h2">{title}</h2>
          <button type="button" className="pa-linkbtn" style={{ color: '#092847', textDecoration: 'none', fontSize: '22px', lineHeight: 1, padding: '4px 8px' }} onClick={onClose} aria-label="Close">×</button>
        </div>
        {state === 'sent' ? (
          <div className="pa-card-b" role="status" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ margin: 0, fontSize: '16px', lineHeight: 1.55 }}>{kind === 'upgrade'
              ? <>Thank you. We will contact you at <strong>{data.user.email}</strong> within 48 hours. Follow each step under <a href="#/requests" onClick={onClose}>Requests</a>.</>
              : <>Thank you. Your request is with our policy team. Follow it under <a href="#/requests" onClick={onClose}>Requests</a>; we will also reply to <strong>{data.user.email}</strong>.</>}</p>
            <button type="button" className="pa-btn" style={{ alignSelf: 'flex-start' }} onClick={onClose}>Close</button>
          </div>
        ) : (
          <form className="pa-card-b" onSubmit={send} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {matter ? <p style={{ margin: 0, fontSize: '15px' }}><span className="pa-muted">On: </span><strong style={{ color: '#092847' }}>{matter.title}</strong> ({place(matter.jurisdiction)})</p> : null}
            <p className="pa-muted" style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.55 }}>{help}</p>
            {error ? <p className="pa-note pa-note-warn" role="alert">{error}</p> : null}
            <label className="pa-field">Your message
              <textarea className="pa-textarea" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={4000} required />
            </label>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button type="submit" className="pa-btn" disabled={state === 'sending' || !message.trim()}>{state === 'sending' ? 'Sending…' : 'Send'}</button>
              <button type="button" className="pa-btn pa-btn-ghost" onClick={onClose}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
