// Open Republic Comms: shared pieces (the API helper, the address-bar router, dates in Kenya time, state pills).
// Comms uses Policy Atlas's styles (src/styles/atlas.css) so the team's tools look alike, plus src/styles/comms.css.
import React, { cloneElement, isValidElement, useEffect, useId, useRef, useState } from 'react';

// Every answer comes back as { status, ok, data }, a lost connection included, so a button never hangs on "Saving…".
// When the 30 days of a sign-in are over, or an owner took someone off the team, the sign-in page opens (SIGNED_OUT);
// the editors keep what was typed in the browser, so it is there again after signing in.
export const SIGNED_OUT = 'comms:signed-out';
export async function api(path, { method = 'GET', body, raw, type } = {}) {
  let res;
  try {
    res = await fetch('/api/comms/' + path, {
      method, credentials: 'same-origin',
      headers: raw ? { 'content-type': type } : body ? { 'content-type': 'application/json' } : undefined,
      body: raw || (body ? JSON.stringify(body) : undefined),
    });
  } catch {
    return { status: 0, ok: false, data: { error: 'Comms could not be reached. Check your internet connection and try again.' } };
  }
  let data = {};
  try { data = await res.json(); } catch { /* not JSON */ }
  if (res.status === 401 && path !== 'me') window.dispatchEvent(new Event(SIGNED_OUT));
  if (!res.ok && !data.error) data.error = res.status === 413 ? 'The file is too large.' : 'Something went wrong on our side. Please try again in a minute.';
  return { status: res.status, ok: res.ok, data };
}

export function parseHash() {
  const h = (window.location.hash || '').replace(/^#/, '') || '/';
  const [path, q] = h.split('?');
  return { path: path || '/', params: new URLSearchParams(q || '') };
}
export function useRoute() {
  const [route, setRoute] = useState(parseHash);
  useEffect(() => {
    const on = () => { setRoute(parseHash()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
export const go = (path) => { window.location.hash = path; };

// Times are shown in Kenya time, where the newsletters are made and sent
const TZ = 'Africa/Nairobi';
export const fmtDay = (iso) => (iso ? new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(String(iso).length === 10 ? iso + 'T12:00:00Z' : iso)) : '');
export const fmtWhen = (iso) => (iso ? new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)) : '');
// "Just now", "12 minutes ago", "3 hours ago", then the day and time: the same wherever the reader is
export function ago(iso) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (!iso || Number.isNaN(min)) return '';
  if (min < 1) return 'just now';
  if (min < 60) return `${min} ${min === 1 ? 'minute' : 'minutes'} ago`;
  if (min < 12 * 60) { const h = Math.round(min / 60); return `${h} ${h === 1 ? 'hour' : 'hours'} ago`; }
  return fmtWhen(iso);
}
export const kenyaParts = (iso) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour === '24' ? '00' : p.hour}:${p.minute}` };
};
// Kenya is UTC+3 all year
export const fromKenya = (date, time) => `${date}T${time}:00+03:00`;
// Pictures from the website's library (Sanity), at a width, or cropped to a size around the point that stays in view
export const photoUrl = (url, w) => `${url}?w=${w}&auto=format`;
export const cropUrl = (url, w, h, focus) => {
  const fp = focus && focus.length === 2 ? `&crop=focalpoint&fp-x=${Number(focus[0]).toFixed(3)}&fp-y=${Number(focus[1]).toFixed(3)}` : '';
  return `${url}?w=${w}&h=${h}&fit=crop${fp}&auto=format`;
};
// A person's photo from the website, or their initials
export function Avatar({ person, size = 40 }) {
  const initials = String(person?.name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return person?.photo
    ? <img className="cm-av" src={photoUrl(person.photo, size * 2)} alt="" width={size} height={size} style={{ width: size, height: size }} />
    : <span className="cm-av cm-av-i" aria-hidden="true" style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}>{initials}</span>;
}
export const plural = (n, one, many) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;

export const names = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

// Where something is: colours in comms.css, by data-state
export const StatePill = ({ state, text }) => <span className="pa-pill cm-state" data-state={state}>{text}</span>;

// A labelled field. The label names it; the hint and the count are read after it, not as part of its name.
export function Field({ label, children, hint, count, max, id }) {
  const own = useId();
  const over = max && count > max;
  const input = isValidElement(children) ? cloneElement(children, {
    id: id || children.props.id || own,
    ...(hint || count != null ? { 'aria-describedby': `${own}-h` } : {}),
    ...(over ? { 'aria-invalid': true } : {}),
  }) : children;
  return (
    <div className="pa-field">
      <span className="cm-label"><label htmlFor={id || children?.props?.id || own}>{label}</label>{count != null ? <span className={`cm-count${over ? ' cm-count-over' : ''}`} aria-hidden="true">{count}{max ? ` / ${max}` : ''}</span> : null}</span>
      {input}
      {hint || count != null ? <span className={hint ? 'pa-hint' : 'pa-sr'} id={`${own}-h`}>{hint}{count != null ? <span className="pa-sr"> {count}{max ? ` of ${max}` : ''} characters.</span> : null}</span> : null}
    </div>
  );
}

// The newsletter's name with its colour, as on the website's newsletter cards
export const Masthead = ({ item }) => (
  <span className="cm-mast"><i style={{ background: item.colour }} aria-hidden="true" />{item.name}</span>
);

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]';
// A dialog: the keyboard starts inside it and stays there, Escape or a click outside closes it, the page behind does not
// scroll, and closing it goes back to the button that opened it.
export function Dialog({ title, onClose, children, wide }) {
  const box = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const prev = document.activeElement;
    const all = () => [...box.current.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length);
    if (!box.current.contains(document.activeElement)) (all().find((el) => !el.classList.contains('cm-x')) || box.current).focus({ preventScroll: true });
    const k = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close.current(); return; }
      if (e.key !== 'Tab') return;
      const els = all();
      const at = els.indexOf(document.activeElement);
      if (e.shiftKey ? at <= 0 : at === els.length - 1) { e.preventDefault(); els[e.shiftKey ? els.length - 1 : 0]?.focus(); }
    };
    document.addEventListener('keydown', k);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = overflow; if (prev?.isConnected && prev.focus) prev.focus({ preventScroll: true }); };
  }, []);
  return (
    <div className="pa-dialog" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) close.current(); }}>
      <div ref={box} tabIndex={-1} className="pa-dialog-box" role="dialog" aria-modal="true" aria-labelledby="cm-dialog-t" style={wide ? { maxWidth: typeof wide === 'number' ? `${wide}px` : '680px' } : undefined}>
        <div className="pa-card-h"><h2 className="pa-h2" id="cm-dialog-t">{title}</h2><button type="button" className="cm-x" onClick={() => close.current()} aria-label="Close">×</button></div>
        <div className="pa-card-b">{children}</div>
      </div>
    </div>
  );
}

// Someone else saved while this person was writing: look at theirs first, or save this version over it
export function ConflictDialog({ conflict, href, busy, onClose, onOver }) {
  return (
    <Dialog title={conflict.own ? 'You saved another version' : 'Someone else changed it'} onClose={onClose}>
      <div className="cm-form">
        {conflict.own ? <p style={{ margin: 0 }}>You saved changes{conflict.at ? ` ${ago(conflict.at)}` : ''} in another window or on another device, after you opened this one. If you save this one now, those are lost.</p>
          : <p style={{ margin: 0 }}><strong>{conflict.by || 'Someone'}</strong> saved changes{conflict.at ? ` ${ago(conflict.at)}` : ''}, after you opened it. If you save yours now, theirs are lost.</p>}
        <p className="pa-hint" style={{ margin: 0 }}>Open the {conflict.own ? 'other' : 'saved'} version in a new tab, copy what you need into this one, then save.</p>
        <div className="cm-dialog-acts">
          <a className="pa-btn" href={href} target="_blank" rel="noreferrer">{conflict.own ? 'See the other version' : 'See their version'}</a>
          <button type="button" className="pa-btn pa-btn-danger" disabled={busy} onClick={onOver}>{busy ? 'Saving…' : conflict.own ? 'Save this one over it' : 'Save mine over theirs'}</button>
          <button type="button" className="pa-btn pa-btn-ghost" onClick={onClose}>Keep writing</button>
        </div>
      </div>
    </Dialog>
  );
}
