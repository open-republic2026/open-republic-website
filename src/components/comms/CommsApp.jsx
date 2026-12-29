// Open Republic Comms (/comms/): the team's place to write, review, approve and publish everything in News and insights:
// the four weekly newsletters, blogs, reports, our own news, media coverage, podcasts and events.
// Pages after the # in the address: #/ (waiting for approval), #/drafts, #/done (published and sent), #/aside (set aside),
// #/team (who has access, practice leads), #/new (choose what to write), #/new/<kind>, #/item/<id> and #/item/<id>/edit.
// The API is netlify/functions/comms.mjs.
import React, { useCallback, useEffect, useState } from 'react';
import SignIn from './SignIn.jsx';
import Item from './Item.jsx';
import Editor from './Editor.jsx';
import PieceItem from './PieceItem.jsx';
import PieceEditor from './PieceEditor.jsx';
import Team from './Team.jsx';
import { api, useRoute, fmtDay, fmtWhen, StatePill, Masthead, plural, Avatar } from './ui.jsx';
import { PIECE_KINDS, PIECE_ORDER, isPieceId } from '../../lib/comms/pieces.js';

const TABS = [
  ['/', 'To approve', 'waiting'],
  ['/drafts', 'Drafts', 'drafts'],
  ['/done', 'Published', 'done'],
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
    if (r.ok) { setItems(r.data); setLoadError(''); } else setLoadError(r.data.error || 'Comms could not load the list.');
  }, []);
  useEffect(() => { if (viewer) refresh(); }, [viewer, refresh]);

  if (viewer === undefined) return <div className="pa-loading" role="status">Loading Comms…</div>;
  if (!viewer) return <SignIn />;

  const signOut = async () => { await api('sign-out', { method: 'POST' }); window.location.hash = ''; setViewer(null); };
  const itemMatch = /^\/item\/([\w-]+)(\/edit)?$/.exec(route.path);
  const newMatch = /^\/new(?:\/(\w+))?$/.exec(route.path);
  const section = itemMatch || newMatch ? null : TABS.find(([p]) => p === route.path) || TABS[0];
  const piece = itemMatch && isPieceId(itemMatch[1]);
  const forMe = items?.waiting?.filter((r) => r.forYou || (r.type === 'newsletter' && r.yours)).length || 0;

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
            {viewer.can.write ? <a className="pa-btn cm-write" href="#/new" aria-current={newMatch ? 'page' : undefined}>Write something</a> : null}
            <span className="pa-who-name"><strong>{viewer.name || viewer.email}</strong> · {viewer.roleName}</span>
            <button type="button" className="pa-linkbtn" onClick={signOut}>Sign out</button>
          </div>
        </div>
      </header>
      <main className="pa-main">
        <div className="pa-wrap">
          {itemMatch && itemMatch[2] ? (piece ? <PieceEditor key={itemMatch[1]} id={itemMatch[1]} viewer={viewer} onSaved={refresh} /> : <Editor id={itemMatch[1]} viewer={viewer} onSaved={refresh} />)
            : itemMatch ? (piece ? <PieceItem id={itemMatch[1]} viewer={viewer} onChanged={refresh} /> : <Item id={itemMatch[1]} viewer={viewer} onChanged={refresh} />)
              : newMatch && newMatch[1] ? <PieceEditor key={'new-' + newMatch[1]} kind={newMatch[1]} viewer={viewer} onSaved={refresh} />
                : newMatch ? <Chooser viewer={viewer} />
                  : section[0] === '/team' ? <Team viewer={viewer} />
                    : <List kind={section[2]} items={items} error={loadError} viewer={viewer} forMe={forMe} />}
        </div>
      </main>
    </div>
  );
}

// "Write something": what kind of piece
function Chooser({ viewer }) {
  return (
    <div className="pa-stack">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '860px' }}>
        <p className="pa-kicker">Write something</p>
        <h1 className="pa-h1">What are you writing?</h1>
        <p className="pa-lead">It stays a draft until you send it for review. The lead of the practice it speaks to approves it, and approving publishes it in News and insights. Nobody approves what they wrote.</p>
      </div>
      {!viewer.can.write ? <p className="pa-note pa-note-warn">Your role can read and comment. An owner can make you a writer.</p> : (
        <ul className="cm-choose">
          {PIECE_ORDER.map((k) => (
            <li key={k}><a href={`#/new/${k}`} data-kind={k}><strong>{PIECE_KINDS[k].name}</strong><span>{PIECE_KINDS[k].what}</span></a></li>
          ))}
        </ul>
      )}
      <p className="pa-hint">The weekly newsletters are prepared by their weekly tasks and arrive under To approve.</p>
    </div>
  );
}

const INTRO = {
  waiting: ['To approve', 'Everything sent for review: the newsletters the weekly tasks have prepared, and the blogs, reports and other pieces the team has written. Nothing here is on the website yet. Open one to read it, change it if need be, and approve it to publish it.'],
  drafts: ['Drafts', 'Pieces being written, not yet sent for review. Only their authors, the lead of their practice and editors can change them.'],
  done: ['Published', 'What is on the website, newest first, with what happened to each newsletter email.'],
  aside: ['Set aside', 'What someone decided not to publish. It stays as a draft, and can be brought back.'],
};
const FILTERS = [['all', 'Everything'], ['newsletter', 'Newsletters'], ...PIECE_ORDER.map((k) => [k, PIECE_KINDS[k].name])];

function List({ kind, items, error, viewer, forMe }) {
  const [title, lead] = INTRO[kind];
  const [type, setType] = useState('all');
  const [mine, setMine] = useState(false);
  const all = items ? items[kind] || [] : null;
  const typeOf = (r) => (r.type === 'newsletter' ? 'newsletter' : r.kind);
  const present = all ? FILTERS.filter(([k]) => k === 'all' || all.some((r) => typeOf(r) === k)) : [];
  const rows = all ? all.filter((r) => (type === 'all' || typeOf(r) === type) && (!mine || r.yours || r.forYou)) : null;
  return (
    <div className="pa-stack">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '860px' }}>
        <h1 className="pa-h1">{title}</h1>
        <p className="pa-lead">{lead}</p>
      </div>
      {error ? <p className="pa-note pa-note-warn" role="alert">{error}</p> : null}
      {kind === 'waiting' && forMe ? <p className="pa-note" role="status">{forMe === 1 ? 'One is waiting for you to approve it.' : `${forMe} are waiting for you to approve them.`}</p> : null}
      {all && all.length ? (
        <div className="cm-filters">
          {present.length > 2 ? (
            <label className="pa-field cm-filter">Show
              <select className="pa-input" value={type} onChange={(ev) => setType(ev.target.value)}>
                {present.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
              </select>
            </label>
          ) : null}
          <label className="cm-tick"><input type="checkbox" checked={mine} onChange={(ev) => setMine(ev.target.checked)} />{kind === 'waiting' ? 'Only what waits for me or what I wrote' : 'Only mine'}</label>
        </div>
      ) : null}
      <section className="pa-card" aria-label={title}>
        {!rows ? <p className="pa-empty" role="status">Loading…</p>
          : !rows.length ? <p className="pa-empty">{all.length ? 'Nothing matches.' : kind === 'waiting' ? 'Nothing is waiting for approval. Each newsletter arrives here on the morning of its day: Moving Money on Monday, Identity This Week on Tuesday, Digital Citizen on Wednesday and Open Economy on Thursday. Pieces arrive when their authors send them for review.' : kind === 'drafts' ? (viewer.can.write ? <>No drafts. <a href="#/new">Write something</a>.</> : 'No drafts.') : 'Nothing here yet.'}</p>
            : <ul className="pa-rows">{rows.map((r) => <li key={r.id}>{r.type === 'piece' ? <PieceRow r={r} /> : <Row r={r} />}</li>)}</ul>}
      </section>
      {kind === 'waiting' && !viewer.can.approve ? <p className="pa-note">Your role ({viewer.roleName.toLowerCase()}) can read{viewer.can.edit ? ', edit' : ''} and comment. You approve the newsletters and pieces of the practice you lead; a comms manager or owner approves the rest.</p> : null}
    </div>
  );
}

const names = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
function PieceRow({ r }) {
  const when = r.state === 'published' ? `On the website${r.date ? ` · ${fmtDay(r.date)}` : ''}` : r.updatedAt ? `Changed ${fmtWhen(r.updatedAt)}` : '';
  return (
    <div className="pa-row cm-row cm-row-piece" data-kind={r.kind}>
      <div>
        <p className="cm-row-k"><span className="cm-kind" data-kind={r.kind}>{r.kindName}</span>{r.kind === 'mention' && r.outlet ? <span>{r.outlet}</span> : null}{r.practiceName ? <span>{r.practiceName}</span> : null}</p>
        <a className="pa-row-t" href={`#/item/${r.id}`}>{r.title || '(no title yet)'}</a>
        {r.summary ? <p className="pa-row-m">{r.summary}</p> : null}
        <div className="pa-row-c">
          <StatePill state={r.state} text={r.stateText} />
          {r.forYou ? <span className="pa-chip pa-chip-flag">Waiting for you</span> : null}
          {r.authors.length ? <span className="cm-row-lead">{r.authors.slice(0, 3).map((a) => <Avatar key={a.name} person={a} size={22} />)}{r.yours ? (r.authors.length > 1 ? `You and ${r.authors.length - 1} more` : 'You wrote it') : `By ${names(r.authors.map((a) => a.name))}`}</span> : null}
          {r.state === 'review' && r.lead && !r.lead.author && !r.forYou ? <span className="pa-chip">For {r.lead.name}</span> : null}
          {r.changesToLive ? <span className="pa-chip">Changes to the live page</span> : null}
          {r.comments ? <span className="pa-chip">{plural(r.comments, 'comment', 'comments')}</span> : null}
        </div>
      </div>
      <div className="pa-row-s"><span className="pa-row-d">{when}</span></div>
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
        <p className="cm-row-k"><span className="cm-kind" data-kind="newsletter">Newsletter</span><Masthead item={r} /><span>{r.weekly ? `Issue ${r.issue || '?'} · ${r.period}` : 'Pilot issue'}</span></p>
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
