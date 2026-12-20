// Policy Atlas: events policymakers attend in the client's markets (Toch, 20 December 2026: "relevant events that
// policymakers would likely attend in the spaces that the client is focused on"). Coming up, or past events over the
// period the client chooses (no fixed four months). Each event says who usually attends, how to take part and links to
// its page.
import React, { useMemo } from 'react';
import { formatName, topicName } from '../../lib/atlas/taxonomy.js';
import { fmtDate, place, hrefFor, plural, PageHead, RangePicker, readRange, keepRange, rangeDates, rangeLabel, useRanged, RANGES } from './ui.jsx';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function dateRange(start, end) {
  if (!end || end === start) return fmtDate(start);
  const [y1, m1, d1] = start.split('-').map(Number);
  const [y2, m2, d2] = end.split('-').map(Number);
  if (y1 === y2 && m1 === m2) return `${d1}–${d2} ${MONTHS[m1 - 1]} ${y1}`;
  if (y1 === y2) return `${d1} ${MONTHS[m1 - 1]} – ${d2} ${MONTHS[m2 - 1]} ${y1}`;
  return `${fmtDate(start)} – ${fmtDate(end)}`;
}

export function EventItem({ item: e, org, compact = false }) {
  const mine = new Set(org?.topics || []);
  const topics = (e.topics || []).filter((t) => mine.has(t)).slice(0, 3);
  const [y, m, d] = e.start.split('-');
  return (
    <article className="pa-event">
      <div className="pa-event-date" aria-hidden="true"><span>{MONTHS[Number(m) - 1]}</span><strong>{Number(d)}</strong><span>{y}</span></div>
      <div style={{ minWidth: 0 }}>
        <h3 className="pa-news-t">{e.url ? <a href={e.url} target="_blank" rel="noopener noreferrer">{e.title}<span className="pa-sr"> (opens in a new tab)</span></a> : e.title}</h3>
        <p className="pa-row-m">{[dateRange(e.start, e.end), [e.city, e.country ? place(e.country) : ''].filter(Boolean).join(', '), formatName(e.format), e.organiser].filter(Boolean).join(' · ')}</p>
        {!compact && e.policymakers ? <p className="pa-news-s"><strong style={{ color: '#092847' }}>Policymakers: </strong>{e.policymakers}</p> : null}
        {!compact && e.summary ? <p className="pa-news-s">{e.summary}</p> : null}
        <div className="pa-row-c">
          {topics.map((t) => <span key={t} className="pa-chip pa-chip-flag" title="One of your topics">{topicName(t)}</span>)}
          {!compact && e.registration ? <span className="pa-chip">{e.registration}</span> : null}
        </div>
      </div>
    </article>
  );
}

export default function Events({ data, route, as }) {
  const org = data.org;
  const p = route.params;
  const r = readRange(p, 'events', '180');
  const f = { when: p.get('when') || 'upcoming', mine: p.get('mine') !== '0', ...r };
  const setMany = (patch) => {
    const next = { ...f, ...patch };
    if ('range' in patch) keepRange('events', { range: next.range, from: next.from, to: next.to });
    window.history.replaceState(null, '', hrefFor('/events', { when: next.when === 'upcoming' ? '' : next.when, mine: next.mine ? '' : '0',
      range: next.when === 'past' && next.range !== '180' ? next.range : '', from: next.when === 'past' ? next.from : '', to: next.when === 'past' ? next.to : '' }));
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  };
  const set = (k, v) => setMany({ [k]: v });
  const today = data.today;
  const past = f.when === 'past';
  const { from, to } = past ? rangeDates(r, today) : { from: today, to: '' };
  const got = useRanged('events', { from, to }, data, as);
  const list = useMemo(() => {
    const out = (got.list || []).filter((e) => (!org || !f.mine || e.forYou)
      && (past ? (e.end || e.start) < today && (!from || (e.end || e.start) >= from) && (!to || e.start <= to) : (e.end || e.start) >= today));
    return past ? out.slice().reverse() : out;
  }, [got.list, f.mine, org, today, past, from, to]);

  return (
    <div className="pa-stack">
      <PageHead kicker="Events" title={org ? 'Where policymakers meet, in your markets' : 'Events policymakers attend'}
        lead="Conferences, regulators' forums and consultation meetings where central banks, regulators and ministries from your markets speak or attend. Policy Atlas adds them as they are announced." />
      <div className="pa-card" style={{ padding: '14px 22px', display: 'flex', flexWrap: 'wrap', gap: '10px 24px', alignItems: 'center' }}>
        <div className="pa-seg" role="group" aria-label="When">
          <button type="button" aria-pressed={f.when === 'upcoming'} onClick={() => set('when', 'upcoming')}>Coming up</button>
          <button type="button" aria-pressed={f.when === 'past'} onClick={() => set('when', 'past')}>Past events</button>
        </div>
        {past ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 16px', alignItems: 'end' }}><RangePicker value={r} today={today} max={today} options={RANGES} onChange={(v) => setMany(v)} /></div> : null}
        {org ? <label className="pa-check"><input type="checkbox" checked={f.mine} onChange={(e) => set('mine', e.target.checked)} /> Only events on my topics</label> : null}
      </div>
      <section className="pa-card" aria-labelledby="pa-ecount">
        <div className="pa-card-h"><h2 id="pa-ecount" className="pa-h2" aria-live="polite">{got.loading ? 'Loading…' : plural(list.length, 'event', 'events')}</h2>{past ? <span className="pa-muted" style={{ fontSize: '14px' }}>{rangeLabel(r, today)}</span> : null}</div>
        {got.error ? <p className="pa-note pa-note-warn" role="alert">{got.error}</p> : null}
        {got.loading ? null : list.length ? <ul className="pa-rows">{list.map((e) => <li key={e._id}><EventItem item={e} org={org} /></li>)}</ul>
          : <p className="pa-empty">{past ? 'No past events in this period. Choose a longer period to see more.' : 'No events announced yet in your markets on your topics. Untick "Only events on my topics" to see the rest.'}</p>}
      </section>
    </div>
  );
}
