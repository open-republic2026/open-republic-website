// Policy Atlas: policy news in the client's markets as it comes in (Toch, 20 December 2026: "I still want to see the
// news coming in on the policy areas that we are looking at"). "For you" keeps the stories on the client's topics,
// the ones that name them or a company they watch, and the ones about a matter flagged for them; "All" shows every
// story in their markets. Each story links to its source and to the policy matters it is about.
import React, { useMemo } from 'react';
import { AREAS, areaName, topicName, areasOfTopics } from '../../lib/atlas/taxonomy.js';
import { fmtDate, place, hrefFor, matterHref, AimMark, plural, PageHead } from './ui.jsx';

export function NewsItem({ item: n, org, byId, compact = false }) {
  const mine = new Set(org?.topics || []);
  const topics = (n.topics || []).filter((t) => mine.has(t)).slice(0, 2);
  const area = !topics.length ? areasOfTopics(n.topics)[0] : '';
  const matters = compact || !byId ? [] : (n.matters || []).map((id) => byId[id]).filter(Boolean);
  return (
    <article className="pa-news">
      <span className="pa-news-d">{fmtDate(n.date)}</span>
      <div style={{ minWidth: 0 }}>
        {n.aimed ? <div style={{ marginBottom: '6px' }}><span className="pa-tag pa-tag-aim"><AimMark size={13} />{n.aimed === 'you' ? 'Names you' : org?.association ? 'Names a member' : 'Names a company you watch'}</span></div> : null}
        <h3 className="pa-news-t"><a href={n.url} target="_blank" rel="noopener noreferrer">{n.title}<span className="pa-sr"> (opens in a new tab)</span></a></h3>
        <p className="pa-row-m">{[place(n.jurisdiction), n.publisher].filter(Boolean).join(' · ')}</p>
        {n.summary && !compact ? <p className="pa-news-s">{n.summary}</p> : null}
        <div className="pa-row-c">
          {topics.map((t) => <span key={t} className="pa-chip pa-chip-flag" title="One of your topics">{topicName(t)}</span>)}
          {area ? <span className="pa-chip">{areaName(area)}</span> : null}
          {(n.reasons || []).some((r) => r.kind === 'matter') && !topics.length ? <span className="pa-chip pa-chip-flag">On a matter flagged for you</span> : null}
        </div>
        {matters.length ? (
          <p style={{ margin: '8px 0 0', fontSize: '14px' }}><span className="pa-muted">Policy matter: </span>
            {matters.map((m, i) => <React.Fragment key={m._id}>{i ? ', ' : ''}<a href={matterHref(m.slug)}>{m.title}</a></React.Fragment>)}
          </p>
        ) : null}
      </div>
    </article>
  );
}

export default function News({ data, index, route }) {
  const p = route.params;
  const org = data.org;
  const f = { show: p.get('show') || (org ? 'for-you' : 'all'), country: p.get('country') || '', area: p.get('area') || '', q: p.get('q') || '' };
  const set = (k, v) => {
    const next = { ...f, [k]: v };
    window.history.replaceState(null, '', hrefFor('/news', { ...next, show: next.show === (org ? 'for-you' : 'all') ? '' : next.show }));
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  };
  const all = data.news;
  const places = useMemo(() => [...new Set(all.map((n) => n.jurisdiction))].sort((a, b) => place(a).localeCompare(place(b))), [all]);
  const forYou = all.filter((n) => n.forYou).length;
  const list = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    return all.filter((n) => (f.show !== 'for-you' || n.forYou) && (!f.country || n.jurisdiction === f.country)
      && (!f.area || areasOfTopics(n.topics).includes(f.area))
      && (!q || [n.title, n.summary, n.publisher, ...(n.mentions || [])].join(' ').toLowerCase().includes(q)));
  }, [all, f.show, f.country, f.area, f.q]);

  // group by month, newest first
  const months = [];
  list.forEach((n) => {
    const k = n.date.slice(0, 7);
    if (!months.length || months[months.length - 1][0] !== k) months.push([k, []]);
    months[months.length - 1][1].push(n);
  });
  const monthName = (k) => fmtDate(k + '-00').replace(/^0 /, '');

  return (
    <div className="pa-stack">
      <PageHead kicker="News" title={org ? 'Policy news in your markets' : 'Policy news in every market we track'}
        lead="Stories from central banks, regulators, ministries, courts and the press, as Policy Atlas finds them. Each one links to its source and to the policy matters it moves." />
      <div className="pa-card" style={{ padding: '18px 22px', display: 'flex', flexWrap: 'wrap', gap: '12px 20px', alignItems: 'end' }}>
        {org ? (
          <div className="pa-seg" role="group" aria-label="Show">
            <button type="button" aria-pressed={f.show === 'for-you'} onClick={() => set('show', 'for-you')}>For you ({forYou})</button>
            <button type="button" aria-pressed={f.show === 'all'} onClick={() => set('show', 'all')}>All in your markets ({all.length})</button>
          </div>
        ) : null}
        <label className="pa-field" style={{ minWidth: '180px' }}>Country or region
          <select className="pa-select" value={f.country} onChange={(e) => set('country', e.target.value)}><option value="">All</option>{places.map((c) => <option key={c} value={c}>{place(c)}</option>)}</select>
        </label>
        <label className="pa-field" style={{ minWidth: '220px' }}>Policy area
          <select className="pa-select" value={f.area} onChange={(e) => set('area', e.target.value)}><option value="">All</option>{AREAS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        </label>
        <label className="pa-field" style={{ flex: '1 1 220px' }}>Search
          <input className="pa-input" type="search" value={f.q} placeholder="Headline, source or company" onChange={(e) => set('q', e.target.value)} />
        </label>
      </div>
      <section className="pa-card" aria-labelledby="pa-ncount">
        <div className="pa-card-h"><h2 id="pa-ncount" className="pa-h2" aria-live="polite">{plural(list.length, 'story', 'stories')}</h2><span className="pa-muted" style={{ fontSize: '14px' }}>The last 12 months</span></div>
        {list.length ? months.map(([k, items]) => (
          <div key={k}>
            <h3 className="pa-month">{monthName(k)}</h3>
            <ul className="pa-rows">{items.map((n) => <li key={n._id}><NewsItem item={n} org={org} byId={index.byId} /></li>)}</ul>
          </div>
        )) : <p className="pa-empty">{f.show === 'for-you' && all.length ? 'No stories match your topics yet. See all the news in your markets, or add topics in Settings.' : 'No stories match. New stories appear here as Policy Atlas finds them.'}</p>}
      </section>
    </div>
  );
}
