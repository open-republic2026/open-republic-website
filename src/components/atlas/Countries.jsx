// Policy Atlas by country: a map of Africa in the brand's slanted marks (the same grid as the homepage footprint map)
// with each market shaded by how many live policy matters it has, and a list of every country and regional body with counts.
import React, { useMemo, useState } from 'react';
import { GRID, LAND, DOTS } from '../../lib/atlas/africa-grid.js';
import { isBloc } from '../../lib/atlas/taxonomy.js';
import { place, fmtDate, hrefFor, recordHref, todayISO, Arrow, NAVY, SKY, RECORD_SINCE } from './ui.jsx';

const S = 12;
const SHADES = [['#B9DCF0', '1 matter'], ['#5BB4E2', '2 to 3'], [SKY, '4 to 6'], [NAVY, '7 or more']];
const shade = (n) => (n >= 7 ? NAVY : n >= 4 ? SKY : n >= 2 ? '#5BB4E2' : '#B9DCF0');
const BASE = '#DCE4EC';
const FOLLOWED = '#9FB3C6';

function useCounts(data) {
  return useMemo(() => {
    const today = todayISO();
    const by = {};
    data.matters.forEach((i) => {
      const c = (by[i.jurisdiction] = by[i.jurisdiction] || { code: i.jurisdiction, live: 0, open: 0, flagged: 0, updated: '' });
      if (i.stage !== 'withdrawn') c.live += 1;
      if (i.stage === 'consultation' && i.commentDeadline && i.commentDeadline >= today) c.open += 1;
      if (i.flagged) c.flagged += 1;
      if (String(i.updated) > c.updated) c.updated = String(i.updated);
    });
    const followed = new Set(data.org ? [...data.org.countries, ...data.org.blocs] : Object.keys(by));
    return { by, followed };
  }, [data]);
}

export function AfricaMap({ data, compact = false }) {
  const { by, followed } = useCounts(data);
  const [tip, setTip] = useState(null);
  const geo = useMemo(() => {
    const r0 = GRID.rows[0] - 1, c0 = GRID.cols[0] - 1;
    const rows = GRID.rows[1] - r0 + 2, cols = GRID.cols[1] - c0 + 2;
    const tick = (r, c) => `M${((c - c0) * S + 3.4).toFixed(1)} ${((r - r0) * S + 4.58).toFixed(2)}l5.2-3.03v5.92l-5.2 2.98z`;
    const shapes = Object.entries(LAND).map(([code, runs]) => {
      let d = '', sx = 0, sy = 0, k = 0;
      runs.forEach(([r, a, b]) => { for (let c = a; c <= b; c++) { d += tick(r, c); sx += c; sy += r; k++; } });
      return { code, d, x: (sx / k - c0 + 0.5) * S, y: (sy / k - r0 + 0.5) * S };
    });
    Object.entries(DOTS).forEach(([code, [lat, lon]]) => {
      const r = Math.round((GRID.latTop - lat) / GRID.step - 0.5), c = Math.round((lon - GRID.lon0) / GRID.step - 0.5);
      shapes.push({ code, d: tick(r, c), x: (c - c0 + 0.5) * S, y: (r - r0 + 0.5) * S });
    });
    return { W: cols * S, H: rows * S, shapes };
  }, []);

  const go = (code) => { window.location.hash = recordHref(code); };
  const labelOf = (code) => {
    const c = by[code];
    return `${place(code)}: ${c ? `${c.live} live ${c.live === 1 ? 'matter' : 'matters'}${c.open ? `, ${c.open} open for comment` : ''}` : (followed.has(code) ? 'no matters yet' : 'not in your markets')}`;
  };
  const active = geo.shapes.filter((s) => followed.has(s.code) || by[s.code]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ position: 'relative' }}>
        <svg className="pa-map" viewBox={`0 0 ${geo.W} ${geo.H}`} role="img" aria-label={`Map of Africa showing ${active.length} markets with their number of live policy matters`}>
          {geo.shapes.filter((s) => !active.includes(s)).map((s) => <path key={s.code} d={s.d} fill={BASE} />)}
          {active.map((s) => {
            const n = by[s.code]?.live || 0;
            return (
              <g key={s.code} data-c={s.code} tabIndex={compact ? -1 : 0} role={compact ? undefined : 'link'} aria-label={compact ? undefined : labelOf(s.code)}
                onClick={() => go(s.code)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(s.code); } }}
                onMouseEnter={() => setTip(s)} onMouseLeave={() => setTip(null)} onFocus={() => setTip(s)} onBlur={() => setTip(null)}>
                <path d={s.d} fill={n ? shade(n) : FOLLOWED} />
                {n && !compact ? <text x={s.x} y={s.y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill={NAVY} stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" paintOrder="stroke" style={{ pointerEvents: 'none', fontFamily: 'Montserrat, sans-serif' }}>{n}</text> : null}
              </g>
            );
          })}
        </svg>
        {tip ? <div className="pa-tip" style={{ left: `${(tip.x / geo.W) * 100}%`, top: `${(tip.y / geo.H) * 100}%` }}>{labelOf(tip.code)}</div> : null}
      </div>
      <div className="pa-legend" aria-hidden="true">
        {SHADES.map(([c, t]) => <span key={t}><i style={{ background: c }}></i>{t}</span>)}
        {data.org ? <span><i style={{ background: FOLLOWED }}></i>No matters yet</span> : null}
      </div>
    </div>
  );
}

export default function Countries({ data }) {
  const { by, followed } = useCounts(data);
  const rows = useMemo(() => {
    const codes = new Set([...followed, ...Object.keys(by)]);
    return [...codes].map((code) => by[code] || { code, live: 0, open: 0, flagged: 0, updated: '' })
      .sort((a, b) => (isBloc(b.code) - isBloc(a.code)) || (b.live - a.live) || place(a.code).localeCompare(place(b.code)));
  }, [by, followed]);
  const blocs = rows.filter((r) => isBloc(r.code));
  const countries = rows.filter((r) => !isBloc(r.code));
  const outside = countries.filter((r) => !LAND[r.code] && !DOTS[r.code] && r.live);

  const Table = ({ items, caption }) => (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14.5px' }}>
      <caption className="pa-sr">{caption}</caption>
      <thead>
        <tr style={{ textAlign: 'left', color: '#4F5B66', fontSize: '12.5px', textTransform: 'uppercase', letterSpacing: '.08em' }}>
          <th scope="col" style={{ padding: '10px 22px', fontWeight: 700 }}>{caption}</th>
          <th scope="col" style={{ padding: '10px 8px', fontWeight: 700, textAlign: 'right' }}>Live</th>
          <th scope="col" style={{ padding: '10px 8px', fontWeight: 700, textAlign: 'right' }}>Open</th>
          <th scope="col" style={{ padding: '10px 22px 10px 8px', fontWeight: 700, textAlign: 'right' }}>Updated</th>
        </tr>
      </thead>
      <tbody>
        {items.map((r) => (
          <tr key={r.code} style={{ borderTop: '1px solid #D5DDE5' }}>
            <th scope="row" style={{ padding: '12px 22px', textAlign: 'left', fontWeight: 600 }}>
              {r.live ? <a href={recordHref(r.code)} style={{ color: '#092847' }}>{place(r.code)}</a> : <span style={{ color: '#4F5B66' }}>{place(r.code)}</span>}
            </th>
            <td style={{ padding: '12px 8px', textAlign: 'right', fontWeight: 700, color: '#092847', fontVariantNumeric: 'tabular-nums' }}>{r.live || '·'}</td>
            <td style={{ padding: '12px 8px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{r.open || '·'}</td>
            <td style={{ padding: '12px 22px 12px 8px', textAlign: 'right', color: '#4F5B66', whiteSpace: 'nowrap' }}>{r.updated ? fmtDate(r.updated) : '·'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div className="pa-stack">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <p className="pa-kicker">Countries</p>
        <h1 className="pa-h1">{data.org ? 'Your markets' : 'Every market we track'}</h1>
        <p className="pa-lead">Choose a country to see everything tracked there since {RECORD_SINCE}. Matters from regional bodies, such as the East African Community, COMESA or the BCEAO, are listed under Regional bodies.</p>
      </div>
      <div className="pa-split">
        <section className="pa-card" aria-label="Map">
          <div className="pa-card-b"><AfricaMap data={data} /></div>
          {outside.length ? <p className="pa-muted" style={{ margin: 0, padding: '0 22px 18px', fontSize: '14px' }}>Outside Africa: {outside.map((r) => <a key={r.code} href={hrefFor('/matters', { country: r.code })} style={{ marginRight: '10px' }}>{place(r.code)} ({r.live})</a>)}</p> : null}
        </section>
        <div className="pa-stack">
          {blocs.length ? <section className="pa-card"><Table items={blocs} caption="Regional bodies" /></section> : null}
          <section className="pa-card"><Table items={countries} caption="Countries" /></section>
          <a href="#/matters" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#092847', textDecoration: 'none' }}>See every policy matter <Arrow /></a>
        </div>
      </div>
    </div>
  );
}
