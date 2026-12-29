// Write or edit a blog, report, news story, podcast, event or media coverage. Saving keeps it as a draft in Sanity
// (nothing is on the website until someone who did not write it approves it); the list of what is left to do and the
// page preview follow the form as it changes. What is not saved yet is kept in this browser (kept.js).
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, go, ago, fmtDay, Dialog, ConflictDialog, Field, Avatar, kenyaParts, photoUrl } from './ui.jsx';
import { readKept, keep, forget } from './kept.js';
import { PhotoCard } from './Photo.jsx';
import BodyEditor from './BodyEditor.jsx';
import PagePreview from './PagePreview.jsx';
import {
  PIECE_KINDS, INSIGHT_PIECE_KINDS, PRACTICES, PRACTICE_NAME, PLACES, EVENT_FORMATS, blankPiece, cleanPiece, pieceChecks, pagePreview, slugify, longDay,
  whoApproves, pieceApproval, NEEDS_PRACTICE, approvalText, wordCount,
} from '../../lib/comms/pieces.js';

const Card = ({ title, id, children, aside }) => (
  <section className="pa-card" aria-labelledby={id}>
    <div className="pa-card-h"><h2 className="pa-h2" id={id}>{title}</h2>{aside}</div>
    <div className="pa-card-b cm-form">{children}</div>
  </section>
);
const PEOPLE_LABEL = {
  blog: ['Authors', 'Everyone who wrote it. The page says “By” and their names, and it shows on their profiles.'],
  research: ['Authors', 'Everyone who wrote it. The page says “By” and their names, and it shows on their profiles.'],
  news: ['Written by (optional)', 'The page says “By” and their names. News can go without.'],
  podcast: ['Hosts', 'Shown on the page under “Hosted by”.'],
  event: ['Who you will meet', 'The people from Open Republic who will be there.'],
  mention: ['Specialists featured or quoted', 'The article shows on their profiles, and when someone filters News and insights by staff.'],
};
// Where each check sends the writer (pieceChecks "at")
const FIELD_OF = {
  title: 'pe-title', slug: 'pe-slug', summary: 'pe-summary', date: 'pe-date', practice: 'pe-practice', people: 'pe-people', body: 'pe-body', photo: 'pe-photo',
  file: 'pe-file', link: 'pe-ext', eventDate: 'pe-evd', outlet: 'pe-outlet', headline: 'pe-head', url: 'pe-url', logo: 'pe-logo',
};
function goTo(at) {
  const el = document.getElementById(FIELD_OF[at]);
  if (!el) return;
  const target = el.tagName === 'H2' ? el.closest('section').querySelector('.pa-card-b [contenteditable="true"], .pa-card-b select, .pa-card-b input, .pa-card-b button') || el : el;
  (el.tagName === 'H2' ? el.closest('section') : el).scrollIntoView({ block: el.tagName === 'H2' ? 'start' : 'center' });
  target.focus({ preventScroll: true });
}

export default function PieceEditor({ id: openId, kind: newKind, viewer, onSaved }) {
  const [id, setId] = useState(openId || '');
  const [item, setItem] = useState(null);
  const [team, setTeam] = useState(null);
  const [error, setError] = useState('');
  const [x, setX] = useState(null);
  const [orig, setOrig] = useState('');
  const [rev, setRev] = useState('');
  const [bodyHtml, setBodyHtml] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [startHtml, setStartHtml] = useState('');
  const [restored, setRestored] = useState(0);
  const [busy, setBusy] = useState('');
  const [saveErr, setSaveErr] = useState('');
  const [savedAt, setSavedAt] = useState('');
  const [conflict, setConflict] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const [showing, setShowing] = useState(false);
  const body = useRef(null);
  const store = id || `new-${newKind}`;
  const who = viewer.email;

  useEffect(() => {
    (async () => {
      const t = await api('team');
      if (!t.ok) { setError(t.data.error); return; }
      let piece;
      let at = '';
      if (openId) {
        const r = await api('item?id=' + encodeURIComponent(openId));
        if (!r.ok) { setError(r.data.error || 'This could not be loaded.'); return; }
        if (!r.data.allow.edit) { setError(r.data.state === 'aside' ? 'It is set aside: bring it back before changing it.' : 'Only its authors, the lead of its practice and editors can change it. You can read it and comment.'); return; }
        setItem(r.data);
        piece = r.data.piece;
        at = r.data.rev;
      } else {
        if (!PIECE_KINDS[newKind]) { setError('Choose what you are writing.'); return; }
        if (!viewer.can.write) { setError('Your role can read and comment. An owner can make you a writer.'); return; }
        // whoever starts a blog or a report is its first author; an event, an episode or coverage names others
        const me = t.data.people.find((p) => p.email === who);
        piece = blankPiece(newKind, { date: kenyaParts(new Date().toISOString()).date, authors: me && ['blog', 'research'].includes(newKind) ? [me.id] : [] });
      }
      setTeam(t.data);
      const { body: b, ...rest } = piece;
      const base = JSON.stringify(rest);
      setOrig(base);
      setBlocks(b || []);
      // with the version it was written on: if someone has saved since, saving asks first
      const kept = readKept(who, openId || `new-${newKind}`);
      if (kept && (kept.x !== base || kept.html)) {
        setX({ ...rest, ...JSON.parse(kept.x) });
        setRev(kept.rev || at);
        if (kept.html) { setStartHtml(kept.html); setBodyHtml(kept.html); }
        setRestored(kept.at);
      } else { setX(rest); setRev(at); }
    })();
  }, [openId, newKind, viewer, who]);

  const kind = x?.kind || newKind;
  const hasBody = kind && kind !== 'mention';
  const dirty = !!x && (JSON.stringify(x) !== orig || bodyHtml !== null);
  useEffect(() => { if (x && orig) { if (dirty) keep(who, store, { rev, x: JSON.stringify(x), html: bodyHtml }); else forget(who, store); } }, [x, orig, rev, dirty, bodyHtml, store, who]);
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (ev) => { ev.preventDefault(); ev.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  // the article as the website will have it, a moment after each change, for the checks and the preview
  useEffect(() => {
    if (bodyHtml === null || !body.current) return undefined;
    const t = setTimeout(() => { try { setBlocks(body.current.blocks()); } catch { /* keep the last */ } }, 400);
    return () => clearTimeout(t);
  }, [bodyHtml]);
  const onBody = useCallback((html) => setBodyHtml(html), []);

  const people = team?.people || [];
  const ids = useMemo(() => people.map((p) => p.id), [people]);
  const clean = useMemo(() => (x ? cleanPiece({ ...x, body: blocks }, kind, { people: ids }) : null), [x, blocks, kind, ids]);
  // who will approve it, as the server will decide it
  const ap = useMemo(() => {
    if (!clean || !team) return null;
    const A = whoApproves({ ...clean, writer: item ? item.writer?.email : who, wrote: item?.wrote }, { people: team.people, members: team.members, leads: Object.fromEntries(team.practices.map((p) => [p.practice, p.person?.id])) });
    return pieceApproval(A, clean.practice, { email: who });
  }, [clean, team, item, who]);
  const isLive = !!item?.live;
  const checks = useMemo(() => (clean && ap ? pieceChecks(clean, { nobody: ap.nobody, today: isLive ? '' : kenyaParts(new Date().toISOString()).date }).filter((c) => c.level !== 'ok') : []), [clean, ap, isLive]);
  const stops = checks.filter((c) => c.level === 'stop');

  // then: stay in the form, close it (its page opens) or send it for review from its page
  const save = async (then = 'stay', over = false) => {
    if (busy) return;
    setSaveErr('');
    if (kind === 'mention' ? !x.headline.trim() : !x.title.trim()) { setSaveErr(kind === 'mention' ? 'Add the headline first.' : 'Add a title first, so it has a name in the list.'); goTo(kind === 'mention' ? 'headline' : 'title'); return; }
    setBusy(then);
    const sentX = JSON.stringify(x);
    const sentHtml = body.current ? body.current.html() : null;
    const piece = { ...x, ...(hasBody ? { body: body.current ? body.current.blocks() : blocks } : {}) };
    const r = id ? await api('save', { method: 'POST', body: { id, piece, rev, over } }) : await api('create', { method: 'POST', body: { kind, piece } });
    setBusy('');
    if (r.data.conflict) { setConflict({ ...r.data, then }); return; }
    if (!r.ok) { setSaveErr(r.status === 401 ? 'Please sign in again. What you wrote is kept in this browser.' : r.data.error); return; }
    setConflict(null);
    forget(who, store);
    onSaved?.();
    const saved = id || r.data.id;
    if (then !== 'stay') { go(`/item/${saved}?${then === 'send' ? 'send=1' : `saved=${r.data.unchanged ? 'same' : r.data.again ? 'back' : id ? '1' : 'new'}`}`); return; }
    // still writing: the address becomes the draft's own, without opening the form again
    if (!id) { setId(saved); window.history.replaceState(null, '', `#/item/${saved}/edit`); }
    setRev(r.data.rev);
    setOrig(sentX);
    if (!body.current || body.current.html() === sentHtml) setBodyHtml(null);
    setRestored(0);
    setSavedAt(new Date().toISOString());
  };
  // Ctrl+S or Cmd+S saves
  const saveNow = useRef(save);
  saveNow.current = save;
  useEffect(() => {
    const on = (ev) => { if ((ev.metaKey || ev.ctrlKey) && !ev.altKey && ev.key.toLowerCase() === 's') { ev.preventDefault(); saveNow.current('stay'); } };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
  // "Saved 2 minutes ago" keeps up
  const [, tick] = useState(0);
  useEffect(() => { if (!savedAt) return undefined; const t = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(t); }, [savedAt]);

  if (error) return <div className="pa-stack"><a className="pa-back" href={openId ? `#/item/${openId}` : '#/new'}>← Back</a><p className="pa-note pa-note-warn" role="alert">{error}</p></div>;
  if (!x || !team) return <div className="pa-loading" role="status">Loading…</div>;

  const K = PIECE_KINDS[kind];
  const waiting = item?.state === 'review';
  const set = (k, v) => setX((p) => ({ ...p, [k]: v }));
  const setIn = (list, i, k, v) => setX((p) => ({ ...p, [list]: p[list].map((r, j) => (j === i ? { ...r, [k]: v } : r)) }));
  const drop = (list, i) => setX((p) => ({ ...p, [list]: p[list].filter((_, j) => j !== i) }));
  const add = (list, row) => setX((p) => ({ ...p, [list]: [...(p[list] || []), row] }));
  const back = id ? `/item/${id}` : '/new';
  const leave = () => { if (dirty) setLeaving(true); else go(back); };
  const discard = () => { forget(who, store); setLeaving(false); go(back); };
  const peopleKey = kind === 'mention' ? 'people' : 'authors';
  const send = () => {
    if (stops.length) { setSaveErr(`Still to do: ${stops[0].text}`); if (stops[0].at) goTo(stops[0].at); return; }
    if (dirty || !id) save('send'); else go(`/item/${id}?send=1`);
  };
  const heading = !openId ? K.start : isLive ? 'Change the page on the website' : `Edit this ${K.noun}`;

  const whoFor = (
    <>
          <Card title={PEOPLE_LABEL[kind][0]} id="pe-people">
            <PeoplePicker people={people} value={x[peopleKey] || []} onChange={(v) => set(peopleKey, v)} hint={PEOPLE_LABEL[kind][1]} viewer={viewer} />
          </Card>

          <Card title="Practice and places" id="pe-prac">
            <Field label={NEEDS_PRACTICE.includes(kind) ? 'Which practice does it speak to?' : 'Practice'} id="pe-practice"
              hint={NEEDS_PRACTICE.includes(kind) && !x.practice ? `Its lead approves the ${K.noun} first, then the comms manager.` : approvalText(ap)}>
              <select id="pe-practice" className="pa-input" value={x.practice} onChange={(ev) => set('practice', ev.target.value)}>
                <option value="">{NEEDS_PRACTICE.includes(kind) ? 'Choose a practice' : 'The whole firm'}</option>
                {PRACTICES.map((p) => <option key={p.key} value={p.key}>{p.title}</option>)}
              </select>
            </Field>
            <PlacesPicker value={x.countries || []} onChange={(v) => set('countries', v)} />
          </Card>
    </>
  );

  return (
    <div className="pa-stack cm-editor">
      <button type="button" className="pa-back pa-linkbtn" onClick={leave}>← {id ? 'Back to its page' : 'Choose something else to write'}</button>
      <div className="cm-head">
        <div>
          <p className="cm-row-k"><span className="cm-kind" data-kind={kind}>{K.name}</span></p>
          <h1 className="pa-h1">{heading}</h1>
          <p className="pa-lead">{waiting && item.undoes ? `${item.approval.leadDone.name} has approved it. If you change it, it goes back to them to approve again.` : waiting ? 'It is waiting for approval. Whoever approves it reads it with your changes.' : isLive ? 'The website keeps the page as it is until your changes have both approvals: the practice lead\'s, then the comms manager\'s.' : 'It is a draft until you send it for review. The practice lead approves it first, then the comms manager, who publishes it.'}</p>
        </div>
      </div>
      {restored ? <p className="pa-note cm-restored" role="status"><span>What you wrote and did not save is back, from {ago(new Date(restored).toISOString())}.</span> <button type="button" className="pa-linkbtn" onClick={() => setLeaving(true)}>Drop it</button></p> : null}

      <div className="cm-edit cm-edit-piece">
        <div className="cm-edit-form">
          {kind === 'mention' ? (
            <>
              <Card title="The article" id="pe-a">
                <div className="pa-grid2">
                  <Field label="Publication" id="pe-outlet" hint="For example TechCabal or Business Daily."><input id="pe-outlet" className="pa-input" value={x.outlet} onChange={(ev) => set('outlet', ev.target.value)} /></Field>
                  <Field label="Date published" id="pe-date"><input id="pe-date" type="date" className="pa-input" value={x.date} onChange={(ev) => set('date', ev.target.value)} /></Field>
                </div>
                <Field label="Headline, as they wrote it" id="pe-head" count={x.headline.length} max={160}><input id="pe-head" className="pa-input" value={x.headline} onChange={(ev) => set('headline', ev.target.value)} /></Field>
                <Field label="Link to the article" id="pe-url" hint="The website opens it in a new tab."><input id="pe-url" type="url" className="pa-input" value={x.url || ''} placeholder="https://" onChange={(ev) => set('url', ev.target.value)} /></Field>
                <Field label="One line on the article (optional)" id="pe-sum" count={x.summary.length} max={200} hint="For example: Betty Chiwayu on what makes instant payments inclusive."><input id="pe-sum" className="pa-input" value={x.summary} onChange={(ev) => set('summary', ev.target.value)} /></Field>
              </Card>
              <Card title="The publication's logo" id="pe-logo"><LogoField logo={x.logo} onChange={(v) => set('logo', v)} /></Card>
            </>
          ) : (
            <>
              <Card title="Title and summary" id="pe-t">
                <Field label="Title" id="pe-title" count={x.title.length} max={120}><input id="pe-title" className="pa-input" value={x.title} onChange={(ev) => set('title', ev.target.value)} /></Field>
                <Field label="Summary" id="pe-summary" count={x.summary.length} max={320} hint="One or two sentences. They open the page in larger type, and show in search results and when the link is shared.">
                  <textarea id="pe-summary" className="pa-textarea" rows={3} value={x.summary} onChange={(ev) => set('summary', ev.target.value)} />
                </Field>
              </Card>

              {kind === 'event' ? (
                <Card title="When and where" id="pe-ev">
                  <div className="pa-grid2">
                    <Field label="Event date" id="pe-evd" hint="Once it has passed, the page says the event has taken place."><input id="pe-evd" type="date" className="pa-input" value={x.eventDate || ''} onChange={(ev) => set('eventDate', ev.target.value)} /></Field>
                    <Field label="When, as shown (optional)" id="pe-evw" hint="For an event over several days."><input id="pe-evw" className="pa-input" value={x.eventWhen || ''} placeholder={longDay(x.eventDate)} onChange={(ev) => set('eventWhen', ev.target.value)} /></Field>
                    <Field label="Time" id="pe-evt" hint="For example 09:00 to 17:00, East Africa Time."><input id="pe-evt" className="pa-input" value={x.eventTime || ''} onChange={(ev) => set('eventTime', ev.target.value)} /></Field>
                    <Field label="Where" id="pe-evp" hint="The venue and city, or Online."><input id="pe-evp" className="pa-input" value={x.eventWhere || ''} onChange={(ev) => set('eventWhere', ev.target.value)} /></Field>
                    <Field label="Format" id="pe-evf"><select id="pe-evf" className="pa-input" value={x.eventFormat || ''} onChange={(ev) => set('eventFormat', ev.target.value)}><option value="">Not said</option>{EVENT_FORMATS.map((f) => <option key={f}>{f}</option>)}</select></Field>
                    <Field label="Event website (optional)" id="pe-ext"><input id="pe-ext" type="url" className="pa-input" value={x.externalUrl || ''} placeholder="https://" onChange={(ev) => set('externalUrl', ev.target.value)} /></Field>
                  </div>
                </Card>
              ) : null}

              <Card title={kind === 'podcast' ? 'Episode notes' : kind === 'event' ? 'What it is about' : 'The article'} id="pe-body">
                <BodyEditor ref={body} value={blocks} initialHtml={startHtml} onDirty={onBody} words={wordCount(blocks)} label={kind === 'podcast' ? 'Episode notes' : kind === 'event' ? 'What it is about' : 'Article'} />
                <fieldset className="cm-group">
                  <legend>{kind === 'podcast' ? 'In this episode' : kind === 'event' ? 'Talk to us about' : 'Key points'} (optional, up to five)</legend>
                  {(x.keyPoints || []).map((k, i) => (
                    <div key={i} className="cm-inline">
                      <input className="pa-input" aria-label={`Point ${i + 1}`} value={k} onChange={(ev) => setX((p) => ({ ...p, keyPoints: p.keyPoints.map((v, j) => (j === i ? ev.target.value : v)) }))} />
                      <button type="button" className="pa-linkbtn cm-del" onClick={() => setX((p) => ({ ...p, keyPoints: p.keyPoints.filter((_, j) => j !== i) }))}>Remove</button>
                    </div>
                  ))}
                  {(x.keyPoints || []).length < 5 ? <button type="button" className="pa-linkbtn" onClick={() => setX((p) => ({ ...p, keyPoints: [...(p.keyPoints || []), ''] }))}>+ Add a point</button> : null}
                </fieldset>
              </Card>

              {kind === 'research' ? (
                <Card title="The report" id="pe-file">
                  <ReportField file={x.file} onChange={(v) => set('file', v)} />
                  <Field label="Or the link where it is published (optional)" id="pe-ext" hint="Shown on the page as “Read the original”."><input id="pe-ext" type="url" className="pa-input" value={x.externalUrl || ''} placeholder="https://" onChange={(ev) => set('externalUrl', ev.target.value)} /></Field>
                </Card>
              ) : null}
              {kind === 'podcast' ? (
                <Card title="Listening" id="pe-pod">
                  <div className="pa-grid2">
                    <Field label="Episode" id="pe-ep" hint="For example Episode 4."><input id="pe-ep" className="pa-input" value={x.episode || ''} onChange={(ev) => set('episode', ev.target.value)} /></Field>
                    <Field label="Length" id="pe-len" hint="For example 38 minutes."><input id="pe-len" className="pa-input" value={x.duration || ''} onChange={(ev) => set('duration', ev.target.value)} /></Field>
                  </div>
                  <Field label="The episode on the podcast host" id="pe-ext" hint="Shown on the page as “Play the episode”. Audio files are too large to upload here."><input id="pe-ext" type="url" className="pa-input" value={x.externalUrl || ''} placeholder="https://" onChange={(ev) => set('externalUrl', ev.target.value)} /></Field>
                  <fieldset className="cm-group">
                    <legend>Also on (optional)</legend>
                    {(x.listenLinks || []).map((l, i) => (
                      <div key={i} className="cm-inline cm-inline-2">
                        <input className="pa-input" aria-label={`App ${i + 1}`} placeholder="Spotify" value={l.label} onChange={(ev) => setIn('listenLinks', i, 'label', ev.target.value)} />
                        <input className="pa-input" aria-label={`Address ${i + 1}`} placeholder="https://" value={l.url} onChange={(ev) => setIn('listenLinks', i, 'url', ev.target.value)} />
                        <button type="button" className="pa-linkbtn cm-del" onClick={() => drop('listenLinks', i)}>Remove</button>
                      </div>
                    ))}
                    <button type="button" className="pa-linkbtn" onClick={() => add('listenLinks', { label: '', url: '' })}>+ Add an app</button>
                  </fieldset>
                  <fieldset className="cm-group">
                    <legend>Guests (optional)</legend>
                    {(x.guests || []).map((g, i) => (
                      <div key={i} className="cm-inline cm-inline-2">
                        <input className="pa-input" aria-label={`Guest ${i + 1}`} placeholder="Name" value={g.name} onChange={(ev) => setIn('guests', i, 'name', ev.target.value)} />
                        <input className="pa-input" aria-label={`Role of guest ${i + 1}`} placeholder="Role and organisation" value={g.role} onChange={(ev) => setIn('guests', i, 'role', ev.target.value)} />
                        <button type="button" className="pa-linkbtn cm-del" onClick={() => drop('guests', i)}>Remove</button>
                      </div>
                    ))}
                    <button type="button" className="pa-linkbtn" onClick={() => add('guests', { name: '', role: '' })}>+ Add a guest</button>
                  </fieldset>
                </Card>
              ) : null}

              {whoFor}

              <Card title="Photo" id="pe-photo">
                <PhotoCard photo={x.photo} crops={['website']} none="No photo: the page shows our motif, the cut marks, beside the title." Field={Field}
                  onChange={(p) => set('photo', p)} onRemove={() => set('photo', null)} />
              </Card>

              <Card title="Page details" id="pe-more">
                <Field label="Type" id="pe-kind" hint={K.what}>
                  <select id="pe-kind" className="pa-input" value={kind} onChange={(ev) => set('kind', ev.target.value)}>
                    {INSIGHT_PIECE_KINDS.map((k) => <option key={k} value={k}>{PIECE_KINDS[k].name}</option>)}
                  </select>
                </Field>
                <div className="pa-grid2">
                  <Field label="Date" id="pe-date" hint={`Shown above the title${x.date ? ` as ${fmtDay(x.date)}` : ''}. ${isLive ? 'The newest come first on the website.' : 'Whoever publishes it can change it to the day it goes up.'}`}><input id="pe-date" type="date" className="pa-input" value={x.date} onChange={(ev) => set('date', ev.target.value)} /></Field>
                  <Field label="Topic (optional)" id="pe-label" hint={`Shown after the type: ${K.site} · ${x.label || 'your topic'}.`}><input id="pe-label" className="pa-input" value={x.label} onChange={(ev) => set('label', ev.target.value)} /></Field>
                </div>
                {isLive ? <p className="pa-hint">Web address: <strong>open-republic.co/insights/{x.slug}/</strong>. It stays the same so that links to the page keep working.</p> : (
                  <Field label="Web address (optional)" id="pe-slug" hint={slugify(x.slug) || slugify(x.title) ? `The page will be at open-republic.co/insights/${slugify(x.slug) || slugify(x.title)}/. It is made from the title unless you write one.` : 'It is made from the title unless you write one.'}>
                    <input id="pe-slug" className="pa-input" value={x.slug} placeholder={slugify(x.title)} onChange={(ev) => set('slug', ev.target.value)} />
                  </Field>
                )}
                {['blog', 'news'].includes(kind) ? (
                  <Field label="Published elsewhere first? Link to the original (optional)" id="pe-ext" hint="Shown on the page as “Read the original”. It has its own page here too."><input id="pe-ext" type="url" className="pa-input" value={x.externalUrl || ''} placeholder="https://" onChange={(ev) => set('externalUrl', ev.target.value)} /></Field>
                ) : null}
              </Card>
            </>
          )}

          {kind === 'mention' ? whoFor : null}
        </div>

        <aside className="cm-edit-side" aria-label="What is left to do, and the preview">
          <div className="pa-card">
            <div className="pa-card-h"><h2 className="pa-h2">{waiting ? 'Checks' : 'Before you send it'}</h2></div>
            <div className="pa-card-b cm-form">
              <p className="cm-ready" role="status">{stops.length ? `${stops.length} ${stops.length === 1 ? 'thing' : 'things'} left to do.` : waiting ? 'Nothing stops it being approved.' : 'It is ready to send for review.'}{!stops.length && checks.length ? ' Worth a look first:' : ''}</p>
              {checks.length ? (
                <ul className="cm-checks">{checks.map((k) => (
                  <li key={k.text} data-level={k.todo ? 'todo' : k.level}><span className="cm-check-i" role="img" aria-label={k.todo ? 'To do' : k.level === 'stop' ? 'Must fix' : 'Look at this'} />
                    {k.at ? <button type="button" className="cm-goto" onClick={() => goTo(k.at)}>{k.text}</button> : <span>{k.text}</span>}</li>
                ))}</ul>
              ) : null}
              <button type="button" className="pa-btn pa-btn-ghost" onClick={() => { if (body.current) setBlocks(body.current.blocks()); setShowing(true); }}>{kind === 'mention' ? 'See how it shows' : 'See the page'}</button>
            </div>
          </div>
        </aside>
      </div>

      <div className="cm-savebar" role="region" aria-label="Save">
        <div className="pa-wrap cm-savebar-in">
          <p role="status">{saveErr ? <strong className="cm-err" role="alert">{saveErr}</strong> : dirty ? (savedAt ? `Changes not saved yet. Last saved ${ago(savedAt)}.` : id ? 'Changes not saved yet.' : 'Not saved yet.') : savedAt ? `Saved ${ago(savedAt)}.` : id ? 'No changes yet.' : ''}</p>
          <div className="cm-dialog-acts">
            <button type="button" className="pa-btn pa-btn-ghost" disabled={(!dirty && !!id) || !!busy} title="Ctrl+S" onClick={() => save('stay')}>{busy === 'stay' ? 'Saving…' : 'Save'}</button>
            {dirty || !id ? <button type="button" className={`pa-btn${waiting ? '' : ' pa-btn-ghost'}`} disabled={!!busy} onClick={() => save('close')}>{busy === 'close' ? 'Saving…' : 'Save and close'}</button>
              : <button type="button" className="pa-btn pa-btn-ghost" onClick={leave}>Close</button>}
            {waiting ? null : <button type="button" className="pa-btn" disabled={!!busy} onClick={send}>{busy === 'send' ? 'Saving…' : 'Send for review'}</button>}
          </div>
        </div>
      </div>

      {conflict ? <ConflictDialog conflict={conflict} href={`#/item/${id}`} busy={!!busy} onClose={() => setConflict(null)} onOver={() => save(conflict.then, true)} /> : null}
      {showing ? <Dialog title="How the website will show it" onClose={() => setShowing(false)} wide={1080}><PagePreview page={pagePreview(clean, people)} note="A preview of the draft as it is in the form now." /></Dialog> : null}
      {leaving ? (
        <Dialog title="Leave without saving?" onClose={() => setLeaving(false)}>
          <div className="cm-form">
            <p style={{ margin: 0 }}>{id ? 'Your changes have not been saved. The draft stays as it was when you last saved it.' : `This ${K.noun} has not been saved.`}</p>
            <div className="cm-dialog-acts">
              <button type="button" className="pa-btn pa-btn-danger" onClick={discard}>Drop my changes</button>
              <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setLeaving(false)}>Keep editing</button>
            </div>
          </div>
        </Dialog>
      ) : null}
    </div>
  );
}

// The people named on it, in order, from the Open Republic team on the website
function PeoplePicker({ people, value, onChange, hint, viewer }) {
  const chosen = value.map((id) => people.find((p) => p.id === id)).filter(Boolean);
  const rest = people.filter((p) => !value.includes(p.id));
  const move = (i, d) => { const v = [...value]; const [x] = v.splice(i, 1); v.splice(i + d, 0, x); onChange(v); };
  const me = people.find((p) => p.email === viewer.email);
  return (
    <div className="cm-form">
      {chosen.length ? (
        <ul className="cm-people" aria-label="Chosen">
          {chosen.map((p, i) => (
            <li key={p.id}>
              <Avatar person={p} size={36} />
              <span><strong>{p.name}</strong><span className="cm-sub">{p.title}{me?.id === p.id ? ' · you' : ''}</span></span>
              <span className="cm-people-acts">
                {chosen.length > 1 ? <button type="button" className="cm-move" aria-label={`Move ${p.name} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button> : null}
                {chosen.length > 1 ? <button type="button" className="cm-move" aria-label={`Move ${p.name} down`} disabled={i === chosen.length - 1} onClick={() => move(i, 1)}>↓</button> : null}
                <button type="button" className="pa-linkbtn cm-del" onClick={() => onChange(value.filter((v) => v !== p.id))}>Remove</button>
              </span>
            </li>
          ))}
        </ul>
      ) : <p className="pa-hint" style={{ margin: 0 }}>Nobody yet.</p>}
      {rest.length ? (
        <label className="pa-field">Add someone
          <select className="pa-input" value="" onChange={(ev) => { if (ev.target.value) onChange([...value, ev.target.value]); }}>
            <option value="">Choose from the team</option>
            {rest.map((p) => <option key={p.id} value={p.id}>{p.name}{p.title ? `, ${p.title}` : ''}</option>)}
          </select>
        </label>
      ) : null}
      <p className="pa-hint" style={{ margin: 0 }}>{hint} Only people with a profile on the website can be named.</p>
    </div>
  );
}

function PlacesPicker({ value, onChange }) {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const addIt = () => {
    const v = PLACES.find((c) => c.toLowerCase() === text.trim().toLowerCase());
    if (!v) { setErr(text.trim() ? 'Choose a country or region from the list.' : ''); return; }
    if (!value.includes(v)) onChange([...value, v]);
    setText(''); setErr('');
  };
  return (
    <div className="pa-field">
      <span className="cm-label">Countries or regions (optional)</span>
      {value.length ? <ul className="cm-chips">{value.map((c) => <li key={c}>{c}<button type="button" aria-label={`Remove ${c}`} onClick={() => onChange(value.filter((v) => v !== c))}>×</button></li>)}</ul> : null}
      <div className="cm-inline">
        <input className="pa-input" list="cm-places" value={text} aria-label="Add a country or region" placeholder="Start typing a country" onChange={(ev) => { setText(ev.target.value); setErr(''); }}
          onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.preventDefault(); addIt(); } }} />
        <button type="button" className="pa-btn pa-btn-ghost" onClick={addIt}>Add</button>
      </div>
      <datalist id="cm-places">{PLACES.map((c) => <option key={c} value={c} />)}</datalist>
      {err ? <span className="cm-err" role="alert">{err}</span> : <span className="pa-hint">Used by the Country or region filter on News and insights.</span>}
    </div>
  );
}

// The report's PDF: up to 5.5 MB, into the website's file library
function ReportField({ file, onChange }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const up = async (f) => {
    setErr('');
    if (!f) return;
    if (f.type !== 'application/pdf' && !/\.pdf$/i.test(f.name)) { setErr('Use a PDF.'); return; }
    if (f.size > 5.5 * 1024 * 1024) { setErr(`This PDF is ${(f.size / 1048576).toFixed(1)} MB; the most is 5.5 MB. Save it as a smaller PDF (for example “Reduce file size” in Acrobat, or “Minimum size” in Word) and try again.`); return; }
    setBusy(true);
    const r = await api('file?name=' + encodeURIComponent(f.name), { method: 'POST', raw: f, type: 'application/pdf' });
    setBusy(false);
    if (r.ok) onChange(r.data.file); else setErr(r.data.error);
  };
  return (
    <div className="cm-form">
      {file ? <p className="cm-file"><strong>{file.name}</strong> <span className="pa-muted">, shown on the page as “Download the report (PDF)”</span></p> : <p className="pa-hint" style={{ margin: 0 }}>No PDF yet.</p>}
      <div className="cm-photo-acts">
        <label className="pa-btn pa-btn-ghost cm-filebtn">{busy ? 'Uploading…' : file ? 'Replace the PDF' : 'Upload the PDF'}<input type="file" accept="application/pdf" className="pa-sr" disabled={busy} onChange={(ev) => { const f = ev.target.files[0]; ev.target.value = ''; up(f); }} /></label>
        {file ? <button type="button" className="pa-linkbtn cm-del" onClick={() => onChange(null)}>Take the PDF out</button> : null}
      </div>
      {err ? <p className="pa-note pa-note-warn" role="alert">{err}</p> : null}
    </div>
  );
}

// A publication's logo: SVG, or a PNG with a transparent background
function LogoField({ logo, onChange }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const up = async (f) => {
    setErr('');
    if (!f) return;
    if (!/^image\/(svg\+xml|png|jpeg|webp)$/.test(f.type)) { setErr('Use an SVG, PNG, JPEG or WebP file.'); return; }
    if (f.size > 4 * 1024 * 1024) { setErr('The logo is too large: keep it under 4 MB.'); return; }
    setBusy(true);
    const r = await api('photo?logo=1&name=' + encodeURIComponent(f.name), { method: 'POST', raw: f, type: f.type });
    setBusy(false);
    if (r.ok) onChange({ asset: r.data.photo.asset, url: r.data.photo.url }); else setErr(r.data.error);
  };
  return (
    <div className="cm-form">
      {logo ? <img className="cm-logo" src={photoUrl(logo.url, 400)} alt="The logo" /> : <p className="pa-hint" style={{ margin: 0 }}>No logo yet: the website shows the publication's name until one is added. Use the official file from the publication's press or brand page.</p>}
      <div className="cm-photo-acts">
        <label className="pa-btn pa-btn-ghost cm-filebtn">{busy ? 'Uploading…' : logo ? 'Replace the logo' : 'Upload the logo'}<input type="file" accept="image/svg+xml,image/png,image/jpeg,image/webp" className="pa-sr" disabled={busy} onChange={(ev) => { const f = ev.target.files[0]; ev.target.value = ''; up(f); }} /></label>
        {logo ? <button type="button" className="pa-linkbtn cm-del" onClick={() => onChange(null)}>Take the logo out</button> : null}
      </div>
      {err ? <p className="pa-note pa-note-warn" role="alert">{err}</p> : null}
    </div>
  );
}
