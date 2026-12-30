// Policy Atlas: small shared pieces (colours, dates, stage pills, flags, the API helper and the address-bar router).
import React, { useEffect, useState } from 'react';
import { stageName, jurisdictionName } from '../../lib/atlas/taxonomy.js';

export const NAVY = '#092847';
export const DEEP = '#137BB0';
export const SKY = '#1A97D4';
export const MIST = '#E8F4FA';
export const SUN = '#F7C941';
export const LAGOON = '#4EC2C2';
export const LEAF = '#5FBF86';
export const LINE = '#D5DDE5';
export const MUTED = '#4F5B66';

// Each stage's colour; navy text passes 4.5:1 on all of them
export const STAGE_BG = {
  announced: '#E8F4FA', draft: '#D6E9F5', consultation: SUN, adopted: LAGOON, 'in-force': LEAF, paused: '#E4E8EC', withdrawn: '#E4E8EC',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// A date known only to the month or the year (precision "month" or "year", in the back record) reads as that, never as
// a day we do not know
export function fmtDate(d, precision) {
  if (!d) return '';
  const [y, m, day] = String(d).slice(0, 10).split('-').map(Number);
  if (!y || !m) return '';
  if (precision === 'year') return String(y);
  if (precision === 'month') return `${MONTHS[m - 1]} ${y}`;
  return `${day ? day + ' ' : ''}${MONTHS[m - 1]} ${y}`;
}
export const todayISO = () => new Date().toISOString().slice(0, 10);
// An upgrade request: we promised to be in touch within 48 hours of the ask (Toch, 20 December 2026)
export function contactBy(requestedAt, hours = 48, now = Date.now()) {
  const t = new Date(requestedAt || '').getTime();
  if (!t) return null;
  const by = new Date(t + hours * 3600e3);
  const left = (by.getTime() - now) / 3600e3;
  const when = `${by.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, ${by.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
  const span = (h) => (h >= 24 ? plural(Math.floor(h / 24), 'day', 'days') : plural(Math.max(1, Math.floor(h)), 'hour', 'hours'));
  return { by, when, late: left < 0, left: left < 0 ? `${span(-left)} late` : `${span(left)} left` };
}
export function daysUntil(d) {
  if (!d) return null;
  const t = new Date(String(d).slice(0, 10) + 'T12:00:00Z').getTime();
  const n = new Date(todayISO() + 'T12:00:00Z').getTime();
  return Math.round((t - n) / 86400000);
}
export function daysAgo(d) {
  const n = daysUntil(d);
  return n === null ? 9999 : -n;
}
export function leftLabel(d) {
  const n = daysUntil(d);
  if (n === null) return '';
  if (n < 0) return 'Closed';
  if (n === 0) return 'Closes today';
  if (n === 1) return '1 day left';
  return `${n} days left`;
}
export const place = (code) => jurisdictionName(code);

export const Arrow = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
);
export const Back = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M14 8H3M7 4L3 8l4 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
);
// The brand's slanted mark, in sun yellow: "flagged for you"
export const FlagMark = ({ size = 12 }) => (
  <svg width={size * 0.6} height={size} viewBox="0 0 12 20" aria-hidden="true" style={{ flex: 'none' }}><path d="M0 6.8L12 0V13.2L0 20Z" fill={SUN} stroke={NAVY} strokeWidth="1.2" /></svg>
);

// "Aimed at you": a matter or story that names the client, or a company it watches
export const AimMark = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" style={{ flex: 'none' }}><circle cx="8" cy="8" r="6.6" fill="#fff" stroke={NAVY} strokeWidth="1.6" /><circle cx="8" cy="8" r="3.4" fill={SUN} stroke={NAVY} strokeWidth="1.2" /></svg>
);

// Why something is flagged, in one short label: aimed at the client, or flagged across their markets
export function FlagTag({ item, association }) {
  if (item.aimed === 'you') return <span className="pa-tag pa-tag-aim"><AimMark size={13} />Aimed at you</span>;
  if (item.aimed === 'watch') return <span className="pa-tag pa-tag-aim"><AimMark size={13} />{association ? 'Names a member' : 'Names a company you watch'}</span>;
  if (item.flagged) return <span className="pa-tag"><FlagMark size={12} />Flagged for you</span>;
  return null;
}

// The record of one country or regional body (Record.jsx), and since when it is kept
export const recordHref = (code) => '#/country/' + encodeURIComponent(code);
export const RECORD_SINCE = 'January 2022';
export const matterHref = (slug) => '#/matter/' + encodeURIComponent(slug);
export const and = (xs) => (xs.length <= 1 ? xs[0] || '' : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]);
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// The page heading block every page starts with
export function PageHead({ kicker, title, lead, children }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px 40px', alignItems: 'flex-end', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '860px' }}>
        {kicker ? <p className="pa-kicker">{kicker}</p> : null}
        <h1 className="pa-h1">{title}</h1>
        {lead ? <p className="pa-lead">{lead}</p> : null}
      </div>
      {children}
    </div>
  );
}

// A consultation whose deadline has passed reads "Comments closed" until the next stage is recorded
export const StagePill = ({ stage, deadline }) => {
  const closed = stage === 'consultation' && deadline && deadline < new Date().toISOString().slice(0, 10);
  return (
    <span className="pa-pill" style={{ background: closed ? MIST : STAGE_BG[stage] || MIST, textDecoration: stage === 'withdrawn' ? 'line-through' : 'none' }}>{closed ? 'Comments closed' : stageName(stage)}</span>
  );
};

// Calls the Policy Atlas API. Staff looking at the portal as an organisation send its id as "as".
export async function api(path, { as, method = 'GET', body } = {}) {
  const url = new URL('/api/atlas/' + path, window.location.origin);
  if (as) url.searchParams.set('as', as);
  const res = await fetch(url, {
    method, credentials: 'same-origin',
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try { data = await res.json(); } catch { /* not JSON */ }
  return { status: res.status, ok: res.ok, data };
}

// Sends a file (the team's PDF upload) as the request body
export async function upload(path, file, { as } = {}) {
  const url = new URL('/api/atlas/' + path, window.location.origin);
  if (as) url.searchParams.set('as', as);
  const res = await fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'content-type': file.type || 'application/pdf' }, body: file });
  let data = {};
  try { data = await res.json(); } catch { /* not JSON */ }
  return { status: res.status, ok: res.ok, data };
}

// The portal's pages live after the # in the address (#/issues?country=KE), so the static site needs only one page
export function parseHash() {
  const h = (window.location.hash || '').replace(/^#/, '') || '/';
  const [path, q] = h.split('?');
  return { path: path || '/', params: new URLSearchParams(q || '') };
}
export function useRoute() {
  const [route, setRoute] = useState(parseHash);
  useEffect(() => {
    // scroll to the top only when the page changes, not when a filter changes
    const on = () => setRoute((prev) => { const next = parseHash(); if (next.path !== prev.path) window.scrollTo(0, 0); return next; });
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
export function hrefFor(path, params) {
  const q = params ? new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null && v !== false)).toString() : '';
  return '#' + path + (q ? '?' + q : '');
}

// ---- The period a client looks at (News, Events, Policy matters) ----
// Toch, 20 December 2026: no fixed windows of four or twelve months; the client decides the range of their view, from
// the last 30 days to all time, or dates of their own. News and Events remember the last choice on this browser.
export const RANGES = [['30', 'Last 30 days'], ['90', 'Last 3 months'], ['180', 'Last 6 months'], ['365', 'Last 12 months'], ['730', 'Last 2 years'], ['1826', 'Last 5 years'], ['all', 'All time'], ['custom', 'Choose dates']];
const RANGE_KEY = 'or-atlas-range-';
export const dayShift = (date, days) => {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
// The range in the address bar, else the one last used on this page, else the page's own
export function readRange(params, page, fallback, options = RANGES) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(RANGE_KEY + page) || '{}') || {}; } catch { /* private mode */ }
  const fromUrl = params.get('range');
  const range = fromUrl || (options.some(([k]) => k === saved.range) ? saved.range : '') || fallback;
  const keep = (k) => (fromUrl ? params.get(k) || '' : range === 'custom' ? saved[k] || '' : '');
  return { range, from: keep('from'), to: keep('to') };
}
export function keepRange(page, r) {
  try { localStorage.setItem(RANGE_KEY + page, JSON.stringify(r)); } catch { /* private mode */ }
}
// The dates a range stands for; an empty from or to means no limit on that side
export function rangeDates(r, today) {
  if (r.range === 'custom') return { from: r.from || '', to: r.to || '' };
  if (!r.range || r.range === 'all') return { from: '', to: '' };
  return { from: dayShift(today, -Number(r.range)), to: '' };
}
export function rangeLabel(r, today, options = RANGES) {
  if (r.range === 'custom') {
    const { from, to } = rangeDates(r, today);
    return from && to ? `${fmtDate(from)} to ${fmtDate(to)}` : from ? `Since ${fmtDate(from)}` : to ? `Up to ${fmtDate(to)}` : 'All time';
  }
  return (options.find(([k]) => k === r.range) || [null, 'All time'])[1];
}
export function RangePicker({ value, onChange, today, label = 'Period', options = RANGES, max }) {
  const pick = (range) => {
    if (range !== 'custom') return onChange({ range, from: '', to: '' });
    const was = rangeDates(value, today); // start the dates from what was showing
    onChange({ range, from: was.from || dayShift(today, -365), to: was.to || today });
  };
  return (
    <>
      <label className="pa-field" style={{ minWidth: '170px' }}>{label}
        <select className="pa-select" value={value.range} onChange={(e) => pick(e.target.value)}>{options.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
      </label>
      {value.range === 'custom' ? (
        <>
          <label className="pa-field" style={{ minWidth: '150px' }}>From<input className="pa-input" type="date" value={value.from} max={value.to || max || undefined} onChange={(e) => onChange({ ...value, from: e.target.value })} /></label>
          <label className="pa-field" style={{ minWidth: '150px' }}>To<input className="pa-input" type="date" value={value.to} min={value.from || undefined} max={max || undefined} onChange={(e) => onChange({ ...value, to: e.target.value })} /></label>
        </>
      ) : null}
    </>
  );
}

// News or events for a range: what the portal loaded when that covers it, otherwise fetched for the range
export function useRanged(kind, { from, to }, data, as) {
  const loaded = data.loaded || { from: '' };
  const covered = !!from && from >= loaded.from && !(kind === 'news' && loaded.full);
  const key = `${kind}|${from}|${to}|${as || ''}`;
  const [got, setGot] = useState({ key: '', list: null, error: '' });
  useEffect(() => {
    if (covered || got.key === key) return undefined;
    let live = true;
    api(`${kind}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, { as }).then((r) => {
      if (live) setGot({ key, list: r.ok ? r.data[kind] || [] : [], error: r.ok ? '' : r.data.error || 'This period could not load. Please try again.' });
    });
    return () => { live = false; };
  }, [key, covered]); // eslint-disable-line react-hooks/exhaustive-deps
  // a client with several regions may be looking at one of them (AtlasApp's region bar)
  const keep = (list) => (list && data.inView ? list.filter(data.inView) : list);
  if (covered) return { list: data[kind], loading: false, error: '' };
  return got.key === key ? { list: keep(got.list), loading: false, error: got.error } : { list: null, loading: true, error: '' };
}
