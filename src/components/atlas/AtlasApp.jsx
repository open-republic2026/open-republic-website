// Policy Atlas, the client policy portal (Toch, 20 December 2026: "start building the policy atlas"; later that day:
// news, events, self sign-up, plans, and flags split between what is aimed at a client and what affects everyone).
// Companies and associations sign up on their own with a work email, say what they do, choose their topics,
// countries and regional bodies, and Policy Atlas does the rest: every policy matter in their markets followed from
// the first announcement to the final rule, the news as it comes in, the events policymakers attend, and flags for
// what could matter to them. They ask Open Republic for deep dives, policy responses or introductions, as their plan
// allows, and follow each request to delivery.
// Pages: Overview (#/), Policy matters (#/matters), one matter (#/matter/<slug>), News (#/news), Events (#/events),
// Countries (#/countries), Requests (#/requests), Settings (#/settings), set-up steps (#/welcome).
// Open Republic's team (any open-republic.co address) sees every market, can look at the portal as any client, and
// manages clients and their requests (#/clients, #/client/<id>).
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api, useRoute } from './ui.jsx';
import SignIn from './SignIn.jsx';
import Overview from './Overview.jsx';
import Matters from './Matters.jsx';
import MatterPage from './MatterPage.jsx';
import News from './News.jsx';
import Events from './Events.jsx';
import Countries from './Countries.jsx';
import Requests from './Requests.jsx';
import Settings from './Settings.jsx';
import Onboarding from './Onboarding.jsx';
import Clients, { ClientPage } from './Clients.jsx';
import RequestDialog from './RequestDialog.jsx';

const AS_KEY = 'pa-as';

function TopBar({ data, route, as, setAs, onSignOut, setupMode }) {
  const { user, org, orgs } = data;
  const tabs = setupMode ? [] : [
    ['/', 'Overview'],
    ['/matters', 'Policy matters'],
    ['/news', 'News'],
    ['/events', 'Events'],
    ['/countries', 'Countries'],
    ['/requests', 'Requests'],
    ...(user.staff ? [['/clients', 'Clients']] : []),
  ];
  const p = route.path;
  const current = p.startsWith('/matter/') ? '/matters' : p.startsWith('/client/') ? '/clients' : p;
  return (
    <header>
      <div className="pa-top">
        <div className="pa-wrap pa-top-in">
          <a className="pa-brand" href="#/" aria-label="Policy Atlas, overview">
            <img src="/images/logo/wordmark-white.svg" alt="Open Republic" width="144" height="22" />
            <span className="pa-brand-rule" aria-hidden="true"></span>
            <span className="pa-brand-name">Policy Atlas</span>
          </a>
          {tabs.length ? (
            <nav className="pa-nav" aria-label="Policy Atlas">
              {tabs.map(([path, t]) => <a key={path} href={'#' + path} aria-current={current === path ? 'page' : undefined}>{t}</a>)}
              {org && !setupMode ? <a className="pa-nav-phone" href="#/settings" aria-current={p === '/settings' ? 'page' : undefined}>Settings</a> : null}
            </nav>
          ) : null}
          <div className="pa-who">
            <span className="pa-who-name" title={user.staff ? undefined : org?.name}>{user.staff ? <><strong>Open Republic</strong> · staff</> : <strong>{org?.name}</strong>}</span>
            {org && !setupMode ? <a href="#/settings" className="pa-linkbtn pa-who-settings" aria-current={p === '/settings' ? 'page' : undefined}>Settings</a> : null}
            <button type="button" className="pa-linkbtn" onClick={onSignOut}>Sign out</button>
          </div>
        </div>
      </div>
      {user.staff ? (
        <div className="pa-as">
          <div className="pa-wrap" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 12px', minHeight: '46px', padding: '6px clamp(16px,3.4vw,40px)' }}>
            <label htmlFor="pa-as">View as</label>
            <select id="pa-as" value={as} onChange={(e) => setAs(e.target.value)}>
              <option value="">Open Republic: every market</option>
              {orgs.map((o) => <option key={o.id} value={o.id}>{o.name}{o.active ? '' : ' (access off)'}</option>)}
            </select>
            <span style={{ color: '#C9D6E3' }}>{as ? 'You are seeing exactly what this client sees.' : 'Choose a client to see the portal as they do.'}</span>
            <a href="/studio/policy-atlas/" style={{ marginLeft: 'auto', color: '#fff', fontWeight: 600 }}>Edit in the Studio</a>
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

  // reloads quietly: the page stays as it is until the new data arrives
  const load = useCallback(async () => {
    const r = await api('data', { as });
    if (r.status === 401) return setState({ status: 'signed-out' });
    if (r.status === 503 && r.data.setup) return setState({ status: 'setup' });
    if (!r.ok) return setState({ status: 'error', error: r.data.error });
    setState({ status: 'ready', data: r.data });
  }, [as]);

  useEffect(() => { load(); }, [load]);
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
        <p style={{ margin: 0 }}>It will open here as soon as it is switched on. Until then, write to us at <a href="mailto:hello@open-republic.co">hello@open-republic.co</a>.</p>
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
  // a new client goes through the set-up steps first; staff can open them for a client from the banner
  const setupMode = !!org && ((!org.onboarded && !user.staff) || (user.staff && route.path === '/welcome'));
  const ctx = { data, index, route, as, reload: load, setAs, ask: (kind, matter) => setAsk({ kind, matter }) };
  const p = route.path;
  let page;
  if (setupMode) page = <Onboarding {...ctx} onDone={() => { window.location.hash = '#/'; load(); }} />;
  else if (p === '/matters' || p === '/issues') page = <Matters {...ctx} />;
  else if (p.startsWith('/matter/') || p.startsWith('/issue/')) page = <MatterPage {...ctx} slug={decodeURIComponent(p.slice(p.indexOf('/', 1) + 1))} />;
  else if (p === '/news') page = <News {...ctx} />;
  else if (p === '/events') page = <Events {...ctx} />;
  else if (p === '/countries') page = <Countries {...ctx} />;
  else if (p === '/requests' || p === '/deep-dives') page = <Requests {...ctx} />;
  else if (p === '/settings') page = <Settings {...ctx} />;
  else if (p === '/clients' && user.staff) page = <Clients {...ctx} />;
  else if (p.startsWith('/client/') && user.staff) page = <ClientPage {...ctx} id={decodeURIComponent(p.slice('/client/'.length))} />;
  else page = <Overview {...ctx} />;

  return (
    <div className="pa-shell">
      <a href="#pa-main" className="pa-sr" onClick={(e) => { e.preventDefault(); document.getElementById('pa-main')?.focus(); }}>Skip to content</a>
      <TopBar data={data} route={route} as={as} setAs={setAs} onSignOut={signOut} setupMode={setupMode && !user.staff} />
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
