// Policy Atlas: one policy matter in full. Where it stands on the path from announcement to final rule, whom it is
// aimed at, why Policy Atlas flags it, what it is, why it matters, what happens next, every development with its
// source, the news on it, the client's requests about it and a way to ask Open Republic for more.
import React, { useEffect, useState } from 'react';
import { PATH, STAGES, areaName, typeName, sectorName, stageName, topicName, requestKindName, requestStatusName } from '../../lib/atlas/taxonomy.js';
import { api, fmtDate, place, leftLabel, daysUntil, todayISO, StagePill, FlagMark, AimMark, Back, Arrow, hrefFor } from './ui.jsx';
import { NewsItem } from './News.jsx';

function Track({ stage, commentDeadline }) {
  const c = PATH.indexOf('consultation');
  // a draft whose consultation has closed sits after "Open for comment": the comments are in, the text is being revised
  const closed = commentDeadline && commentDeadline < todayISO() && PATH.indexOf(stage) >= 0 && PATH.indexOf(stage) <= c;
  const at = closed ? c : PATH.indexOf(stage);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <ol className="pa-track" aria-label="Where it stands">
        {PATH.map((k, i) => (
          <li key={k} data-done={at >= 0 && i < at ? '' : undefined} data-now={i === at ? '' : undefined} aria-current={i === at ? 'step' : undefined}>
            {closed && i === c ? <>Comments closed <small>{fmtDate(commentDeadline)}</small></> : STAGES.find((s) => s[0] === k)[1]}
          </li>
        ))}
      </ol>
      {at < 0 ? <p className="pa-muted" style={{ margin: 0, fontSize: '14px' }}>This matter is {stageName(stage).toLowerCase()}.</p> : null}
    </div>
  );
}

// What the client can ask for here, by plan
export function askButtons(org) {
  const asks = org?.rules?.asks || ['question'];
  const out = [];
  if (asks.includes('policy-response')) out.push(['policy-response', org.rules.responsePrice ? `Request a policy response (${org.rules.responsePrice})` : 'Request a policy response']);
  if (asks.includes('deep-dive')) out.push(['deep-dive', 'Ask for a deep dive']);
  if (asks.includes('introduction')) out.push(['introduction', 'Ask for an introduction']);
  if (!org || asks.includes('question')) out.push(['question', 'Ask us about this']);
  return out;
}

function Asks({ org, staff, matter, ask }) {
  if (staff && !org) {
    return (
      <div className="pa-card-b" style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '15px' }}>
        <p style={{ margin: 0 }}>This is how clients see it.</p>
        <a className="pa-btn" href={`#/studio/matter/${encodeURIComponent(matter._id)}`}>Edit it in the Studio</a>
      </div>
    );
  }
  const buttons = askButtons(org);
  const asks = org?.rules?.asks || [];
  if (!buttons.length) {
    // Policy Tracker: it sees, but asks nothing (Toch, 20 December 2026)
    return (
      <div className="pa-card-b" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.55 }}>{org?.rules?.next || 'Questions to our specialists come with Policy Advisory.'}</p>
        {asks.includes('upgrade') ? <button type="button" className="pa-btn" onClick={() => ask('upgrade', null)}>{org.rules.upgradeTo ? `Upgrade to ${org.rules.upgradeTo}` : 'Ask about upgrading'}</button> : null}
      </div>
    );
  }
  const lead = asks.includes('policy-response')
    ? `Need to respond? We write the policy response for your association to submit in its own name${org.rules.responsePrice ? `, for a flat fee of ${org.rules.responsePrice}` : ', within your retainer'}.`
    : asks.includes('deep-dive') ? 'Does this matter to you? Ask us for a deep dive: four to eight pages on what has changed, what it means for you and what you could do next.'
      : 'Questions about this matter? Our policy team will answer.';
  return (
    <div className="pa-card-b" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.55 }}>{lead}</p>
      {buttons.map(([k, t], i) => <button key={k} type="button" className={'pa-btn' + (i ? ' pa-btn-ghost' : '')} onClick={() => ask(k, matter)}>{t}</button>)}
      {asks.includes('upgrade') && org?.rules?.next ? <p className="pa-muted" style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.5 }}>{org.rules.next} <button type="button" className="pa-linkbtn" style={{ color: '#137BB0', fontSize: '13.5px', padding: 0 }} onClick={() => ask('upgrade', null)}>{org.rules.upgradeTo ? `Upgrade to ${org.rules.upgradeTo}` : 'Ask about it'}</button></p> : null}
    </div>
  );
}

const reasonText = (r) => (r.kind === 'topic' ? `One of your topics: ${r.text}` : r.kind === 'area' ? `In your area: ${r.text}` : r.kind === 'sector' ? `Affects ${r.text.toLowerCase()}` : r.text);

export default function MatterPage({ slug, data, as, ask }) {
  const [state, setState] = useState({ status: 'loading' });
  useEffect(() => {
    let live = true;
    api('matter?slug=' + encodeURIComponent(slug), { as }).then((r) => {
      if (!live) return;
      if (r.ok) setState({ status: 'ready', ...r.data });
      else setState({ status: 'error', error: r.data.error || 'This matter could not load.' });
    });
    return () => { live = false; };
  }, [slug, as]);

  const back = <a className="pa-back" href={data.user.staff && !as ? '#/studio/matters' : '#/matters'}><Back /> All policy matters</a>;
  if (state.status === 'loading') return <div className="pa-stack">{back}<p className="pa-loading" role="status" style={{ minHeight: '30vh' }}>Loading…</p></div>;
  if (state.status === 'error') return <div className="pa-stack">{back}<p className="pa-note pa-note-warn">{state.error}</p></div>;

  const { matter: m, news, requests } = state;
  const org = data.org;
  if (state.locked) {
    return (
      <article className="pa-stack">
        {back}
        <header style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '980px' }}>
          <p className="pa-kicker">{place(m.jurisdiction)}</p>
          <h1 className="pa-h1 pa-blur" aria-hidden="true">A policy matter that Policy Advisory shows in full</h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 14px', fontSize: '15px' }}>
            <StagePill stage={m.stage} deadline={m.commentDeadline} />
            {m.updated ? <span className="pa-muted">Updated {fmtDate(m.updated, m.updatedPrecision)}</span> : null}
          </div>
        </header>
        <div className="pa-card" style={{ maxWidth: '760px' }}>
          <div className="pa-card-b" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h2 className="pa-h2">This policy matter is beyond the seven Policy Tracker shows</h2>
            <p style={{ margin: 0, fontSize: '15.5px', lineHeight: 1.6 }}>{m.aimed ? 'It names you or a company you watch. ' : m.flagged ? 'It is flagged for you. ' : ''}Policy Tracker shows the seven policy matters that matter most to you in {place(m.jurisdiction)}. Policy Advisory shows every one, with every country in your subregion and its regional bodies, six deep dives a year and answers from our specialists.</p>
            <p style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.6, color: '#4F5B66' }}>Ask to upgrade and we will contact you within 48 hours, set up your account, and send the invoice and the contract. It usually takes about a week.</p>
            <div><button type="button" className="pa-btn" onClick={() => ask('upgrade', null)}>Upgrade to Policy Advisory</button></div>
          </div>
        </div>
      </article>
    );
  }
  const open = m.stage === 'consultation' && m.commentDeadline && m.commentDeadline >= todayISO();
  // a key date taken from a timeline entry known only to the month or the year is shown no more exactly than that
  const exact = (date) => (m.updates || []).find((u) => u.date === date && u.precision)?.precision;
  const aimedReasons = (m.reasons || []).filter((r) => r.kind === 'you' || r.kind === 'watch');
  const otherReasons = (m.reasons || []).filter((r) => r.kind !== 'you' && r.kind !== 'watch');
  // The note's heading says why it is aimed at the client, names included; the other reasons follow it
  const lead = aimedReasons.find((r) => r.kind === m.aimed);
  const aimedHeading = lead ? `${m.aimed === 'you' ? lead.text.replace(/^Aimed at /, 'Aimed at you: ') : lead.text}.` : '';
  const restOfAim = [...aimedReasons.filter((r) => r !== lead).map((r) => r.text), ...otherReasons.map(reasonText)];

  return (
    <article className="pa-stack">
      {back}
      <header style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '980px' }}>
        <p className="pa-kicker">{place(m.jurisdiction)} · {typeName(m.type)}</p>
        <h1 className="pa-h1">{m.title}</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 14px', fontSize: '15px' }}>
          {m.authority ? <span style={{ fontWeight: 600, color: '#092847' }}>{m.authority}</span> : null}
          <StagePill stage={m.stage} deadline={m.commentDeadline} />
          {open ? <span className="pa-pill" style={{ background: '#FDF3D0' }}>Comments close {fmtDate(m.commentDeadline)} · {leftLabel(m.commentDeadline)}</span> : null}
          <span className="pa-muted">Updated {fmtDate(m.updated, m.updatedPrecision)}</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          <span className={'pa-chip' + (m.scope === 'targeted' ? ' pa-chip-target' : '')}>{m.scope === 'targeted' ? 'Aimed at named companies' : 'Ecosystem-wide'}</span>
          {(m.topics || []).map((t) => <span key={t} className={'pa-chip' + ((org?.topics || []).includes(t) ? ' pa-chip-flag' : '')}>{topicName(t)}</span>)}
          {!(m.topics || []).length ? (m.areas || []).map((a) => <span key={a} className="pa-chip">{areaName(a)}</span>) : null}
        </div>
      </header>

      {m.aimed ? (
        <div className="pa-note pa-note-aim" style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          <AimMark size={20} />
          <span><strong>{aimedHeading}</strong>{restOfAim.length ? ' ' + restOfAim.join(' · ') : ''}</span>
        </div>
      ) : m.flagged ? (
        <div className="pa-note pa-note-warn" style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          <FlagMark size={18} />
          <span><strong>Flagged for you.</strong> {otherReasons.map(reasonText).join(' · ')}</span>
        </div>
      ) : null}

      <section className="pa-card pa-card-b" aria-label="Where it stands"><Track stage={m.stage} commentDeadline={m.commentDeadline} /></section>

      <div className="pa-split">
        <div className="pa-stack">
          <section className="pa-card pa-card-b pa-prose">
            <section><h3>What it is</h3><p>{m.summary}</p></section>
            {m.whyItMatters ? <section><h3>Why it matters</h3><p>{m.whyItMatters}</p></section> : null}
            {m.whatNext ? <section><h3>What happens next</h3><p>{m.whatNext}</p></section> : null}
            {m.notes ? <section style={{ background: '#F4F8FB', padding: '14px 16px' }}><h3>Internal notes (team only)</h3><p>{m.notes}</p></section> : null}
          </section>

          <section className="pa-card" aria-labelledby="pa-tl">
            <div className="pa-card-h"><h2 id="pa-tl" className="pa-h2">Timeline</h2><span className="pa-muted" style={{ fontSize: '14px' }}>{(m.updates || []).length} {(m.updates || []).length === 1 ? 'development' : 'developments'}, newest first</span></div>
            <div className="pa-card-b">
              {(m.updates || []).length ? (
                <ol className="pa-timeline">
                  {m.updates.map((u) => (
                    <li key={u._key || u.date + u.headline}>
                      <span className="pa-tl-d">{fmtDate(u.date, u.precision)}</span>
                      {u.stage ? <span style={{ marginLeft: '10px' }}><StagePill stage={u.stage} /></span> : null}
                      <p className="pa-tl-h">{u.headline}</p>
                      {u.detail ? <p className="pa-tl-p">{u.detail}</p> : null}
                      {u.url ? <p className="pa-tl-p" style={{ fontSize: '14px' }}><a href={u.url} target="_blank" rel="noopener noreferrer">Source <span className="pa-sr">(opens in a new tab)</span></a></p> : null}
                    </li>
                  ))}
                </ol>
              ) : <p className="pa-muted" style={{ margin: 0 }}>No developments recorded yet.</p>}
            </div>
          </section>

          <section className="pa-card" aria-labelledby="pa-mnews">
            <div className="pa-card-h"><h2 id="pa-mnews" className="pa-h2">News on this matter</h2><a href={hrefFor('/news', { country: m.jurisdiction })} style={{ fontSize: '14px', fontWeight: 700 }}>All news in {place(m.jurisdiction)}</a></div>
            {news.length ? <ul className="pa-rows">{news.map((n) => <li key={n._id}><NewsItem item={n} org={org} compact /></li>)}</ul>
              : <p className="pa-empty">No news linked to this matter yet. New stories appear here as Policy Atlas finds them.</p>}
          </section>
        </div>

        <aside className="pa-stack" aria-label="Key facts">
          <section className="pa-card" aria-labelledby="pa-ask"><div className="pa-card-h"><h2 id="pa-ask" className="pa-h2">{(org?.rules?.asks || []).includes('policy-response') ? 'Respond to it' : 'Go further'}</h2></div><Asks org={org} staff={data.user.staff} matter={m} ask={ask} /></section>

          {requests.length ? (
            <section className="pa-card" aria-labelledby="pa-reqs">
              <div className="pa-card-h"><h2 id="pa-reqs" className="pa-h2">{org ? 'Your requests on this' : 'Requests on this'}</h2></div>
              <ul className="pa-links pa-card-b">
                {requests.map((d) => (
                  <li key={d._id}>
                    <a href={hrefFor('/requests', { id: d._id })} style={{ fontWeight: 700 }}>{d.title}</a><br />
                    <span className="pa-muted" style={{ fontSize: '13.5px' }}>{requestKindName(d.kind, d.region)} · {requestStatusName(d.status, d.kind, d.region)}{d.org && !org ? ' · ' + d.org : ''}</span>
                    {d.hasFile ? <><br /><a href={`/api/atlas/file?id=${encodeURIComponent(d._id)}${as ? '&as=' + encodeURIComponent(as) : ''}`} style={{ fontWeight: 700 }}>Download PDF <Arrow size={14} /></a></> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {m.scope === 'targeted' && (m.targets || []).length ? (
            <section className="pa-card" aria-labelledby="pa-tgt">
              <div className="pa-card-h"><h2 id="pa-tgt" className="pa-h2">Companies it names</h2></div>
              <div className="pa-card-b" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>{m.targets.map((t) => <span key={t} className="pa-chip pa-chip-target">{t}</span>)}</div>
            </section>
          ) : null}

          <section className="pa-card" aria-labelledby="pa-dates">
            <div className="pa-card-h"><h2 id="pa-dates" className="pa-h2">Key dates</h2></div>
            <dl className="pa-dl pa-card-b">
              {m.announced ? <><dt>First announced</dt><dd>{fmtDate(m.announced, exact(m.announced))}</dd></> : null}
              {m.commentDeadline ? <><dt>Comments close</dt><dd>{fmtDate(m.commentDeadline)}{daysUntil(m.commentDeadline) >= 0 ? <><br /><span style={{ fontWeight: 500, color: '#4F5B66', fontSize: '13px' }}>{leftLabel(m.commentDeadline)}</span></> : null}</dd></> : null}
              {m.effectiveDate ? <><dt>Takes effect</dt><dd>{fmtDate(m.effectiveDate, exact(m.effectiveDate))}</dd></> : null}
              <dt>Last development</dt><dd>{fmtDate(m.updated, m.updatedPrecision)}</dd>
            </dl>
          </section>

          {(m.sectors || []).length ? (
            <section className="pa-card" aria-labelledby="pa-who">
              <div className="pa-card-h"><h2 id="pa-who" className="pa-h2">Who it affects</h2></div>
              <div className="pa-card-b" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>{m.sectors.map((s) => <span key={s} className={'pa-chip' + ((org?.sectors || []).includes(s) ? ' pa-chip-flag' : '')}>{sectorName(s)}</span>)}</div>
                {m.sectors.some((s) => (org?.sectors || []).includes(s)) ? (
                  <p className="pa-key"><span className="pa-key-swatch" aria-hidden="true"></span>{org.association ? 'Highlighted: the kinds of members you told us you represent.' : 'Highlighted: the kinds of business you told us you are.'}</p>
                ) : null}
              </div>
            </section>
          ) : null}

          {(m.sources || []).length ? (
            <section className="pa-card" aria-labelledby="pa-src">
              <div className="pa-card-h"><h2 id="pa-src" className="pa-h2">Documents and sources</h2></div>
              <ul className="pa-links pa-card-b">
                {m.sources.map((s) => <li key={s._key || s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}<span className="pa-sr"> (opens in a new tab)</span></a></li>)}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </article>
  );
}
