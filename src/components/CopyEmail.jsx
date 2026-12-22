// One of our email addresses. Clicking it copies the address and says so, instead of opening a mail app and taking the
// visitor off the website (Toch, 22 December 2026). It is plain markup, so it works on pages React does not load on;
// src/scripts/copy-email.js does the copying and src/styles/copy-email.css the look.
import React from 'react';

export default function CopyEmail({ email, underline = false, style }) {
  return (
    <button type="button" className={underline ? 'or-copy or-copy-u' : 'or-copy'} data-copy-email={email} title="Copy email" style={style}>
      <span translate="no">{email}</span>
      <svg className="or-copy-i" viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="9.5" height="9.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M11 3V2.5A1 1 0 0 0 10 1.5H2.5A1 1 0 0 0 1.5 2.5V10A1 1 0 0 0 2.5 11H3" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      <svg className="or-copy-ok" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
    </button>
  );
}
