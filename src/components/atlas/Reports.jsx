// Policy Atlas: the weekly policy report (Toch, 20 December 2026). Clients on Policy Advisory, Policy Engagement or the
// Association Policy Desk retainer get one a week, on the day they pick in Settings, at the end of that day: what it means for
// them, what to watch that week, the week's news, what changed on their policy matters, the ones still open, and the
// rest of the month's news. The Reports page keeps every report that has gone out, for the period the client chooses;
// each prints to two or three pages. The team reads, edits and approves each one in the Studio first (StudioReport).
// The server side is netlify/lib/atlas-reports.mjs.
import React, { useEffect, useMemo, useState } from 'react';
import { WEEKDAYS, stageName, weekSpan, subregionName } from '../../lib/atlas/taxonomy.js';
import {
  api, fmtDate, place, hrefFor, matterHref, plural, PageHead, Back, RangePicker, readRange, keepRange, rangeDates, rangeLabel,
} from './ui.jsx';

export const REPORT_RANGES = [['21', 'Last 3 weeks'], ['30', 'Last month'], ['90', 'Last 3 months'], ['180', 'Last 6 months'], ['365', 'Last 12 months'], ['all', 'All time'], ['custom', 'Choose dates']];
export const SEND_TIME = '16:00 GMT';
export const dayName = (n) => (WEEKDAYS.find(([k]) => k === Number(n)) || [0, 'Monday'])[1];
export const weekText = weekSpan;
const paras = (t) => String(t || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
const stageLine = (m) => [
  place(m.jurisdiction),
  m.stage === 'consultation' && m.commentDeadline ? `Open for comment until ${fmtDate(m.commentDeadline)}` : stageName(m.stage),
  m.effectiveDate ? `In force from ${fmtDate(m.effectiveDate)}` : '',
].filter(Boolean).join(' · ');

// The report itself, as the client reads it. The Studio passes its own editors for the two written parts.
// A change or an update, linked to where it was published when we have the link (Toch, 20 December 2026: "those
// 'latest' ... should be hyperlinked so that I can click on it")
// A link to a policy matter in the portal. Its address is a full one, outside this page (?from=report), so it still
// works in a printed or saved PDF of the report; in the portal a click just moves to the matter's page.
function MatterLink({ slug, className, children }) {
  const h = matterHref(slug);
  const full = typeof window === 'undefined' ? h : `${window.location.origin}${window.location.pathname}?from=report${h}`;
  const go = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.location.hash = h;
  };
  return <a className={className} href={full} onClick={go}>{children}</a>;
}

function SourceLink({ url, children }) {
  if (!url) return children;
  return <a className="pa-report-src" href={url} target="_blank" rel="noopener noreferrer">{children}<span className="pa-sr"> (source, opens in a new tab)</span></a>;
}

export function ReportView({ r, soWhatSlot, actionsSlot, status }) {
  const counts = r.counts || {};
  return (
    <article className="pa-report">
      {/* on paper only: the brand at the top and a line at the end, so a printed or saved report stands on its own */}
      <p className="pa-print-brand" aria-hidden="true"><img src="/images/logo/wordmark-navy.svg" alt="" width="132" height="20" /><span>Policy Atlas</span></p>
      <header className="pa-report-h">
        <p className="pa-kicker">Weekly policy report{r.org ? ` · ${r.org}` : ''}{r.region ? ` · ${subregionName(r.region)}` : ''}</p>
        <h1 className="pa-h1">The week of {weekText(r.from, r.to)}</h1>
        {status ? <p className="pa-muted" style={{ margin: 0 }}>{status}</p> : null}
      </header>
      <section className="pa-report-s pa-report-so" aria-labelledby="pa-r-so">
        <h2 id="pa-r-so" className="pa-h2">What it means for you</h2>
        {soWhatSlot || paras(r.soWhat).map((p, i) => <p key={i}>{p}</p>)}
      </section>
      {actionsSlot || (r.actions || []).length ? (
        <section className="pa-report-s" aria-labelledby="pa-r-act">
          <h2 id="pa-r-act" className="pa-h2">What to watch this week</h2>
          {actionsSlot || <ul className="pa-report-acts">{r.actions.map((a) => <li key={a._key}>{a.text}</li>)}</ul>}
        </section>
      ) : null}
      <section className="pa-report-s" aria-labelledby="pa-r-week">
        <h2 id="pa-r-week" className="pa-h2">News this week · {counts.week || 0}{counts.week > (r.week || []).length ? <span className="pa-muted" style={{ fontWeight: 500, fontSize: '14px' }}> (the {r.week.length} that matter most)</span> : null}</h2>
        {(r.week || []).length ? (
          <ul className="pa-report-list">
            {r.week.map((n) => (
              <li key={n._key}>
                {n.aimed ? <p className="pa-report-tag">{n.aimed === 'you' ? 'Names you' : 'Names a company you watch'}</p> : null}
                <a className="pa-report-t" href={n.url} target="_blank" rel="noopener noreferrer">{n.title}<span className="pa-sr"> (opens in a new tab)</span></a>
                <p className="pa-report-m">{[n.publisher, fmtDate(n.date), place(n.jurisdiction)].filter(Boolean).join(' · ')}</p>
                {n.summary ? <p className="pa-report-p">{n.summary}</p> : null}
                {n.matterSlug ? <p className="pa-report-m"><span>Policy matter: </span><MatterLink slug={n.matterSlug}>{n.matterTitle}</MatterLink></p> : null}
              </li>
            ))}
          </ul>
        ) : <p className="pa-muted" style={{ margin: 0 }}>No new stories in your markets this week.</p>}
      </section>
      {(r.changes || []).length ? (
        <section className="pa-report-s" aria-labelledby="pa-r-ch">
          <h2 id="pa-r-ch" className="pa-h2">What changed on your policy matters</h2>
          <ul className="pa-report-list">
            {r.changes.map((c) => (
              <li key={c._key}>
                <MatterLink className="pa-report-t" slug={c.slug}>{c.title}</MatterLink>
                <p className="pa-report-m">{[fmtDate(c.date), place(c.jurisdiction), c.stage ? `Now ${stageName(c.stage).toLowerCase()}` : ''].filter(Boolean).join(' · ')}</p>
                {c.headline ? <p className="pa-report-p"><SourceLink url={c.url}>{c.headline}</SourceLink></p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {(r.open || []).length ? (
        <section className="pa-report-s" aria-labelledby="pa-r-open">
          <h2 id="pa-r-open" className="pa-h2">Policy matters still open · {r.open.length}{counts.openTotal > r.open.length ? <span className="pa-muted" style={{ fontWeight: 500, fontSize: '14px' }}> of {counts.openTotal} in your markets</span> : null}</h2>
          <ul className="pa-report-list pa-report-open">
            {r.open.map((m) => (
              <li key={m._key}>
                {m.aimed ? <p className="pa-report-tag">{m.aimed === 'you' ? 'Aimed at you' : 'Names a company you watch'}</p> : null}
                <MatterLink className="pa-report-t" slug={m.slug}>{m.title}</MatterLink>
                <p className="pa-report-m">{stageLine(m)}</p>
                {m.latest ? <p className="pa-report-p">Latest: {m.latestHeadline ? <>{fmtDate(m.latestDate, m.latestPrecision)}: <SourceLink url={m.latestUrl}>{m.latestHeadline}</SourceLink></> : m.latest}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {(r.month || []).length ? (
        <section className="pa-report-s" aria-labelledby="pa-r-month">
          <h2 id="pa-r-month" className="pa-h2">News from the past month</h2>
          <ul className="pa-report-list pa-report-month">
            {r.month.map((n) => (
              <li key={n._key}>
                <a href={n.url} target="_blank" rel="noopener noreferrer">{n.title}<span className="pa-sr"> (opens in a new tab)</span></a>
                <span className="pa-report-m"> {[fmtDate(n.date), place(n.jurisdiction)].filter(Boolean).join(' · ')}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <p className="pa-print-foot" aria-hidden="true">Policy Atlas by Open Republic, for {r.org || 'our client'}. Every story links to its source; this report is not legal advice. <a href="https://open-republic.co" style={{ whiteSpace: 'nowrap' }}>open-republic.co</a></p>
    </article>
  );
}

// ---- The client's Reports page ----
export default function Reports({ data, route, as, ask }) {
  const org = data.org;
  const p = route.params;
  const r = readRange(p, 'reports', '90', REPORT_RANGES);
  const [list, setList] = useState(null);
  useEffect(() => {
    if (!org?.report) return undefined;
    let live = true;
    api('reports', { as }).then((res) => { if (live) setList(res.ok ? res.data.reports || [] : []); });
    return () => { live = false; };
  }, [as, org?.report]);
  const setMany = (patch) => {
    const next = { ...r, ...patch };
    keepRange('reports', next);
    window.history.replaceState(null, '', hrefFor('/reports', { range: next.range === '90' ? '' : next.range, from: next.range === 'custom' ? next.from : '', to: next.range === 'custom' ? next.to : '' }));
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  };
  const { from, to } = rangeDates(r, data.today);
  // With more than one region, the bar at the top picks one region's reports, or all of them
  const shown = useMemo(() => (list || []).filter((x) => (!from || x.sendOn >= from) && (!to || x.sendOn <= to) && (!data.region || !x.region || x.region === data.region)), [list, from, to, data.region]);
  const many = (org?.regions || []).length > 1;
  if (!org) return <PageHead kicker="Reports" title="Weekly policy reports" lead="Choose a client to see their reports." />;
  if (!org.report) {
    const plan = org.association ? 'the Association Policy Desk annual retainer' : 'Policy Advisory and Policy Engagement';
    return (
      <div className="pa-stack">
        <PageHead kicker="Reports" title="Weekly policy reports"
          lead={`Every week, on the day you choose, a report of two or three pages: what the week means for ${org.association ? 'your association' : 'your company'}, what to watch, the news, and every open policy matter and what changed on it. It comes with ${plan}.`} />
        {(org.rules?.asks || []).includes('upgrade') ? (
          <div className="pa-note" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 20px', alignItems: 'center', justifyContent: 'space-between', margin: 0 }}>
            <span>{org.rules.next}</span>
            <button type="button" className="pa-btn pa-btn-ghost" onClick={() => ask('upgrade', null)}>{org.rules.upgradeTo ? `Upgrade to ${org.rules.upgradeTo}` : 'Ask about upgrading'}</button>
          </div>
        ) : null}
      </div>
    );
  }
  return (
    <div className="pa-stack">
      <PageHead kicker="Reports" title="Weekly policy reports"
        lead={`${many ? `You get one report for each of your ${org.regions.length} regions` : 'Your report comes'} every ${dayName(org.reportDay)} at the end of the day (${SEND_TIME}). Each one covers the seven days before: what it means for you, what to watch, the news, and the policy matters still open. You can change the day in Settings.`} />
      <div className="pa-card pa-studio-filters">
        <RangePicker label="Period" value={r} today={data.today} max={data.today} options={REPORT_RANGES} onChange={(v) => setMany(v)} />
      </div>
      <section className="pa-card" aria-labelledby="pa-reps">
        <div className="pa-card-h">
          <h2 id="pa-reps" className="pa-h2">{list ? plural(shown.length, 'report', 'reports') : 'Reports'}</h2>
          <span className="pa-muted" style={{ fontSize: '14px' }}>{rangeLabel(r, data.today, REPORT_RANGES)}</span>
        </div>
        {!list ? <p className="pa-empty" role="status">Loading…</p>
          : shown.length ? (
            <ul className="pa-reps">
              {shown.map((x) => (
                <li key={x._id}>
                  <a href={'#/report/' + encodeURIComponent(x._id)}>
                    <span className="pa-reps-t">The week of {weekText(x.from, x.to)}{x.region ? `: ${subregionName(x.region)}` : ''}</span>
                    <span className="pa-reps-m">Sent {fmtDate(x.sendOn)} · {plural(x.counts?.week || 0, 'story', 'stories')} · {plural(x.counts?.changes || 0, 'change', 'changes')} · {plural(x.counts?.open || 0, 'open policy matter', 'open policy matters')}</span>
                    {x.soWhat ? <span className="pa-reps-s">{x.soWhat.length > 240 ? x.soWhat.slice(0, 237).replace(/\s+\S*$/, '') + '…' : x.soWhat}</span> : null}
                  </a>
                </li>
              ))}
            </ul>
          ) : <p className="pa-empty">{list.length ? 'No reports in this period. Choose a longer one to see more.' : `Your first report comes on ${dayName(org.reportDay)}, at the end of the day.`}</p>}
      </section>
    </div>
  );
}

// One report, for the client (and the team looking as them)
export function ReportPage({ id, as }) {
  const [state, setState] = useState({ r: null, error: '' });
  useEffect(() => {
    let live = true;
    api('report?id=' + encodeURIComponent(id), { as }).then((res) => { if (live) setState(res.ok ? { r: res.data, error: '' } : { r: null, error: res.data.error || 'This report was not found.' }); });
    return () => { live = false; };
  }, [id, as]);
  const back = <a className="pa-back" href="#/reports"><Back /> All reports</a>;
  if (state.error) return <div className="pa-stack">{back}<p className="pa-note pa-note-warn">{state.error}</p></div>;
  if (!state.r) return <div className="pa-stack">{back}<p className="pa-empty" role="status">Loading…</p></div>;
  return (
    <div className="pa-stack">
      <div className="pa-report-bar">
        {back}
        <button type="button" className="pa-btn pa-btn-ghost" onClick={() => window.print()}>Print or save as PDF</button>
      </div>
      <ReportView r={state.r} status={`Sent ${fmtDate(state.r.sendOn)}`} />
    </div>
  );
}

// ---- The team's side: reports waiting on the Review page, and the editor ----
export const reportLate = (r, today) => r.status !== 'sent' && r.sendOn < today;
export function reportState(r, today) {
  if (r.status === 'sent') return `Sent ${fmtDate(r.sendOn)}${r.sentTo ? ` to ${plural(r.sentTo, 'person', 'people')}` : ''}`;
  if (reportLate(r, today)) return r.status === 'approved' ? `Approved, late: goes at ${SEND_TIME}` : `Late: it was due on ${fmtDate(r.sendOn)}`;
  if (r.status === 'approved') return `Approved: goes ${r.sendOn === today ? 'today' : `on ${fmtDate(r.sendOn)}`} at ${SEND_TIME}`;
  return `Needs approval: goes ${r.sendOn === today ? 'today' : `on ${fmtDate(r.sendOn)}`} at ${SEND_TIME}`;
}

// Always shown on Review, apart from the tracker's finds (Toch, 20 December 2026: "a separate box for the number of
// reports I need to review and approve")
export function ReportsWaiting({ reports, today }) {
  const list = (reports || []).filter((r) => r.status !== 'sent');
  const need = list.filter((r) => r.status === 'draft').length;
  return (
    <section id="pa-reports" className="pa-card pa-waiting" aria-labelledby="pa-r-wait">
      <div className="pa-card-h">
        <h2 id="pa-r-wait" className="pa-h2" tabIndex={-1} style={{ scrollMarginTop: '96px' }}>Weekly policy reports to approve · {need}</h2>
        <span className="pa-muted" style={{ fontSize: '14px' }}>Open one to read and edit it. It goes at the end of its day, {SEND_TIME}, once approved</span>
      </div>
      {!list.length ? <p className="pa-empty">No weekly policy reports are waiting. Each client's report appears here first thing on the day they chose.</p> : (
      <ul className="pa-ups pa-card-b">
        {list.map((r) => (
          <li key={r._id}>
            <a href={'#/studio/report/' + encodeURIComponent(r._id)}><strong>{r.org}</strong>{r.region ? ` (${subregionName(r.region)})` : ''}: the week of {weekText(r.from, r.to)}</a>
            <p className="pa-ups-meta">
              <span className={'pa-due' + (reportLate(r, today) ? ' pa-due-late' : r.status === 'approved' ? ' pa-due-ok' : '')}>{reportState(r, today)}</span>
              <span className="pa-muted">{r.soWhatBy === 'auto' && !r.edited ? 'First draft from the facts: write what it means for them' : r.soWhatBy === 'tracker' ? 'Written by the tracker: read it through' : 'Edited by the team'}</span>
            </p>
          </li>
        ))}
      </ul>
      )}
    </section>
  );
}

export function StudioReport({ id, data, reloadReview }) {
  const [r, setR] = useState(null);
  const [error, setError] = useState('');
  const [v, setV] = useState({ soWhat: '', actions: '' });
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const fill = (doc) => { setR(doc); setV({ soWhat: doc.soWhat || '', actions: (doc.actions || []).map((a) => a.text).join('\n') }); };
  useEffect(() => {
    let live = true;
    api('report?id=' + encodeURIComponent(id)).then((res) => { if (!live) return; if (res.ok) fill(res.data); else setError(res.data.error || 'This report was not found.'); });
    return () => { live = false; };
  }, [id]);
  const back = <a className="pa-back" href="#/"><Back /> Review</a>;
  if (error) return <div className="pa-stack">{back}<p className="pa-note pa-note-warn">{error}</p></div>;
  if (!r) return <div className="pa-stack">{back}<p className="pa-empty" role="status">Loading…</p></div>;
  const sent = r.status === 'sent';
  const dirty = v.soWhat !== (r.soWhat || '') || v.actions !== (r.actions || []).map((a) => a.text).join('\n');
  const go = async (extra, done) => {
    setBusy(true); setMsg('');
    const body = { id: r._id, ...extra };
    if (dirty && !extra.refresh) { body.soWhat = v.soWhat; body.actions = v.actions.split('\n'); }
    const res = await api('staff/report', { method: 'POST', body });
    setBusy(false);
    if (!res.ok) return setMsg(res.data.error || 'That did not save.');
    fill(res.data.report);
    setMsg(done);
    reloadReview?.();
  };
  const soWhatSlot = sent ? null : (
    <label className="pa-field">
      <span className="pa-sr">What it means for them</span>
      <textarea className="pa-textarea" style={{ minHeight: '180px', fontSize: '16px', lineHeight: 1.6 }} value={v.soWhat} onChange={(e) => setV((x) => ({ ...x, soWhat: e.target.value }))} />
      <span className="pa-hint">{r.soWhatBy === 'auto' && !r.edited ? 'A first draft from the facts. Rewrite it as our advice: what this week means for them and what they should do. Leave a blank line between paragraphs.' : 'Leave a blank line between paragraphs.'}</span>
    </label>
  );
  const actionsSlot = sent ? null : (
    <label className="pa-field">
      <span className="pa-sr">What to watch this week</span>
      <textarea className="pa-textarea" style={{ minHeight: '120px' }} value={v.actions} onChange={(e) => setV((x) => ({ ...x, actions: e.target.value }))} />
      <span className="pa-hint">One point per line. Deadlines, things aimed at them, rules about to apply.</span>
    </label>
  );
  const client = (data.orgs || []).find((o) => o.id === r.orgId);
  return (
    <div className="pa-stack">
      {back}
      <ReportView r={r} soWhatSlot={soWhatSlot} actionsSlot={actionsSlot}
        status={`${reportState(r, data.today)}${client ? ` · ${plural(client.people.filter((p) => p.emails?.report !== false).length, 'person gets it', 'people get it')}` : ''}${r.refreshedAt ? ` · snapshot ${fmtDate(r.refreshedAt)}` : ''}`} />
      {sent ? null : (
        <div className="pa-savebar">
          <div className="pa-wrap pa-savebar-in">
            <button type="button" className="pa-btn" disabled={busy} onClick={() => go({ approve: true }, `Approved. It goes to ${r.org} at the end of the day, ${SEND_TIME}.`)}>{r.status === 'approved' ? 'Save and keep approved' : 'Approve'}</button>
            <button type="button" className="pa-btn pa-btn-ghost" disabled={busy || !dirty} onClick={() => go({}, 'Saved.')}>Save</button>
            {r.status === 'approved' ? <button type="button" className="pa-linkbtn" style={{ color: '#137BB0' }} disabled={busy} onClick={() => go({ approve: false }, 'Back to draft. It will not go until someone approves it.')}>Back to draft</button> : null}
            <button type="button" className="pa-linkbtn" style={{ color: '#137BB0' }} disabled={busy} onClick={() => go({ refresh: true }, 'New snapshot taken: the news and changes are up to date. Your text is kept.')}>Take a new snapshot</button>
            <span role="status" className={msg ? '' : 'pa-savebar-hint'} style={{ fontSize: '14px' }}>{msg || reportState(r, data.today)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
