// "Do you need an invitation letter first?" (Toch, 1 December 2026). Written by dpweb/scripts/letter.py from the same
// wording as the canvas pop-up (network.py ASK). Every "Register your institution" link with data-register-ask opens
// this pop-up instead of going straight to the form: "Yes" opens the invitation letter page, "No" the registration
// form. Without scripts, or with a modified click (new tab), the link simply opens the form.
import React from 'react';

export default class RegisterAsk extends React.Component {
  constructor(props) {
    super(props);
    this.state = { open: false };
    this.onDocClick = this.onDocClick.bind(this);
    this.onKey = this.onKey.bind(this);
  }
  componentDidMount() { document.addEventListener('click', this.onDocClick); }
  componentWillUnmount() { document.removeEventListener('click', this.onDocClick); document.removeEventListener('keydown', this.onKey); }
  onDocClick(e) {
    const a = e.target && e.target.closest ? e.target.closest('[data-register-ask]') : null;
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    this.opener = a;
    this.setState({ open: true }, () => {
      document.addEventListener('keydown', this.onKey);
      if (this.dialog) this.dialog.focus();
    });
  }
  onKey(e) {
    if (e.key === 'Escape') this.close();
    if (e.key === 'Tab' && this.dialog) {
      // keep the keyboard inside the pop-up while it is open
      const els = Array.from(this.dialog.querySelectorAll('a[href], button'));
      if (!els.length) return;
      const first = els[0], last = els[els.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === this.dialog)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
  close() {
    document.removeEventListener('keydown', this.onKey);
    this.setState({ open: false }, () => { try { if (this.opener) this.opener.focus({ preventScroll: true }); } catch (e) {} });
  }
  render() {
    if (!this.state.open) return null;
    return (
      <div onClick={(e) => { if (e.target === e.currentTarget) this.close(); }} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(9, 40, 71, 0.72)', display: 'flex', padding: 20, overflowY: 'auto' }}>
        <style>{'.ln-ask-opt:hover{border-color:#1A97D4!important}.ln-ask-opt:focus-visible,.ln-ask-x:focus-visible{outline:3px solid #1A97D4;outline-offset:2px}'}</style>
        <div ref={(d) => { this.dialog = d; }} role="dialog" aria-modal="true" aria-labelledby="ln-ask-h" tabIndex={-1} style={{ position: 'relative', width: '100%', maxWidth: 620, margin: 'auto', background: '#ffffff', padding: 'clamp(28px, 4vw, 44px)', display: 'flex', flexDirection: 'column', gap: 16, outline: 'none', fontFamily: "'Montserrat', system-ui, sans-serif", color: '#404041' }}>
          <button type="button" className="ln-ask-x" onClick={() => this.close()} aria-label="Close" style={{ position: 'absolute', top: 10, right: 10, width: 44, height: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 0, color: '#092847', cursor: 'pointer' }}><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16" stroke="currentColor" strokeWidth="2.2" fill="none" /></svg></button>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#137BB0' }}>Register your institution</p>
          <h2 id="ln-ask-h" style={{ margin: 0, paddingRight: 36, fontSize: 'clamp(24px, 2.4vw, 30px)', lineHeight: 1.25, fontWeight: 700, color: '#092847' }}>Do you need an invitation letter first?</h2>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65 }}>Some institutions need a formal invitation before they can join, for example to get approval from their leadership. If yours does, we will give you an invitation letter from Open Republic straight away: you download it, and we email you a copy.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 6 }}>
        <a href="/learning-network/invitation-letter/" className="ln-ask-opt" style={{ background: '#092847', color: '#ffffff', border: '1.5px solid #092847', textDecoration: 'none', padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span style={{ fontSize: 17, lineHeight: 1.35, fontWeight: 700 }}>Yes, I need an invitation letter</span><span style={{ fontSize: 14.5, lineHeight: 1.5, fontWeight: 500, color: '#C9D6E3' }}>Tell us who to address it to. It takes a minute, and you can register once you have approval.</span></span>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={{ flex: 'none' }}><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </a>
        <a href="/learning-network/register/" className="ln-ask-opt" style={{ background: '#ffffff', color: '#092847', border: '1.5px solid #092847', textDecoration: 'none', padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span style={{ fontSize: 17, lineHeight: 1.35, fontWeight: 700 }}>No, go ahead and register</span><span style={{ fontSize: 14.5, lineHeight: 1.5, fontWeight: 500, color: '#4F5B66' }}>Go straight to the registration form. It takes about two minutes.</span></span>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={{ flex: 'none' }}><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </a>
          </div>
        </div>
      </div>
    );
  }
}
