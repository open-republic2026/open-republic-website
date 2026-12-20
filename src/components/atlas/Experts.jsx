// Policy Atlas: our experts on the ground (Toch, 20 December 2026: "show the consultants and senior advisors that we
// have in their market ... the photo, the name, and the role ... so that when they click on that, they can see the
// experts that we have on the ground in their market. I think that's going to make us sticky."). The Open Republic
// team (by their hub's country) and the Senior Advisors (by the country they are based in), from the website's People.
// Those in the client's countries come first, then those elsewhere in its subregions, then the rest of the network.
// Each card opens the request the plan allows, with the expert's name in the message, so it leads to deep dives.
import React, { useEffect, useState } from 'react';
import { SUBREGIONS, jurisdictionName } from '../../lib/atlas/taxonomy.js';
import { api, and, PageHead, Arrow } from './ui.jsx';

const PLACEHOLDER = '/images/people/placeholder.svg';
// The request a card opens: the first the plan allows, in this order
const ASK_ORDER = ['deep-dive', 'policy-response', 'question', 'upgrade'];
const askFor = (org) => ASK_ORDER.find((k) => (org?.rules?.asks || []).includes(k)) || '';
const ASK_TEXT = { 'deep-dive': 'a deep dive', 'policy-response': 'a policy response', question: 'a question', upgrade: 'an upgrade' };

function ExpertCard({ e, org, ask }) {
  const kind = askFor(org);
  const place = [e.city, e.country].filter(Boolean).join(', ');
  const preset = kind === 'upgrade'
    ? `We would like to work with ${e.name} (${e.title}${e.country ? `, ${e.country}` : ''}).`
    : `We would like ${e.name} (${e.title}${e.country ? `, ${e.country}` : ''}) to work on this with us.`;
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
          {kind ? <button type="button" className="pa-linkbtn" onClick={() => ask(kind, null, preset)}>Work with {e.firstName}</button> : null}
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
  const list = state.list || [];
  const here = list.filter((e) => e.where === 'market');
  const near = list.filter((e) => e.where === 'subregion');
  const rest = list.filter((e) => e.where === 'elsewhere');
  const kind = askFor(org);
  const lead = org
    ? `The Open Republic team and our Senior Advisors on the ground in ${markets || 'your markets'}: people who know the policymakers and the policy matters there.${kind && kind !== 'upgrade' ? ` Choose someone to work with and ask for ${ASK_TEXT[kind]}.` : kind === 'upgrade' ? ' Moving to a paid plan lets you work with them directly.' : ''}`
    : 'The Open Republic team and our Senior Advisors, by the country they are in.';
  return (
    <div className="pa-stack">
      <PageHead kicker="Experts" title={org ? 'Our experts in your markets' : 'Our experts'} lead={lead} />
      {state.error ? <p className="pa-note pa-note-warn" role="alert">{state.error}</p> : null}
      {!state.list ? <p className="pa-empty" role="status">Loading…</p> : org ? (
        <>
          {here.length ? null : (
            <p className="pa-note" style={{ margin: 0 }}>We do not have anyone based in {markets || 'your markets'} yet. {near.length ? 'Our experts nearby cover it, and travel there for our clients.' : 'Our experts across Africa cover it, and travel there for our clients.'}</p>
          )}
          <Group id="pa-ex-here" title={`In ${markets || 'your markets'}`} list={here} org={org} ask={ask} />
          <Group id="pa-ex-near" title="Nearby" note={here.length ? 'Elsewhere in your subregion.' : 'In your subregion.'} list={near} org={org} ask={ask} />
          <Group id="pa-ex-rest" title={here.length || near.length ? 'Across our network' : 'Our experts'} list={rest} org={org} ask={ask} />
        </>
      ) : <Group id="pa-ex-all" title="Everyone" list={list} org={null} ask={ask} />}
      {state.list && !list.length && !state.error ? <p className="pa-empty">No experts are listed yet.</p> : null}
      {state.list && list.length ? <p className="pa-muted" style={{ margin: 0, fontSize: '14px' }}>Meet everyone on <a href="/people/" target="_blank" rel="noopener">our People page <Arrow /></a></p> : null}
    </div>
  );
}
