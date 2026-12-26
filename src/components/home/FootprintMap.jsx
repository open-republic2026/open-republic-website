// The map beside "Six hubs, one global team": pointing at a country or a hub, or tapping it, names it.
import React, { useMemo, useState } from 'react';
import { footprint } from '../../lib/footprint.js';

export default function FootprintMap({ map = {} }) {
  const fp = useMemo(() => footprint(map), [map]);
  const [spot, setSpot] = useState('');
  const [listOpen, setListOpen] = useState(false);
  const clear = () => setSpot('');

  const country = spot.startsWith('c:') ? fp.countries.find((c) => c.name === spot.slice(2)) : null;
  const hub = spot.startsWith('h:') ? fp.pins.find((h) => h.city === spot.slice(2)) : null;
  let tip = null;
  if (country) {
    const here = fp.pins.filter((h) => h.country === country.name).map((h) => h.city);
    const lines = here.length ? [(here.length > 1 ? 'Hubs: ' : 'Hub: ') + here.join(' and ')] : [];
    tip = { title: country.name, lines: [...lines, 'Our specialists have worked here'], x: country.x, y: country.y, gap: 14 };
  } else if (hub) {
    const the = /^(United |Democratic |Central African |Gambia)/.test(hub.country) ? 'the ' : '';
    const lines = ['Our hub in ' + the + hub.country];
    if (hub.people.length) lines.push('Based here: ' + hub.people.join(', '));
    tip = { title: hub.city, lines, x: hub.x, y: hub.y, gap: 22 };
  }
  const lit = country ? country.name : hub ? hub.country : '';
  const px = tip ? (tip.x / fp.W) * 100 : 0;
  const py = tip ? (tip.y / fp.H) * 100 : 0;
  const shift = `translate(${px < 24 ? '-14%' : px > 76 ? '-86%' : '-50%'}, ${py < 30 ? `${tip ? tip.gap : 0}px` : `calc(-100% - ${tip ? tip.gap : 0}px)`})`;
  const on = (key) => ({ onMouseEnter: () => setSpot(key), onMouseLeave: clear, onClick: () => setSpot(key) });

  return (
    <figure className="hm-map">
      <div>
        <svg viewBox={`0 0 ${fp.W} ${fp.H}`} role="img" aria-label={`Map of the ${fp.countries.length} countries where our specialists have worked, with markers on our ${fp.word.toLowerCase()} hubs in ${fp.cityList}.`}>
          <rect width={fp.W} height={fp.H} fill="transparent" onClick={clear} />
          <path d={fp.base} fill="#DCE4EB" style={{ pointerEvents: 'none' }} />
          {fp.countries.map((c) => (
            <g key={c.name} {...on('c:' + c.name)}>
              <path d={c.hit} fill="transparent" />
              <path d={c.d} fill={lit === c.name ? '#092847' : '#1A97D4'} />
            </g>
          ))}
          {fp.pins.map((h) => (
            <g key={h.city} {...on('h:' + h.city)}>
              <circle cx={h.x} cy={h.y} r={hub === h ? 19 : 16} fill="#ffffff" fillOpacity="0.85" stroke="#092847" strokeWidth="2" />
              <circle cx={h.x} cy={h.y} r="8" fill="#092847" />
            </g>
          ))}
        </svg>
        {tip && (
          <div className="hm-tip" style={{ left: `${px.toFixed(2)}%`, top: `${py.toFixed(2)}%`, transform: shift }}>
            <p>{tip.title}</p>
            {tip.lines.map((t) => <p key={t}>{t}</p>)}
          </div>
        )}
      </div>
      <figcaption>
        <p className="hm-key">
          <span><svg width="9" height="15" viewBox="0 0 14 24" aria-hidden="true"><path d="M0 8.1L14 0V15.9L0 24Z" fill="#1A97D4" /></svg>{'Where we have worked: '}{fp.countries.length}{' countries'}</span>
          <span><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#ffffff" stroke="#092847" strokeWidth="1.2" /><circle cx="8" cy="8" r="3.6" fill="#092847" /></svg>{'Where our people are based: '}{fp.pins.length}{' hubs'}</span>
        </p>
        <button type="button" onClick={() => setListOpen(!listOpen)} aria-expanded={listOpen}>{listOpen ? 'Hide the list' : `List all ${fp.countries.length} countries`}</button>
        {listOpen && (
          <ul aria-label="Countries where we have worked">
            {fp.countries.map((c) => <li key={c.name}><button type="button" {...on('c:' + c.name)} onFocus={() => setSpot('c:' + c.name)} onBlur={clear} data-lit={lit === c.name ? '' : undefined}>{c.name}</button></li>)}
          </ul>
        )}
      </figcaption>
    </figure>
  );
}
