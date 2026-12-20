// Policy Atlas: our experts on the ground (Toch, 20 December 2026: "show the consultants and senior advisors that we
// have in their market ... the photo, the name, and the role"). The Open Republic team (by their hub's country) and the
// Senior Advisors (by the country they are based in), from the website's People. Only those based in one of the
// client's or association's own countries are shown, not everyone and not those nearby (Toch, 16:40 the same day).
// A client asks an expert to lead the engagement: the dialog asks what to lead and what it is about.
import React, { useEffect, useState } from 'react';
import { SUBREGIONS, jurisdictionName } from '../../lib/atlas/taxonomy.js';
import { api, and, PageHead, Arrow } from './ui.jsx';

const PLACEHOLDER = '/images/people/placeholder.svg';
// The request a card opens: the first the plan allows, in this order
const ASK_ORDER = ['deep-dive', 'policy-response', 'question', 'upgrade'];
const askFor = (org) => ASK_ORDER.find((k) => (org?.rules?.asks || []).includes(k)) || '';

function ExpertCard({ e, org, ask }) {
  const kind = askFor(org);
  const place = [e.city, e.country].filter(Boolean).join(', ');
  // A free plan cannot ask for work yet: the card opens the upgrade request, naming the expert
  const open = () => (kind === 'upgrade'
    ? ask('upgrade', null, `We would like ${e.name} (${e.title}${e.country ? `, ${e.country}` : ''}) to lead our engagement.`)
    : ask(kind, null, { lead: e }));
  return (
    <li className="pa-expert">
      <img className="pa-expert-photo" src={e.photo || PLACEHOLDER} alt="" width="96" height="96" loading="lazy" onError={(ev) => { if (!ev.currentTarget.src.endsWith(PLACEHOLDER)) ev.currentTarget.src = PLACEHOLDER; }} />
      <div className="pa-expert-b">
        <p className="pa-expert-n">{e.name}</p>
        <p className="pa-expert-r">{e.title}</p>
        <p className="pa-expert-m">
          <span className={'pa-chip' + (e.kind === 'advisor' ? ' pa-chip-flag' : '')}>{e.kind === 'advisor' ? 'Senior Advisor' : 'Open Republic team'}</span>
          {place ? <span className="pa-muted">{place}</span> : null}
        </p>
        <p className="pa-expert-a">
          {kind ? <button type="button" className="pa-linkbtn" onClick={open}>Ask {e.firstName} to lead</button> : null}
          <a href={`/people/${encodeURIComponent(e.slug)}/`} target="_blank" rel="noopener">Profile<span className="pa-sr"> of {e.name} (opens in a new tab)</span></a>
        </p>
      </div>
    </li>
  );
}

function Group({ id, title, note, list, org, ask }) {
  if (!list.length) return null;
  return (
    <section className="pa-stack" style={{ gap: '12px' }} aria-labelledby={id}>
      <div>
        <h2 id={id} className="pa-h2">{title} · {list.length}</h2>
        {note ? <p className="pa-muted" style={{ margin: '4px 0 0', fontSize: '14px', lineHeight: 1.5 }}>{note}</p> : null}
      </div>
      <ul className="pa-experts">{list.map((e) => <ExpertCard key={e.slug} e={e} org={org} ask={ask} />)}</ul>
    </section>
  );
}

export default function Experts({ data, as, ask }) {
  const org = data.org;
  const [state, setState] = useState({ list: null, error: '' });
  useEffect(() => {
    let live = true;
    api('experts', { as }).then((r) => { if (live) setState(r.ok ? { list: r.data.experts || [], error: '' } : { list: [], error: r.data.error || 'Our experts could not load just now.' }); });
    return () => { live = false; };
  }, [as]);
  const countries = org?.countries || [];
  const markets = countries.length > 3 ? (org.subregions?.length ? and(org.subregions.map((k) => (SUBREGIONS.find((s) => s[0] === k) || [k, k])[1])) : `your ${countries.length} countries`) : and(countries.map(jurisdictionName));
  const list = (state.list || []).filter((e) => !data.region || countries.includes(e.code)); // one region's view: its experts only
  const kind = askFor(org);
  const lead = org
    ? `The Open Republic team and our Senior Advisors based in ${markets || 'your markets'}: people who know the policymakers and the policy matters there.${kind && kind !== 'upgrade' ? ' Ask one of them to lead your engagement: choose what they should lead and what it is about.' : kind === 'upgrade' ? ' On a paid plan you can ask one of them to lead your engagement.' : ''}`
    : 'The Open Republic team and our Senior Advisors, by the country they are based in.';
  return (
    <div className="pa-stack">
      <PageHead kicker="Experts" title={org ? 'Our experts in your markets' : 'Our experts'} lead={lead} />
      {state.error ? <p className="pa-note pa-note-warn" role="alert">{state.error}</p> : null}
      {!state.list ? <p className="pa-empty" role="status">Loading…</p> : org ? (
        list.length ? <Group id="pa-ex-here" title={`In ${markets || 'your markets'}`} list={list} org={org} ask={ask} />
          : state.error ? null : <p className="pa-note" style={{ margin: 0 }}>We do not have anyone based in {markets || 'your markets'} yet. Our policy team still covers your markets; ask us from <a href="#/requests">Requests</a> or any policy matter.</p>
      ) : list.length ? <Group id="pa-ex-all" title="Everyone" list={list} org={null} ask={ask} /> : state.error ? null : <p className="pa-empty">No experts are listed yet.</p>}
      {state.list && list.length ? <p className="pa-muted" style={{ margin: 0, fontSize: '14px' }}>Meet everyone on <a href="/people/" target="_blank" rel="noopener">our People page <Arrow /></a></p> : null}
    </div>
  );
}
