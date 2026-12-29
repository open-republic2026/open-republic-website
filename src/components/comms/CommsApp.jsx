// Open Republic Comms (/comms/): the team's place to write, review, approve and publish everything in News and insights:
// the four weekly newsletters, blogs, reports, our own news, media coverage, podcasts and events.
// Pages after the # in the address: #/ (waiting for approval), #/drafts, #/done (published and sent), #/aside (set aside),
// #/team (who has access, practice leads), #/guide (how to use Comms), #/new (choose what to write), #/new/<kind>, #/item/<id> and #/item/<id>/edit.
// The API is netlify/functions/comms.mjs.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import SignIn from './SignIn.jsx';
import Item from './Item.jsx';
import Editor from './Editor.jsx';
import PieceItem from './PieceItem.jsx';
import PieceEditor from './PieceEditor.jsx';
import Team from './Team.jsx';
import Guide from './Guide.jsx';
import { api, useRoute, ago, fmtDay, fmtWhen, StatePill, Masthead, plural, names, Avatar, Field, SIGNED_OUT } from './ui.jsx';
import { PIECE_KINDS, PIECE_ORDER, isPieceId } from '../../lib/comms/pieces.js';
import { untilText } from '../../lib/comms/steps.js';

const TABS = [
  ['/', 'To approve', 'waiting'],
  ['/drafts', 'Drafts', 'drafts'],
  ['/done', 'Published', 'done'],
  ['/aside', 'Set aside', 'aside'],
  ['/team', 'Team', null],
  ['/guide', 'Guide', null],
];

export default function CommsApp() {
  const [viewer, setViewer] = useState(undefined);
  const [items, setItems] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [offline, setOffline] = useState('');
  const route = useRoute();
  const last = useRef(0); // when the lists were last read

  useEffect(() => {
    api('me').then((r) => { if (r.ok || r.status === 401) setViewer(r.ok ? r.data.viewer : null); else setOffline(r.data.error); });
    const out = () => setViewer(null);
    window.addEventListener(SIGNED_OUT, out);
    return () => window.removeEventListener(SIGNED_OUT, out);
  }, []);
  const refresh = useCallback(async () => {
    last.current = Date.now();
    const r = await api('items');
    if (r.ok) { setItems(r.data); setLoadError(''); } else setLoadError(r.data.error || 'Comms could not load the list.');
  }, []);
  useEffect(() => { if (viewer) refresh(); }, [viewer, refresh]);
  // a list left open is brought up to date when the person comes back to it, or goes to another list
  useEffect(() => {
    const on = () => { if (viewer && !document.hidden && Date.now() - last.current > 60000) refresh(); };
    document.addEventListener('visibilitychange', on);
    on();
    return () => document.removeEventListener('visibilitychange', on);
  }, [viewer, refresh, route.path]);

  // on a phone the tabs scroll sideways: the open one is always in view
  useEffect(() => { document.querySelector('.pa-nav [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, [viewer, route.path]);

  if (offline) return <div className="pa-loading" role="alert"><p className="cm-offline">{offline} <button type="button" className="pa-btn" onClick={() => window.location.reload()}>Try again</button></p></div>;
  if (viewer === undefined) return <div className="pa-loading" role="status">Loading Comms…</div>;
  if (!viewer) return <SignIn />;

  // who stands in for the comms manager can change what this person may do
  const reread = () => { api('me').then((r) => { if (r.ok) setViewer(r.data.viewer); }); };
  const signOut = async () => { await api('sign-out', { method: 'POST' }); window.location.hash = ''; setViewer(null); };
  const itemMatch = /^\/item\/([\w-]+)(\/edit)?$/.exec(route.path);
  const newMatch = /^\/new(?:\/(\w+))?$/.exec(route.path);
  const section = itemMatch || newMatch ? null : TABS.find(([p]) => p === route.path) || TABS[0];
  const piece = itemMatch && isPieceId(itemMatch[1]);
  // what waits for this person: to approve at the step it is at, and what came back to them with changes to make
  const mineToDo = (k) => items?.[k]?.filter((r) => r.forYou).length || 0;
  const count = { waiting: mineToDo('waiting'), drafts: mineToDo('drafts') };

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
                {label}{count[k] ? <span className="pa-count" aria-label={k === 'drafts' ? `${count[k]} for you to change` : `${count[k]} waiting for you`}>{count[k]}</span> : null}
              </a>
            ))}
          </nav>
          <div className="pa-who">
            {viewer.can.write ? <a className="pa-btn cm-write" href="#/new" aria-label="Write something" aria-current={newMatch ? 'page' : undefined}>Write<span>something</span></a> : null}
            <span className="pa-who-name" title={viewer.email}><strong>{viewer.name || viewer.email}</strong><span>{viewer.roleName}</span></span>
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
                  : section[0] === '/team' ? <Team viewer={viewer} onChanged={reread} />
                    : section[0] === '/guide' ? <Guide />
                      : <List kind={section[2]} items={items} error={loadError} viewer={viewer} forMe={mineToDo(section[2])} />}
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
        <p className="pa-lead">It stays a draft until you send it for review. The lead of the practice it speaks to approves it first. Then it goes to the comms manager, who gives the final approval and publishes it.</p>
      </div>
      {!viewer.can.write ? <p className="pa-note pa-note-warn">Your role can read and comment. An owner can make you a writer.</p> : (
        <ul className="cm-choose">
          {PIECE_ORDER.map((k) => (
            <li key={k}><a href={`#/new/${k}`} data-kind={k}><strong>{PIECE_KINDS[k].name}</strong><span>{PIECE_KINDS[k].what}</span><b aria-hidden="true">{PIECE_KINDS[k].start} →</b></a></li>
          ))}
        </ul>
      )}
      <p className="pa-hint">The four weekly newsletters are prepared for you. Each arrives under To approve on the morning of its day.</p>
    </div>
  );
}

const INTRO = {
  waiting: ['To approve', 'Sent for review and not published yet. The practice lead approves each one first. Then the comms manager gives the final approval, and it goes out.'],
  drafts: ['Drafts', 'What the team is writing, and what came back with changes to make. Everyone can read and comment.'],
  done: ['Published', 'What is on the website, the newest first. Each newsletter shows how its email did.'],
  aside: ['Set aside', 'What we decided not to publish for now. Any of it can be brought back.'],
};
// the pill of a row that waits for this person
const youText = (r) => (r.state === 'changes' ? 'For you to change' : r.stage === 'final' ? 'Waiting for your final approval' : 'Waiting for you to approve');
const FILTERS = [['all', 'Everything'], ['newsletter', 'Newsletters'], ...PIECE_ORDER.map((k) => [k, PIECE_KINDS[k].name])];

function List({ kind, items, error, viewer, forMe }) {
  const [title, lead] = INTRO[kind];
  const [type, setType] = useState('all');
  const [mine, setMine] = useState(false);
  const [text, setText] = useState('');
  const all = items ? items[kind] || [] : null;
  const typeOf = (r) => (r.type === 'newsletter' ? 'newsletter' : r.kind);
  const present = all ? FILTERS.filter(([k]) => k === 'all' || all.some((r) => typeOf(r) === k)) : [];
  const words = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const said = (r) => [r.title, r.summary, r.name, r.kindName, r.practiceName, r.outlet, r.lead?.name, ...(r.authors || []).map((a) => a.name)].filter(Boolean).join(' ').toLowerCase();
  const rows = all ? all.filter((r) => (type === 'all' || typeOf(r) === type) && (!mine || r.yours || r.forYou) && words.every((w) => said(r).includes(w))) : null;
  return (
    <div className="pa-stack">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '860px' }}>
        <h1 className="pa-h1">{title}</h1>
        <p className="pa-lead">{lead}</p>
      </div>
      {error ? <p className="pa-note pa-note-warn" role="alert">{error}</p> : null}
      {kind === 'waiting' && viewer.standsInFor ? <p className="pa-note">You stand in for {viewer.standsInFor.name} as comms manager{untilText(viewer.standsInFor.until)}. Everything comes to you for the final approval.</p> : null}
      {kind === 'waiting' && viewer.away ? <p className="pa-note">{viewer.away.name} stands in for you as comms manager{untilText(viewer.away.until)}. Are you back? <a href="#/team">End it on the Team page</a>.</p> : null}
      {forMe && kind === 'waiting' ? <p className="pa-note" role="status">{forMe === 1 ? 'One is waiting for you to approve.' : `${forMe} are waiting for you to approve.`}</p> : null}
      {forMe && kind === 'drafts' ? <p className="pa-note" role="status">{forMe === 1 ? 'One came back to you with changes to make.' : `${forMe} came back to you with changes to make.`}</p> : null}
      {all && all.length > 1 ? (
        <div className="cm-filters">
          {all.length > 5 ? <div className="cm-filter cm-find"><Field label="Search"><input type="search" className="pa-input" value={text} placeholder="A title, a name or a practice" onChange={(ev) => setText(ev.target.value)} /></Field></div> : null}
          {present.length > 2 ? (
            <div className="cm-filter"><Field label="Show"><select className="pa-input" value={type} onChange={(ev) => setType(ev.target.value)}>
              {present.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
            </select></Field></div>
          ) : null}
          <label className="cm-tick"><input type="checkbox" checked={mine} onChange={(ev) => setMine(ev.target.checked)} />Only mine</label>
        </div>
      ) : null}
      <section className="pa-card" aria-label={title}>
        {!rows ? <p className="pa-empty" role="status">{error ? 'The list did not load.' : 'Loading…'}</p>
          : !rows.length ? <p className="pa-empty">{all.length ? 'Nothing here matches.' : kind === 'waiting' ? 'Nothing is waiting for approval. Blogs, reports and news arrive when their authors send them for review, and each newsletter on the morning of its day: Moving Money on Monday, Identity This Week on Tuesday, Digital Citizen on Wednesday and Open Economy on Thursday.' : kind === 'drafts' ? (viewer.can.write ? <>Nobody is writing anything at the moment. <a href="#/new">Write something</a></> : 'Nobody is writing anything at the moment.') : 'Nothing here yet.'}</p>
            : <ul className="pa-rows">{rows.map((r) => <li key={r.id}>{r.type === 'piece' ? <PieceRow r={r} /> : <Row r={r} />}</li>)}</ul>}
      </section>
      {kind === 'waiting' && !viewer.can.approve && all?.length ? <p className="pa-hint">You can read and comment on all of these. You approve what is written for a practice you lead. The Team page shows who leads each one, and who gives the final approval.</p> : null}
    </div>
  );
}

// "By you and Betty Chiwayu", "Hosted by Judith Mwangoe · started by you"
const BY = { podcast: 'Hosted by', event: 'With' };
const byLine = (r) => [
  r.authors.length ? `${BY[r.kind] || 'By'} ${names([...r.authors].sort((a, b) => b.you - a.you).map((a) => (a.you ? 'you' : a.name)))}` : '',
  r.startedByYou && !r.authors.some((a) => a.you) ? (r.authors.length ? 'started by you' : 'Started by you') : '',
].filter(Boolean).join(' · ');
function PieceRow({ r }) {
  const when = r.state === 'published' ? fmtDay(r.date) : r.updatedAt ? `${r.state === 'review' ? 'Sent' : 'Changed'} ${ago(r.state === 'review' ? r.submittedAt || r.updatedAt : r.updatedAt)}` : '';
  return (
    <div className="pa-row cm-row cm-row-piece" data-kind={r.kind}>
      <div>
        <p className="cm-row-k"><span className="cm-kind" data-kind={r.kind}>{r.kindName}</span>{r.kind === 'mention' && r.outlet ? <span>{r.outlet}</span> : null}{r.practiceName ? <span>{r.practiceName}</span> : null}</p>
        <a className="pa-row-t" href={`#/item/${r.id}`}>{r.title || '(no title yet)'}</a>
        {r.summary ? <p className="pa-row-m">{r.summary}</p> : null}
        <div className="pa-row-c">
          {r.forYou ? <StatePill state="you" text={youText(r)} /> : <StatePill state={r.state} text={r.stateText} />}
          {byLine(r) ? <span className="cm-row-lead">{r.authors.slice(0, 3).map((a) => <Avatar key={a.name} person={a} size={22} />)}{byLine(r)}</span> : null}
          {r.state === 'review' && r.stage === 'lead' && !r.forYou ? <span className="pa-chip">{r.lead.name} approves it first</span> : null}
          {r.leadDone ? <span className="pa-chip">{r.leadDone} approved it</span> : null}
          {r.changesToLive ? <span className="pa-chip">Changes to a page on the website</span> : null}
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
    <div className="pa-row cm-row">
      <div>
        <p className="cm-row-k"><span className="cm-kind" data-kind="newsletter">Newsletter</span><Masthead item={r} /><span>{r.weekly ? `Issue ${r.issue || '?'} · ${r.period}` : 'Pilot issue'}</span></p>
        <a className="pa-row-t" href={`#/item/${r.id}`}>{r.title || '(no title)'}</a>
        {r.summary ? <p className="pa-row-m">{r.summary}</p> : null}
        <div className="pa-row-c">
          {r.forYou ? <StatePill state="you" text={youText(r)} /> : <StatePill state={r.state} text={r.stateText} />}
          {r.lead ? <span className="cm-row-lead"><Avatar person={r.lead} size={22} />{r.yours ? 'You lead it' : `Lead: ${r.lead.name}`}</span> : null}
          {r.leadDone ? <span className="pa-chip">{r.leadDone} approved it</span> : null}
          {r.edited ? <span className="pa-chip">Edited in Comms</span> : null}
          {r.comments ? <span className="pa-chip">{plural(r.comments, 'comment', 'comments')}</span> : null}
          {!r.email && (r.state === 'review' || r.state === 'changes') ? <span className="pa-chip pa-chip-flag">No email draft in Brevo</span> : null}
          {stats ? <span className="pa-chip">{stats}</span> : null}
        </div>
      </div>
      <div className="pa-row-s"><span className="pa-row-d">{when}</span></div>
    </div>
  );
}
