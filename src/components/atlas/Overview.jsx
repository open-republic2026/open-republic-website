// Policy Atlas overview: what is aimed at the client by name, what is flagged across their markets, the comment
// deadlines coming up, the latest news for them, the events coming up, their markets and their requests.
// Toch, 20 December 2026: flag matters aimed at the company (Visa and Mastercard named in a decision) separately from
// ecosystem-wide ones (a national payment bill).
import React, { useMemo } from 'react';
import { SUBREGIONS, jurisdictionName, requestKindName, requestStatusName } from '../../lib/atlas/taxonomy.js';
import { MatterList, LockedNote, upgrade } from './Matters.jsx';
import { NewsItem } from './News.jsx';
import { EventItem } from './Events.jsx';
import { AfricaMap } from './Countries.jsx';
import { UsageLine } from './Requests.jsx';
import { RecordCard } from './Record.jsx';
import { fmtDate, place, leftLabel, daysAgo, hrefFor, todayISO, matterHref, RECORD_SINCE, Arrow, FlagMark, AimMark, StagePill, and, plural } from './ui.jsx';

function Kpi({ n, label, sub, href }) {
  return (
    <a className="pa-kpi" href={href}>
      <span className="pa-kpi-n">{n}</span>
      <span className="pa-kpi-l">{label}</span>
      {sub ? <span className="pa-kpi-s">{sub}</span> : null}
    </a>
  );
}

function More({ href, children }) {
  return <a href={href} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '14.5px', fontWeight: 700, color: '#092847', textDecoration: 'none', whiteSpace: 'nowrap' }}>{children} <Arrow /></a>;
}

export default function Overview({ data, index, ask }) {
  const { matters, news, events, org, user, requests, building } = data;
  const today = todayISO();
  const staffAll = user.staff && !org;

  const s = useMemo(() => {
    const live = matters.filter((m) => m.stage !== 'withdrawn');
    const open = live.filter((m) => m.stage === 'consultation' && m.commentDeadline && m.commentDeadline >= today).sort((a, b) => a.commentDeadline.localeCompare(b.commentDeadline));
    const byUpdate = (a, b) => String(b.updated).localeCompare(String(a.updated));
    const aimed = live.filter((m) => m.aimed).sort(byUpdate);
    const flagged = live.filter((m) => m.flagged && !m.aimed).sort(byUpdate);
    const aimedNews = news.filter((n) => n.aimed && daysAgo(n.date) <= 90);
    const newsFor = news.filter((n) => (org ? n.forYou : true));
    const recentNews = newsFor.filter((n) => daysAgo(n.date) <= 30);
    const upcoming = events.filter((e) => (e.end || e.start) >= today && (!org || e.forYou));
    const latest = matters.filter((m) => m.latest).sort((a, b) => String(b.latest.date).localeCompare(String(a.latest.date))).slice(0, 6);
    const places = new Set(matters.map((m) => m.jurisdiction));
    return { live, open, aimed, flagged, aimedNews, newsFor, recentNews, upcoming, latest, places };
  }, [matters, news, events, org, today]);

  const subregions = (org?.subregions || []).map((k) => (SUBREGIONS.find((x) => x[0] === k) || [])[1]).filter(Boolean);
  const scope = org ? [and(org.countries.map(place).sort()), org.blocs.length ? and(org.blocs.map((b) => (b === 'AFRICA' ? 'pan-African bodies' : b))) : ''].filter(Boolean).join(' · ') : 'Every market we track';
  const openRequests = requests.filter((r) => !['delivered', 'closed'].includes(r.status));

  return (
    <div className="pa-stack">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px 40px', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '860px' }}>
          <p className="pa-kicker">{org ? org.planName : 'Open Republic · staff view'}</p>
          <h1 className="pa-h1">{org ? 'Policy in your markets' : 'Policy across every market we track'}</h1>
          <p className="pa-lead">{scope}{subregions.length ? ` (${subregions.join(' and ')})` : ''}{' · '}{plural(s.live.length, 'live matter', 'live matters')} in {plural(s.places.size, 'country or regional body', 'countries and regional bodies')}</p>
        </div>
        {org ? <a className="pa-btn pa-btn-ghost" href="#/settings">Change what you track</a> : null}
      </div>

      {data.locked ? <LockedNote count={data.locked} /> : null}
      {building?.length ? (
        <p className="pa-note" role="status"><strong>Policy Atlas is adding {and(building.map(jurisdictionName))}.</strong> Its policy matters since {RECORD_SINCE} appear here as they are added, and so do its news and events.</p>
      ) : null}

      <div className="pa-kpis">
        {org ? <Kpi n={s.aimed.length} label="Aimed at you" sub={org.names.length || org.watch.length ? `Name you${org.watch.length ? (org.association ? ' or a member' : ' or a company you watch') : ''}` : 'Add your names in Settings'} href={hrefFor('/matters', { show: 'aimed' })} /> : null}
        {org ? <Kpi n={s.flagged.length} label="Flagged across your markets" sub="Ecosystem-wide, on your topics" href={hrefFor('/matters', { show: 'flagged' })} /> : <Kpi n={matters.length} label="Policy matters" sub={plural(s.places.size, 'market', 'markets')} href="#/matters" />}
        <Kpi n={s.open.length} label="Open for comment" sub={s.open[0] ? `Next closes ${fmtDate(s.open[0].commentDeadline)}` : 'No consultation open now'} href={hrefFor('/matters', { stage: 'consultation', sort: 'deadline' })} />
        <Kpi n={s.recentNews.length} label={org ? 'News for you, last 30 days' : 'News, last 30 days'} sub={s.newsFor[0] ? `Latest ${fmtDate(s.newsFor[0].date)}` : 'None yet'} href="#/news" />
        <Kpi n={s.upcoming.length} label="Events coming up" sub={s.upcoming[0] ? `Next: ${fmtDate(s.upcoming[0].start)}` : 'None announced'} href="#/events" />
        {staffAll ? <Kpi n={openRequests.length} label="Open client requests" sub={plural(data.orgs.length, 'client', 'clients')} href="#/clients" /> : null}
      </div>

      <div className="pa-split">
        <div className="pa-stack">
          {org ? (
            <section className="pa-card pa-card-aim" aria-labelledby="pa-aimed">
              <div className="pa-card-h">
                <h2 id="pa-aimed" className="pa-h2" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><AimMark size={18} /> Aimed at you</h2>
                {s.aimed.length > 4 ? <More href={hrefFor('/matters', { show: 'aimed' })}>All {s.aimed.length}</More> : null}
              </div>
              <p className="pa-muted" style={{ margin: 0, padding: '12px 22px 0', fontSize: '14px', lineHeight: 1.5 }}>
                {org.names.length || org.watch.length ? `Matters and news that name ${and([...org.names, ...org.watch].slice(0, 6))}${org.names.length + org.watch.length > 6 ? ' and others' : ''}.` : <>Tell us your names and the companies you watch in <a href="#/settings">Settings</a>, and Policy Atlas will flag anything aimed at them.</>}
              </p>
              <MatterList matters={s.aimed.slice(0, 4)} org={org} empty="Nothing in your markets names you or a company you watch right now." />
              {s.aimedNews.length ? (
                <>
                  <h3 className="pa-month" style={{ borderTop: '1px solid #D5DDE5' }}>In the news</h3>
                  <ul className="pa-rows">{s.aimedNews.slice(0, 3).map((n) => <li key={n._id}><NewsItem item={n} org={org} byId={index.byId} compact /></li>)}</ul>
                </>
              ) : null}
            </section>
          ) : null}

          {org ? (
            <section className="pa-card" aria-labelledby="pa-flagged">
              <div className="pa-card-h">
                <h2 id="pa-flagged" className="pa-h2" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><FlagMark size={18} /> Flagged across your markets</h2>
                {s.flagged.length > 5 ? <More href={hrefFor('/matters', { show: 'flagged' })}>All {s.flagged.length}</More> : null}
              </div>
              <p className="pa-muted" style={{ margin: 0, padding: '12px 22px 0', fontSize: '14px', lineHeight: 1.5 }}>Ecosystem-wide matters on your topics, and every high-importance matter or open consultation that touches your areas or {org.association ? 'your members' : 'your sector'}.</p>
              <MatterList matters={s.flagged.slice(0, 5)} org={org} empty="Nothing is flagged for you right now. New matters are flagged here as soon as they come up." />
            </section>
          ) : (
            <section className="pa-card" aria-labelledby="pa-latest">
              <div className="pa-card-h"><h2 id="pa-latest" className="pa-h2">Latest developments</h2><More href="#/matters">All matters</More></div>
              <ol className="pa-rows">
                {s.latest.map((m) => (
                  <li key={m._id} className="pa-row pa-dev">
                    <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#137BB0', fontVariantNumeric: 'tabular-nums' }}>{fmtDate(m.latest.date, m.latest.precision)}</span>
                    <span style={{ minWidth: 0 }}>
                      <a className="pa-row-t" style={{ fontSize: '15.5px' }} href={matterHref(m.slug)}>{m.latest.headline}</a>
                      <span className="pa-row-m" style={{ display: 'block' }}>{place(m.jurisdiction)} · {m.title}</span>
                    </span>
                    <StagePill stage={m.stage} deadline={m.commentDeadline} />
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className="pa-card" aria-labelledby="pa-news-h">
            <div className="pa-card-h"><h2 id="pa-news-h" className="pa-h2">{org ? 'Latest news for you' : 'Latest news'}</h2><More href="#/news">All news</More></div>
            {s.newsFor.length ? <ul className="pa-rows">{s.newsFor.slice(0, 5).map((n) => <li key={n._id}><NewsItem item={n} org={org} byId={index.byId} /></li>)}</ul>
              : <p className="pa-empty">No news on your topics yet. Stories appear here as Policy Atlas finds them.</p>}
          </section>
        </div>

        <div className="pa-stack">
          <section className="pa-card" aria-labelledby="pa-open">
            <div className="pa-card-h"><h2 id="pa-open" className="pa-h2">Comments closing soon</h2></div>
            {s.open.length ? (
              <ul className="pa-rows">
                {s.open.slice(0, 4).map((m) => (
                  <li key={m._id} className="pa-row" style={{ gridTemplateColumns: 'minmax(0,1fr) auto', padding: '14px 22px' }}>
                    <span style={{ minWidth: 0 }}>
                      {m.locked
                        ? <button type="button" className="pa-linkbtn pa-row-t" style={{ fontSize: '15px', padding: 0, textAlign: 'left', color: '#092847' }} onClick={upgrade}>A consultation on Policy Advisory</button>
                        : <a className="pa-row-t" style={{ fontSize: '15px' }} href={matterHref(m.slug)}>{m.title}</a>}
                      <span className="pa-row-m" style={{ display: 'block' }}>{place(m.jurisdiction)} · closes {fmtDate(m.commentDeadline)}</span>
                    </span>
                    <span className="pa-pill" style={{ background: '#F7C941' }}>{leftLabel(m.commentDeadline)}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="pa-empty">No consultation is open in your markets right now.</p>}
          </section>

          <section className="pa-card" aria-labelledby="pa-ev">
            <div className="pa-card-h"><h2 id="pa-ev" className="pa-h2">Where policymakers meet</h2><More href="#/events">Events</More></div>
            {s.upcoming.length ? <ul className="pa-rows">{s.upcoming.slice(0, 3).map((e) => <li key={e._id}><EventItem item={e} org={org} compact /></li>)}</ul>
              : <p className="pa-empty">No events announced yet on your topics in your markets.</p>}
          </section>

          {org || staffAll ? (
            <section className="pa-card" aria-labelledby="pa-req">
              <div className="pa-card-h"><h2 id="pa-req" className="pa-h2">{staffAll ? 'Open client requests' : 'Your requests'}</h2>{requests.length ? <More href={staffAll ? '#/clients' : '#/requests'}>All</More> : null}</div>
              <div className="pa-card-b" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {org ? <UsageLine org={org} /> : null}
                {(staffAll ? openRequests : requests).length ? (
                  <ul className="pa-links">
                    {(staffAll ? openRequests : requests).slice(0, 4).map((r) => (
                      <li key={r._id}><a href={staffAll ? `#/studio/request/${encodeURIComponent(r._id)}` : hrefFor('/requests', { id: r._id })} style={{ fontWeight: 700 }}>{r.title}</a><br /><span className="pa-muted" style={{ fontSize: '13.5px' }}>{requestKindName(r.kind, r.region)} · {requestStatusName(r.status, r.kind, r.region)}{staffAll && r.org ? ' · ' + r.org : ''}</span></li>
                    ))}
                  </ul>
                ) : <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.55 }}>{staffAll ? 'No open requests.' : (org.rules.asks.includes('policy-response') ? `When a matter needs a response, we write the policy response for your association to submit in its own name${org.rules.responsePrice ? `, for a flat fee of ${org.rules.responsePrice}` : ''}.` : org.rules.asks.includes('deep-dive') ? 'When something matters to you, ask us for a deep dive: four to eight pages on what has changed, what it means for you and what you could do next.' : org.rules.next)}</p>}
                {org ? (
                  org.rules.asks.includes('policy-response') ? <button type="button" className="pa-btn pa-btn-ghost" style={{ alignSelf: 'flex-start' }} onClick={() => ask('policy-response', null)}>Request a policy response</button>
                    : org.rules.asks.includes('deep-dive') ? <button type="button" className="pa-btn pa-btn-ghost" style={{ alignSelf: 'flex-start' }} onClick={() => ask('deep-dive', null)}>Ask for a deep dive</button>
                      : <button type="button" className="pa-btn pa-btn-ghost" style={{ alignSelf: 'flex-start' }} onClick={() => ask('upgrade', null)}>Ask about upgrading</button>
                ) : null}
              </div>
            </section>
          ) : null}

          {org ? <RecordCard data={data} /> : null}

          <section className="pa-card" aria-labelledby="pa-map-h">
            <div className="pa-card-h"><h2 id="pa-map-h" className="pa-h2">{org ? 'Your markets' : 'Markets'}</h2><More href="#/countries">Countries</More></div>
            <div className="pa-card-b"><AfricaMap data={data} compact /></div>
          </section>
        </div>
      </div>
    </div>
  );
}
