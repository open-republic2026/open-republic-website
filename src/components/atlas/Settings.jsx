// Policy Atlas settings: the client changes what it does and what it tracks (topics, countries, regional bodies), who
// on its team can sign in, and sees its plan, what it includes and what it has used. Clients can always come back and
// add more (Toch, 20 December 2026).
import React, { useState } from 'react';
import { topicName, jurisdictionName, sectorName } from '../../lib/atlas/taxonomy.js';
import { api, fmtDate, and, plural, PageHead } from './ui.jsx';
import { OrgFields, TopicPicker, MarketPicker, choicesOf } from './Setup.jsx';
import { UsageLine } from './Requests.jsx';

function Section({ id, title, summary, open, onOpen, children }) {
  return (
    <section className="pa-card" aria-labelledby={id}>
      <div className="pa-card-h" style={{ alignItems: 'center' }}>
        <div style={{ minWidth: 0 }}>
          <h2 id={id} className="pa-h2">{title}</h2>
          {!open && summary ? <p className="pa-muted" style={{ margin: '4px 0 0', fontSize: '14px', lineHeight: 1.5 }}>{summary}</p> : null}
        </div>
        {!open ? <button type="button" className="pa-btn pa-btn-ghost" style={{ minHeight: '40px', flex: 'none' }} onClick={onOpen}>Change</button> : null}
      </div>
      {open ? <div className="pa-card-b">{children}</div> : null}
    </section>
  );
}

function People({ data, as, reload }) {
  const org = data.org;
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [msg, setMsg] = useState({ error: '', ok: '' });
  const [busy, setBusy] = useState(false);
  const add = async (e) => {
    e.preventDefault();
    setBusy(true);
    const r = await api('people', { method: 'POST', as, body: { add: { email, name } } });
    setBusy(false);
    if (!r.ok) return setMsg({ error: r.data.error || 'That did not work.', ok: '' });
    setMsg({ error: '', ok: `${email} can now sign in. We have emailed them a link.` });
    setEmail(''); setName('');
    reload();
  };
  const remove = async (p) => {
    if (!window.confirm(`Take ${p.name || p.email} off ${org.name}? They will no longer be able to sign in.`)) return;
    const r = await api('people', { method: 'POST', as, body: { remove: p.key } });
    if (!r.ok) return setMsg({ error: r.data.error || 'That did not work.', ok: '' });
    if (r.data.self) { window.location.reload(); return; }
    reload();
  };
  return (
    <div className="pa-form">
      <ul className="pa-people">
        {org.people.map((p) => (
          <li key={p.key}>
            <span style={{ minWidth: 0 }}><strong style={{ color: '#092847' }}>{p.name || p.email}</strong><br /><span className="pa-muted" style={{ fontSize: '14px' }}>{p.email}{p.jobTitle ? ' · ' + p.jobTitle : ''}{p.email === data.user.email ? ' · you' : ''}</span></span>
            {org.people.length > 1 ? <button type="button" className="pa-linkbtn" style={{ color: '#137BB0' }} onClick={() => remove(p)}>Remove</button> : null}
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="pa-inline-form">
        <label className="pa-field" style={{ flex: '1 1 200px' }}>Name<input className="pa-input" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} /></label>
        <label className="pa-field" style={{ flex: '2 1 260px' }}>Work email<input className="pa-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <button type="submit" className="pa-btn" disabled={busy || !email}>{busy ? 'Adding…' : 'Add a colleague'}</button>
      </form>
      {msg.error ? <p className="pa-note pa-note-warn" role="alert">{msg.error}</p> : null}
      {msg.ok ? <p className="pa-note" role="status">{msg.ok}</p> : null}
      {org.domains.length ? <p className="pa-muted" style={{ margin: 0, fontSize: '14px' }}>Colleagues with an address at {org.domains.map((d) => '@' + d).join(' or ')} can also join by signing up on Policy Atlas.</p> : null}
    </div>
  );
}

export default function Settings({ data, as, ask, reload }) {
  const org = data.org;
  const [open, setOpen] = useState('');
  const [v, setV] = useState(() => (org ? choicesOf(org) : null));
  const [state, setState] = useState({ saving: false, error: '', saved: '' });
  if (!org) return <PageHead kicker="Settings" title="Settings" lead="Choose a client under View as to change their settings." />;
  const set = (patch) => setV((x) => ({ ...x, ...patch }));
  const save = async (section, body) => {
    setState({ saving: true, error: '', saved: '' });
    const r = await api('setup', { method: 'POST', as, body });
    if (!r.ok) return setState({ saving: false, error: r.data.error || 'That did not save.', saved: '' });
    setState({ saving: false, error: '', saved: section });
    setOpen('');
    reload();
  };
  const cancel = () => { setV(choicesOf(org)); setOpen(''); setState({ saving: false, error: '', saved: '' }); };
  const buttons = (section, body, ok = true) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '20px', alignItems: 'center' }}>
      <button type="button" className="pa-btn" disabled={state.saving || !ok} onClick={() => save(section, body)}>{state.saving ? 'Saving…' : 'Save'}</button>
      <button type="button" className="pa-btn pa-btn-ghost" onClick={cancel}>Cancel</button>
      {state.error ? <span role="alert" style={{ color: '#9A3412', fontSize: '14px' }}>{state.error}</span> : null}
    </div>
  );
  const rules = org.rules;
  return (
    <div className="pa-stack" style={{ maxWidth: '980px' }}>
      <PageHead kicker="Settings" title={org.name} lead="What you do and what you track. Changes apply at once: Policy Atlas re-checks every matter, story and event against them." />
      {state.saved ? <p className="pa-note" role="status">Saved. Policy Atlas has updated what it flags for you.</p> : null}

      <Section id="pa-s-org" title={org.association ? 'Your association' : 'Your company'} open={open === 'org'} onOpen={() => setOpen('org')}
        summary={[org.sectors.length ? and(org.sectors.map(sectorName)) : '', org.names.length ? `Names: ${org.names.join(', ')}` : '', org.watch.length ? `${org.association ? 'Members' : 'Watching'}: ${org.watch.join(', ')}` : ''].filter(Boolean).join(' · ') || 'Not set up yet'}>
        <OrgFields v={v} set={set} association={org.association} />
        {buttons('org', { about: v.about, sectors: v.sectors, dpi: v.dpi, names: v.names, watch: v.watch })}
      </Section>

      <Section id="pa-s-topics" title={`Topics · ${org.topics.length}`} open={open === 'topics'} onOpen={() => setOpen('topics')}
        summary={org.topics.length ? org.topics.slice(0, 8).map(topicName).join(', ') + (org.topics.length > 8 ? ` and ${org.topics.length - 8} more` : '') : 'None chosen'}>
        <TopicPicker v={v} set={set} />
        {buttons('topics', { topics: v.topics }, v.topics.length > 0)}
      </Section>

      <Section id="pa-s-markets" title="Countries and regional bodies" open={open === 'markets'} onOpen={() => setOpen('markets')}
        summary={[and(org.countries.map(jurisdictionName)), org.blocs.length ? and(org.blocs.map(jurisdictionName)) : 'no regional bodies'].filter(Boolean).join(' · ')}>
        <MarketPicker org={org} v={v} set={set} />
        {buttons('markets', { countries: v.countries, blocs: v.blocs }, v.countries.length > 0)}
      </Section>

      <Section id="pa-s-people" title={`People · ${org.people.length}`} open={open === 'people'} onOpen={() => setOpen('people')}
        summary={org.people.slice(0, 4).map((p) => p.name || p.email).join(', ') + (org.people.length > 4 ? ` and ${org.people.length - 4} more` : '')}>
        <People data={data} as={as} reload={reload} />
        <div style={{ marginTop: '16px' }}><button type="button" className="pa-btn pa-btn-ghost" onClick={() => setOpen('')}>Done</button></div>
      </Section>

      <section className="pa-card" aria-labelledby="pa-s-plan">
        <div className="pa-card-h"><h2 id="pa-s-plan" className="pa-h2">Your plan: {org.planName}</h2>{org.planStart ? <span className="pa-muted" style={{ fontSize: '14px' }}>Since {fmtDate(org.planStart)}</span> : null}</div>
        <div className="pa-card-b pa-form">
          <ul className="pa-ticks">{rules.includes.map((t) => <li key={t}>{t}</li>)}</ul>
          <UsageLine org={org} />
          {org.accessUntil ? <p className="pa-muted" style={{ margin: 0, fontSize: '14px' }}>Access until {fmtDate(org.accessUntil)}.</p> : null}
          {rules.next ? (
            <div className="pa-note" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 20px', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>{rules.next}</span>
              <button type="button" className="pa-btn pa-btn-ghost" onClick={() => ask('upgrade', null)}>Ask about upgrading</button>
            </div>
          ) : null}
          <p className="pa-muted" style={{ margin: 0, fontSize: '13.5px' }}>{plural(org.people.length, 'person', 'people')} can sign in. See <a href={org.association ? '/what-we-do/policy-desk/' : '/what-we-do/corporate-policy-support/#plans'}>every plan</a>.</p>
        </div>
      </section>
    </div>
  );
}
