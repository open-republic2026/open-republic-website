// Open Republic Comms: shared pieces (the API helper, the address-bar router, dates in Kenya time, state pills).
// Comms uses Policy Atlas's styles (src/styles/atlas.css) so the team's tools look alike, plus src/styles/comms.css.
import React, { useEffect, useState } from 'react';

export const NAVY = '#092847';
export const SUN = '#F7C941';
export const LINE = '#D5DDE5';
export const MUTED = '#4F5B66';

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch('/api/comms/' + path, {
    method, credentials: 'same-origin',
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch { /* not JSON */ }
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

const STATE_BG = {
  review: SUN, changes: '#FBD9CC', aside: '#E4E8EC', sent: '#5FBF86', scheduled: '#D6E9F5', 'email-failed': '#F8D7D3', website: '#4EC2C2', published: '#E8F4FA',
};
export const StatePill = ({ state, text }) => <span className="pa-pill" style={{ background: STATE_BG[state] || '#E8F4FA' }}>{text}</span>;

// The newsletter's name with its colour, as on the website's newsletter cards
export const Masthead = ({ item }) => (
  <span className="cm-mast"><i style={{ background: item.colour }} aria-hidden="true" />{item.name}</span>
);

export function Dialog({ title, onClose, children, wide }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    const prev = document.activeElement;
    return () => { window.removeEventListener('keydown', k); if (prev && prev.focus) prev.focus({ preventScroll: true }); };
  }, [onClose]);
  return (
    <div className="pa-dialog" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pa-dialog-box" role="dialog" aria-modal="true" aria-labelledby="cm-dialog-t" style={wide ? { maxWidth: typeof wide === 'number' ? `${wide}px` : '680px' } : undefined}>
        <div className="pa-card-h"><h2 className="pa-h2" id="cm-dialog-t">{title}</h2><button type="button" className="cm-x" onClick={onClose} aria-label="Close">×</button></div>
        <div className="pa-card-b">{children}</div>
      </div>
    </div>
  );
}
