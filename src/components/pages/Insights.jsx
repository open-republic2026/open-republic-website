// The News and insights page (/insights/). Rebuilt on 26 December 2026 (Toch): the OpenAI Foundation's news page (white,
// one line per item, the date beside a large title) with the Rockefeller Foundation's filters (search, type, topic,
// region). No specialist filter: Toch, same day, "There's no need for that".
import React, { useEffect, useState } from 'react';
import NewsRows from '../news/NewsRows.jsx';
import SubscribeButton from '../SubscribeButton.jsx';
import { PRACTICES } from '../../lib/taxonomy.js';
import { REGIONS } from '../../lib/countries.js';

const TYPES = ['Newsletters', 'Research', 'News', 'Blog', 'Podcasts', 'Events', 'Media mentions'];
// Filters can arrive in the address, for example /insights/?type=research; these short names are used by links on the site
const TYPE_NAMES = { newsletter: 'Newsletters', newsletters: 'Newsletters', research: 'Research', news: 'News', blog: 'Blog', blogs: 'Blog', podcast: 'Podcasts', podcasts: 'Podcasts', event: 'Events', events: 'Events', media: 'Media mentions', mentions: 'Media mentions', 'media mentions': 'Media mentions' };
const NO_FILTERS = { q: '', type: '', practice: '', country: '' };
const PAGE = 20;

const byNewest = (a, b) => (!a.date ? 1 : !b.date ? -1 : b.date.localeCompare(a.date));

function matches(it, f) {
  if (f.type && it.filter !== f.type) return false;
  if (f.practice && it.practice !== f.practice) return false;
  if (f.country && !it.countries.includes(f.country)) return false;
  const words = f.q.trim().toLowerCase();
  if (!words) return true;
  return [it.title, it.summary, it.kicker, it.peopleNames, it.practiceLabel, it.countries.join(' ')].join(' ').toLowerCase().includes(words);
}

function Select({ id, label, all, value, options, onChange }) {
  return (
    <div className="nw-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{all}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export default function Insights({ insights = [], media = [], heading, intro }) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [limit, setLimit] = useState(PAGE);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    const u = new URLSearchParams(window.location.search);
    const type = u.get('type') || '';
    setFilters({ q: u.get('q') || '', type: TYPE_NAMES[type.toLowerCase()] || '', practice: u.get('practice') || '', country: u.get('country') || '' });
    // The link in the newsletter confirmation email comes back here (netlify/lib/brevo.mjs)
    if (u.get('subscribed')) setConfirmed(true);
  }, []);

  // The address keeps the filters, so coming back from an article shows the same list
  const change = (next) => {
    const f = { ...filters, ...next };
    setFilters(f);
    setLimit(PAGE);
    const u = new URL(window.location.href);
    Object.keys(NO_FILTERS).forEach((k) => (f[k] ? u.searchParams.set(k, f[k]) : u.searchParams.delete(k)));
    window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash);
  };

  const items = [...insights, ...media].sort(byNewest);
  const found = items.filter((it) => matches(it, filters));
  const active = Object.values(filters).some(Boolean);

  const types = TYPES.filter((t) => items.some((it) => it.filter === t)).map((t) => ({ value: t, label: t }));
  const topics = PRACTICES.filter((p) => items.some((it) => it.practice === p.key)).map((p) => ({ value: p.key, label: p.title }));
  const used = [...new Set(items.flatMap((it) => it.countries))];
  const places = [...used.filter((c) => !REGIONS.includes(c)).sort((a, b) => a.localeCompare(b)), ...REGIONS.filter((r) => used.includes(r))].map((c) => ({ value: c, label: c }));

  return (
    <div className="nw">
      <div className="nw-wrap">
        <header className="nw-top">
          <h1>{heading}</h1>
          {intro && <p>{intro}</p>}
        </header>

        {confirmed && (
          <div role="status" className="nw-note">
            <p><strong>Your subscription is confirmed</strong></p>
            <p>Thank you. Your newsletters will reach you by email, and every email has links to change your newsletters or unsubscribe.</p>
          </div>
        )}

        <section id="insights-list" aria-label="News and insights">
          <div role="search" aria-label="Filter news and insights" className="nw-filters">
            <div className="nw-field nw-field-q">
              <label htmlFor="in-q">Search</label>
              <input id="in-q" type="search" placeholder="Search all news and insights" value={filters.q} onChange={(e) => change({ q: e.target.value })} />
            </div>
            {types.length > 0 && <Select id="in-type" label="Type" all="All types" value={filters.type} options={types} onChange={(type) => change({ type })} />}
            {topics.length > 0 && <Select id="in-practice" label="Topic" all="All topics" value={filters.practice} options={topics} onChange={(practice) => change({ practice })} />}
            {places.length > 0 && <Select id="in-country" label="Country or region" all="All countries and regions" value={filters.country} options={places} onChange={(country) => change({ country })} />}
          </div>

          <div className="nw-found">
            <p aria-live="polite">{active ? (found.length === 1 ? '1 item' : `${found.length} items`) : ''}</p>
            {active && <button type="button" onClick={() => change(NO_FILTERS)}>Clear all filters</button>}
          </div>

          {found.length > 0
            ? <NewsRows items={found.slice(0, limit)} />
            : <p className="nw-none">{active ? 'Nothing matches these filters yet.' : 'Our first news and insights will be here soon.'}</p>}

          {found.length > limit && <button type="button" className="nw-btn nw-more" onClick={() => setLimit(limit + PAGE)}>Show more</button>}
        </section>

        <section id="newsletters" className="nw-signup">
          <h2>Get our newsletters</h2>
          <div>
            <p>One from each of our practices, by email from Monday to Thursday: Moving Money, Identity This Week, Digital Citizen and Open Economy.</p>
            <div className="nw-actions">
              <SubscribeButton label="Subscribe" source="insights" variant="outline" />
              <a href="/insights/newsletters/" className="nw-link">See our newsletters and every past edition</a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
