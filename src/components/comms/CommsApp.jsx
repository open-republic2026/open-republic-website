// Open Republic Comms (/comms/): the team's place to review, edit and approve what goes out, starting with the four
// weekly newsletters. Pages after the # in the address: #/ (waiting for approval), #/done (published and sent),
// #/aside (set aside), #/team (who has access), #/item/<id> (one issue) and #/item/<id>/edit.
// The API is netlify/functions/comms.mjs.
import React, { useCallback, useEffect, useState } from 'react';
import SignIn from './SignIn.jsx';
import Item from './Item.jsx';
import Editor from './Editor.jsx';
import Team from './Team.jsx';
import { api, useRoute, fmtDay, fmtWhen, StatePill, Masthead, plural, Avatar } from './ui.jsx';

const TABS = [
  ['/', 'To approve', 'waiting'],
  ['/done', 'Published and sent', 'done'],
  ['/aside', 'Set aside', 'aside'],
  ['/team', 'Team', null],
];

export default function CommsApp() {
  const [viewer, setViewer] = useState(undefined);
  const [items, setItems] = useState(null);
  const [loadError, setLoadError] = useState('');
  const route = useRoute();

  useEffect(() => {
    api('me').then((r) => setViewer(r.ok ? r.data.viewer : null));
  }, []);
  const refresh = useCallback(async () => {
    const r = await api('items');
    if (r.status === 401) return setViewer(null);
    if (r.ok) { setItems(r.data); setLoadError(''); } else setLoadError(r.data.error || 'Comms could not load the newsletters.');
  }, []);
  useEffect(() => { if (viewer) refresh(); }, [viewer, refresh]);

  if (viewer === undefined) return <div className="pa-loading" role="status">Loading Comms…</div>;
  if (!viewer) return <SignIn />;

  const signOut = async () => { await api('sign-out', { method: 'POST' }); window.location.hash = ''; setViewer(null); };
  const itemMatch = /^\/item\/([\w-]+)(\/edit)?$/.exec(route.path);
  const section = itemMatch ? null : TABS.find(([p]) => p === route.path) || TABS[0];

  return (
    <div className="pa-shell">
      <header className="pa-top">
        <div className="pa-wrap pa-top-in">
          <a className="pa-brand" href="#/">
            <img src="/images/logo/wordmark-white.svg" alt="Open Republic" width="142" height="22" />
            <span className="pa-brand-rule" aria-hidden="true" />
            <span className="pa-brand-name">Comms</span>
          </a>
          <nav className="pa-nav" aria-label="Comms">
            {TABS.map(([p, label, k]) => (
              <a key={p} href={'#' + p} aria-current={section && section[0] === p ? 'page' : undefined}>
                {label}{k === 'waiting' && items?.waiting?.length ? <span className="pa-count" aria-label={`${items.waiting.length} waiting`}>{items.waiting.length}</span> : null}
              </a>
            ))}
          </nav>
          <div className="pa-who">
            <span className="pa-who-name"><strong>{viewer.name || viewer.email}</strong> · {viewer.roleName}</span>
            <button type="button" className="pa-linkbtn" onClick={signOut}>Sign out</button>
          </div>
        </div>
      </header>
      <main className="pa-main">
        <div className="pa-wrap">
          {itemMatch && itemMatch[2] ? <Editor id={itemMatch[1]} viewer={viewer} onSaved={refresh} />
            : itemMatch ? <Item id={itemMatch[1]} viewer={viewer} onChanged={refresh} />
              : section[0] === '/team' ? <Team viewer={viewer} />
                : <List kind={section[2]} items={items} error={loadError} viewer={viewer} />}
        </div>
      </main>
    </div>
  );
}

const INTRO = {
  waiting: ['To approve', 'Newsletters the weekly tasks have prepared. Nothing here is on the website or in anyone\'s inbox yet: open one to read it, change it if need be, and approve it to publish the page and send the email.'],
  done: ['Published and sent', 'Issues on the website, with what happened to each email.'],
  aside: ['Set aside', 'Issues someone decided not to publish. They stay as drafts; an approver can bring one back.'],
};

function List({ kind, items, error, viewer }) {
  const [title, lead] = INTRO[kind];
  const rows = items ? items[kind] : null;
  return (
    <div className="pa-stack">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '860px' }}>
        <p className="pa-kicker">Newsletters</p>
        <h1 className="pa-h1">{title}</h1>
        <p className="pa-lead">{lead}</p>
      </div>
      {error ? <p className="pa-note pa-note-warn" role="alert">{error}</p> : null}
      <section className="pa-card" aria-label={title}>
        {!rows ? <p className="pa-empty" role="status">Loading…</p>
          : !rows.length ? <p className="pa-empty">{kind === 'waiting' ? 'Nothing is waiting for approval. Each newsletter arrives here on the morning of its day: Moving Money on Monday, Identity This Week on Tuesday, Digital Citizen on Wednesday and Open Economy on Thursday.' : 'Nothing here yet.'}</p>
            : <ul className="pa-rows">{rows.map((r) => <li key={r.id}><Row r={r} /></li>)}</ul>}
      </section>
      {kind === 'waiting' && !viewer.can.approve ? <p className="pa-note">Your role ({viewer.roleName.toLowerCase()}) can read{viewer.can.edit ? ', edit' : ''} and comment. You approve the newsletters you lead; a comms manager or owner approves the rest.</p> : null}
    </div>
  );
}

function Row({ r }) {
  const email = r.email;
  const when = r.state === 'sent' ? `Sent ${fmtDay(email?.sentDate || r.approvedAt)}`
    : r.state === 'scheduled' ? `Goes ${fmtWhen(email?.scheduledAt)}`
      : r.state === 'review' || r.state === 'changes' ? `Goes out on ${r.day}s` : r.date ? `On the website since ${fmtDay(r.date)}` : '';
  const stats = r.state === 'sent' && email?.stats ? [email.stats.delivered != null ? plural(email.stats.delivered, 'delivered', 'delivered') : '', email.stats.uniqueViews != null ? plural(email.stats.uniqueViews, 'open', 'opens') : '', email.stats.uniqueClicks != null ? plural(email.stats.uniqueClicks, 'click', 'clicks') : ''].filter(Boolean).join(' · ') : '';
  return (
    <div className="pa-row cm-row" style={{ '--cm-c': r.colour }}>
      <div>
        <p className="cm-row-k"><Masthead item={r} /><span>{r.weekly ? `Issue ${r.issue || '?'} · ${r.period}` : 'Pilot issue'}</span></p>
        <a className="pa-row-t" href={`#/item/${r.id}`}>{r.title || '(no title)'}</a>
        {r.summary ? <p className="pa-row-m">{r.summary}</p> : null}
        <div className="pa-row-c">
          <StatePill state={r.state} text={r.stateText} />
          {r.lead ? <span className="cm-row-lead"><Avatar person={r.lead} size={22} />{r.yours ? 'You lead it' : `Lead: ${r.lead.name}`}</span> : null}
          {r.edited ? <span className="pa-chip">Edited in Comms</span> : null}
          {r.comments ? <span className="pa-chip">{plural(r.comments, 'comment', 'comments')}</span> : null}
          {!r.email && (r.state === 'review' || r.state === 'changes') ? <span className="pa-chip pa-chip-flag">No email draft found</span> : null}
          {stats ? <span className="pa-chip">{stats}</span> : null}
        </div>
      </div>
      <div className="pa-row-s"><span className="pa-row-d">{when}</span></div>
    </div>
  );
}
