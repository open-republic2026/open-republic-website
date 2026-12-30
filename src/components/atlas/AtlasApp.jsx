// Policy Atlas, the client policy portal (Toch, 20 December 2026: "start building the policy atlas"; later that day:
// news, events, self sign-up, plans, and flags split between what is aimed at a client and what affects everyone).
// Companies and associations sign up on their own with a work email, say what they do, choose their topics,
// countries and regional bodies, and Policy Atlas does the rest: every policy matter in their markets followed from
// the first announcement to the final rule, the news as it comes in, the events policymakers attend, and flags for
// what could matter to them. They ask Open Republic for deep dives, policy responses or introductions, as their plan
// allows, and follow each request to delivery.
// Pages: Overview (#/), Policy matters (#/matters), one matter (#/matter/<slug>), News (#/news), Events (#/events),
// Countries (#/countries), the record of one country or regional body (#/country/<code>), Requests (#/requests), Settings (#/settings), set-up steps (#/welcome).
// Open Republic's team (any open-republic.co address) gets Policy Atlas Studio instead (Studio.jsx; Toch, same day:
// "We just need one for Open Republic staff to control", with no Sanity Studio): Review, Policy matters, News, Events,
// Clients (#/clients, #/client/<id>) and Requests. From a client's page the team can see the portal exactly as that
// client does, with a bar to go back to the Studio.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api, useRoute } from './ui.jsx';
import { regionScope, subregionName } from '../../lib/atlas/taxonomy.js';
import SignIn from './SignIn.jsx';
import Overview from './Overview.jsx';
import Matters from './Matters.jsx';
import MatterPage from './MatterPage.jsx';
import News from './News.jsx';
import Events from './Events.jsx';
import Countries from './Countries.jsx';
import RecordPage from './Record.jsx';
import Requests from './Requests.jsx';
import Settings from './Settings.jsx';
import Reports, { ReportPage, StudioReport } from './Reports.jsx';
import Experts from './Experts.jsx';
import Onboarding from './Onboarding.jsx';
import Clients, { ClientPage, StudioRequestPage } from './Clients.jsx';
import RequestDialog from './RequestDialog.jsx';
import CopyEmail from '../CopyEmail.jsx';
import { StudioHome, StudioMatters, StudioNews, StudioEvents, StudioRequests, StudioRecord, StudioRecordPlace, Editor } from './Studio.jsx';

const AS_KEY = 'pa-as';

// The portal's data for one of a client's regions: its countries, its regional bodies, and what is in them
function inRegion(data, region) {
  const { countries, jurisdictions } = regionScope(data.org, [region]);
  const js = new Set(jurisdictions);
  const inView = (x) => (Array.isArray(x.jurisdictions) ? x.jurisdictions.some((j) => js.has(j)) : js.has(x.jurisdiction));
  return {
    ...data, inView, region,
    org: { ...data.org, countries, subregions: [region], blocs: (data.org.blocs || []).filter((b) => js.has(b)) },
    matters: (data.matters || []).filter(inView), news: (data.news || []).filter(inView), events: (data.events || []).filter(inView),
    building: (data.building || []).filter((c) => js.has(c)),
  };
}

const CLIENT_TABS = [
  ['/', 'Overview'],
  ['/matters', 'Policy matters'],
  ['/news', 'News'],
  ['/events', 'Events'],
  ['/countries', 'Countries'],
  ['/experts', 'Experts'],
  ['/reports', 'Reports'],
  ['/requests', 'Requests'],
];
const STUDIO_TABS = [
  ['/', 'Review'],
  ['/studio/matters', 'Policy matters'],
  ['/studio/news', 'News'],
  ['/studio/events', 'Events'],
  ['/clients', 'Clients'],
  ['/studio/requests', 'Requests'],
];
// The tab a page belongs to
function currentTab(p, studio) {
  if (!studio) return p.startsWith('/matter/') ? '/matters' : p.startsWith('/report/') ? '/reports' : p.startsWith('/country/') ? '/countries' : p;
  if (p.startsWith('/studio/report/') || p.startsWith('/studio/record')) return '/';
  if (p.startsWith('/studio/matter/') || p.startsWith('/matter/')) return '/studio/matters';
  if (p.startsWith('/studio/story/')) return '/studio/news';
  if (p.startsWith('/studio/event/')) return '/studio/events';
  if (p.startsWith('/client/')) return '/clients';
  if (p.startsWith('/studio/request/')) return '/studio/requests';
  return p;
}

function TopBar({ data, route, as, setAs, onSignOut, setupMode, waiting }) {
  // the Requests tab counts requests nobody has picked up yet (a plan upgrade needs a call within 48 hours)
  const fresh = (data.requests || []).filter((r) => r.status === 'received').length;
  const { user, org } = data;
  const studio = user.staff && !as;
  const tabs = setupMode ? [] : studio ? STUDIO_TABS : CLIENT_TABS;
  const p = route.path;
  const current = currentTab(p, studio);
  const backToStudio = () => { const id = as; setAs(''); window.location.hash = '#/client/' + encodeURIComponent(id); };
  return (
    <header>
      <div className="pa-top">
        <div className={'pa-wrap pa-top-in' + (tabs.length > 6 ? ' pa-top-many' : '')}>
          <a className="pa-brand" href="#/" aria-label={studio ? 'Policy Atlas Studio, review' : 'Policy Atlas, overview'}>
            <img src="/images/logo/wordmark-white.svg" alt="Open Republic" width="144" height="22" />
            <span className="pa-brand-rule" aria-hidden="true"></span>
            <span className="pa-brand-name">Policy Atlas{studio ? <span className="pa-brand-studio"> Studio</span> : null}</span>
          </a>
          {tabs.length ? (
            <nav className="pa-nav" aria-label={studio ? 'Policy Atlas Studio' : 'Policy Atlas'}>
              {tabs.map(([path, t]) => (
                <a key={path} href={'#' + path} aria-current={current === path ? 'page' : undefined}>
                  {t}{studio && path === '/' && waiting ? <span className="pa-count" aria-label={`, ${waiting} waiting`}>{waiting}</span> : null}
                  {studio && path === '/studio/requests' && fresh ? <span className="pa-count" aria-label={`, ${fresh} new`}>{fresh}</span> : null}
                </a>
              ))}
              {org && !setupMode ? <a className="pa-nav-phone" href="#/settings" aria-current={p === '/settings' ? 'page' : undefined}>Settings</a> : null}
            </nav>
          ) : null}
          <div className="pa-who">
            <span className="pa-who-name" title={user.staff ? undefined : org?.name}><strong>{user.staff ? 'Open Republic' : org?.name}</strong></span>
            {org && !setupMode ? <a href="#/settings" className="pa-linkbtn pa-who-settings" aria-current={p === '/settings' ? 'page' : undefined}>Settings</a> : null}
            <button type="button" className="pa-linkbtn" onClick={onSignOut}>Sign out</button>
          </div>
        </div>
      </div>
      {user.staff && as ? (
        <div className="pa-as">
          <div className="pa-wrap pa-as-in">
            <span>You are seeing Policy Atlas as <strong style={{ color: '#fff' }}>{org?.name || 'this client'}</strong>, exactly as they do.</span>
            <button type="button" className="pa-linkbtn" onClick={backToStudio}>Back to the Studio</button>
          </div>
        </div>
      ) : null}
    </header>
  );
}

function Message({ title, children }) {
  return (
    <div className="pa-loading">
      <div style={{ maxWidth: '560px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'center' }}>
        <p className="pa-h2">{title}</p>
        <div style={{ fontSize: '15.5px', lineHeight: 1.6 }}>{children}</div>
      </div>
    </div>
  );
}

export default function AtlasApp() {
  const route = useRoute();
  const [as, setAsState] = useState(() => { try { return sessionStorage.getItem(AS_KEY) || ''; } catch { return ''; } });
  const [state, setState] = useState({ status: 'loading' });
  const [ask, setAsk] = useState(null); // the request dialog: { kind, matter }
  const [review, setReview] = useState({ items: null, reports: [], record: [], error: '' }); // the team's review list, weekly reports and back record
  // the region a client with several regions is looking at, remembered on this browser
  const viewKey = `pa-view-${as || 'me'}`;
  const [view, setView] = useState(() => { try { return localStorage.getItem(viewKey) || ''; } catch { return ''; } });

  // reloads quietly: the page stays as it is until the new data arrives
  const load = useCallback(async () => {
    const r = await api('data', { as });
    if (r.status === 401) return setState({ status: 'signed-out' });
    if (r.status === 503 && r.data.setup) return setState({ status: 'setup' });
    if (!r.ok) return setState({ status: 'error', error: r.data.error });
    setState({ status: 'ready', data: r.data });
  }, [as]);

  useEffect(() => { load(); }, [load]);
  const loadReview = useCallback(async () => {
    const r = await api('staff/review');
    setReview(r.ok ? { items: r.data.items || [], reports: r.data.reports || [], record: r.data.record || [], error: '' } : { items: [], reports: [], record: [], error: r.data.error || 'The review list could not load. Please try again.' });
  }, []);
  const staff = !!state.data?.user?.staff;
  useEffect(() => { if (staff) loadReview(); }, [staff, loadReview]);
  // a Studio link followed while looking at the portal as a client ("Open in the Studio") goes back to the Studio
  const studioPath = route.path.startsWith('/studio/') || route.path.startsWith('/client/') || route.path === '/clients';
  useEffect(() => { if (staff && as && studioPath) setAs(''); }, [staff, as, studioPath]); // eslint-disable-line react-hooks/exhaustive-deps
  // a locked policy matter's button anywhere in the portal opens the upgrade dialog
  useEffect(() => {
    const on = (e) => setAsk({ kind: e.detail?.kind || 'upgrade', matter: null });
    window.addEventListener('pa-ask', on);
    return () => window.removeEventListener('pa-ask', on);
  }, []);

  const setAs = (id) => {
    try { id ? sessionStorage.setItem(AS_KEY, id) : sessionStorage.removeItem(AS_KEY); } catch { /* private mode */ }
    setState({ status: 'loading' });
    setAsState(id);
  };

  const signOut = async () => {
    await api('sign-out', { method: 'POST' });
    try { sessionStorage.removeItem(AS_KEY); } catch { /* private mode */ }
    window.location.hash = '';
    setState({ status: 'signed-out' });
  };

  const data = state.data;
  const index = useMemo(() => (data ? { byId: Object.fromEntries(data.matters.map((m) => [m._id, m])) } : null), [data]);

  if (state.status === 'loading') return <div className="pa-loading" role="status">Loading Policy Atlas…</div>;
  if (state.status === 'signed-out') return <SignIn />;
  if (state.status === 'setup') {
    return (
      <Message title="Policy Atlas is being set up">
        <p style={{ margin: 0 }}>It will open here as soon as it is switched on. Until then, write to us at <CopyEmail email="hello@open-republic.co" underline style={{ color: '#137BB0' }} />.</p>
      </Message>
    );
  }
  if (state.status === 'error') {
    return (
      <Message title="Policy Atlas could not load">
        <p style={{ margin: '0 0 16px' }}>{state.error || 'Please try again in a moment.'}</p>
        <button type="button" className="pa-btn" onClick={() => { setState({ status: 'loading' }); load(); }}>Try again</button>
      </Message>
    );
  }

  const { org, user } = data;
  // A client with several regions sees one region or all of them, starting with the regions the person follows (Toch,
  // 20 December 2026: one account, regions counted). Settings and Requests always show the whole account.
  const regions = org?.regions || [];
  const me = org?.people?.find((x) => x.email === user.email);
  const shown = regions.length > 1 && !(user.staff && !as) ? (regions.includes(view) ? view : view === 'all' ? 'all' : (me?.emails?.regions?.length === 1 ? me.emails.regions[0] : 'all')) : 'all';
  const viewData = shown === 'all' ? data : inRegion(data, shown);
  const pick = (k) => { setView(k); try { localStorage.setItem(viewKey, k); } catch { /* private mode */ } };
  // a new client goes through the set-up steps first; staff can open them for a client from the banner
  const setupMode = !!org && ((!org.onboarded && !user.staff) || (user.staff && route.path === '/welcome'));
  const whole = ['/settings', '/requests', '/deep-dives', '/welcome'].includes(route.path);
  const ctx = { data: whole ? data : viewData, index, route, as, reload: load, setAs, ask: (kind, matter, extra) => setAsk({ kind, matter, ...(typeof extra === 'string' ? { preset: extra } : extra || {}) }), review, reloadReview: loadReview };
  const p = route.path;
  const after = (prefix) => decodeURIComponent(p.slice(prefix.length));
  let page;
  if (setupMode) page = <Onboarding {...ctx} onDone={() => { window.location.hash = '#/'; load(); }} />;
  else if (user.staff && !as) {
    // the team's Studio: no client views, except one policy matter as clients see it
    if (p === '/studio/matters') page = <StudioMatters {...ctx} />;
    else if (p.startsWith('/studio/matter/')) page = <Editor {...ctx} kind="matter" id={after('/studio/matter/')} />;
    else if (p === '/studio/news') page = <StudioNews {...ctx} />;
    else if (p.startsWith('/studio/story/')) page = <Editor {...ctx} kind="news" id={after('/studio/story/')} />;
    else if (p === '/studio/events') page = <StudioEvents {...ctx} />;
    else if (p.startsWith('/studio/event/')) page = <Editor {...ctx} kind="event" id={after('/studio/event/')} />;
    else if (p === '/studio/record') page = <StudioRecord {...ctx} />;
    else if (p.startsWith('/studio/record/')) page = <StudioRecordPlace {...ctx} key={p} code={after('/studio/record/')} />;
    else if (p === '/studio/requests') page = <StudioRequests {...ctx} />;
    else if (p.startsWith('/studio/request/')) page = <StudioRequestPage {...ctx} id={after('/studio/request/')} />;
    else if (p.startsWith('/studio/report/')) page = <StudioReport {...ctx} id={after('/studio/report/')} />;
    else if (p === '/clients') page = <Clients {...ctx} />;
    else if (p.startsWith('/client/')) page = <ClientPage {...ctx} id={after('/client/')} />;
    else if (p.startsWith('/matter/') || p.startsWith('/issue/')) page = <MatterPage {...ctx} slug={decodeURIComponent(p.slice(p.indexOf('/', 1) + 1))} />;
    else page = <StudioHome {...ctx} />;
  }
  else if (p === '/matters' || p === '/issues') page = <Matters {...ctx} />;
  else if (p.startsWith('/matter/') || p.startsWith('/issue/')) page = <MatterPage {...ctx} slug={decodeURIComponent(p.slice(p.indexOf('/', 1) + 1))} />;
  else if (p === '/news') page = <News {...ctx} />;
  else if (p === '/events') page = <Events {...ctx} />;
  else if (p === '/countries') page = <Countries {...ctx} />;
  else if (p.startsWith('/country/')) page = <RecordPage {...ctx} code={after('/country/').toUpperCase()} />;
  else if (p === '/experts') page = <Experts {...ctx} />;
  else if (p === '/reports') page = <Reports {...ctx} />;
  else if (p.startsWith('/report/')) page = <ReportPage {...ctx} id={after('/report/')} />;
  else if (p === '/requests' || p === '/deep-dives') page = <Requests {...ctx} />;
  else if (p === '/settings') page = <Settings {...ctx} />;
  else page = <Overview {...ctx} />;

  return (
    <div className="pa-shell">
      <a href="#pa-main" className="pa-sr" onClick={(e) => { e.preventDefault(); document.getElementById('pa-main')?.focus(); }}>Skip to content</a>
      <TopBar data={data} route={route} as={as} setAs={setAs} onSignOut={signOut} setupMode={setupMode && !user.staff} waiting={(review.items ? review.items.length : 0) + (review.reports || []).filter((x) => x.status === 'draft').length} />
      {regions.length > 1 && !(user.staff && !as) && !setupMode ? (
        <div className="pa-regionbar">
          <div className="pa-wrap pa-regionbar-in">
            <span id="pa-rb-l" className="pa-regionbar-l">{whole ? 'Your regions' : 'Showing'}</span>
            {whole ? <span>{regions.map(subregionName).join(', ')}</span> : (
              <div className="pa-seg pa-seg-sm" role="group" aria-labelledby="pa-rb-l">
                <button type="button" aria-pressed={shown === 'all'} onClick={() => pick('all')}>All regions</button>
                {regions.map((k) => <button key={k} type="button" aria-pressed={shown === k} onClick={() => pick(k)}>{subregionName(k)}</button>)}
              </div>
            )}
          </div>
        </div>
      ) : null}
      <main id="pa-main" tabIndex={-1} className="pa-main" style={{ outline: 'none' }}>
        <div className="pa-wrap pa-fade" key={route.path + as}>
          {user.staff && org && !org.onboarded && !setupMode ? (
            <p className="pa-note pa-note-warn" style={{ marginBottom: '24px' }}>{org.name} has not finished setting up Policy Atlas, so nothing is flagged for them yet. <a href="#/welcome">Open their set-up steps</a></p>
          ) : null}
          {page}
        </div>
      </main>
      <footer style={{ borderTop: '1px solid #D5DDE5', background: '#fff' }}>
        <div className="pa-wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 24px', justifyContent: 'space-between', padding: '20px clamp(16px,3.4vw,40px)', fontSize: '13.5px', color: '#4F5B66' }}>
          <span>Policy Atlas by Open Republic. Every matter and story links to its sources; our analysis is not legal advice.</span>
          <span style={{ display: 'flex', gap: '18px' }}>
            {org && org.rules.asks.includes('question') ? <button type="button" className="pa-linkbtn" style={{ color: '#137BB0', fontSize: '13.5px', padding: 0 }} onClick={() => setAsk({ kind: 'question', matter: null })}>Ask us a question</button> : null}
            <a href="/privacy/">Privacy</a>
            <a href="/">open-republic.co</a>
          </span>
        </div>
      </footer>
      {ask ? <RequestDialog {...ask} data={data} as={as} onClose={() => setAsk(null)} onSent={load} /> : null}
    </div>
  );
}
