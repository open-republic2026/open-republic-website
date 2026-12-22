// Comms sign-in: an email address, then a link by email (no passwords). The answer is the same whether or not the
// address has access, so the page never says who is on the team. Owners give access on the Team page.
import React, { useState } from 'react';
import { api, parseHash, SUN } from './ui.jsx';

const POINTS = [
  'Every newsletter the weekly tasks prepare waits here for a person to approve it',
  'Read it as subscribers will get it, and as it will look on the website',
  'Fix a word or a link once: the email and the page change together',
  'Approve to publish the page and send the email, now or at a set time',
];

export default function SignIn() {
  const expired = new URLSearchParams(window.location.search).get('signin') === 'expired';
  const [email, setEmail] = useState('');
  const [state, setState] = useState(expired ? 'expired' : 'idle');
  const [error, setError] = useState('');
  const [next] = useState(() => { const h = parseHash(); return h.path && h.path !== '/' ? window.location.hash.slice(1) : ''; });
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setState('sending');
    const website = new FormData(e.currentTarget).get('website') || '';
    const r = await api('sign-in', { method: 'POST', body: { email, website, next } });
    if (r.ok) return setState('sent');
    setState('idle');
    setError(r.data.error || 'Something went wrong. Please try again.');
  };
  return (
    <div className="pa-signin">
      <section className="pa-signin-side" aria-label="About Comms">
        <img src="/images/logo/wordmark-white.svg" alt="Open Republic" width="180" height="28" style={{ display: 'block' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: 'auto' }}>
          <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: SUN }}>Open Republic Comms</p>
          <h1 style={{ margin: 0, fontSize: 'clamp(32px,3.6vw,48px)', lineHeight: 1.1, fontWeight: 700, color: '#fff', letterSpacing: '-.02em', maxWidth: '560px', textWrap: 'balance' }}>Nothing goes out until someone has read it</h1>
          <ul style={{ listStyle: 'none', margin: '8px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '520px' }}>
            {POINTS.map((p) => (
              <li key={p} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '16px', lineHeight: 1.5 }}>
                <svg width="10" height="17" viewBox="0 0 12 20" aria-hidden="true" style={{ flex: 'none', marginTop: '3px' }}><path d="M0 6.8L12 0V13.2L0 20Z" fill={SUN} /></svg>{p}
              </li>
            ))}
          </ul>
        </div>
        <p style={{ margin: 'auto 0 0', fontSize: '14px' }}>For the Open Republic team. Ask an owner of Comms for access.</p>
      </section>
      <main className="pa-signin-main">
        <div className="pa-signin-box">
          {state === 'sent' ? (
            <div role="status" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p className="pa-kicker">Check your email</p>
              <h2 className="pa-h1" style={{ fontSize: '30px' }}>Your sign-in link is on its way</h2>
              <p className="pa-lead">If <strong style={{ color: '#092847' }}>{email}</strong> has access to Comms, we have sent it a link. It works for 30 minutes.</p>
              <button type="button" className="pa-btn pa-btn-ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setState('idle')}>Use a different email</button>
            </div>
          ) : (
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }} noValidate>
              <h2 className="pa-h1" style={{ fontSize: '30px' }}>Sign in to Comms</h2>
              <p className="pa-lead">Enter your email and we will send you a link to sign in. No password needed.</p>
              {state === 'expired' ? <p className="pa-note pa-note-warn" role="alert">That link has expired or no longer works. Enter your email and we will send you a new one.</p> : null}
              {error ? <p className="pa-note pa-note-warn" role="alert">{error}</p> : null}
              <label className="pa-field" htmlFor="cm-email">Email
                <input id="cm-email" className="pa-input" type="email" name="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} style={{ height: '50px', fontSize: '16px' }} />
              </label>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
              <button type="submit" className="pa-btn" disabled={state === 'sending' || !email}>{state === 'sending' ? 'Sending…' : 'Email me a sign-in link'}</button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
