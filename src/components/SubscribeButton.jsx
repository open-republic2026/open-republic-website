// A "Subscribe" button for the newsletters pages. It opens the sign-up popup at the email step, with the given
// newsletters ticked. With autoOpen, it also opens when the address ends in ?subscribe=1 (the "Subscribe" links
// on newsletter issues land here).
import React, { useEffect, useState } from 'react';
import SubscribeDialog from './SubscribeDialog.jsx';

const STYLES = {
  navy: { color: '#ffffff', background: '#092847', border: '1.5px solid #092847' },
  sky: { color: '#ffffff', background: '#137BB0', border: '1.5px solid #137BB0' },
  outline: { color: '#092847', background: '#ffffff', border: '1.5px solid #092847' },
  white: { color: '#092847', background: '#ffffff', border: '1.5px solid #ffffff' },
};

export default function SubscribeButton({ label = 'Subscribe', keys = [], source = 'newsletters', variant = 'navy', size = 'md', autoOpen = false, ariaLabel }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!autoOpen) return;
    try {
      const u = new URL(window.location.href);
      if (u.searchParams.get('subscribe')) {
        setOpen(true);
        u.searchParams.delete('subscribe');
        window.history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
      }
    } catch (e) {}
  }, []);
  const big = size === 'lg';
  return (
    <>
      <button type="button" className="nlp-btn" aria-haspopup="dialog" aria-label={ariaLabel} onClick={() => setOpen(true)} style={{ ...STYLES[variant], fontFamily: 'inherit', fontSize: big ? '16px' : '15px', fontWeight: 700, padding: big ? '0 26px' : '0 20px', height: big ? '52px' : '46px', display: 'inline-flex', alignItems: 'center', gap: '10px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
        <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden="true"><rect x="1" y="1" width="14" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M1.5 2l6.5 5.5L14.5 2" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
        {label}
      </button>
      {open && <SubscribeDialog startStep="email" preselect={keys} source={source} onClose={() => setOpen(false)} />}
    </>
  );
}
