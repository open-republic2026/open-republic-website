// Policy Atlas: ask Open Republic for a deep dive, a policy response, an introduction, an answer or a plan upgrade, on
// one policy matter or in general. The request is saved (the client follows it on Requests, the team updates it from
// the Clients page) and emailed to the team (netlify/functions/atlas.mjs).
import React, { useEffect, useRef, useState } from 'react';
import { api, place, fmtDate } from './ui.jsx';
import { SUBREGIONS, subregionName, jurisdictionName } from '../../lib/atlas/taxonomy.js';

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
    region: ['Add a region', regionHelp(org)],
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

// Adding a region on Policy Engagement (Toch, 20 December 2026: "They can add additional regions, but at the same price
// as the first region... from the portal"). Like an upgrade: we contact them, send an addendum, then add the region.
function regionHelp(org) {
  const price = org?.rules?.regionPrice || 'US$70,000';
  const n = org?.usage?.deepDives?.perRegion;
  return `Each region is ${price} a year, the same as your first. It brings its countries and their regional bodies into Policy Atlas, ${n ? `${n} more deep dives a year, ` : ''}and its own weekly policy report. We will contact you within 48 hours and send an addendum to your contract; once it is signed, we add the region.`;
}

// What an expert can be asked to lead, by the plan's own requests (Toch, 20 December 2026: the client picks what the
// expert should lead, then what it is about: a policy matter, a policy news story from the last two weeks, or other)
const LEAD_WHAT = { 'deep-dive': 'A deep dive', 'policy-response': 'A policy response', introduction: 'An introduction to policymakers', question: 'An answer to a question' };
const NEWS_DAYS = 14;
const PLACEHOLDER = '/images/people/placeholder.svg';
const daysBack = (today, n) => { const d = new Date(today + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };

export default function RequestDialog({ kind: kindIn, matter: matterIn, preset, lead, data, as, onClose, onSent }) {
  const [kind, setKind] = useState(kindIn);
  const [aboutKind, setAboutKind] = useState(''); // lead requests: matter, news or other
  const [pick, setPick] = useState({ matter: '', news: '', other: '' });
  const [message, setMessage] = useState(preset || ''); // preset: from an expert's card, with their name
  const [region, setRegion] = useState('');
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const box = useRef(null);
  const all = kinds(data.org);
  const [kindTitle, help] = all[kind] || all.question;
  const leadKinds = lead ? (data.org?.rules?.asks || []).filter((k) => LEAD_WHAT[k]) : [];
  const title = lead ? `Ask ${lead.firstName} to lead` : kindTitle;
  const pickable = lead ? data.matters.filter((m) => !m.locked && m.title).sort((a, b) => a.title.localeCompare(b.title)) : [];
  const since = daysBack(data.today, NEWS_DAYS);
  const recent = lead ? (data.news || []).filter((n) => n.date >= since).sort((a, b) => b.date.localeCompare(a.date)) : [];
  const matter = lead ? (aboutKind === 'matter' ? pickable.find((m) => m.slug === pick.matter) || null : null) : matterIn;
  const isRegion = kind === 'region';
  const mine = data.org?.regions || [];
  const regionOptions = isRegion ? SUBREGIONS.filter((x) => !mine.includes(x[0])) : [];
  const regionPicked = SUBREGIONS.find((x) => x[0] === region);
  const aboutOk = !lead || (aboutKind === 'matter' && !!matter) || (aboutKind === 'news' && !!pick.news) || (aboutKind === 'other' && !!pick.other.trim());

  useEffect(() => {
    const before = document.activeElement;
    const t = box.current?.querySelector(lead || kindIn === 'region' ? 'select' : 'textarea'); // asking an expert to lead starts with the choices
    t?.focus();
    if (t && t.tagName === 'TEXTAREA') t.selectionStart = t.selectionEnd = t.value.length; // after a preset, ready to add more
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); before?.focus?.(); };
  }, [onClose]);

  const send = async (e) => {
    e.preventDefault();
    setState('sending');
    const body = isRegion ? { kind: 'upgrade', region, message } : { kind, matter: matter?.slug || '', message };
    if (lead) Object.assign(body, { lead: lead.slug, news: aboutKind === 'news' ? pick.news : '', about: aboutKind === 'other' ? pick.other : '' });
    const r = await api('request', { method: 'POST', as, body });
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
            <p style={{ margin: 0, fontSize: '16px', lineHeight: 1.55 }}>{kind === 'upgrade' || isRegion
              ? <>Thank you. We will contact you at <strong>{data.user.email}</strong> within 48 hours. Follow each step under <a href="#/requests" onClick={onClose}>Requests</a>.</>
              : <>Thank you. Your request is with our policy team. Follow it under <a href="#/requests" onClick={onClose}>Requests</a>; we will also reply to <strong>{data.user.email}</strong>.</>}</p>
            <button type="button" className="pa-btn" style={{ alignSelf: 'flex-start' }} onClick={onClose}>Close</button>
          </div>
        ) : (
          <form className="pa-card-b" onSubmit={send} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {lead ? (
              <>
                <div className="pa-leadby">
                  <img src={lead.photo || PLACEHOLDER} alt="" width="56" height="56" onError={(ev) => { if (!ev.currentTarget.src.endsWith(PLACEHOLDER)) ev.currentTarget.src = PLACEHOLDER; }} />
                  <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.45 }}><strong style={{ color: '#092847' }}>{lead.name}</strong><br /><span className="pa-muted">{lead.title}{lead.country ? `, ${lead.country}` : ''}</span></p>
                </div>
                {leadKinds.length > 1 ? (
                  <label className="pa-field">What should {lead.firstName} lead?
                    <select className="pa-select" value={kind} onChange={(e) => setKind(e.target.value)}>{leadKinds.map((k) => <option key={k} value={k}>{LEAD_WHAT[k]}</option>)}</select>
                  </label>
                ) : <p style={{ margin: 0, fontSize: '15px' }}><span className="pa-muted">To lead: </span><strong style={{ color: '#092847' }}>{LEAD_WHAT[kind] || kindTitle}</strong></p>}
                <label className="pa-field">What is it about?
                  <select className="pa-select" value={aboutKind} onChange={(e) => setAboutKind(e.target.value)} required>
                    <option value="">Choose</option>
                    <option value="matter">A policy matter</option>
                    <option value="news">Policy news</option>
                    <option value="other">Something else</option>
                  </select>
                </label>
                {aboutKind === 'matter' ? (
                  <label className="pa-field">Which policy matter?
                    <select className="pa-select" value={pick.matter} onChange={(e) => setPick((x) => ({ ...x, matter: e.target.value }))} required>
                      <option value="">Choose a policy matter</option>
                      {pickable.map((m) => <option key={m._id} value={m.slug}>{m.title} ({place(m.jurisdiction)})</option>)}
                    </select>
                  </label>
                ) : null}
                {aboutKind === 'news' ? (recent.length ? (
                  <label className="pa-field">Which policy news? <span className="pa-muted" style={{ fontWeight: 500 }}>The last two weeks in your markets</span>
                    <select className="pa-select" value={pick.news} onChange={(e) => setPick((x) => ({ ...x, news: e.target.value }))} required>
                      <option value="">Choose a story</option>
                      {recent.map((n) => <option key={n._id} value={n._id}>{fmtDate(n.date)}: {n.title}</option>)}
                    </select>
                  </label>
                ) : <p className="pa-note" style={{ margin: 0 }}>There is no policy news in your markets from the last two weeks. Choose a policy matter, or something else.</p>) : null}
                {aboutKind === 'other' ? (
                  <label className="pa-field">Tell us what it is about
                    <input className="pa-input" value={pick.other} onChange={(e) => setPick((x) => ({ ...x, other: e.target.value }))} maxLength={300} placeholder="For example: the new licensing rules for payment service providers" required />
                  </label>
                ) : null}
              </>
            ) : isRegion ? (
              <>
                {mine.length ? <p style={{ margin: 0, fontSize: '15px' }}><span className="pa-muted">{mine.length === 1 ? 'Your region now: ' : 'Your regions now: '}</span><strong style={{ color: '#092847' }}>{mine.map(subregionName).join(', ')}</strong></p> : null}
                {regionOptions.length ? (
                  <label className="pa-field">Which region?
                    <select className="pa-select" value={region} onChange={(e) => setRegion(e.target.value)} required>
                      <option value="">Choose a region</option>
                      {regionOptions.map((x) => <option key={x[0]} value={x[0]}>{x[1]}</option>)}
                    </select>
                  </label>
                ) : <p className="pa-note" style={{ margin: 0 }}>You already follow every region. Tell us if you need something else.</p>}
                {regionPicked ? <p className="pa-muted" style={{ margin: 0, fontSize: '14px', lineHeight: 1.55 }}><strong style={{ color: '#092847' }}>{regionPicked[2].length} countries:</strong> {regionPicked[2].map(jurisdictionName).sort().join(', ')}</p> : null}
              </>
            ) : matter ? <p style={{ margin: 0, fontSize: '15px' }}><span className="pa-muted">On: </span><strong style={{ color: '#092847' }}>{matter.title}</strong> ({place(matter.jurisdiction)})</p> : null}
            <p className="pa-muted" style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.55 }}>{help}</p>
            {error ? <p className="pa-note pa-note-warn" role="alert">{error}</p> : null}
            <label className="pa-field">{lead ? 'Tell us more' : isRegion ? <span>Anything we should know? <span className="pa-muted" style={{ fontWeight: 500 }}>(optional)</span></span> : 'Your message'}
              <textarea className="pa-textarea" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={4000} required={!isRegion} />
            </label>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button type="submit" className="pa-btn" disabled={state === 'sending' || (isRegion ? !region : !message.trim()) || !aboutOk}>{state === 'sending' ? 'Sending…' : 'Send'}</button>
              <button type="button" className="pa-btn pa-btn-ghost" onClick={onClose}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
