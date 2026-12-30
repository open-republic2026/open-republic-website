// Policy Atlas sign-in and sign-up. Signing in: the visitor enters their work email and gets a link. Signing up
// (#/sign-up, or ?kind=association from the Association Policy Desk page): work email, name, organisation and whether it is a
// company or an association; the emailed link sets the organisation up on its free plan, or joins colleagues already
// on Policy Atlas (netlify/functions/atlas.mjs). The answers never say who has access, so the page never tells anyone
// who our clients are.
// Before the website opens, a visitor without the private preview link gets the page for our own team only: no sign-up and
// no word about the plans (data-team on the body, set by netlify/edge-functions/private-preview.js).
import React, { useState } from 'react';
import { api, parseHash, SUN, LAGOON, LEAF, SKY } from './ui.jsx';
import CopyEmail from '../CopyEmail.jsx';

const POINTS = [
  'Every policy matter in your markets, from the first announcement to the final rule',
  'Policy news as it comes in, and the events policymakers attend',
  'What is aimed at you by name, flagged apart from what affects everyone',
  'Free for one country. Set it up yourself in a few minutes',
];

const TEAM_POINTS = [
  'Review what the tracker finds before clients see it',
  'Keep policy matters, news and events up to date',
  'Look after clients and answer their requests',
];
const teamOnly = () => typeof document !== 'undefined' && document.body.dataset.team !== undefined;

// A quiet version of the brand's slanted marks for the navy panel
function Marks() {
  const cols = [SKY, LAGOON, LEAF, SUN];
  const marks = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) {
    if ((r * 3 + c * 5) % 7 > 2) continue;
    marks.push(<path key={r + '-' + c} transform={`translate(${c * 30} ${r * 34})`} d="M0 6.8L12 0V13.2L0 20Z" fill={cols[(r + c) % 4]} opacity={0.22 + ((r + c) % 3) * 0.12} />);
  }
  return <svg aria-hidden="true" width="270" height="240" viewBox="0 0 270 240" style={{ position: 'absolute', right: '-20px', bottom: '-10px' }}>{marks}</svg>;
}

function startMode() {
  if (typeof window === 'undefined' || teamOnly()) return { mode: 'sign-in', kind: 'company' };
  const q = new URLSearchParams(window.location.search);
  const h = parseHash();
  const kind = (h.params.get('kind') || q.get('kind')) === 'association' ? 'association' : 'company';
  const mode = h.path === '/sign-up' || q.get('signup') !== null || q.get('kind') ? 'sign-up' : 'sign-in';
  return { mode, kind };
}

export default function SignIn() {
  const team = teamOnly();
  const expired = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('signin') === 'expired';
  const [{ mode, kind: startKind }, setStart] = useState(startMode);
  const [f, setF] = useState({ email: '', person: '', organisation: '', kind: startKind });
  const [state, setState] = useState(expired ? 'expired' : 'idle');
  // the page the person was opening (a link in an alert email, say): the sign-in link brings them back to it
  const [next] = useState(() => { const h = parseHash(); return h.path && !['/', '/sign-up', '/welcome'].includes(h.path) ? window.location.hash.slice(1) : ''; });
  const [error, setError] = useState('');
  const set = (patch) => setF((x) => ({ ...x, ...patch }));
  const switchTo = (m) => { setStart({ mode: m, kind: f.kind }); setError(''); setState('idle'); window.history.replaceState(null, '', m === 'sign-up' ? '#/sign-up' : '#/'); };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setState('sending');
    const website = new FormData(e.currentTarget).get('website') || '';
    const r = mode === 'sign-up'
      ? await api('sign-up', { method: 'POST', body: { ...f, website } })
      : await api('sign-in', { method: 'POST', body: { email: f.email, website, next } });
    if (r.ok) return setState('sent');
    setState('idle');
    setError(r.data.error || 'Something went wrong. Please try again.');
  };

  const signUp = mode === 'sign-up';
  return (
    <div className="pa-signin">
      <section className="pa-signin-side" aria-label="About Policy Atlas">
        <a href="/" style={{ display: 'inline-block' }}><img src="/images/logo/wordmark-white.svg" alt="Open Republic" width="180" height="28" style={{ display: 'block' }} /></a>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: 'auto', position: 'relative', zIndex: 1 }}>
          <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: SUN }}>{team ? 'Policy Atlas Studio' : 'Policy Atlas'}</p>
          <h1 style={{ margin: 0, fontSize: 'clamp(32px,3.6vw,48px)', lineHeight: 1.1, fontWeight: 700, color: '#fff', letterSpacing: '-.02em', maxWidth: '560px', textWrap: 'balance' }}>{team ? 'Where our team runs Policy Atlas' : 'The policy that shapes your markets, in one place'}</h1>
          <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '520px' }}>
            {(team ? TEAM_POINTS : POINTS).map((p) => (
              <li key={p} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '16px', lineHeight: 1.5 }}>
                <svg width="10" height="17" viewBox="0 0 12 20" aria-hidden="true" style={{ flex: 'none', marginTop: '3px' }}><path d="M0 6.8L12 0V13.2L0 20Z" fill={SUN} /></svg>{p}
              </li>
            ))}
          </ul>
        </div>
        {team ? <span style={{ marginTop: 'auto' }} /> : (
          <p style={{ margin: 'auto 0 0', fontSize: '14px', position: 'relative', zIndex: 1 }}>For companies in the digital economy (<a href="/what-we-do/corporate-policy-support/" style={{ color: '#fff' }}>Corporate Policy Support</a>) and associations (the <a href="/what-we-do/policy-desk/" style={{ color: '#fff' }}>Association Policy Desk</a>).</p>
        )}
        <Marks />
      </section>
      <main className="pa-signin-main">
        <div className="pa-signin-box">
          {state === 'sent' ? (
            <div role="status" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p className="pa-kicker">Check your email</p>
              <h2 className="pa-h1" style={{ fontSize: '30px' }}>{signUp ? 'Confirm your email to continue' : 'Your sign-in link is on its way'}</h2>
              <p className="pa-lead">{signUp
                ? <>We have sent a link to <strong style={{ color: '#092847' }}>{f.email}</strong>. Open it to set up Policy Atlas, or to join your colleagues if your organisation is already on it. It works for 24 hours.</>
                : <>If <strong style={{ color: '#092847' }}>{f.email}</strong> has access to Policy Atlas, we have sent it a link. It works for 30 minutes.</>}</p>
              <p className="pa-lead pa-muted" style={{ fontSize: '15px' }}>Nothing after five minutes? Check your spam folder, or write to <CopyEmail email="hello@open-republic.co" underline style={{ color: '#137BB0' }} />.</p>
              <button type="button" className="pa-btn pa-btn-ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setState('idle')}>Use a different email</button>
            </div>
          ) : (
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }} noValidate>
              {team ? null : (
                <div className="pa-seg" role="tablist" aria-label="Sign in or sign up" style={{ alignSelf: 'flex-start' }}>
                  <button type="button" role="tab" aria-selected={!signUp} aria-pressed={!signUp} onClick={() => switchTo('sign-in')}>Sign in</button>
                  <button type="button" role="tab" aria-selected={signUp} aria-pressed={signUp} onClick={() => switchTo('sign-up')}>Sign up free</button>
                </div>
              )}
              <h2 className="pa-h1" style={{ fontSize: '30px' }}>{signUp ? 'Start tracking policy for free' : team ? 'Sign in to Policy Atlas Studio' : 'Welcome back to Policy Atlas'}</h2>
              <p className="pa-lead">{signUp
                ? 'Policy Atlas is free for one country, for companies and associations. Sign up with your work email; colleagues with the same email domain join the same account.'
                : `Enter your ${team ? 'open-republic.co email address' : 'work email'} and we will send you a link to sign in. No password needed.`}</p>
              {state === 'expired' ? <p className="pa-note pa-note-warn" role="alert">That link has expired. Enter your email and we will send you a new one.</p> : null}
              {error ? <p className="pa-note pa-note-warn" role="alert">{error}</p> : null}
              {signUp ? (
                <>
                  <fieldset className="pa-field" style={{ border: 0, padding: 0, margin: 0 }}>
                    <legend style={{ marginBottom: '6px' }}>You are signing up</legend>
                    <div className="pa-seg">
                      <button type="button" aria-pressed={f.kind === 'company'} onClick={() => set({ kind: 'company' })}>For a company</button>
                      <button type="button" aria-pressed={f.kind === 'association'} onClick={() => set({ kind: 'association' })}>For an association</button>
                    </div>
                  </fieldset>
                  <label className="pa-field" htmlFor="pa-org">{f.kind === 'association' ? 'Association' : 'Company'}
                    <input id="pa-org" className="pa-input" name="organization" autoComplete="organization" required value={f.organisation} onChange={(e) => set({ organisation: e.target.value })} maxLength={120} />
                  </label>
                  <label className="pa-field" htmlFor="pa-name">Your name
                    <input id="pa-name" className="pa-input" name="name" autoComplete="name" value={f.person} onChange={(e) => set({ person: e.target.value })} maxLength={120} />
                  </label>
                </>
              ) : null}
              <label className="pa-field" htmlFor="pa-email">Work email
                <input id="pa-email" className="pa-input" type="email" name="email" autoComplete="email" required value={f.email} onChange={(e) => set({ email: e.target.value })} style={{ height: '50px', fontSize: '16px' }} />
              </label>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
              <button type="submit" className="pa-btn" disabled={state === 'sending' || !f.email || (signUp && !f.organisation.trim())}>{state === 'sending' ? 'Sending…' : signUp ? 'Email me a link to set up' : 'Email me a sign-in link'}</button>
              <p className="pa-muted" style={{ margin: '4px 0 0', fontSize: '14px', lineHeight: 1.55 }}>{signUp
                ? <>Policy Advisory, Policy Engagement and the Association Policy Desk retainer add deep dives, introductions and policy responses. See <a href="/what-we-do/corporate-policy-support/#plans">plans for companies</a> and the <a href="/what-we-do/policy-desk/">Association Policy Desk</a>. By signing up you agree to our <a href="/privacy/">privacy notice</a>.</>
                : team ? 'For the Open Republic team.'
                : <>New to Policy Atlas? <button type="button" className="pa-linkbtn" style={{ color: '#137BB0', fontSize: '14px', padding: 0 }} onClick={() => switchTo('sign-up')}>Sign up free</button> for one country.</>}</p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
