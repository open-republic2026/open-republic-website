// Write or edit a blog, report, news piece, podcast, event or media coverage. Saving keeps it as a draft in Sanity
// (nothing is on the website until someone other than its authors approves it); the checks and the page preview follow
// the form as it changes. Unsaved changes are kept in this browser, so leaving by mistake loses nothing.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, go, Dialog, Avatar, kenyaParts, photoUrl } from './ui.jsx';
import { PhotoCard } from './Photo.jsx';
import BodyEditor from './BodyEditor.jsx';
import PagePreview from './PagePreview.jsx';
import {
  PIECE_KINDS, INSIGHT_PIECE_KINDS, PRACTICES, PLACES, EVENT_FORMATS, blankPiece, cleanPiece, pieceChecks, pagePreview, slugify, longDay,
} from '../../lib/comms/pieces.js';

const Field = ({ label, children, hint, count, max, id }) => (
  <label className="pa-field" htmlFor={id}>
    <span className="cm-label">{label}{count != null ? <span className={`cm-count${max && count > max ? ' cm-count-over' : ''}`}>{count}{max ? ` / ${max}` : ''}</span> : null}</span>
    {children}
    {hint ? <span className="pa-hint">{hint}</span> : null}
  </label>
);
const Card = ({ title, id, children, aside }) => (
  <section className="pa-card" aria-labelledby={id}>
    <div className="pa-card-h"><h2 className="pa-h2" id={id}>{title}</h2>{aside}</div>
    <div className="pa-card-b cm-form">{children}</div>
  </section>
);
const PEOPLE_LABEL = { blog: ['Authors', 'Everyone who wrote it. The page says "By" and their names, and it shows on their profiles.'], research: ['Authors', 'Everyone who wrote it. The page says "By" and their names.'], news: ['Written by', 'Optional for news.'], podcast: ['Hosts', 'Shown as "Hosted by".'], event: ['Who you will meet', 'The people from Open Republic who will be there.'], mention: ['Specialists featured or quoted', 'The article shows on their profiles and under the Staff filter.'] };

export default function PieceEditor({ id, kind: newKind, viewer, onSaved }) {
  const [item, setItem] = useState(null);
  const [team, setTeam] = useState(null);
  const [error, setError] = useState('');
  const [x, setX] = useState(null);
  const [orig, setOrig] = useState('');
  const [bodyHtml, setBodyHtml] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [restoredHtml, setRestoredHtml] = useState('');
  const [restored, setRestored] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saveErr, setSaveErr] = useState('');
  const [leaving, setLeaving] = useState(false);
  const [showing, setShowing] = useState(false);
  const body = useRef(null);
  const store = id || `new-${newKind}`;

  useEffect(() => {
    (async () => {
      const t = await api('team');
      const tm = t.ok ? t.data : { people: [], practices: [] };
      setTeam(tm);
      let piece;
      if (id) {
        const r = await api('item?id=' + encodeURIComponent(id));
        if (!r.ok) { setError(r.data.error || 'This could not be loaded.'); return; }
        if (!r.data.allow.edit) { setError(r.data.state === 'aside' ? 'It is set aside: bring it back before changing it.' : 'Only its authors, the lead of its practice and editors can change it. You can read it and comment.'); return; }
        setItem(r.data);
        piece = r.data.piece;
      } else {
        if (!PIECE_KINDS[newKind]) { setError('Choose what you are writing.'); return; }
        if (!viewer.can.write) { setError('Your role can read and comment. An owner can make you a writer.'); return; }
        const me = tm.people.find((p) => p.email === viewer.email);
        piece = blankPiece(newKind, { date: kenyaParts(new Date().toISOString()).date, authors: me ? [me.id] : [] });
      }
      const { body: b, ...rest } = piece;
      const base = JSON.stringify(rest);
      setOrig(base);
      setBlocks(b || []);
      const kept = keptDraft(store);
      if (kept && kept.base === base && (kept.x !== base || kept.html)) { setX(JSON.parse(kept.x)); if (kept.html) { setRestoredHtml(kept.html); setBodyHtml(kept.html); } setRestored(true); } else { forget(store); setX(rest); }
    })();
  }, [id, newKind, store, viewer]);

  const kind = x?.kind || newKind;
  const hasBody = kind && kind !== 'mention';
  const dirty = !!x && (JSON.stringify(x) !== orig || bodyHtml !== null);
  useEffect(() => { if (x && orig) { if (dirty) keep(store, orig, JSON.stringify(x), bodyHtml); else forget(store); } }, [x, orig, dirty, bodyHtml, store]);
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
  const live = useMemo(() => (clean ? pieceChecks(clean).filter((c) => c.level !== 'ok') : []), [clean]);

  if (error) return <div className="pa-stack"><a className="pa-back" href={id ? `#/item/${id}` : '#/new'}>← Back</a><p className="pa-note pa-note-warn" role="alert">{error}</p></div>;
  if (!x || !team) return <div className="pa-loading" role="status">Loading…</div>;

  const K = PIECE_KINDS[kind];
  const isLive = !!item?.live;
  const set = (k, v) => setX((p) => ({ ...p, [k]: v }));
  const setIn = (list, i, k, v) => setX((p) => ({ ...p, [list]: p[list].map((r, j) => (j === i ? { ...r, [k]: v } : r)) }));
  const drop = (list, i) => setX((p) => ({ ...p, [list]: p[list].filter((_, j) => j !== i) }));
  const add = (list, row) => setX((p) => ({ ...p, [list]: [...(p[list] || []), row] }));
  const back = id ? `/item/${id}` : '/new';
  const leave = () => { if (dirty) setLeaving(true); else go(back); };
  const discard = () => { forget(store); setLeaving(false); go(back); };
  const lead = team.practices?.find((p) => p.practice === x.practice)?.person || null;
  const peopleKey = kind === 'mention' ? 'people' : 'authors';

  const save = async () => {
    setBusy(true); setSaveErr('');
    const piece = { ...x, ...(hasBody ? { body: body.current ? body.current.blocks() : blocks } : {}) };
    const r = id ? await api('save', { method: 'POST', body: { id, piece } }) : await api('create', { method: 'POST', body: { kind, piece } });
    setBusy(false);
    if (!r.ok) { setSaveErr(r.data.error || 'It could not be saved.'); return; }
    forget(store);
    onSaved?.();
    go(`/item/${id || r.data.id}?saved=${r.data.unchanged ? 'same' : id ? '1' : 'new'}`);
  };

  const heading = id ? (isLive ? 'Change the page on the website' : `Edit: ${K.name.toLowerCase() === 'media coverage' ? 'media coverage' : `this ${K.name.toLowerCase()}`}`) : kind === 'mention' ? 'Add media coverage' : `Write ${/^[aeiou]/i.test(K.name) ? 'an' : 'a'} ${K.name.toLowerCase()}`;

  const whoFor = (
    <>
          <Card title={PEOPLE_LABEL[kind][0]} id="pe-people">
            <PeoplePicker people={people} value={x[peopleKey] || []} onChange={(v) => set(peopleKey, v)} hint={PEOPLE_LABEL[kind][1]} viewer={viewer} />
          </Card>

          <Card title="Practice and places" id="pe-prac">
            <Field label={kind === 'blog' ? 'Which practice does it speak to?' : 'Practice (optional)'} id="pe-practice"
              hint={x.practice ? (lead ? `${lead.name} leads it, so ${lead.name.split(' ')[0]} reviews and approves it. If ${lead.name.split(' ')[0]} wrote it or is away, a comms manager or an owner approves it.` : 'This practice has no lead: a comms manager or an owner approves it.') : kind === 'blog' ? 'Choose one: its lead reviews and approves the blog.' : 'Without one, a comms manager or an owner approves it.'}>
              <select id="pe-practice" className="pa-input" value={x.practice} onChange={(ev) => set('practice', ev.target.value)}>
                <option value="">{kind === 'blog' ? 'Choose a practice' : 'The whole firm'}</option>
                {PRACTICES.map((p) => <option key={p.key} value={p.key}>{p.title}</option>)}
              </select>
            </Field>
            <PlacesPicker value={x.countries || []} onChange={(v) => set('countries', v)} />
          </Card>
    </>
  );

  return (
    <div className="pa-stack cm-editor">
      <button type="button" className="pa-back pa-linkbtn" onClick={leave}>← {id ? 'Back' : 'Choose something else to write'}</button>
      <div className="cm-head">
        <div>
          <p className="cm-row-k"><span className="cm-kind" data-kind={kind}>{K.name}</span></p>
          <h1 className="pa-h1">{heading}</h1>
          <p className="pa-lead">{isLive ? 'The website keeps the page as it is until your changes are approved.' : 'Saving keeps it as a draft. Nothing is on the website until someone who is not one of its authors approves it.'}</p>
        </div>
      </div>
      {restored ? <p className="pa-note" role="status">Your unsaved changes from before are back. Save them, or press Cancel to drop them.</p> : null}

      <div className="cm-edit cm-edit-piece">
        <div className="cm-edit-form">
          {kind === 'mention' ? (
            <>
              <Card title="The article" id="pe-a">
                <div className="pa-grid2">
                  <Field label="Publication" id="pe-outlet" hint='For example "TechCabal" or "Business Daily".'><input id="pe-outlet" className="pa-input" value={x.outlet} onChange={(ev) => set('outlet', ev.target.value)} /></Field>
                  <Field label="Date published" id="pe-date"><input id="pe-date" type="date" className="pa-input" value={x.date} onChange={(ev) => set('date', ev.target.value)} /></Field>
                </div>
                <Field label="Headline, as they wrote it" id="pe-head" count={x.headline.length} max={160}><input id="pe-head" className="pa-input" value={x.headline} onChange={(ev) => set('headline', ev.target.value)} /></Field>
                <Field label="Link to the article" id="pe-url" hint="The website opens it in a new tab."><input id="pe-url" type="url" className="pa-input" value={x.url || ''} placeholder="https://" onChange={(ev) => set('url', ev.target.value)} /></Field>
                <Field label="One line on the article (optional)" id="pe-sum" count={x.summary.length} max={200} hint='For example "Betty Chiwayu on what makes instant payments inclusive".'><input id="pe-sum" className="pa-input" value={x.summary} onChange={(ev) => set('summary', ev.target.value)} /></Field>
              </Card>
              <Card title="The publication's logo" id="pe-logo"><LogoField logo={x.logo} onChange={(v) => set('logo', v)} /></Card>
            </>
          ) : (
            <>
              <Card title="Title and summary" id="pe-t">
                {!isLive || true ? (
                  <Field label="Type" id="pe-kind" hint={K.what}>
                    <select id="pe-kind" className="pa-input" value={kind} onChange={(ev) => set('kind', ev.target.value)}>
                      {INSIGHT_PIECE_KINDS.map((k) => <option key={k} value={k}>{PIECE_KINDS[k].name}</option>)}
                    </select>
                  </Field>
                ) : null}
                <Field label="Title" id="pe-title" count={x.title.length} max={120}><input id="pe-title" className="pa-input" value={x.title} onChange={(ev) => set('title', ev.target.value)} /></Field>
                <Field label="Summary" id="pe-summary" count={x.summary.length} max={320} hint="One or two sentences. They open the page in larger type, and show in search results and when the link is shared.">
                  <textarea id="pe-summary" className="pa-textarea" rows={3} value={x.summary} onChange={(ev) => set('summary', ev.target.value)} />
                </Field>
                <div className="pa-grid2">
                  <Field label="Date" id="pe-date" hint="Shown beside the title. Newest first on the website."><input id="pe-date" type="date" className="pa-input" value={x.date} onChange={(ev) => set('date', ev.target.value)} /></Field>
                  <Field label="Label after the type (optional)" id="pe-label" hint={`Shown as "${K.site} · ${x.label || 'Your label'}".`}><input id="pe-label" className="pa-input" value={x.label} onChange={(ev) => set('label', ev.target.value)} /></Field>
                </div>
                {isLive ? <p className="pa-hint">Web address: <strong>open-republic.co/insights/{x.slug}/</strong>. It stays the same so that links to the page keep working.</p> : (
                  <Field label="Web address" id="pe-slug" hint={`open-republic.co/insights/${slugify(x.slug) || slugify(x.title) || '…'}/ · made from the title unless you write one.`}>
                    <input id="pe-slug" className="pa-input" value={x.slug} placeholder={slugify(x.title)} onChange={(ev) => set('slug', ev.target.value)} />
                  </Field>
                )}
              </Card>

              {whoFor}

              <Card title={kind === 'podcast' ? 'Episode notes' : kind === 'event' ? 'What it is about' : 'The article'} id="pe-body">
                <BodyEditor ref={body} value={blocks} initialHtml={restoredHtml} onDirty={onBody} label={kind === 'podcast' ? 'Episode notes' : 'Article'} />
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
                  <Field label="Or the link where it is published (optional)" id="pe-ext" hint='Shown as "Read the original".'><input id="pe-ext" type="url" className="pa-input" value={x.externalUrl || ''} placeholder="https://" onChange={(ev) => set('externalUrl', ev.target.value)} /></Field>
                </Card>
              ) : null}
              {kind === 'podcast' ? (
                <Card title="Listening" id="pe-pod">
                  <div className="pa-grid2">
                    <Field label="Episode" id="pe-ep" hint='For example "Episode 4".'><input id="pe-ep" className="pa-input" value={x.episode || ''} onChange={(ev) => set('episode', ev.target.value)} /></Field>
                    <Field label="Length" id="pe-len" hint='For example "38 minutes".'><input id="pe-len" className="pa-input" value={x.duration || ''} onChange={(ev) => set('duration', ev.target.value)} /></Field>
                  </div>
                  <Field label="The episode on the podcast host" id="pe-ext" hint='Shown as "Play the episode". Audio files are too large to upload here.'><input id="pe-ext" type="url" className="pa-input" value={x.externalUrl || ''} placeholder="https://" onChange={(ev) => set('externalUrl', ev.target.value)} /></Field>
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
              {kind === 'event' ? (
                <Card title="When and where" id="pe-ev">
                  <div className="pa-grid2">
                    <Field label="Event date" id="pe-evd" hint="Once it has passed, the page says the event has taken place."><input id="pe-evd" type="date" className="pa-input" value={x.eventDate || ''} onChange={(ev) => set('eventDate', ev.target.value)} /></Field>
                    <Field label="When, as shown (optional)" id="pe-evw" hint="For an event over several days."><input id="pe-evw" className="pa-input" value={x.eventWhen || ''} placeholder={longDay(x.eventDate)} onChange={(ev) => set('eventWhen', ev.target.value)} /></Field>
                    <Field label="Time" id="pe-evt" hint='For example "09:00 to 17:00, East Africa Time".'><input id="pe-evt" className="pa-input" value={x.eventTime || ''} onChange={(ev) => set('eventTime', ev.target.value)} /></Field>
                    <Field label="Where" id="pe-evp" hint='Venue and city, or "Online".'><input id="pe-evp" className="pa-input" value={x.eventWhere || ''} onChange={(ev) => set('eventWhere', ev.target.value)} /></Field>
                    <Field label="Format" id="pe-evf"><select id="pe-evf" className="pa-input" value={x.eventFormat || ''} onChange={(ev) => set('eventFormat', ev.target.value)}><option value="">Not said</option>{EVENT_FORMATS.map((f) => <option key={f}>{f}</option>)}</select></Field>
                    <Field label="Event website (optional)" id="pe-ext"><input id="pe-ext" type="url" className="pa-input" value={x.externalUrl || ''} placeholder="https://" onChange={(ev) => set('externalUrl', ev.target.value)} /></Field>
                  </div>
                </Card>
              ) : null}
              {['blog', 'news'].includes(kind) ? (
                <Card title="Published elsewhere first?" id="pe-orig">
                  <Field label="Link to the original (optional)" id="pe-ext" hint='Shown as "Read the original". The piece keeps its own page here too.'><input id="pe-ext" type="url" className="pa-input" value={x.externalUrl || ''} placeholder="https://" onChange={(ev) => set('externalUrl', ev.target.value)} /></Field>
                </Card>
              ) : null}
            </>
          )}

          {kind === 'mention' ? whoFor : null}

          {kind !== 'mention' ? (
            <Card title="Photo" id="pe-photo">
              <PhotoCard photo={x.photo} crops={['website']} none="No photo: the page shows our motif, the cut marks, beside the title." Field={Field}
                onChange={(p) => set('photo', p)} onRemove={() => set('photo', null)} />
            </Card>
          ) : null}
        </div>

        <aside className="cm-edit-side" aria-label="Checks and preview">
          <div className="pa-card">
            <div className="pa-card-h"><h2 className="pa-h2">Before it goes for review</h2></div>
            <div className="pa-card-b cm-form">
              {live.length ? <ul className="cm-checks">{live.map((k, i) => <li key={i} data-level={k.level}><span className="cm-check-i" aria-label={k.level === 'stop' ? 'Must fix' : 'Look at this'} />{k.text}</li>)}</ul> : <p className="pa-hint">All checks pass.</p>}
              <button type="button" className="pa-btn pa-btn-ghost" onClick={() => { if (body.current) setBlocks(body.current.blocks()); setShowing(true); }}>{kind === 'mention' ? 'See how it shows' : 'See the page'}</button>
            </div>
          </div>
        </aside>
      </div>

      <div className="cm-savebar" role="region" aria-label="Save">
        <div className="pa-wrap cm-savebar-in">
          <p>{saveErr ? <strong className="cm-err" role="alert">{saveErr}</strong> : dirty ? 'Saving keeps it as a draft. When it is ready, send it for review from its page.' : 'No changes yet.'}</p>
          <div className="cm-dialog-acts">
            <button type="button" className="pa-btn pa-btn-ghost" onClick={leave}>{dirty ? 'Cancel' : 'Back'}</button>
            <button type="button" className="pa-btn" disabled={(!dirty && !!id) || busy} onClick={save}>{busy ? 'Saving…' : id ? 'Save changes' : 'Save the draft'}</button>
          </div>
        </div>
      </div>

      {showing ? <Dialog title="How the website will show it" onClose={() => setShowing(false)} wide={1080}><PagePreview page={pagePreview(clean, people)} note="A preview of the draft as it is in the form now." /></Dialog> : null}
      {leaving ? (
        <Dialog title="Leave without saving?" onClose={() => setLeaving(false)}>
          <div className="cm-form">
            <p style={{ margin: 0 }}>Your changes have not been saved.</p>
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
                {i > 0 ? <button type="button" className="pa-linkbtn" aria-label={`Move ${p.name} up`} onClick={() => move(i, -1)}>↑</button> : null}
                {i < chosen.length - 1 ? <button type="button" className="pa-linkbtn" aria-label={`Move ${p.name} down`} onClick={() => move(i, 1)}>↓</button> : null}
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
    if (f.size > 5.5 * 1024 * 1024) { setErr(`This PDF is ${(f.size / 1048576).toFixed(1)} MB; the most is 5.5 MB. Save it as a smaller PDF (for example "Reduce file size" in Acrobat, or "Minimum size" in Word) and try again.`); return; }
    setBusy(true);
    try {
      const res = await fetch('/api/comms/file?name=' + encodeURIComponent(f.name), { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/pdf' }, body: f });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'The PDF could not be uploaded.');
      onChange(d.file);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <div className="cm-form">
      {file ? <p className="cm-file"><strong>{file.name}</strong> <span className="pa-muted">· the page offers "Download the report (PDF)"</span></p> : <p className="pa-hint" style={{ margin: 0 }}>No PDF yet.</p>}
      <div className="cm-photo-acts">
        <label className="pa-btn pa-btn-ghost cm-filebtn">{busy ? 'Uploading…' : file ? 'Replace the PDF' : 'Upload the PDF'}<input type="file" accept="application/pdf" className="pa-sr" disabled={busy} onChange={(ev) => up(ev.target.files[0])} /></label>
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
    try {
      const res = await fetch('/api/comms/photo?logo=1&name=' + encodeURIComponent(f.name), { method: 'POST', credentials: 'same-origin', headers: { 'content-type': f.type }, body: f });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'The logo could not be uploaded.');
      onChange({ asset: d.photo.asset, url: d.photo.url });
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <div className="cm-form">
      {logo ? <img className="cm-logo" src={photoUrl(logo.url, 400)} alt="The logo" /> : <p className="pa-hint" style={{ margin: 0 }}>No logo yet: the website shows the publication's name until one is added. Use the official file from the publication's press or brand page.</p>}
      <div className="cm-photo-acts">
        <label className="pa-btn pa-btn-ghost cm-filebtn">{busy ? 'Uploading…' : logo ? 'Replace the logo' : 'Upload the logo'}<input type="file" accept="image/svg+xml,image/png,image/jpeg,image/webp" className="pa-sr" disabled={busy} onChange={(ev) => up(ev.target.files[0])} /></label>
        {logo ? <button type="button" className="pa-linkbtn cm-del" onClick={() => onChange(null)}>Take the logo out</button> : null}
      </div>
      {err ? <p className="pa-note pa-note-warn" role="alert">{err}</p> : null}
    </div>
  );
}

const KEY = (s) => 'cm-piece-' + s;
function keptDraft(s) { try { return JSON.parse(sessionStorage.getItem(KEY(s)) || 'null'); } catch { return null; } }
function keep(s, base, x, html) { try { sessionStorage.setItem(KEY(s), JSON.stringify({ base, x, html })); } catch { /* storage off */ } }
function forget(s) { try { sessionStorage.removeItem(KEY(s)); } catch { /* storage off */ } }
