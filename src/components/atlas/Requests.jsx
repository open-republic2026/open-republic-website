// Policy Atlas: the client's requests (deep dives, policy responses, introductions, questions, upgrades), where each
// stands, the team's updates and the PDF when it is delivered. Open Republic's team writes the deep dive or the policy
// response, uploads it from the Clients page, and the client sees it here (Toch, 20 December 2026).
import React, { useEffect } from 'react';
import { requestKindName, requestStatusName, statusesFor } from '../../lib/atlas/taxonomy.js';
import { fmtDate, hrefFor, matterHref, Arrow, plural, PageHead } from './ui.jsx';

const FLOW = ['received', 'scoping', 'drafting', 'review', 'delivered'];

export function StatusSteps({ status, kind, region }) {
  const at = FLOW.indexOf(status);
  if (at < 0) return <span className="pa-pill" style={{ background: '#E4E8EC' }}>{requestStatusName(status, kind, region)}</span>;
  return (
    <ol className="pa-steps" aria-label={`Where it stands: ${requestStatusName(status, kind, region)}`}>
      {FLOW.map((k, i) => <li key={k} data-done={i < at ? '' : undefined} data-now={i === at ? '' : undefined}>{statusesFor(kind, region).find((s) => s[0] === k)[1]}</li>)}
    </ol>
  );
}

// What the plan includes and what has been used, for the top of the page and the request dialog
export function UsageLine({ org }) {
  if (!org) return null;
  const u = org.usage || {};
  const parts = [];
  if (u.deepDives) parts.push(`${u.deepDives.used} of ${u.deepDives.n} deep ${u.deepDives.n === 1 ? 'dive' : 'dives'} ${u.deepDives.per === 'month' ? 'this month' : 'this plan year'}`);
  if (u.responses) parts.push(`${u.responses.used} of ${u.responses.n} policy responses this plan year${u.responses.used >= u.responses.n ? `, further ones ${u.responses.extra} each` : ''}`);
  if (u.responsePrice) parts.push(`Policy responses ${u.responsePrice} each`);
  if (!parts.length) return null;
  return <p className="pa-chip" style={{ margin: 0, fontSize: '13.5px', padding: '8px 12px' }}>{parts.join(' · ')}</p>;
}

// Which of the plan's deep dives or policy responses a request is, this plan year (Toch, 20 December 2026: "1 of 6",
// "1 of 8"). A request closed without delivery was cancelled and does not count, as on the server.
export function allowanceLabels(requests, org) {
  const u = org?.usage || {};
  const out = {};
  [['deep-dive', u.deepDives, 'Deep dive'], ['policy-response', u.responses, 'Policy response']].forEach(([kind, a, name]) => {
    if (!a) return;
    const mine = requests
      .filter((r) => r.kind === kind && !(r.status === 'closed' && !r.deliveredAt) && (r.requestedAt || '') >= (a.since || ''))
      .sort((x, y) => (x.requestedAt || '').localeCompare(y.requestedAt || '') || x._id.localeCompare(y._id));
    mine.forEach((r, i) => { out[r._id] = i < a.n ? `${name} ${i + 1} of ${a.n}` : `${name} ${i + 1}, beyond the ${a.n} in your ${u.responses ? 'retainer' : 'plan'}`; });
  });
  return out;
}

// Who the client asked to lead it, and what it is about when it is not a policy matter (a news story, or their words)
export function RequestAbout({ r }) {
  return (
    <>
      {r.lead ? <p style={{ margin: 0, fontSize: '14px' }}><span className="pa-muted">Asked to lead: </span><strong style={{ color: '#092847' }}>{r.lead.name}</strong>{r.lead.title ? `, ${r.lead.title}` : ''}{r.lead.country ? ` (${r.lead.country})` : ''}</p> : null}
      {r.story ? <p style={{ margin: 0, fontSize: '14px' }}><span className="pa-muted">On the news: </span>{r.story.url ? <a href={r.story.url} target="_blank" rel="noopener noreferrer">{r.story.title}<span className="pa-sr"> (opens in a new tab)</span></a> : r.story.title}{r.story.date ? <span className="pa-muted"> · {fmtDate(r.story.date)}</span> : null}</p> : null}
      {r.about ? <p style={{ margin: 0, fontSize: '14px' }}><span className="pa-muted">About: </span>{r.about}</p> : null}
    </>
  );
}

function RequestCard({ r, data, as, focus, nth }) {
  const byId = Object.fromEntries(data.matters.map((m) => [m._id, m]));
  const matters = (r.matters || []).map((id) => byId[id]).filter(Boolean);
  const staffAll = data.user.staff && !data.org;
  return (
    <li id={'req-' + r._id} className={'pa-req' + (focus ? ' pa-req-focus' : '')}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <p className="pa-kicker" style={{ fontSize: '12px' }}>{nth || requestKindName(r.kind, r.region)}{r.price ? ` · ${r.price}` : ''}</p>
        <span className="pa-muted" style={{ fontSize: '13.5px' }}>Asked {fmtDate(r.requestedAt)}{r.requestedBy ? ` by ${r.requestedBy}` : ''}{staffAll && r.org ? <> · <a href={'#/client/' + encodeURIComponent(r.orgId)}>{r.org}</a></> : null}</span>
      </div>
      <h2 className="pa-h2" style={{ fontSize: '18px' }}>{r.title}</h2>
      <StatusSteps status={r.status} kind={r.kind} region={r.region} />
      {matters.length ? <p style={{ margin: 0, fontSize: '14px' }}><span className="pa-muted">On: </span>{matters.map((m, i) => <React.Fragment key={m._id}>{i ? ', ' : ''}<a href={matterHref(m.slug)}>{m.title}</a></React.Fragment>)}</p> : null}
      <RequestAbout r={r} />
      {r.message ? <p className="pa-quote">{r.message}</p> : null}
      {r.summary ? <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.55 }}><strong style={{ color: '#092847' }}>In short: </strong>{r.summary}</p> : null}
      {(r.updates || []).length ? (
        <ol className="pa-updates" aria-label="Updates from Open Republic">
          {r.updates.map((u) => <li key={u._key}><span className="pa-tl-d">{fmtDate(u.date)}</span> {u.text}</li>)}
        </ol>
      ) : null}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 16px', alignItems: 'center' }}>
        {r.hasFile ? <a className="pa-btn" href={`/api/atlas/file?id=${encodeURIComponent(r._id)}${as ? '&as=' + encodeURIComponent(as) : ''}`}>Download PDF <Arrow /></a> : null}
        {r.deliveredAt ? <span className="pa-muted" style={{ fontSize: '13.5px' }}>Delivered {fmtDate(r.deliveredAt)}</span> : null}
        {data.user.staff ? <a href={'#/client/' + encodeURIComponent(r.orgId) + '?request=' + encodeURIComponent(r._id)} style={{ fontSize: '14px', fontWeight: 700 }}>Open in the Studio</a> : null}
      </div>
    </li>
  );
}

export default function Requests({ data, as, ask, route }) {
  const { requests, org, user } = data;
  const focus = route.params.get('id') || '';
  const staffAll = user.staff && !org;
  const asks = org?.rules?.asks || [];
  useEffect(() => { if (focus) document.getElementById('req-' + focus)?.scrollIntoView({ block: 'start' }); }, [focus]);
  const open = requests.filter((r) => !['delivered', 'closed'].includes(r.status));
  const done = requests.filter((r) => ['delivered', 'closed'].includes(r.status));
  const nths = org ? allowanceLabels(requests, org) : {};

  return (
    <div className="pa-stack">
      <PageHead kicker="Requests" title={staffAll ? 'Every client request' : 'Your requests'}
        lead={staffAll ? 'What clients have asked for, newest first. Open a client to update a request or deliver it.'
          : 'What you have asked Open Republic for, where each request stands, our updates, and the deep dives and policy responses we deliver.'}>
        {org ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {asks.includes('policy-response') ? <button type="button" className="pa-btn" onClick={() => ask('policy-response', null)}>Request a policy response</button> : null}
            {asks.includes('deep-dive') ? <button type="button" className={'pa-btn' + (asks.includes('policy-response') ? ' pa-btn-ghost' : '')} onClick={() => ask('deep-dive', null)}>Ask for a deep dive</button> : null}
            {asks.includes('introduction') ? <button type="button" className="pa-btn pa-btn-ghost" onClick={() => ask('introduction', null)}>Ask for an introduction</button> : null}
            {asks.includes('question') ? <button type="button" className="pa-btn pa-btn-ghost" onClick={() => ask('question', null)}>Ask a question</button> : null}
          </div>
        ) : null}
      </PageHead>
      {org ? <UsageLine org={org} /> : null}
      {org && asks.includes('upgrade') && org.rules.next ? (
        <div className="pa-note" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 20px', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>{org.rules.next}</span>
          <button type="button" className="pa-btn pa-btn-ghost" onClick={() => ask('upgrade', null)}>{org.rules.upgradeTo ? `Upgrade to ${org.rules.upgradeTo}` : 'Ask about upgrading'}</button>
        </div>
      ) : null}
      {requests.length ? (
        <>
          {open.length ? <section aria-labelledby="pa-open-r" className="pa-stack" style={{ gap: '12px' }}><h2 id="pa-open-r" className="pa-h2">In progress · {open.length}</h2><ul className="pa-reqs">{open.map((r) => <RequestCard key={r._id} r={r} data={data} as={as} focus={focus === r._id} nth={nths[r._id]} />)}</ul></section> : null}
          {done.length ? <section aria-labelledby="pa-done-r" className="pa-stack" style={{ gap: '12px' }}><h2 id="pa-done-r" className="pa-h2">Delivered and closed · {done.length}</h2><ul className="pa-reqs">{done.map((r) => <RequestCard key={r._id} r={r} data={data} as={as} focus={focus === r._id} nth={nths[r._id]} />)}</ul></section> : null}
        </>
      ) : (
        <section className="pa-card"><p className="pa-empty">{staffAll ? 'No requests yet.' : `No requests yet. Open any policy matter to ask about it, or use the buttons above.`}</p></section>
      )}
      {requests.length ? <p className="pa-muted" style={{ margin: 0, fontSize: '13.5px' }}>{plural(requests.length, 'request', 'requests')} in all.</p> : null}
    </div>
  );
}
