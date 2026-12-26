// The email box and "Subscribe" button at the top of a newsletter's page. Subscribe checks the address, then opens
// the sign-up popup at the language step with this newsletter ticked (the visitor can add the others).
import React, { useState } from 'react';
import SubscribeDialog from './SubscribeDialog.jsx';

export default function SubscribeInline({ keys = [], source = 'newsletter-page', name = '' }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const submit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const v = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { setError(v ? 'Enter an email address in the format name@organisation.org' : 'Enter your email address'); return; }
    setError(''); setEmail(v); setOpen(true);
  };
  return (
    <>
    <form onSubmit={submit} noValidate aria-label={name ? `Subscribe to ${name}` : 'Subscribe'} className="nl-form">
      <div className="nw-field">
        <label htmlFor="nlp-email">Email address</label>
        <input id="nlp-email" type="email" autoComplete="email" placeholder="name@organisation.org" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} aria-invalid={error ? 'true' : 'false'} aria-describedby="nlp-email-error" />
      </div>
      <button type="submit" aria-haspopup="dialog" className="nw-btn is-solid">Subscribe</button>
      <p id="nlp-email-error" role="alert">{error}</p>
    </form>
    {open && <SubscribeDialog startStep="lang" email={email} preselect={keys} source={source} onClose={() => setOpen(false)} />}
    </>
  );
}
