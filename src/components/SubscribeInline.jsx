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
    <form onSubmit={submit} noValidate aria-label={name ? `Subscribe to ${name}` : 'Subscribe'} style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', maxWidth: '560px', margin: 0 }}>
      <label htmlFor="nlp-email" style={{ fontSize: '14px', fontWeight: 600, color: '#ffffff' }}>Email address</label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
        <input id="nlp-email" type="email" autoComplete="email" placeholder="name@organisation.org" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} aria-invalid={error ? 'true' : 'false'} aria-describedby="nlp-email-error" style={{ flex: '1 1 260px', minWidth: 0, height: '52px', padding: '0 16px', fontFamily: 'inherit', fontSize: '16px', color: '#092847', border: `2px solid ${error ? '#F7C941' : '#ffffff'}`, background: '#ffffff', boxSizing: 'border-box' }} />
        <button type="submit" aria-haspopup="dialog" className="nlp-btn" style={{ height: '52px', padding: '0 28px', fontFamily: 'inherit', fontSize: '16px', fontWeight: 700, color: '#ffffff', background: '#137BB0', border: 'none', cursor: 'pointer' }}>Subscribe</button>
      </div>
      <p id="nlp-email-error" role="alert" style={{ margin: 0, minHeight: '20px', fontSize: '14px', lineHeight: 1.4, color: '#F7C941', fontWeight: 600 }}>{error}</p>
    </form>
    {open && <SubscribeDialog startStep="lang" email={email} preselect={keys} source={source} onClose={() => setOpen(false)} />}
    </>
  );
}
