// Edit one newsletter issue before it is approved. The form holds the same parts the weekly task writes (headline,
// preview text, the story, news, what we're working on, events, photo description). Saving re-makes the email in
// Brevo and the draft page in Sanity from them, with the same layout the weekly kit uses (src/lib/comms/newsletter.js),
// so what is approved is exactly what was read here. Nothing is published or sent by saving.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { api, go, Masthead, Dialog } from './ui.jsx';
import { AREAS, FORMATS, renderEmail, checks, titleOf, subjectOf, e as esc } from '../../lib/comms/newsletter.js';

// ---- A one-paragraph text box with bold and links, kept as the kit's markdown (**bold**, [text](link)) ----
const mdToHtml = (md) => esc(md || '')
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');

function nodeToMd(n) {
  if (n.nodeType === 3) return n.nodeValue;
  if (n.nodeType !== 1) return '';
  const inner = Array.from(n.childNodes).map(nodeToMd).join('');
  const tag = n.tagName.toLowerCase();
  if (tag === 'br') return ' ';
  const bold = tag === 'b' || tag === 'strong' || /^(bold|[6-9]00)$/.test(n.style?.fontWeight || '');
  if (tag === 'a' && n.getAttribute('href')) return inner.trim() ? `[${inner.replace(/\*\*/g, '')}](${n.getAttribute('href').trim()})` : '';
  if (bold && inner.trim()) {
    const lead = inner.match(/^\s*/)[0];
    const tail = inner.match(/\s*$/)[0];
    return `${lead}**${inner.trim().replace(/\*\*/g, '')}**${tail}`;
  }
  if (tag === 'div' || tag === 'p') return ' ' + inner + ' ';
  return inner;
}
const domToMd = (el) => Array.from(el.childNodes).map(nodeToMd).join('')
  .replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').replace(/\*\*\*\*/g, '').trim();

function RichText({ value, onChange, label, id, rows = 5 }) {
  const ref = useRef(null);
  const last = useRef(null);
  const [link, setLink] = useState(null);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    if (ref.current && value !== last.current) { ref.current.innerHTML = mdToHtml(value); last.current = value; }
  }, [value]);
  const emit = () => { const md = domToMd(ref.current); last.current = md; onChange(md); };
  const cmd = (c, arg) => { ref.current.focus(); document.execCommand(c, false, arg); emit(); };
  const startLink = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount || !ref.current.contains(sel.anchorNode)) { setMsg('Select the words to link first.'); return; }
    setMsg('');
    setLink({ range: sel.getRangeAt(0).cloneRange(), url: 'https://', err: '' });
  };
  const addLink = () => {
    const url = link.url.trim();
    if (!/^https?:\/\/[^\s.]+\.\S+$/.test(url)) { setLink({ ...link, err: 'A web address starts with https://' }); return; }
    ref.current.focus();
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(link.range);
    document.execCommand('createLink', false, url);
    setLink(null);
    emit();
  };
  return (
    <div className="cm-rt">
      <div className="cm-rt-bar" role="toolbar" aria-label={`Formatting for ${label}`}>
        <button type="button" onMouseDown={(ev) => ev.preventDefault()} onClick={() => cmd('bold')} title="Bold (Ctrl+B)"><b>B</b></button>
        <button type="button" onMouseDown={(ev) => ev.preventDefault()} onClick={startLink}>Link</button>
        <button type="button" onMouseDown={(ev) => ev.preventDefault()} onClick={() => cmd('unlink')}>Remove link</button>
        {msg ? <span className="cm-rt-hint" role="status">{msg}</span> : null}
      </div>
      {link ? (
        <div className="cm-rt-link">
          <label className="pa-field">Web address for the link
            <input className="pa-input" type="url" autoFocus value={link.url} onChange={(ev) => setLink({ ...link, url: ev.target.value, err: '' })}
              onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.preventDefault(); addLink(); } if (ev.key === 'Escape') { ev.preventDefault(); setLink(null); } }} />
          </label>
          <button type="button" className="pa-btn" onClick={addLink}>Add link</button>
          <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setLink(null)}>Cancel</button>
          {link.err ? <span className="cm-err" role="alert">{link.err}</span> : null}
        </div>
      ) : null}
      <div
        ref={ref} id={id} className="cm-rt-box" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={label}
        style={{ minHeight: `${rows * 1.6}em` }}
        onInput={() => { setMsg(''); emit(); }} onBlur={emit}
        onKeyDown={(ev) => { if (ev.key === 'Enter') ev.preventDefault(); }}
        onPaste={(ev) => { ev.preventDefault(); document.execCommand('insertText', false, ev.clipboardData.getData('text/plain').replace(/\s*\n\s*/g, ' ')); }}
      />
    </div>
  );
}

const Field = ({ label, children, hint, count, max }) => (
  <label className="pa-field">
    <span className="cm-label">{label}{count != null ? <span className={`cm-count${max && count > max ? ' cm-count-over' : ''}`}>{count}{max ? ` / ${max}` : ''}</span> : null}</span>
    {children}
    {hint ? <span className="pa-hint">{hint}</span> : null}
  </label>
);

const blankItem = (cat, date) => ({ category: cat, date, title: '', source: '', url: '' });
const blankEvent = () => ({ name: '', url: '', start: '', end: '', organiser: '', location: '', format: 'In person', note: '', ours: false });
const blankProject = () => ({ name: '', client: '', country: '', status: '', update: '' });

export default function Editor({ id, onSaved }) {
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');
  const [x, setX] = useState(null);
  const [orig, setOrig] = useState('');
  const [busy, setBusy] = useState(false);
  const [saveErr, setSaveErr] = useState('');
  const [preview, setPreview] = useState({ html: '', w: 'desktop' });
  const [leaving, setLeaving] = useState(false);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    api('item?id=' + encodeURIComponent(id)).then((r) => {
      if (!r.ok) { setError(r.data.error || 'This issue could not be loaded.'); return; }
      if (!r.data.allow.edit) { setError('This issue cannot be edited: it has been approved, or your role can only read and comment.'); return; }
      const d = JSON.parse(JSON.stringify(r.data.issueData));
      d.subject = d.subject || '';
      d.projects = d.projects || [];
      d.events = (d.events || []).map((v) => ({ ...blankEvent(), ...v, end: v.end || '', organiser: v.organiser || '', location: v.location || '', format: v.format || '', note: v.note || '' }));
      d.projects = d.projects.map((p) => ({ ...blankProject(), ...p, client: p.client || '', country: p.country || '', status: p.status || '' }));
      const base = JSON.stringify(d);
      const kept = keptDraft(id);
      setItem(r.data); setOrig(base);
      if (kept && kept.base === base && kept.x !== base) { setX(JSON.parse(kept.x)); setRestored(true); } else { forget(id); setX(d); }
    });
  }, [id]);

  const dirty = x && JSON.stringify(x) !== orig;
  // unsaved changes are kept in this browser, so leaving the page by mistake loses nothing
  useEffect(() => { if (x && orig) { if (dirty) keep(id, orig, JSON.stringify(x)); else forget(id); } }, [x, orig, dirty, id]);
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (ev) => { ev.preventDefault(); ev.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // The email, re-made from the form a moment after each change
  useEffect(() => {
    if (!x) return undefined;
    const t = setTimeout(() => {
      try { setPreview((p) => ({ ...p, html: renderEmail(toIssue(x)).html })); } catch { /* an unfinished date; keep the last good preview */ }
    }, 250);
    return () => clearTimeout(t);
  }, [x]);

  const live = useMemo(() => (x ? checks(toIssue(x), { sendDate: item?.today || '' }).filter((c) => c.level !== 'ok') : []), [x, item]);

  if (error) return <div className="pa-stack"><a className="pa-back" href={`#/item/${id}`}>← Back to the issue</a><p className="pa-note pa-note-warn" role="alert">{error}</p></div>;
  if (!x) return <div className="pa-loading" role="status">Loading the issue…</div>;

  const a = AREAS[x.area];
  const set = (k, v) => setX((p) => ({ ...p, [k]: v }));
  const setIn = (list, i, k, v) => setX((p) => ({ ...p, [list]: p[list].map((r, j) => (j === i ? { ...r, [k]: v } : r)) }));
  const drop = (list, i) => setX((p) => ({ ...p, [list]: p[list].filter((_, j) => j !== i) }));
  const add = (list, row) => setX((p) => ({ ...p, [list]: [...p[list], row] }));
  const leave = () => { if (dirty) setLeaving(true); else go(`/item/${id}`); };
  const discard = () => { forget(id); setX(JSON.parse(orig)); setLeaving(false); go(`/item/${id}`); };

  const save = async () => {
    setBusy(true); setSaveErr('');
    const r = await api('save', { method: 'POST', body: { id, issue: toIssue(x) } });
    setBusy(false);
    if (!r.ok) { setSaveErr(r.data.error || 'The changes could not be saved.'); return; }
    forget(id);
    setOrig(JSON.stringify(x));
    onSaved?.();
    go(`/item/${id}?saved=${r.data.unchanged ? 'same' : '1'}`);
  };

  const title = titleOf(x);
  const itemsByCat = a.categories.map((c) => [c, x.items.map((it, i) => [it, i]).filter(([it]) => (a.categories.includes(it.category) ? it.category : 'Other') === c)]);
  const weekDay = x.week_start || item.today;

  return (
    <div className="pa-stack cm-editor">
      <button type="button" className="pa-back pa-linkbtn" onClick={leave}>← Back to the issue</button>
      <div className="cm-head">
        <div>
          <p className="cm-row-k"><Masthead item={item} /><span>{item.weekly ? `Issue ${item.issue || '?'} · ${item.period}` : 'Pilot issue'}</span></p>
          <h1 className="pa-h1">Edit this issue</h1>
          <p className="pa-lead">Change any part, then save. The email in Brevo and the draft page on the website are both re-made from this form, so they stay the same.</p>
        </div>
      </div>

      {restored ? <p className="pa-note" role="status">Your unsaved changes from before are back. Save them, or press Cancel to drop them.</p> : null}

      <div className="cm-edit">
        <div className="cm-edit-form">
          <section className="pa-card" aria-labelledby="ed-h">
            <div className="pa-card-h"><h2 className="pa-h2" id="ed-h">Headline and inbox</h2></div>
            <div className="pa-card-b cm-form">
              <div className="cm-headline">
                <Field label="Headline: first part (blue)" hint="Shown in blue in the email."><input className="pa-input" value={x.headline_lead} onChange={(ev) => set('headline_lead', ev.target.value)} /></Field>
                <Field label="Headline: the rest" count={title.length} max={120}><input className="pa-input" value={x.headline_rest} onChange={(ev) => set('headline_rest', ev.target.value)} /></Field>
              </div>
              <Field label="Subject line" hint={`Leave empty to use “${a.name} | ${x.headline_lead} ${x.headline_rest}”.`}>
                <input className="pa-input" value={x.subject} placeholder={`${a.name} | ${x.headline_lead} ${x.headline_rest}`} onChange={(ev) => set('subject', ev.target.value)} />
              </Field>
              <Field label="Preview text" hint="The line inboxes show under the subject. The website uses it as the summary." count={x.preheader.length} max={320}>
                <textarea className="pa-input" rows={3} value={x.preheader} onChange={(ev) => set('preheader', ev.target.value)} />
              </Field>
            </div>
          </section>

          <section className="pa-card" aria-labelledby="ed-s">
            <div className="pa-card-h"><h2 className="pa-h2" id="ed-s">The story</h2></div>
            <div className="pa-card-b cm-form">
              <p className="pa-hint">Three paragraphs, each opening with its point in bold. Select words and press Link to add a source.</p>
              {x.pitch.map((p, i) => (
                <div key={i} className="cm-para">
                  <span className="cm-label">Paragraph {i + 1}</span>
                  <RichText label={`Paragraph ${i + 1}`} value={p} onChange={(v) => setX((q) => ({ ...q, pitch: q.pitch.map((o, j) => (j === i ? v : o)) }))} />
                  {x.pitch.length > 1 ? <button type="button" className="pa-linkbtn cm-del" onClick={() => setX((q) => ({ ...q, pitch: q.pitch.filter((_, j) => j !== i) }))}>Remove paragraph {i + 1}</button> : null}
                </div>
              ))}
              {x.pitch.length < 6 ? <button type="button" className="pa-btn pa-btn-ghost" onClick={() => set('pitch', [...x.pitch, ''])}>Add a paragraph</button> : null}
            </div>
          </section>

          <section className="pa-card" aria-labelledby="ed-p">
            <div className="pa-card-h"><h2 className="pa-h2" id="ed-p">Photo</h2></div>
            <div className="pa-card-b cm-form">
              {x.photo ? (
                <div className="cm-photo">
                  <img src={`${x.photo.url}?w=480&h=160&fit=crop&auto=format`} alt="" />
                  <div className="cm-form">
                    <Field label="Description for screen readers"><input className="pa-input" value={x.photo.alt || ''} onChange={(ev) => set('photo', { ...x.photo, alt: ev.target.value })} /></Field>
                    <p className="pa-hint">Photo: {x.photo.credit || 'Pexels'}. To use a different photo, ask for it in a comment.</p>
                    <button type="button" className="pa-linkbtn cm-del" onClick={() => set('photo', null)}>Take the photo out</button>
                  </div>
                </div>
              ) : <p className="pa-hint">No photo. The email shows the brand band and the page the brand pattern.{JSON.parse(orig).photo ? ' ' : ''}{JSON.parse(orig).photo ? <button type="button" className="pa-linkbtn" onClick={() => set('photo', JSON.parse(orig).photo)}>Put the photo back</button> : null}</p>}
            </div>
          </section>

          <section className="pa-card" aria-labelledby="ed-n">
            <div className="pa-card-h"><h2 className="pa-h2" id="ed-n">{a.news} ({x.items.length})</h2></div>
            <div className="pa-card-b cm-form">
              {itemsByCat.map(([cat, rows]) => (
                <fieldset key={cat} className="cm-group">
                  <legend>{cat}{rows.length ? '' : ' (none)'}</legend>
                  {rows.map(([it, i]) => (
                    <div key={i} className="cm-rowedit">
                      <Field label="Title"><input className="pa-input" value={it.title} onChange={(ev) => setIn('items', i, 'title', ev.target.value)} /></Field>
                      <div className="pa-grid3">
                        <Field label="Source"><input className="pa-input" value={it.source} onChange={(ev) => setIn('items', i, 'source', ev.target.value)} /></Field>
                        <Field label="Date"><input className="pa-input" type="date" value={it.date} onChange={(ev) => setIn('items', i, 'date', ev.target.value)} /></Field>
                        <Field label="Heading">
                          <select className="pa-input" value={a.categories.includes(it.category) ? it.category : 'Other'} onChange={(ev) => setIn('items', i, 'category', ev.target.value)}>
                            {a.categories.map((c) => <option key={c}>{c}</option>)}
                          </select>
                        </Field>
                      </div>
                      <Field label="Link"><input className="pa-input" type="url" value={it.url} onChange={(ev) => setIn('items', i, 'url', ev.target.value)} /></Field>
                      <button type="button" className="pa-linkbtn cm-del" onClick={() => drop('items', i)}>Remove this item</button>
                    </div>
                  ))}
                  <button type="button" className="pa-linkbtn" onClick={() => add('items', blankItem(cat, weekDay))}>Add a news item under {cat}</button>
                </fieldset>
              ))}
            </div>
          </section>

          <section className="pa-card" aria-labelledby="ed-w">
            <div className="pa-card-h"><h2 className="pa-h2" id="ed-w">What we&rsquo;re working on ({x.projects.length})</h2></div>
            <div className="pa-card-b cm-form">
              {!x.projects.length ? <p className="pa-hint">Nothing this week. The section is left out of the email and the page when it is empty.</p> : null}
              {x.projects.map((p, i) => (
                <div key={i} className="cm-rowedit">
                  <div className="pa-grid2">
                    <Field label="Project"><input className="pa-input" value={p.name} onChange={(ev) => setIn('projects', i, 'name', ev.target.value)} /></Field>
                    <Field label="Client"><input className="pa-input" value={p.client} onChange={(ev) => setIn('projects', i, 'client', ev.target.value)} /></Field>
                  </div>
                  <div className="pa-grid2">
                    <Field label="Country"><input className="pa-input" value={p.country} onChange={(ev) => setIn('projects', i, 'country', ev.target.value)} /></Field>
                    <Field label="Stage" hint="For example Under way, Starting or Finished."><input className="pa-input" value={p.status} onChange={(ev) => setIn('projects', i, 'status', ev.target.value)} /></Field>
                  </div>
                  <span className="cm-label">Update</span>
                  <RichText label={`Update on ${p.name || 'this project'}`} rows={3} value={p.update} onChange={(v) => setIn('projects', i, 'update', v)} />
                  <button type="button" className="pa-linkbtn cm-del" onClick={() => drop('projects', i)}>Remove this project</button>
                </div>
              ))}
              <button type="button" className="pa-btn pa-btn-ghost" onClick={() => add('projects', blankProject())}>Add a project</button>
            </div>
          </section>

          <section className="pa-card" aria-labelledby="ed-e">
            <div className="pa-card-h"><h2 className="pa-h2" id="ed-e">Events ({x.events.length})</h2></div>
            <div className="pa-card-b cm-form">
              {x.events.map((v, i) => (
                <div key={i} className="cm-rowedit">
                  <Field label="Event"><input className="pa-input" value={v.name} onChange={(ev) => setIn('events', i, 'name', ev.target.value)} /></Field>
                  <div className="pa-grid3">
                    <Field label="Starts"><input className="pa-input" type="date" value={v.start} onChange={(ev) => setIn('events', i, 'start', ev.target.value)} /></Field>
                    <Field label="Ends" hint="Leave empty for one day."><input className="pa-input" type="date" value={v.end} onChange={(ev) => setIn('events', i, 'end', ev.target.value)} /></Field>
                    <Field label="Format">
                      <select className="pa-input" value={v.format} onChange={(ev) => setIn('events', i, 'format', ev.target.value)}>
                        <option value="">Not given</option>
                        {FORMATS.map((f) => <option key={f}>{f}</option>)}
                      </select>
                    </Field>
                  </div>
                  <div className="pa-grid2">
                    <Field label="Organiser"><input className="pa-input" value={v.organiser} onChange={(ev) => setIn('events', i, 'organiser', ev.target.value)} /></Field>
                    <Field label="Where"><input className="pa-input" value={v.location} onChange={(ev) => setIn('events', i, 'location', ev.target.value)} /></Field>
                  </div>
                  <Field label="Link"><input className="pa-input" type="url" value={v.url} onChange={(ev) => setIn('events', i, 'url', ev.target.value)} /></Field>
                  <Field label="Note (optional)"><input className="pa-input" value={v.note} onChange={(ev) => setIn('events', i, 'note', ev.target.value)} /></Field>
                  <label className="pa-check"><input type="checkbox" checked={!!v.ours} onChange={(ev) => setIn('events', i, 'ours', ev.target.checked)} /> Open Republic is speaking or hosting</label>
                  <button type="button" className="pa-linkbtn cm-del" onClick={() => drop('events', i)}>Remove this event</button>
                </div>
              ))}
              <button type="button" className="pa-btn pa-btn-ghost" onClick={() => add('events', blankEvent())}>Add an event</button>
            </div>
          </section>
        </div>

        <aside className="cm-edit-side" aria-label="How the email will look">
          <div className="pa-card">
            <div className="pa-card-h cm-preview-h">
              <h2 className="pa-h2">The email as you edit</h2>
              <div className="pa-seg" role="group" aria-label="Width">
                {[['desktop', 'Computer'], ['phone', 'Phone']].map(([k, l]) => <button key={k} type="button" aria-pressed={preview.w === k} onClick={() => setPreview((p) => ({ ...p, w: k }))}>{l}</button>)}
              </div>
            </div>
            <div className="pa-card-b">
              <p className="cm-subject"><span>Subject</span> {x.subject || subjectOf(toIssue(x))}</p>
              {live.length ? <ul className="cm-checks">{live.map((k, i) => <li key={i} data-level={k.level}><span className="cm-check-i" aria-label={k.level === 'stop' ? 'Must fix' : 'Look at this'} />{k.text}</li>)}</ul> : <p className="pa-hint">All checks pass.</p>}
              <div className="cm-frame cm-frame-fixed" data-w={preview.w}>
                <iframe title="Email preview" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" srcDoc={preview.html.replace('<head>', '<head><base target="_blank">')} />
              </div>
            </div>
          </div>
        </aside>
      </div>

      <div className="cm-savebar" role="region" aria-label="Save">
        <div className="pa-wrap cm-savebar-in">
          <p>{saveErr ? <strong className="cm-err" role="alert">{saveErr}</strong> : dirty ? 'Saving changes the email in Brevo and the draft page on the website. Nothing is published or sent until someone approves it.' : 'No changes yet.'}</p>
          <div className="cm-dialog-acts">
            <button type="button" className="pa-btn pa-btn-ghost" onClick={leave}>{dirty ? 'Cancel' : 'Back to the issue'}</button>
            <button type="button" className="pa-btn" disabled={!dirty || busy} onClick={save}>{busy ? 'Saving…' : 'Save changes'}</button>
          </div>
        </div>
      </div>

      {leaving ? (
        <Dialog title="Leave without saving?" onClose={() => setLeaving(false)}>
          <div className="cm-form">
            <p style={{ margin: 0 }}>Your changes to this issue have not been saved. The email and the page stay as they were.</p>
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

const KEY = (id) => 'cm-edit-' + id;
function keptDraft(id) { try { return JSON.parse(sessionStorage.getItem(KEY(id)) || 'null'); } catch { return null; } }
function keep(id, base, x) { try { sessionStorage.setItem(KEY(id), JSON.stringify({ base, x })); } catch { /* storage off */ } }
function forget(id) { try { sessionStorage.removeItem(KEY(id)); } catch { /* storage off */ } }

// The form's values as the kit's issue (optional fields left out when empty)
function toIssue(x) {
  const out = { ...x };
  if (!out.subject) delete out.subject;
  out.projects = x.projects.map((p) => ({ name: p.name, client: p.client || null, country: p.country || null, status: p.status || null, update: p.update }));
  out.events = x.events.map((v) => {
    const o = { name: v.name, start: v.start, organiser: v.organiser || null, location: v.location || null, format: v.format || null, url: v.url, ours: !!v.ours };
    if (v.end) o.end = v.end;
    if (v.note) o.note = v.note;
    return o;
  });
  return out;
}
