// The Experience page (/experience/). Rebuilt on 26 December 2026 in the style of News and insights (Toch: "I'm certain
// that I want to follow the style of the insights page"): white, one line per project, filters above the list.
import React, { useEffect } from 'react';
import ProjectRows from '../experience/ProjectRows.jsx';
import { useListFilters, SearchField, SelectField } from '../ListFilters.jsx';
import { PRACTICES, WORKSTREAMS } from '../../lib/taxonomy.js';
import { REGIONS } from '../../lib/countries.js';

const NO_FILTERS = { q: '', practice: '', ws: '', country: '' };

function matches(p, f) {
  if (f.practice && p.practice !== f.practice) return false;
  if (f.ws && !p.workstreams.includes(f.ws)) return false;
  if (f.country && !p.countries.includes(f.country)) return false;
  return p.words.includes(f.q.trim().toLowerCase());
}

export default function Experience({ projects = [] }) {
  const { filters, change, limit, showMore, active, clear } = useListFilters(NO_FILTERS);

  // Older links opened a project with /experience/#project-<name>
  useEffect(() => {
    const old = window.location.hash.match(/^#project-([a-z0-9-]+)$/);
    if (old && projects.some((p) => p.slug === old[1])) window.location.replace(`/experience/${old[1]}/`);
  }, []);

  const found = projects.filter((p) => matches(p, filters));

  const practices = PRACTICES.filter((x) => projects.some((p) => p.practice === x.key)).map((x) => ({ value: x.key, label: x.title }));
  const workstreams = WORKSTREAMS.map((w) => ({ value: w, label: w }));
  const used = [...new Set(projects.flatMap((p) => p.countries))];
  const places = [...used.filter((c) => !REGIONS.includes(c)).sort((a, b) => a.localeCompare(b)), ...REGIONS.filter((r) => used.includes(r))].map((c) => ({ value: c, label: c }));

  return (
    <div className="nw">
      <div className="nw-wrap">
        <header className="nw-top">
          <h1>Our work across emerging markets</h1>
          <p>This page shows Open Republic's own engagements and work our specialists led or delivered in previous roles.</p>
        </header>

        <section aria-label="Experience">
          <div role="search" aria-label="Filter our experience" className="nw-filters is-four">
            <SearchField id="pj-q" placeholder="Client, country, topic or person" value={filters.q} onChange={(q) => change({ q })} />
            <SelectField id="pj-practice" label="Practice" all="All practices" value={filters.practice} options={practices} onChange={(practice) => change({ practice })} />
            <SelectField id="pj-ws" label="Workstream" all="All workstreams" value={filters.ws} options={workstreams} onChange={(ws) => change({ ws })} />
            <SelectField id="pj-country" label="Country or region" all="All countries and regions" value={filters.country} options={places} onChange={(country) => change({ country })} />
          </div>

          <div className="nw-found">
            <p aria-live="polite">{found.length === 1 ? '1 entry' : `${found.length} entries`}</p>
            {active && <button type="button" onClick={clear}>Clear all filters</button>}
          </div>

          {found.length > 0
            ? <ProjectRows projects={found.slice(0, limit)} />
            : <p className="nw-none">Nothing matches these filters yet.</p>}

          {found.length > limit && <button type="button" className="nw-btn nw-more" onClick={showMore}>Show more</button>}
        </section>

        <section className="nw-signup">
          <h2>Working on something similar?</h2>
          <div><a href="/contact/" className="nw-btn is-solid">Talk to us</a></div>
        </section>
      </div>
    </div>
  );
}
