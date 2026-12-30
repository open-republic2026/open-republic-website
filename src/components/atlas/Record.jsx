// Policy Atlas: the record of one country or regional body. Toch, 30 December 2026: "track the 54 African countries from
// way back ... when a client opts in for a particular country, they see what we've been tracking so far". Everything
// Policy Atlas has tracked there since January 2022: what happened, year by year, and every policy matter with where it
// stands today. Opened from Countries, the map, the Overview and the filter on Policy matters (#/country/KE).
import React, { useEffect, useMemo, useState } from 'react';
import { AREAS, BLOCS, areasOfTopics, isBloc, jurisdictionName } from '../../lib/atlas/taxonomy.js';
import { LockedNote } from './Matters.jsx';
import {
  api, and, fmtDate, hrefFor, matterHref, place, plural, recordHref, todayISO, RECORD_SINCE, Back, StagePill, FlagTag,
} from './ui.jsx';

// What has been tracked in a place, in a sentence's worth of words: "13 policy matters and 41 developments"
export const tracked = ({ matters, developments }) => `${plural(matters, 'policy matter', 'policy matters')} and ${plural(developments, 'development', 'developments')}`;

// The matters and developments of each place the portal already holds, for the Overview
export function placesTracked(matters) {
  const by = {};
  matters.forEach((m) => {
    const c = (by[m.jurisdiction] = by[m.jurisdiction] || { code: m.jurisdiction, matters: 0, developments: 0 });
    c.matters += 1;
    c.developments += m.updateCount || 0;
  });
  return Object.values(by).sort((a, b) => (isBloc(a.code) - isBloc(b.code)) || (b.developments - a.developments) || place(a.code).localeCompare(place(b.code)));
}

// The Overview's card: each of the client's places with how much has been tracked there, and the way to its record
export function RecordCard({ data }) {
  const rows = placesTracked(data.matters);
  if (!rows.length) return null;
  const SHOWN = 6;
  return (
    <section className="pa-card" aria-labelledby="pa-rec-h">
      <div className="pa-card-h"><h2 id="pa-rec-h" className="pa-h2">Tracked since {RECORD_SINCE}</h2></div>
      <ul className="pa-recs">
        {rows.slice(0, SHOWN).map((r) => (
          <li key={r.code}><a href={recordHref(r.code)}><strong>{place(r.code)}</strong><span>{tracked(r)}</span></a></li>
        ))}
      </ul>
      {rows.length > SHOWN ? <p className="pa-card-b" style={{ margin: 0, paddingTop: 0, fontSize: '14.5px' }}><a href="#/countries" style={{ fontWeight: 700 }}>All {rows.length} countries and regional bodies</a></p> : null}
    </section>
  );
}

const yearOf = (date) => String(date || '').slice(0, 4);

function Development({ d }) {
  return (
    <li className="pa-row pa-dev">
      <span className="pa-news-d">{fmtDate(d.date, d.precision)}</span>
      <span style={{ minWidth: 0 }}>
        <a className="pa-row-t" style={{ fontSize: '15.5px' }} href={matterHref(d.matter.slug)}>{d.headline}</a>
        <span className="pa-row-m" style={{ display: 'block' }}>{d.matter.title}</span>
      </span>
      {d.stage ? <StagePill stage={d.stage} /> : <span />}
    </li>
  );
}

export default function RecordPage({ code, data, as }) {
  const [state, setState] = useState({ status: 'loading' });
  const [year, setYear] = useState('');
  const [area, setArea] = useState('');
  useEffect(() => {
    let live = true;
    setState({ status: 'loading' }); setYear(''); setArea('');
    api('record?country=' + encodeURIComponent(code), { as }).then((r) => {
      if (live) setState(r.ok ? { status: 'ready', record: r.data } : { status: 'error', error: r.data.error || 'This record could not load. Please try again.' });
    });
    return () => { live = false; };
  }, [code, as]);

  const matters = state.record?.matters;
  const areas = useMemo(() => {
    const on = new Set((matters || []).flatMap((m) => [...(m.areas || []), ...areasOfTopics(m.topics)]));
    return AREAS.filter(([k]) => on.has(k));
  }, [matters]);
  const inArea = useMemo(() => (matters || []).filter((m) => !area || (m.areas || []).includes(area) || areasOfTopics(m.topics).includes(area)), [matters, area]);
  const all = useMemo(() => inArea.flatMap((m) => (m.updates || []).map((u) => ({ ...u, matter: m }))).sort((a, b) => String(b.date).localeCompare(String(a.date))), [inArea]);
  const years = useMemo(() => [...new Set((matters || []).flatMap((m) => (m.updates || []).map((u) => yearOf(u.date))))].filter(Boolean).sort().reverse(), [matters]);

  const back = <a className="pa-back" href="#/countries"><Back /> {data.org ? 'Your markets' : 'Every market'}</a>;
  const name = jurisdictionName(code);
  if (state.status === 'loading') return <div className="pa-stack">{back}<p className="pa-loading" role="status" style={{ minHeight: '30vh' }}>Loading…</p></div>;
  if (state.status === 'error') return <div className="pa-stack">{back}<p className="pa-note pa-note-warn">{state.error}</p></div>;

  const { locked } = state.record;
  const today = todayISO();
  const developments = matters.reduce((n, m) => n + (m.updates || []).length, 0);
  const inForce = matters.filter((m) => m.stage === 'in-force').length;
  const moving = matters.filter((m) => ['announced', 'draft', 'consultation', 'adopted'].includes(m.stage)).length;
  const open = matters.filter((m) => m.stage === 'consultation' && m.commentDeadline && m.commentDeadline >= today).length;
  const shown = year ? all.filter((d) => yearOf(d.date) === year) : all;
  const byYear = years.map((y) => [y, shown.filter((d) => yearOf(d.date) === y)]).filter(([, ds]) => ds.length);
  // the regional bodies whose rules also reach this country, of those the client follows
  const bodies = isBloc(code) ? [] : BLOCS.filter(([b, , members]) => members.includes(code) && (!data.org || (data.org.blocs || []).includes(b))).map(([b]) => b);

  return (
    <div className="pa-stack">
      {back}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <p className="pa-kicker">{isBloc(code) ? 'Regional body' : 'Country'} · since {RECORD_SINCE}</p>
        <h1 className="pa-h1">{name}</h1>
        <p className="pa-lead">{matters.length
          ? `Everything Policy Atlas has tracked ${isBloc(code) ? 'here' : `in ${name}`} so far: ${tracked({ matters: matters.length, developments })}, each with its source. New ones join as they happen.`
          : `Policy Atlas is adding ${name}. Its policy matters since ${RECORD_SINCE} appear here as they are added.`}</p>
        {bodies.length ? <p className="pa-lead" style={{ fontSize: '15px' }}>Rules made by {bodies.map((b, i) => <React.Fragment key={b}>{i ? (i === bodies.length - 1 ? ' and ' : ', ') : ''}<a href={recordHref(b)} style={{ fontWeight: 700 }}>{b === 'AFRICA' ? 'pan-African bodies' : b}</a></React.Fragment>)} also apply here.</p> : null}
      </div>
      {locked ? <LockedNote count={locked} place={name} /> : null}

      {matters.length ? (
        <>
          <div className="pa-kpis">
            <a className="pa-kpi" href={hrefFor('/matters', { country: code })}><span className="pa-kpi-n">{matters.length}</span><span className="pa-kpi-l">{matters.length === 1 ? 'Policy matter' : 'Policy matters'}</span><span className="pa-kpi-s">{plural(developments, 'development', 'developments')}</span></a>
            <a className="pa-kpi" href={hrefFor('/matters', { country: code, stage: 'in-force' })}><span className="pa-kpi-n">{inForce}</span><span className="pa-kpi-l">In force</span><span className="pa-kpi-s">Rules that apply today</span></a>
            <a className="pa-kpi" href={hrefFor('/matters', { country: code })}><span className="pa-kpi-n">{moving}</span><span className="pa-kpi-l">On the way</span><span className="pa-kpi-s">Announced, drafted or adopted</span></a>
            <a className="pa-kpi" href={hrefFor('/matters', { country: code, stage: 'consultation', sort: 'deadline' })}><span className="pa-kpi-n">{open}</span><span className="pa-kpi-l">Open for comment</span><span className="pa-kpi-s">{open ? 'Closing dates on each' : 'No consultation open now'}</span></a>
          </div>

          <div className="pa-card pa-studio-filters">
            <div className="pa-field">Year
              <div className="pa-seg" role="group" aria-label="Year">
                {[['', 'All'], ...years.map((y) => [y, y])].map(([y, t]) => <button key={y} type="button" aria-pressed={year === y} onClick={() => setYear(y)}>{t}</button>)}
              </div>
            </div>
            {areas.length > 1 ? (
              <label className="pa-field" style={{ minWidth: '240px' }}>Policy area
                <select className="pa-select" value={area} onChange={(e) => setArea(e.target.value)}><option value="">All</option>{areas.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
              </label>
            ) : null}
          </div>

          <div className="pa-split">
            <section className="pa-card" aria-labelledby="pa-yby">
              <div className="pa-card-h"><h2 id="pa-yby" className="pa-h2">What happened</h2><span className="pa-muted" style={{ fontSize: '14px' }} aria-live="polite">{plural(shown.length, 'development', 'developments')}, newest first</span></div>
              {byYear.length ? byYear.map(([y, ds]) => (
                <section key={y} aria-label={y}>
                  <h3 className="pa-month">{y}</h3>
                  <ol className="pa-rows pa-devs">{ds.map((d) => <Development key={d.matter._id + (d._key || d.date + d.headline)} d={d} />)}</ol>
                </section>
              )) : <p className="pa-empty">Nothing recorded for this choice. Try another year or policy area.</p>}
            </section>

            <section className="pa-card" aria-labelledby="pa-where">
              <div className="pa-card-h"><h2 id="pa-where" className="pa-h2">Where each one stands</h2></div>
              {inArea.length ? (
                <ul className="pa-stands">
                  {inArea.map((m) => (
                    <li key={m._id}>
                      {m.flagged || m.aimed ? <FlagTag item={m} association={data.org?.association} /> : null}
                      <a href={matterHref(m.slug)}>{m.title}</a>
                      <span className="pa-stands-m"><StagePill stage={m.stage} deadline={m.commentDeadline} /><span className="pa-muted">{fmtDate(m.updated, m.updatedPrecision)}</span></span>
                    </li>
                  ))}
                </ul>
              ) : <p className="pa-empty">No policy matters in this area.</p>}
              <p className="pa-card-b" style={{ margin: 0, borderTop: '1px solid #D5DDE5', fontSize: '14.5px' }}><a href={hrefFor('/news', { country: code, show: 'all' })} style={{ fontWeight: 700 }}>News {isBloc(code) ? 'on' : 'in'} {name}</a></p>
            </section>
          </div>
        </>
      ) : locked ? null : <section className="pa-card"><p className="pa-empty">Nothing here yet.</p></section>}
    </div>
  );
}

// While choosing countries: what is waiting there already, so a client knows it does not start from an empty page
export function TrackedNote({ codes, limit }) {
  const [coverage, setCoverage] = useState(null);
  useEffect(() => {
    let live = true;
    api('coverage').then((r) => { if (live && r.ok) setCoverage(r.data); });
    return () => { live = false; };
  }, []);
  if (!coverage || !codes.length) return null;
  const rows = codes.map((code) => ({ code, ...(coverage.places[code] || { matters: 0, developments: 0 }) }));
  const have = rows.filter((r) => r.matters);
  const total = have.reduce((t, r) => ({ matters: t.matters + r.matters, developments: t.developments + r.developments }), { matters: 0, developments: 0 });
  const none = rows.filter((r) => !r.matters);
  return (
    <div className="pa-note" role="status">
      {have.length ? (
        <p style={{ margin: 0 }}><strong>Already tracked for you: {tracked(total)}</strong> in {have.length > 4 ? plural(have.length, 'country', 'countries') : and(have.map((r) => jurisdictionName(r.code)))} since {RECORD_SINCE}. You see {total.matters === 1 ? 'it' : 'them'} as soon as you finish{limit && total.matters > limit ? `: the ${limit === 7 ? 'seven' : limit} that matter most to you in full, and the others listed` : ''}.</p>
      ) : null}
      {none.length ? <p style={{ margin: have.length ? '8px 0 0' : 0 }}>We are still adding {none.length > 4 ? plural(none.length, 'other country', 'other countries') : and(none.map((r) => jurisdictionName(r.code)))}.</p> : null}
    </div>
  );
}
