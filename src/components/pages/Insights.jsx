// The News and insights page (/insights/). Rebuilt on 26 December 2026 (Toch): the OpenAI Foundation's news page (white,
// one line per item, the date beside a large title) with the Rockefeller Foundation's filters (search, type, topic,
// region). A staff filter since 29 December 2026 (Toch: "just the way we have it in project experience"), which replaced
// the earlier choice to have none. A profile's "See all insights" opens /insights/?staff=<slug>.
import React, { useEffect, useState } from 'react';
import NewsRows from '../news/NewsRows.jsx';
import SubscribeButton from '../SubscribeButton.jsx';
import { useListFilters, Pager, SearchField, SelectField } from '../ListFilters.jsx';
import { PRACTICES } from '../../lib/taxonomy.js';
import { REGIONS } from '../../lib/countries.js';

const TYPES = ['Newsletters', 'Research', 'News', 'Blog', 'Podcasts', 'Events', 'Media mentions'];
// Filters can arrive in the address, for example /insights/?type=research; these short names are used by links on the site
const TYPE_NAMES = { newsletter: 'Newsletters', newsletters: 'Newsletters', research: 'Research', news: 'News', blog: 'Blog', blogs: 'Blog', podcast: 'Podcasts', podcasts: 'Podcasts', event: 'Events', events: 'Events', media: 'Media mentions', mentions: 'Media mentions', 'media mentions': 'Media mentions' };
const NO_FILTERS = { q: '', type: '', practice: '', country: '', staff: '' };

const byNewest = (a, b) => (!a.date ? 1 : !b.date ? -1 : b.date.localeCompare(a.date));

function matches(it, f) {
  if (f.type && it.filter !== f.type) return false;
  if (f.practice && it.practice !== f.practice) return false;
  if (f.country && !it.countries.includes(f.country)) return false;
  if (f.staff && !it.people.some((p) => p.slug === f.staff)) return false;
  const words = f.q.trim().toLowerCase();
  if (!words) return true;
  return [it.title, it.summary, it.kicker, it.peopleNames, it.practiceLabel, it.countries.join(' ')].join(' ').toLowerCase().includes(words);
}

// staff: [{ value: slug, label: name }], everyone with something published
export default function Insights({ insights = [], media = [], staff = [], heading, intro }) {
  const { filters, change, clear, active, pageOf, listRef } = useListFilters(NO_FILTERS, (f) => ({ ...f, type: TYPE_NAMES[f.type.toLowerCase()] || '' }));
  const [confirmed, setConfirmed] = useState(false);

  // The link in the newsletter confirmation email comes back here (netlify/lib/brevo.mjs)
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('subscribed')) setConfirmed(true);
  }, []);

  const items = [...insights, ...media].sort(byNewest);
  const found = items.filter((it) => matches(it, filters));
  const page = pageOf(found);

  const types = TYPES.filter((t) => items.some((it) => it.filter === t)).map((t) => ({ value: t, label: t }));
  const topics = PRACTICES.filter((p) => items.some((it) => it.practice === p.key)).map((p) => ({ value: p.key, label: p.title }));
  const used = [...new Set(items.flatMap((it) => it.countries))];
  const places = [...used.filter((c) => !REGIONS.includes(c)).sort((a, b) => a.localeCompare(b)), ...REGIONS.filter((r) => used.includes(r))].map((c) => ({ value: c, label: c }));

  // With the country filter there are five fields, so the search stands on its own row as on the Experience page
  const layout = 1 + [types, topics, places, staff].filter((x) => x.length > 0).length > 4 ? 'is-five' : 'is-four';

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

        <section ref={listRef} tabIndex={-1} id="insights-list" aria-label="News and insights" className="nw-list">
          <div role="search" aria-label="Filter news and insights" className={`nw-filters ${layout}`}>
            <SearchField id="in-q" placeholder="Search all news and insights" value={filters.q} onChange={(q) => change({ q })} />
            {types.length > 0 && <SelectField id="in-type" label="Type" all="All types" value={filters.type} options={types} onChange={(type) => change({ type })} />}
            {topics.length > 0 && <SelectField id="in-practice" label="Topic" all="All topics" value={filters.practice} options={topics} onChange={(practice) => change({ practice })} />}
            {places.length > 0 && <SelectField id="in-country" label="Country or region" all="All countries and regions" value={filters.country} options={places} onChange={(country) => change({ country })} />}
            {staff.length > 0 && <SelectField id="in-staff" label="Staff" all="All staff" value={filters.staff} options={staff} onChange={(staff) => change({ staff })} />}
          </div>

          <div className="nw-found">
            <p aria-live="polite">{active ? (found.length === 1 ? '1 item' : `${found.length} items`) : ''}</p>
            {active && <button type="button" onClick={clear}>Clear all filters</button>}
          </div>

          {found.length > 0
            ? <NewsRows items={page.items} />
            : <p className="nw-none">{active ? 'Nothing matches these filters yet.' : 'Our first news and insights will be here soon.'}</p>}

          <Pager {...page.pager} />
        </section>

        <section id="newsletters" className="nw-signup">
          <h2>Get our newsletters</h2>
          <div>
            <p>Four weekly newsletters from our practices, by email from Monday to Thursday: Moving Money, Identity This Week, Digital Citizen and Open Economy.</p>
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
