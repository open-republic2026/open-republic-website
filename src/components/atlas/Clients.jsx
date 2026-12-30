// Policy Atlas, for Open Republic's team only: every client, how they joined, their plan, whether they have finished
// setting up and their open requests; one client's page, where the team changes their plan and access; and one
// request's page, where the team updates it and uploads what it has written (Toch, 20 December 2026: "the Open Republic
// team will draft it, and then we can upload it here"). Clients and requests are kept apart (Toch, 20 December 2026:
// "If I'm looking at clients... I shouldn't see the requests. If I click on that, it should then take me to the
// request section"): the client page only counts their requests and links to them under Requests.
import React, { useEffect, useMemo, useState } from 'react';
import { PLANS, SUBREGIONS, planName, topicName, jurisdictionName, sectorName, requestKindName, isAssociationPlan, statusesFor, UPGRADE_CONTACT_HOURS, subregionName } from '../../lib/atlas/taxonomy.js';
import { api, upload, fmtDate, hrefFor, matterHref, and, plural, PageHead, Back, contactBy } from './ui.jsx';
import { StatusSteps, RequestAbout, UsageLine } from './Requests.jsx';
import { upgradePlans, ContactDue } from './Studio.jsx';
import { TagInput } from './Setup.jsx';

export default function Clients({ data, route }) {
  const p = route.params;
  const f = { q: p.get('q') || '', plan: p.get('plan') || '', show: p.get('show') || '' };
  const set = (k, v) => {
    window.history.replaceState(null, '', hrefFor('/clients', { ...f, [k]: v }));
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  };
  const list = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    return data.orgs.filter((o) => (!f.plan || o.plan === f.plan) && (!q || [o.name, ...o.people.map((x) => x.email)].join(' ').toLowerCase().includes(q))
      && (f.show !== 'open' || o.open) && (f.show !== 'setup' || !o.onboarded) && (f.show !== 'new' || o.source === 'sign-up'));
  }, [data.orgs, f.q, f.plan, f.show]);
  const open = data.requests.filter((r) => !['delivered', 'closed'].includes(r.status)).length;
  return (
    <div className="pa-stack">
      <PageHead kicker="Policy Atlas Studio" title="Clients" lead={`${plural(data.orgs.length, 'client', 'clients')}, ${plural(data.orgs.filter((o) => o.source === 'sign-up').length, 'self sign-up', 'self sign-ups')}, ${plural(open, 'open request', 'open requests')}. Companies and associations sign up on their own, on the free plan; move them to a paid plan here.`} />
      <div className="pa-card" style={{ padding: '14px 22px', display: 'flex', flexWrap: 'wrap', gap: '12px 20px', alignItems: 'end' }}>
        <label className="pa-field" style={{ flex: '1 1 220px' }}>Search<input className="pa-input" type="search" value={f.q} placeholder="Name or email" onChange={(e) => set('q', e.target.value)} /></label>
        <label className="pa-field" style={{ minWidth: '220px' }}>Plan<select className="pa-select" value={f.plan} onChange={(e) => set('plan', e.target.value)}><option value="">All</option>{PLANS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        <div className="pa-seg" role="group" aria-label="Show">
          {[['', 'All'], ['open', 'Open requests'], ['setup', 'Not set up'], ['new', 'Self sign-ups']].map(([k, t]) => <button key={k} type="button" aria-pressed={f.show === k} onClick={() => set('show', k)}>{t}</button>)}
        </div>
      </div>
      <section className="pa-card" aria-label="Clients">
        {list.length ? (
          <div style={{ overflowX: 'auto' }}>
            <table className="pa-table">
              <thead><tr><th scope="col">Client</th><th scope="col">Plan</th><th scope="col">Markets</th><th scope="col">Joined</th><th scope="col">Open</th></tr></thead>
              <tbody>
                {list.map((o) => (
                  <tr key={o.id}>
                    <th scope="row"><a href={'#/client/' + encodeURIComponent(o.id)}>{o.name}</a><span className="pa-muted" style={{ display: 'block', fontWeight: 500, fontSize: '13px' }}>{o.association ? 'Association' : 'Company'} · {plural(o.people.length, 'person', 'people')}{o.active ? '' : ' · access off'}{o.onboarded ? '' : ' · not set up yet'}</span></th>
                    <td>{o.planName}</td>
                    <td>{o.countries.length ? (o.countries.length > 3 ? plural(o.countries.length, 'country', 'countries') : o.countries.map(jurisdictionName).join(', ')) : '·'}{o.blocs.length ? <span className="pa-muted" style={{ display: 'block', fontSize: '13px' }}>{o.blocs.map((b) => (b === 'AFRICA' ? 'Pan-African' : b)).join(', ')}</span> : null}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{fmtDate(o.joined)}<span className="pa-muted" style={{ display: 'block', fontSize: '13px' }}>{o.source === 'sign-up' ? 'Signed up' : 'Added by us'}</span></td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{o.open || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="pa-empty">{data.orgs.length ? 'No clients match.' : 'No clients yet. They appear here as soon as they sign up, or when we add them.'}</p>}
      </section>
    </div>
  );
}

// ---- One client ----
function PlanForm({ o, reload, upgrade }) {
  const [v, setV] = useState({ plan: o.plan, planStart: o.planStart, accessUntil: o.accessUntil, subregions: o.subregions, countryLimit: typeof o.countryLimit === 'number' ? String(o.countryLimit) : '', active: o.active, domains: o.domains, notes: o.notes });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (patch) => setV((x) => ({ ...x, ...patch }));
  const company = !isAssociationPlan(v.plan);
  const paid = ['advisory', 'engagement'].includes(v.plan);
  const save = async () => {
    setBusy(true);
    const body = { id: o.id, ...v, countryLimit: v.countryLimit };
    if (v.plan === o.plan) delete body.plan;
    const r = await api('staff/org', { method: 'POST', body });
    setBusy(false);
    const switched = upgrade && body.plan && body.plan === upgrade.to;
    setMsg(r.ok ? (switched ? 'Saved. Now set their upgrade request to Plan switched (link above), so they get an email.' : 'Saved.') : r.data.error || 'That did not save.');
    if (r.ok) reload();
  };
  return (
    <div className="pa-form">
      {upgrade && upgrade.to && o.plan !== upgrade.to ? (
        <div className="pa-note" style={{ margin: 0 }}>
          {o.name} asked for <strong>{planName(upgrade.to)}</strong> on {fmtDate(upgrade.r.requestedAt)}. Once the contract is signed, switch the plan here and save, then set <a href={`#/studio/request/${encodeURIComponent(upgrade.r._id)}`}>their request</a> to Plan switched.
          {v.plan !== upgrade.to ? <> <button type="button" className="pa-linkbtn" style={{ color: '#137BB0', padding: 0 }} onClick={() => set({ plan: upgrade.to })}>Choose {planName(upgrade.to)}</button></> : null}
        </div>
      ) : null}
      <div className="pa-grid2">
        <label className="pa-field">Plan
          <select id="pa-plan-select" className="pa-select" value={v.plan} onChange={(e) => set({ plan: e.target.value })}>{PLANS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
          {v.plan !== o.plan ? <span className="pa-hint">The plan year starts today unless you set a date below.</span> : null}
        </label>
        <label className="pa-field">Plan started<input className="pa-input" type="date" value={v.planStart} onChange={(e) => set({ planStart: e.target.value })} /></label>
        <label className="pa-field">Access until<input className="pa-input" type="date" value={v.accessUntil} onChange={(e) => set({ accessUntil: e.target.value })} /><span className="pa-hint">Empty for no end date.</span></label>
        <label className="pa-field">Countries they can pick<input className="pa-input" type="number" min="1" max="54" value={v.countryLimit} placeholder={paid && v.subregions.length ? 'Every country in the subregion' : 'The plan\'s number (one)'} onChange={(e) => set({ countryLimit: e.target.value })} /></label>
      </div>
      {company ? (
        <div className="pa-field">Subregions{paid ? '' : ' (for Policy Advisory and Policy Engagement)'}
          <div className="pa-chips">{SUBREGIONS.map(([k, t]) => <button key={k} type="button" className="pa-choice" aria-pressed={v.subregions.includes(k)} onClick={() => set({ subregions: v.subregions.includes(k) ? v.subregions.filter((x) => x !== k) : [...v.subregions, k] })}>{t}</button>)}</div>
          <span className="pa-hint">The client then picks among the countries of these subregions.{paid && v.subregions.length > 1 ? ` Each counts as a region: ${v.subregions.length} regions means ${v.subregions.length} times the deep dives, and a weekly policy report for each.` : ''}</span>
        </div>
      ) : null}
      <div className="pa-field">Email domains that join this client
        <TagInput value={v.domains} onChange={(domains) => set({ domains })} placeholder="For example acme.com" label="Email domains" />
      </div>
      <label className="pa-field">Internal notes<textarea className="pa-textarea" style={{ minHeight: '80px' }} value={v.notes} onChange={(e) => set({ notes: e.target.value })} /></label>
      <label className="pa-check"><input type="checkbox" checked={v.active} onChange={(e) => set({ active: e.target.checked })} /> Access on</label>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <button type="button" className="pa-btn" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save plan and access'}</button>
        {msg ? <span role="status" style={{ fontSize: '14px' }}>{msg}</span> : null}
      </div>
    </div>
  );
}

// msg is kept by the client page: a save or upload changes the request, which redraws this row from fresh data
function RequestAdmin({ r, matters, reload, focus, msg, setMsg, plans }) {
  const [v, setV] = useState({ status: r.status, title: r.title, summary: r.summary || '', update: '', notify: true });
  const [busy, setBusy] = useState(false);
  const set = (patch) => setV((x) => ({ ...x, ...patch }));
  const save = async () => {
    setBusy(true);
    const body = { id: r._id, notify: v.notify, update: v.update };
    if (v.status !== r.status) body.status = v.status;
    if (v.title !== r.title) body.title = v.title;
    if (v.summary !== (r.summary || '')) body.summary = v.summary;
    const res = await api('staff/request', { method: 'POST', body });
    setBusy(false);
    setMsg(res.ok ? (v.notify && (v.update || body.status) ? 'Saved, and the client has been emailed.' : 'Saved.') : res.data.error || 'That did not save.');
    if (res.ok) { set({ update: '' }); reload(); }
  };
  const send = async (file) => {
    if (!file) return;
    setBusy(true);
    const res = await upload(`staff/upload?id=${encodeURIComponent(r._id)}&name=${encodeURIComponent(file.name)}&notify=${v.notify}`, file);
    setBusy(false);
    setMsg(res.ok ? `Uploaded. The request is delivered${v.notify ? ' and the client has been emailed' : ''}.` : res.data.error || 'The upload did not work.');
    if (res.ok) reload();
  };
  const on = (r.matters || []).map((id) => matters[id]).filter(Boolean);
  const upgrade = r.kind === 'upgrade';
  return (
    <li id={'req-' + r._id} className={'pa-req' + (focus ? ' pa-req-focus' : '')}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <p className="pa-kicker" style={{ fontSize: '12px' }}>{requestKindName(r.kind, r.region)}{plans ? ` · ${plans.text}` : ''}{r.price ? ` · ${r.price}` : ''}</p>
        <span className="pa-muted" style={{ fontSize: '13.5px' }}>Asked {fmtDate(r.requestedAt)}{r.requestedBy ? ` by ${r.requestedBy}` : ''}</span>
      </div>
      <StatusSteps status={r.status} kind={r.kind} region={r.region} />
      {upgrade ? <UpgradeSteps r={r} to={plans && plans.to} /> : null}
      {on.length ? <p style={{ margin: 0, fontSize: '14px' }}><span className="pa-muted">On: </span>{on.map((m, i) => <React.Fragment key={m._id}>{i ? ', ' : ''}<a href={matterHref(m.slug)}>{m.title}</a></React.Fragment>)}</p> : null}
      <RequestAbout r={r} />
      {r.message ? <p className="pa-quote">{r.message}</p> : null}
      {(r.updates || []).length ? <ol className="pa-updates">{r.updates.map((u) => <li key={u._key}><span className="pa-tl-d">{fmtDate(u.date)}</span> {u.text}</li>)}</ol> : null}
      <div className="pa-grid2">
        <label className="pa-field">Title<input className="pa-input" value={v.title} onChange={(e) => set({ title: e.target.value })} /></label>
        <label className="pa-field">Where it stands<select className="pa-select" value={v.status} onChange={(e) => set({ status: e.target.value })}>{statusesFor(r.kind, r.region).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
      </div>
      <label className="pa-field">Update for the client<textarea className="pa-textarea" style={{ minHeight: '70px' }} value={v.update} placeholder="For example: we have agreed the scope and will deliver on 15 January." onChange={(e) => set({ update: e.target.value })} /></label>
{upgrade ? null : (      <label className="pa-field">In short (shown with the delivered PDF)<textarea className="pa-textarea" style={{ minHeight: '70px' }} value={v.summary} onChange={(e) => set({ summary: e.target.value })} /></label>)}
      <label className="pa-check"><input type="checkbox" checked={v.notify} onChange={(e) => set({ notify: e.target.checked })} /> Email the client about this change</label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
        <button type="button" className="pa-btn" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save'}</button>
        {upgrade ? null : (
          <label className="pa-btn pa-btn-ghost" style={{ cursor: busy ? 'progress' : 'pointer' }}>
            {r.hasFile ? 'Replace the PDF' : 'Upload the PDF and deliver'}
            <input type="file" accept="application/pdf" className="pa-sr" disabled={busy} onChange={(e) => send(e.target.files?.[0])} />
          </label>
        )}
        {r.hasFile ? <a href={`/api/atlas/file?id=${encodeURIComponent(r._id)}`} style={{ fontSize: '14px', fontWeight: 700 }}>Download the PDF</a> : null}
        {msg ? <span role="status" style={{ fontSize: '14px' }}>{msg}</span> : null}
      </div>
    </li>
  );
}

// What the team does with a plan upgrade, step by step (Toch, 20 December 2026: contact within 48 hours, invoice and
// contract, then switch the plan, usually within a week). Each step is struck through once the request has moved past it.
const STEP_AT = { received: 0, scoping: 1, drafting: 2, review: 2, delivered: 3, closed: 3 };
function UpgradeSteps({ r, to }) {
  const at = STEP_AT[r.status] ?? 0;
  const due = contactBy(r.requestedAt, UPGRADE_CONTACT_HOURS);
  const plan = to ? planName(to) : 'the new plan';
  return (
    <div className="pa-note pa-next">
      <p style={{ margin: 0, fontWeight: 700 }}>What to do next</p>
      <ol>
        <li data-done={at > 0 ? '' : undefined}>Contact {r.requestedBy || 'them'} within {UPGRADE_CONTACT_HOURS} hours{due ? `, by ${due.when}` : ''}, or reply to the request email in the team inbox. Then set this request to Contacted. <ContactDue r={r} /></li>
        <li data-done={at > 1 ? '' : undefined}>{r.region ? 'Send the invoice and the addendum for the new region' : 'Agree the plan, then send the invoice and the contract'}. Set it to Invoice and contract sent.</li>
        {r.region ? (
          <li data-done={at > 2 ? '' : undefined}>Once the addendum is signed, set this request to Region added. Policy Atlas adds {subregionName(r.region)} with its countries and regional bodies, and emails the client.</li>
        ) : (
          <li data-done={at > 2 ? '' : undefined}>Once it is signed, choose {plan} under Plan and access on their client page{['advisory', 'engagement'].includes(to) ? ', pick their subregion' : ''} and save. Then come back here and set this request to Plan switched: the client gets an email.</li>
        )}
      </ol>
      {at < 3 && !r.region && r.orgId ? <a href={`#/client/${encodeURIComponent(r.orgId)}?focus=plan`} style={{ fontWeight: 700, alignSelf: 'flex-start' }}>Go to their Plan and access</a> : null}
    </div>
  );
}

export function ClientPage({ data, id, route, setAs, reload }) {
  const o = data.orgs.find((x) => x.id === id);
  const old = route.params.get('request') || ''; // older links (emails sent before 20 December 2026) named a request here
  const focusPlan = route.params.get('focus') === 'plan';
  useEffect(() => {
    if (old) { window.location.replace('#/studio/request/' + encodeURIComponent(old)); return; }
    if (!focusPlan) return;
    const el = document.getElementById('pa-plan-select');
    if (!el) return;
    el.scrollIntoView({ block: 'center' });
    el.focus({ preventScroll: true });
  }, [old, focusPlan]);
  const back = <a className="pa-back" href="#/clients"><Back /> All clients</a>;
  if (!o) return <div className="pa-stack">{back}<p className="pa-note pa-note-warn">This client was not found.</p></div>;
  const requests = data.requests.filter((r) => r.orgId === o.id);
  const openUp = requests.find((r) => r.kind === 'upgrade' && !r.region && !['delivered', 'closed'].includes(r.status));
  const upgrade = openUp ? { r: openUp, ...upgradePlans(openUp, data.orgs) } : null;
  const fresh = requests.filter((r) => r.status === 'received').length;
  const open = requests.filter((r) => !['received', 'delivered', 'closed'].includes(r.status)).length;
  const done = requests.length - fresh - open;
  const theirs = (show) => hrefFor('/studio/requests', { client: o.id, show });
  return (
    <div className="pa-stack">
      {back}
      <PageHead kicker={`${o.association ? 'Association' : 'Company'} · ${o.source === 'sign-up' ? `signed up ${fmtDate(o.joined)}` : `added ${fmtDate(o.joined)}`}`} title={o.name}
        lead={`${planName(o.plan)}${o.planStart ? ` since ${fmtDate(o.planStart)}` : ''}${o.accessUntil ? `, until ${fmtDate(o.accessUntil)}` : ''}${o.onboarded ? '' : ' · has not finished setting up'}${o.active ? '' : ' · access off'}`}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button type="button" className="pa-btn" onClick={() => { setAs(o.id); window.location.hash = '#/'; }}>See the portal as {o.name.length > 24 ? 'them' : o.name}</button>
          <button type="button" className="pa-btn pa-btn-ghost" onClick={() => { setAs(o.id); window.location.hash = '#/settings'; }}>Change what they track</button>
        </div>
      </PageHead>
      <div className="pa-split">
        <div className="pa-stack">
          <section className="pa-card" aria-labelledby="pa-c-plan"><div className="pa-card-h"><h2 id="pa-c-plan" className="pa-h2">Plan and access</h2></div><div className="pa-card-b"><PlanForm o={o} reload={reload} upgrade={upgrade} /></div></section>
        </div>
        <div className="pa-stack">
          <section className="pa-card" aria-labelledby="pa-c-req">
            <div className="pa-card-h"><h2 id="pa-c-req" className="pa-h2">Requests · {requests.length}</h2></div>
            <div className="pa-card-b" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {requests.length ? (
                <ul className="pa-counts">
                  <li><a href={theirs('')}><strong>{fresh}</strong> new</a></li>
                  <li><a href={theirs('')}><strong>{open}</strong> in hand</a></li>
                  <li><a href={theirs('done')}><strong>{done}</strong> delivered or closed</a></li>
                </ul>
              ) : <p className="pa-empty" style={{ padding: 0 }}>No requests yet.</p>}
              <UsageLine org={o} />
              {requests.length ? <a className="pa-btn pa-btn-ghost" style={{ alignSelf: 'flex-start' }} href={theirs(fresh + open ? '' : 'all')}>See their requests</a> : null}
            </div>
          </section>
          <section className="pa-card" aria-labelledby="pa-c-track">
            <div className="pa-card-h"><h2 id="pa-c-track" className="pa-h2">What they track</h2></div>
            <dl className="pa-review pa-review-stack pa-card-b">
              <dt>What they do</dt><dd>{o.about || '·'}</dd>
              <dt>{o.association ? 'Members include' : 'They are'}</dt><dd>{o.sectors.length ? and(o.sectors.map(sectorName)) : '·'}</dd>
              <dt>Countries</dt><dd>{o.countries.length ? and(o.countries.map(jurisdictionName)) : '·'}</dd>
              <dt>Regional bodies</dt><dd>{o.blocs.length ? and(o.blocs.map(jurisdictionName)) : '·'}</dd>
              <dt>Topics · {o.topics.length}</dt><dd>{o.topics.slice(0, 8).map(topicName).join(', ') || '·'}{o.topics.length > 8 ? '…' : ''}</dd>
              <dt>Names</dt><dd>{o.names.join(', ') || '·'}</dd>
              <dt>{o.association ? 'Members watched' : 'Watching'}</dt><dd>{o.watch.join(', ') || '·'}</dd>
            </dl>
          </section>
          <section className="pa-card" aria-labelledby="pa-c-people">
            <div className="pa-card-h"><h2 id="pa-c-people" className="pa-h2">People · {o.people.length}</h2></div>
            <ul className="pa-links pa-card-b">{o.people.map((x) => <li key={x.key}><strong style={{ color: '#092847' }}>{x.name || x.email}</strong><br /><a href={'mailto:' + x.email}>{x.email}</a></li>)}</ul>
          </section>
        </div>
      </div>
    </div>
  );
}

// One request, under the Studio's Requests: where it stands, the update for the client, the PDF, and for a plan
// upgrade or a new region the steps to follow. The client's page is one click away.
export function StudioRequestPage({ data, id, reload }) {
  const [msg, setMsg] = useState('');
  const back = <a className="pa-back" href="#/studio/requests"><Back /> All requests</a>;
  const r = data.requests.find((x) => x._id === id);
  if (!r) return <div className="pa-stack">{back}<p className="pa-note pa-note-warn">This request was not found.</p></div>;
  const o = data.orgs.find((x) => x.id === r.orgId);
  const matters = Object.fromEntries(data.matters.map((m) => [m._id, m]));
  const plans = r.kind === 'upgrade' ? upgradePlans(r, data.orgs) : null;
  const others = data.requests.filter((x) => x.orgId === r.orgId && x._id !== r._id).length;
  return (
    <div className="pa-stack">
      {back}
      <PageHead kicker={`Request · ${requestKindName(r.kind, r.region)}`} title={r.title}
        lead={`From ${o ? o.name : r.org || 'a client'}`} />
      <div className="pa-split">
        <ul className="pa-reqs">
          <RequestAdmin key={r._id + r.status + (r.updates || []).length + r.hasFile} r={r} matters={matters} reload={reload} focus={false} msg={msg} setMsg={setMsg} plans={plans} />
        </ul>
        {o ? (
          <section className="pa-card" aria-labelledby="pa-r-client" style={{ alignSelf: 'flex-start' }}>
            <div className="pa-card-h"><h2 id="pa-r-client" className="pa-h2">Client</h2></div>
            <div className="pa-card-b" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.5 }}><a href={`#/client/${encodeURIComponent(o.id)}`} style={{ fontWeight: 700 }}>{o.name}</a><br /><span className="pa-muted">{planName(o.plan)}{o.planStart ? ` since ${fmtDate(o.planStart)}` : ''}{o.accessUntil ? `, until ${fmtDate(o.accessUntil)}` : ''}</span></p>
              <UsageLine org={o} />
              {others ? <a href={hrefFor('/studio/requests', { client: o.id, show: 'all' })} style={{ fontSize: '14px', fontWeight: 700 }}>{plural(others, 'other request', 'other requests')} from them</a> : null}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
