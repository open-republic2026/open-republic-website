// Policy Atlas: the list of policy matters, with filters kept in the address (so the Overview and the Countries map
// can link straight to a filtered list), and the row used for matters everywhere in the portal.
// Toch, 20 December 2026: flag what is aimed at the client (a matter that names them, or a company they watch)
// separately from what affects the whole ecosystem in their markets.
import React, { useMemo } from 'react';
import { AREAS, TYPES, STAGES, SCOPES, areaName, typeName, topicName, areasOfTopics } from '../../lib/atlas/taxonomy.js';
import { StagePill, FlagTag, fmtDate, place, leftLabel, daysAgo, hrefFor, todayISO, matterHref, recordHref, RECORD_SINCE, plural, PageHead, RangePicker, rangeDates, RANGES } from './ui.jsx';

// A policy matter beyond the seven Policy Tracker shows: its country, stage, date and flag show; its title is blurred
// filler (the real one never reaches the browser) until the client moves to Policy Advisory
export const upgrade = () => window.dispatchEvent(new CustomEvent('pa-ask', { detail: { kind: 'upgrade' } }));
export function LockedRow({ matter: m, org }) {
  const open = m.stage === 'consultation' && m.commentDeadline && m.commentDeadline >= todayISO();
  return (
    <div className="pa-row pa-row-locked">
      <div style={{ minWidth: 0 }}>
        {m.flagged || m.aimed ? <div style={{ marginBottom: '6px' }}><FlagTag item={m} association={org?.association} /></div> : null}
        <p className="pa-row-t pa-blur" aria-hidden="true">{FILLER[(m._id || '').length % FILLER.length]}</p>
        <p className="pa-row-m"><span className="pa-lock" aria-hidden="true" />A policy matter in {place(m.jurisdiction)}, shown on Policy Advisory</p>
        <button type="button" className="pa-linkbtn" style={{ color: '#137BB0', padding: 0, marginTop: '6px', fontSize: '14px' }} onClick={upgrade}>Upgrade to Policy Advisory to see it</button>
      </div>
      <div className="pa-row-s">
        <StagePill stage={m.stage} deadline={m.commentDeadline} />
        {open ? <span style={{ fontSize: '13px', fontWeight: 700, color: '#092847' }}>{leftLabel(m.commentDeadline)}</span> : null}
        <span className="pa-row-d">Updated <span>{fmtDate(m.updated, m.updatedPrecision)}</span></span>
      </div>
    </div>
  );
}
const FILLER = ['Draft regulation on the licensing of payment service providers', 'Amendments to the rules on agents and mobile money accounts', 'Consultation on a framework for open banking and data sharing'];

export function MatterRow({ matter: m, org }) {
  if (m.locked) return <LockedRow matter={m} org={org} />;
  const open = m.stage === 'consultation' && m.commentDeadline && m.commentDeadline >= todayISO();
  const mineTopics = new Set(org?.topics || []);
  // the client's own topics first, highlighted, then the matter's areas
  const topics = [...(m.topics || [])].sort((a, b) => mineTopics.has(b) - mineTopics.has(a));
  const shownTopics = topics.filter((t) => mineTopics.has(t)).slice(0, 2);
  const areas = shownTopics.length ? [] : (m.areas?.length ? m.areas : areasOfTopics(m.topics)).slice(0, 2);
  const sector = (m.reasons || []).find((r) => r.kind === 'sector');
  return (
    <div className="pa-row">
      <div style={{ minWidth: 0 }}>
        {m.flagged || m.aimed ? <div style={{ marginBottom: '6px' }}><FlagTag item={m} association={org?.association} /></div> : null}
        <a className="pa-row-t" href={matterHref(m.slug)}>{m.title}</a>
        <p className="pa-row-m">{[place(m.jurisdiction), m.authority, typeName(m.type)].filter(Boolean).join(' · ')}</p>
        <div className="pa-row-c">
          {m.scope === 'targeted' ? <span className="pa-chip pa-chip-target" title="Aimed at named companies">Aimed at {(m.targets || []).slice(0, 3).join(', ') || 'named companies'}</span> : null}
          {shownTopics.map((t) => <span key={t} className="pa-chip pa-chip-flag" title="One of your topics">{topicName(t)}</span>)}
          {areas.map((a) => <span key={a} className="pa-chip">{areaName(a)}</span>)}
          {sector && !shownTopics.length ? <span className="pa-chip pa-chip-flag">Affects {sector.text.toLowerCase()}</span> : null}
        </div>
      </div>
      <div className="pa-row-s">
        <StagePill stage={m.stage} deadline={m.commentDeadline} />
        {open ? <span style={{ fontSize: '13px', fontWeight: 700, color: '#092847' }}>{leftLabel(m.commentDeadline)}</span> : null}
        <span className="pa-row-d">Updated <span>{fmtDate(m.updated, m.updatedPrecision)}</span></span>
      </div>
    </div>
  );
}

// Policy Tracker: how many policy matters are beyond its seven, and the way to see them
export function LockedNote({ count, place: where }) {
  return (
    <div className="pa-note" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 20px', alignItems: 'center', justifyContent: 'space-between' }}>
      <span>Policy Tracker shows the seven policy matters that matter most to you. {where ? <>{count === 1 ? 'One more' : `${count} more`} in {where} {count === 1 ? 'is' : 'are'} listed under <a href="#/matters">Policy matters</a>, blurred, until you move to Policy Advisory.</> : <>{count === 1 ? 'One more in your market is' : `${count} more in your market are`} listed here, blurred, until you move to Policy Advisory.</>}</span>
      <button type="button" className="pa-btn pa-btn-ghost" onClick={upgrade}>Upgrade to Policy Advisory</button>
    </div>
  );
}

export function MatterList({ matters, org, empty }) {
  if (!matters.length) return <p className="pa-empty">{empty || 'No matters match.'}</p>;
  return (
    <ul className="pa-rows">
      {matters.map((m) => <li key={m._id}><MatterRow matter={m} org={org} /></li>)}
    </ul>
  );
}

// When a matter was last updated: any time, a recent period or dates the client chooses (Toch, 20 December 2026)
const SINCE = [['', 'Any time'], ...RANGES.filter(([k]) => k !== 'all')];

export default function Matters({ data, route }) {
  const p = route.params;
  const f = {
    q: p.get('q') || '', country: p.get('country') || '', area: p.get('area') || '', type: p.get('type') || '',
    stage: p.get('stage') || '', since: p.get('since') || '', from: p.get('from') || '', to: p.get('to') || '', show: p.get('show') || (p.get('flagged') === '1' ? 'flagged' : ''),
    scope: p.get('scope') || '', sort: p.get('sort') || 'updated',
  };
  const setMany = (patch) => {
    const next = { ...f, ...patch };
    window.history.replaceState(null, '', hrefFor('/matters', { ...next, sort: next.sort === 'updated' ? '' : next.sort }));
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  };
  const set = (k, v) => setMany({ [k]: v });
  const when = rangeDates({ range: f.since || 'all', from: f.from, to: f.to }, data.today);
  const all = data.matters;
  const org = data.org;
  const places = useMemo(() => [...new Set(all.map((i) => i.jurisdiction))].sort((a, b) => place(a).localeCompare(place(b))), [all]);

  const list = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    let out = all.filter((m) =>
      (!f.country || m.jurisdiction === f.country)
      && (!f.area || (m.areas || []).includes(f.area) || areasOfTopics(m.topics).includes(f.area))
      && (!f.type || m.type === f.type)
      && (!f.stage || m.stage === f.stage)
      && (!f.scope || (m.scope || 'ecosystem') === f.scope)
      && (!when.from || String(m.updated || '') >= when.from) && (!when.to || String(m.updated || '') <= when.to)
      && (f.show !== 'flagged' || m.flagged)
      && (f.show !== 'aimed' || m.aimed)
      && (!q || [m.title, m.authority, m.summary, place(m.jurisdiction), ...(m.targets || [])].join(' ').toLowerCase().includes(q)));
    const today = todayISO();
    if (f.sort === 'deadline') {
      const key = (m) => (m.commentDeadline && m.commentDeadline >= today ? m.commentDeadline : '9999');
      out = out.slice().sort((a, b) => key(a).localeCompare(key(b)));
    } else {
      out = out.slice().sort((a, b) => String(b.updated || '').localeCompare(String(a.updated || '')));
    }
    return out;
  }, [all, f.q, f.country, f.area, f.type, f.stage, f.scope, when.from, when.to, f.show, f.sort]);

  const filtered = f.q || f.country || f.area || f.type || f.stage || f.since || f.show || f.scope;
  const opt = (pairs) => pairs.map(([v, t]) => <option key={v} value={v}>{t}</option>);
  const aimedCount = all.filter((m) => m.aimed).length;

  return (
    <div className="pa-stack">
      <PageHead kicker="Policy matters" title={`Every policy matter in ${org ? 'your markets' : 'the markets we track'}`}
        lead="Bills and laws, regulations and directives, strategies, consultations, and decisions or cases aimed at named companies, from central banks, regulators, ministries, courts and regional bodies. Each one is followed from its first announcement to where it stands today." />

      <div className="pa-card" style={{ padding: '18px 22px' }}>
        <div className="pa-filters" role="search">
          <label className="pa-field pa-search">Search
            <input className="pa-input" type="search" value={f.q} placeholder="Title, authority, country or company" onChange={(e) => set('q', e.target.value)} />
          </label>
          <label className="pa-field">Country or region
            <select className="pa-select" value={f.country} onChange={(e) => set('country', e.target.value)}>
              <option value="">All</option>{places.map((c) => <option key={c} value={c}>{place(c)}</option>)}
            </select>
          </label>
          <label className="pa-field">Policy area
            <select className="pa-select" value={f.area} onChange={(e) => set('area', e.target.value)}><option value="">All</option>{opt(AREAS)}</select>
          </label>
          <label className="pa-field">Type
            <select className="pa-select" value={f.type} onChange={(e) => set('type', e.target.value)}><option value="">All</option>{opt(TYPES)}</select>
          </label>
          <label className="pa-field">Where it stands
            <select className="pa-select" value={f.stage} onChange={(e) => set('stage', e.target.value)}><option value="">All</option>{opt(STAGES)}</select>
          </label>
          <RangePicker label="Last updated" value={{ range: f.since, from: f.from, to: f.to }} today={data.today} max={data.today} options={SINCE}
            onChange={(v) => setMany({ since: v.range, from: v.range === 'custom' ? v.from : '', to: v.range === 'custom' ? v.to : '' })} />
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 24px', marginTop: '12px' }}>
          {org ? (
            <div className="pa-seg" role="group" aria-label="Show">
              {[['', 'All'], ['flagged', 'Flagged for you'], ['aimed', `Aimed at you${aimedCount ? ` (${aimedCount})` : ''}`]].map(([v, t]) => (
                <button key={v} type="button" aria-pressed={f.show === v} onClick={() => set('show', v)}>{t}</button>
              ))}
            </div>
          ) : null}
          <label className="pa-check" style={{ fontWeight: 500 }}>Aimed at
            <select className="pa-select" value={f.scope} onChange={(e) => set('scope', e.target.value)} style={{ width: 'auto' }}>
              <option value="">Everyone or named companies</option>{opt(SCOPES)}
            </select>
          </label>
          <label className="pa-check" style={{ fontWeight: 500 }}>Sort by
            <select className="pa-select" value={f.sort} onChange={(e) => set('sort', e.target.value)} style={{ width: 'auto' }}>
              <option value="updated">Latest update</option>
              <option value="deadline">Comment deadline</option>
            </select>
          </label>
          {filtered ? <button type="button" className="pa-linkbtn" style={{ color: '#137BB0' }} onClick={() => { window.location.hash = '#/matters'; }}>Clear filters</button> : null}
        </div>
      </div>

      {data.locked ? <LockedNote count={data.locked} /> : null}

      <section className="pa-card" aria-labelledby="pa-count">
        <div className="pa-card-h">
          <h2 id="pa-count" className="pa-h2" aria-live="polite">{plural(list.length, 'matter', 'matters')}</h2>
          {f.country ? <a href={recordHref(f.country)} style={{ fontSize: '14px', fontWeight: 700 }}>{place(f.country)}: the record since {RECORD_SINCE}</a> : null}
        </div>
        <MatterList matters={list} org={org} empty={filtered ? 'No matters match these filters. Try clearing one.' : 'There are no matters in your markets yet. Policy Atlas is adding them.'} />
      </section>
    </div>
  );
}
