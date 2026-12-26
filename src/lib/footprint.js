// The homepage map: every country where our specialists have worked, drawn as small tiles on a world grid, and a marker on
// each hub. The lists come from Sanity (mapProps in content.js), so the map follows the Projects, People and Hubs entries.
import world from '../data/world-grid.json';

export function footprint({ projectCounts = {}, teamCountries = [], hubs = [], people = [] }) {
  const worked = [];
  Object.keys(projectCounts).concat(teamCountries).forEach((c) => { if (world.land[c] && worked.indexOf(c) < 0) worked.push(c); });
  worked.sort((x, y) => x.localeCompare(y));
  const S = 12, PAD = 3;
  const cellOf = (lat, lon) => [(world.latTop - lat) / world.step - 0.5, (lon - world.lon0) / world.step - 0.5];
  let r0 = 1e9, r1 = -1e9, c0 = 1e9, c1 = -1e9;
  const grow = (r, c) => { r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c); };
  worked.forEach((n) => world.land[n].forEach((run) => { grow(run[0], run[1]); grow(run[0], run[2]); }));
  hubs.forEach((h) => { const rc = cellOf(h.lat, h.lon); grow(rc[0], rc[1]); });
  if (r0 > r1) { r0 = 0; r1 = world.rows - 1; c0 = 0; c1 = world.cols - 1; }
  r0 = Math.floor(r0) - PAD; r1 = Math.ceil(r1) + PAD; c0 = Math.floor(c0) - PAD; c1 = Math.ceil(c1) + PAD;
  const ratio = 0.84;
  let rows = r1 - r0 + 1, cols = c1 - c0 + 1;
  if (rows / cols < ratio) { const add = Math.round(cols * ratio - rows); r0 -= Math.floor(add / 2); r1 += Math.ceil(add / 2); }
  else { const add = Math.round(rows / ratio - cols); c0 -= Math.floor(add / 2); c1 += Math.ceil(add / 2); }
  r0 = Math.max(0, r0); r1 = Math.min(world.rows - 1, r1);
  rows = r1 - r0 + 1; cols = c1 - c0 + 1;
  const W = cols * S, H = rows * S;
  const tick = (r, c) => 'M' + ((c - c0) * S + 3.4).toFixed(1) + ' ' + ((r - r0) * S + 4.58).toFixed(2) + 'l5.2-3.03v5.92l-5.2 2.98z';
  let base = '';
  const countries = [];
  Object.keys(world.land).forEach((n) => {
    const on = worked.indexOf(n) > -1;
    let d = '', hit = '', sx = 0, sy = 0, k = 0;
    world.land[n].forEach((run) => {
      const r = run[0];
      if (r < r0 || r > r1) return;
      const from = Math.max(run[1], c0), to = Math.min(run[2], c1);
      if (from > to) return;
      for (let c = from; c <= to; c++) { if (on) { d += tick(r, c); sx += c; sy += r; k++; } else base += tick(r, c); }
      if (on) { const w = (to - from + 1) * S; hit += 'M' + (from - c0) * S + ' ' + (r - r0) * S + 'h' + w + 'v' + S + 'h-' + w + 'z'; }
    });
    if (!on || !k) return;
    const x = (sx / k - c0 + 0.5) * S, y = (sy / k - r0 + 0.5) * S;
    if (k < 4) hit += 'M' + (x - S * 1.5) + ' ' + (y - S * 1.5) + 'h' + S * 3 + 'v' + S * 3 + 'h-' + S * 3 + 'z';
    countries.push({ name: n, d: d, hit: hit, x: x, y: y, projects: projectCounts[n] || 0 });
  });
  countries.sort((p, q) => p.name.localeCompare(q.name));
  const pins = hubs.map((h) => {
    const rc = cellOf(h.lat, h.lon);
    return { city: h.city, country: h.country, x: (rc[1] - c0) * S + S / 2, y: (rc[0] - r0) * S + S / 2,
      people: people.filter((p) => p.hub === h.city).map((p) => p.name) };
  });
  const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  const word = WORDS[hubs.length] || String(hubs.length);
  const cities = hubs.map((h) => h.city);
  const cityList = cities.length > 1 ? cities.slice(0, -1).join(', ') + ' and ' + cities[cities.length - 1] : cities.join('');
  return { W, H, base, countries, pins, word, cityList };
}
