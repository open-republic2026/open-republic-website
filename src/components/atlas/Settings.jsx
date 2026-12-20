// Policy Atlas settings: the client changes what it does and what it tracks (topics, countries, regional bodies), who
// on its team can sign in, and sees its plan, what it includes and what it has used. Clients can always come back and
// add more (Toch, 20 December 2026).
import React, { useState } from 'react';
import { topicName, jurisdictionName, sectorName, NEWS_EVERY, WEEKDAYS, byWeek, newsEveryLabel, subregionName } from '../../lib/atlas/taxonomy.js';
import { api, fmtDate, and, plural, PageHead } from './ui.jsx';
import { OrgFields, TopicPicker, MarketPicker, choicesOf } from './Setup.jsx';
import { UsageLine } from './Requests.jsx';
import { dayName, SEND_TIME } from './Reports.jsx';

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

// Each person chooses their own emails (Toch, 20 December 2026): policy matter emails, which come by themselves when a
// policy matter is added in their markets or moves to a new stage, and the news roundup, as often as they like, on the
// weekday or the date they pick. Staff viewing as a client see what each person chose.
const ordinal = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;
const emailsLine = (e, org) => `${(org?.regions?.length > 1) ? `${e.regions?.length ? e.regions.map(subregionName).join(', ') : 'All regions'} · ` : ''}${e.matters ? 'Policy matter emails on' : 'No policy matter emails'} · ${e.news === 'off' ? 'no news emails' : `news ${newsEveryLabel(e)}`}${org?.report ? ` · ${e.report === false ? 'no weekly policy report' : 'weekly policy report'}` : ''}`;

function Emails({ org, me, as, reload }) {
  const [v, setV] = useState(me ? { regions: [], ...me.emails } : null);
  const [state, setState] = useState({ busy: false, error: '', saved: false });
  const box = { border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 };
  const legend = { fontSize: '15px', fontWeight: 700, color: '#092847', marginBottom: '2px', padding: 0 };
  if (!me) {
    return (
      <section className="pa-card" aria-labelledby="pa-s-emails">
        <div className="pa-card-h"><h2 id="pa-s-emails" className="pa-h2">Emails</h2><span className="pa-muted" style={{ fontSize: '14px' }}>Each person chooses their own</span></div>
        <div className="pa-card-b">
          <ul className="pa-rows">{org.people.map((p) => (
            <li key={p.key} style={{ padding: '10px 0' }}><strong style={{ color: '#092847' }}>{p.name || p.email}</strong><span className="pa-muted" style={{ display: 'block', fontSize: '14px' }}>{emailsLine(p.emails, org)}</span></li>
          ))}</ul>
        </div>
      </section>
    );
  }
  const set = (patch) => { setV((x) => ({ ...x, ...patch })); setState({ busy: false, error: '', saved: false }); };
  const dirty = JSON.stringify(v) !== JSON.stringify({ regions: [], ...me.emails });
  const save = async () => {
    setState({ busy: true, error: '', saved: false });
    const r = await api('emails', { method: 'POST', as, body: v });
    if (!r.ok) return setState({ busy: false, error: r.data.error || 'That did not save.', saved: false });
    setState({ busy: false, error: '', saved: true });
    reload();
  };
  const us = org.association ? 'your association' : 'your company';
  return (
    <section className="pa-card" aria-labelledby="pa-s-emails">
      <div className="pa-card-h"><h2 id="pa-s-emails" className="pa-h2">Your emails</h2><span className="pa-muted" style={{ fontSize: '14px' }}>Yours alone: colleagues choose their own</span></div>
      <div className="pa-card-b pa-form" style={{ gap: '22px' }}>
        {org.regions.length > 1 ? (
          <fieldset style={box}>
            <legend style={legend}>Your regions</legend>
            <div className="pa-chips">{org.regions.map((k) => {
              const on = !v.regions.length || v.regions.includes(k);
              const toggle = () => {
                const cur = v.regions.length ? v.regions : org.regions;
                const next = on ? cur.filter((x) => x !== k) : [...cur, k];
                if (!next.length) return; // at least one
                set({ regions: next.length === org.regions.length ? [] : org.regions.filter((x) => next.includes(x)) });
              };
              return <button key={k} type="button" className="pa-choice" aria-pressed={on} onClick={toggle}>{subregionName(k)}</button>;
            })}</div>
            <p className="pa-muted" style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.55 }}>Your emails and weekly policy reports cover only the regions you choose, and Policy Atlas opens on them{v.regions.length === 1 ? '' : ' (on all of them when you follow more than one)'}. You can still look at every region from the bar at the top.</p>
          </fieldset>
        ) : null}
        <fieldset style={box}>
          <legend style={legend}>Policy matters</legend>
          <label className="pa-check"><input type="checkbox" checked={v.matters} onChange={(e) => set({ matters: e.target.checked })} /> Email me when a policy matter is added in our markets or moves to a new stage</label>
          <p className="pa-muted" style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.55 }}>These come by themselves, as soon as Policy Atlas has them, together with any story that names {us}. Opening for comment is a stage, so you hear the day a consultation opens. Each email links straight to the policy matter.</p>
        </fieldset>
        <fieldset style={box}>
          <legend style={legend}>Policy news</legend>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 16px', alignItems: 'end' }}>
            <label className="pa-field" style={{ minWidth: '200px' }}>How often
              <select className="pa-select" value={v.news} onChange={(e) => set({ news: e.target.value })}>{NEWS_EVERY.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
            </label>
            {byWeek(v.news) ? (
              <label className="pa-field" style={{ minWidth: '160px' }}>On
                <select className="pa-select" value={v.weekday} onChange={(e) => set({ weekday: Number(e.target.value) })}>{WEEKDAYS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
              </label>
            ) : null}
            {v.news === 'monthly' ? (
              <label className="pa-field" style={{ minWidth: '140px' }}>On the
                <select className="pa-select" value={v.monthday} onChange={(e) => set({ monthday: Number(e.target.value) })}>{Array.from({ length: 31 }, (_, i) => i + 1).map((d) => <option key={d} value={d}>{ordinal(d)}</option>)}</select>
              </label>
            ) : null}
          </div>
          <p className="pa-muted" style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.55 }}>
            {v.news === 'off' ? 'You will not get news emails. The news is always on the News page.'
              : `A roundup of the policy news in your markets, ${newsEveryLabel(v)}, early in the morning (06:00 GMT). Stories on your topics, and any that name ${us}, come first.${v.news === 'monthly' && v.monthday > 28 ? ' In shorter months it comes on the last day of the month.' : ''}`}
          </p>
        </fieldset>
        {org.report ? (
          <fieldset style={box}>
            <legend style={legend}>Weekly policy report</legend>
            <label className="pa-check"><input type="checkbox" checked={v.report !== false} onChange={(e) => set({ report: e.target.checked })} /> Email me the weekly policy report</label>
            <p className="pa-muted" style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.55 }}>It comes every {dayName(org.reportDay)} at the end of the day ({SEND_TIME}), two or three pages on the week. {org.association ? 'Your association' : 'Your company'} chooses the day, below. Every report is also on the <a href="#/reports">Reports</a> page.</p>
          </fieldset>
        ) : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          <button type="button" className="pa-btn" disabled={state.busy || !dirty} onClick={save}>{state.busy ? 'Saving…' : 'Save my emails'}</button>
          {state.saved && !dirty ? <span role="status" style={{ fontSize: '14px', color: '#166534' }}>Saved.</span> : null}
          {state.error ? <span role="alert" style={{ color: '#9A3412', fontSize: '14px' }}>{state.error}</span> : null}
        </div>
      </div>
    </section>
  );
}

export default function Settings({ data, as, ask, reload }) {
  const org = data.org;
  const [open, setOpen] = useState('');
  const [v, setV] = useState(() => (org ? choicesOf(org) : null));
  const [state, setState] = useState({ saving: false, error: '', saved: '' });
  const [day, setDay] = useState(org?.reportDay || 1);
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
  const saveDay = async () => {
    setState({ saving: true, error: '', saved: '' });
    const r = await api('report-day', { method: 'POST', as, body: { day } });
    if (!r.ok) return setState({ saving: false, error: r.data.error || 'That did not save.', saved: '' });
    setState({ saving: false, error: '', saved: 'report' });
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
  const me = org.people.find((p) => p.email === data.user.email); // emails are each person's own choice
  return (
    <div className="pa-stack" style={{ maxWidth: '980px' }}>
      <PageHead kicker="Settings" title={org.name} lead="What you do and what you track. Changes apply at once: Policy Atlas re-checks every matter, story and event against them." />
      {state.saved ? <p className="pa-note" role="status">{state.saved === 'report' ? `Saved. Your weekly policy report now comes every ${dayName(org.reportDay)}.` : 'Saved. Policy Atlas has updated what it flags for you.'}</p> : null}

      <Section id="pa-s-org" title={org.association ? 'Your association' : 'Your company'} open={open === 'org'} onOpen={() => setOpen('org')}
        summary={[org.sectors.length ? and(org.sectors.map(sectorName)) : '', org.names.length ? `Names: ${org.names.join(', ')}` : '', !org.association && org.watch.length ? `Watching: ${org.watch.join(', ')}` : ''].filter(Boolean).join(' · ') || 'Not set up yet'}>
        <OrgFields v={v} set={set} association={org.association} />
        {buttons('org', { about: v.about, sectors: v.sectors, dpi: v.dpi, names: v.names, ...(org.association ? {} : { watch: v.watch }) })}
      </Section>

      <Section id="pa-s-topics" title={`Topics · ${org.topics.length}`} open={open === 'topics'} onOpen={() => setOpen('topics')}
        summary={org.topics.length ? org.topics.slice(0, 8).map(topicName).join(', ') + (org.topics.length > 8 ? ` and ${org.topics.length - 8} more` : '') : 'None chosen'}>
        <TopicPicker v={v} set={set} />
        {buttons('topics', { topics: v.topics }, v.topics.length > 0)}
      </Section>

      <Section id="pa-s-markets" title={rules.blocs === false ? 'Country' : 'Countries and regional bodies'} open={open === 'markets'} onOpen={() => setOpen('markets')}
        summary={[and(org.countries.map(jurisdictionName)), rules.blocs === false ? '' : org.blocs.length ? and(org.blocs.map(jurisdictionName)) : 'no regional bodies'].filter(Boolean).join(' · ')}>
        <MarketPicker org={org} v={v} set={set} />
        {buttons('markets', { countries: v.countries, blocs: v.blocs }, v.countries.length > 0)}
      </Section>

      <Section id="pa-s-people" title={`People · ${org.people.length}`} open={open === 'people'} onOpen={() => setOpen('people')}
        summary={org.people.slice(0, 4).map((p) => p.name || p.email).join(', ') + (org.people.length > 4 ? ` and ${org.people.length - 4} more` : '')}>
        <People data={data} as={as} reload={reload} />
        <div style={{ marginTop: '16px' }}><button type="button" className="pa-btn pa-btn-ghost" onClick={() => setOpen('')}>Done</button></div>
      </Section>

      {me || data.user.staff ? <Emails key={me ? me.email : 'staff'} org={org} me={me} as={as} reload={reload} /> : null}

      {org.report ? (
        <Section id="pa-s-report" title="Weekly policy report" open={open === 'report'} onOpen={() => { setDay(org.reportDay); setOpen('report'); }}
          summary={`Every ${dayName(org.reportDay)}, at the end of the day (${SEND_TIME}), for everyone on the account who keeps it on`}>
          <div className="pa-form" style={{ gap: '14px' }}>
            <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.55 }}>Choose the day {org.association ? 'your association' : 'your company'} gets the report. Each one covers the seven days before it: what the week means for you, what to watch, the news, and the policy matters still open and what changed on them. Our team reviews it during the day and it goes at the end of the day.</p>
            <label className="pa-field" style={{ maxWidth: '260px' }}>Day of the week
              <select className="pa-select" value={day} onChange={(e) => setDay(Number(e.target.value))}>{WEEKDAYS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
            </label>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '20px', alignItems: 'center' }}>
            <button type="button" className="pa-btn" disabled={state.saving || day === org.reportDay} onClick={saveDay}>{state.saving ? 'Saving…' : 'Save'}</button>
            <button type="button" className="pa-btn pa-btn-ghost" onClick={cancel}>Cancel</button>
            {state.error ? <span role="alert" style={{ color: '#9A3412', fontSize: '14px' }}>{state.error}</span> : null}
          </div>
        </Section>
      ) : null}

      <section className="pa-card" aria-labelledby="pa-s-plan">
        <div className="pa-card-h"><h2 id="pa-s-plan" className="pa-h2">Your plan: {org.planName}</h2>{org.planStart ? <span className="pa-muted" style={{ fontSize: '14px' }}>Since {fmtDate(org.planStart)}</span> : null}</div>
        <div className="pa-card-b pa-form">
          <ul className="pa-ticks">{rules.includes.map((t) => <li key={t}>{t}</li>)}</ul>
          {org.regions.length ? <p style={{ margin: 0, fontSize: '15px' }}><strong style={{ color: '#092847' }}>{org.regions.length === 1 ? 'Your region' : `Your ${org.regions.length} regions`}:</strong> {org.regions.map(subregionName).join(', ')}</p> : null}
          <UsageLine org={org} />
          {rules.addRegions ? (
            <div className="pa-note" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 20px', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Add another region whenever you need it, at the same price as your first: {rules.regionPrice} a year. It comes with its own deep dives and its own weekly policy report.</span>
              <button type="button" className="pa-btn pa-btn-ghost" onClick={() => ask('region', null)}>Add a region</button>
            </div>
          ) : null}
          {org.accessUntil ? <p className="pa-muted" style={{ margin: 0, fontSize: '14px' }}>Access until {fmtDate(org.accessUntil)}.</p> : null}
          {rules.next ? (
            <div className="pa-note" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 20px', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>{rules.next}</span>
              <button type="button" className="pa-btn pa-btn-ghost" onClick={() => ask('upgrade', null)}>{rules.upgradeTo ? `Upgrade to ${rules.upgradeTo}` : 'Ask about upgrading'}</button>
            </div>
          ) : null}
          <p className="pa-muted" style={{ margin: 0, fontSize: '13.5px' }}>{plural(org.people.length, 'person', 'people')} can sign in. See <a href={org.association ? '/what-we-do/policy-desk/' : '/what-we-do/corporate-policy-support/#plans'}>every plan</a>.</p>
        </div>
      </section>
    </div>
  );
}
