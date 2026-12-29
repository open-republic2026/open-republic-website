// The issue's photo in the editor: the picture with the point that stays in view when it is cropped (a click sets it),
// how it crops in the email (2:1) and on the website (16:10), its description and credit, and "Change the photo":
// upload one from the computer (made smaller in the browser first) or choose one already in the website's library.
import React, { useEffect, useState } from 'react';
import { api, Dialog, photoUrl, cropUrl } from './ui.jsx';

const pos = (f) => `${Math.round((f?.[0] ?? 0.5) * 100)}% ${Math.round((f?.[1] ?? 0.5) * 100)}%`;

// crops: the shapes to preview ([2:1 email, 16:10 website] for a newsletter; the website's alone for a blog or report)
const CROPS = { email: ['In the email', 640, 320, '2 / 1'], website: ['On the website', 960, 600, '16 / 10'] };
export function PhotoCard({ photo, onChange, onRemove, onRestore, Field, crops = ['email', 'website'], none = 'No photo: the email shows a navy band, and the page shows our motif, the cut marks.' }) {
  const [picking, setPicking] = useState(false);
  const setFocus = (ev) => {
    const r = ev.currentTarget.getBoundingClientRect();
    const fx = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
    const fy = Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height));
    onChange({ ...photo, focus: [Math.round(fx * 1000) / 1000, Math.round(fy * 1000) / 1000] });
  };
  const nudge = (ev) => {
    const step = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[ev.key];
    if (!step) return;
    ev.preventDefault();
    const [fx, fy] = photo.focus || [0.5, 0.5];
    onChange({ ...photo, focus: [Math.min(1, Math.max(0, fx + step[0])), Math.min(1, Math.max(0, fy + step[1]))].map((n) => Math.round(n * 1000) / 1000) });
  };
  return (
    <div className="cm-form">
      {photo ? (
        <>
          <div className="cm-photo2">
            <div>
              <span className="cm-label">The photo</span>
              <div className="cm-focus" role="button" tabIndex={0} aria-label="Point that stays in view: click the picture, or use the arrow keys" onClick={setFocus} onKeyDown={nudge}>
                <img src={photoUrl(photo.url, 900)} alt="" draggable="false" />
                <span className="cm-focus-dot" style={{ left: `${(photo.focus?.[0] ?? 0.5) * 100}%`, top: `${(photo.focus?.[1] ?? 0.5) * 100}%` }} aria-hidden="true" />
              </div>
              <p className="pa-hint">Click the part of the picture that must stay in view when it is cropped.</p>
            </div>
            <div className="cm-crops">
              {crops.map((k) => {
                const [cap, w, h, ratio] = CROPS[k];
                return <figure key={k}><img src={cropUrl(photo.url, w, h, photo.focus || [0.5, 0.5])} alt="" style={{ aspectRatio: ratio, objectPosition: pos(photo.focus) }} /><figcaption>{cap}</figcaption></figure>;
              })}
            </div>
          </div>
          <div className="pa-grid2">
            <Field label="Description for screen readers" hint="Say what the picture shows."><input className="pa-input" value={photo.alt || ''} onChange={(ev) => onChange({ ...photo, alt: ev.target.value })} /></Field>
            <Field label="Credit" hint={`Shown under the photo as “Photo: ${photo.credit || '…'}”.`}><input className="pa-input" value={photo.credit || ''} onChange={(ev) => onChange({ ...photo, credit: ev.target.value })} /></Field>
          </div>
          <div className="cm-photo-acts">
            <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setPicking(true)}>Change the photo</button>
            <button type="button" className="pa-linkbtn cm-del" onClick={onRemove}>Take the photo out</button>
          </div>
        </>
      ) : (
        <>
          <p className="pa-hint">{none}</p>
          <div className="cm-photo-acts">
            <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setPicking(true)}>Add a photo</button>
            {onRestore ? <button type="button" className="pa-linkbtn" onClick={onRestore}>Put the old photo back</button> : null}
          </div>
        </>
      )}
      {picking ? <PhotoDialog current={photo} email={crops.includes('email')} onClose={() => setPicking(false)} onPick={(p) => { onChange(p); setPicking(false); }} /> : null}
    </div>
  );
}

// Big pictures are made smaller before they are sent (at most 2,400 pixels across, as a JPEG), so they stay well
// under the 4 MB the server takes
async function shrink(file) {
  const src = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('This browser cannot open that file as a picture.')); i.src = src; });
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const k = Math.min(1, 2400 / Math.max(w, h));
    if (k === 1 && file.type === 'image/jpeg' && file.size <= 3 * 1024 * 1024) return { blob: file, w, h };
    const c = document.createElement('canvas');
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    let blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.86));
    if (blob && blob.size > 3.5 * 1024 * 1024) blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.7));
    if (!blob) throw new Error('The picture could not be prepared. Try a JPEG.');
    return { blob, w: c.width, h: c.height };
  } finally { URL.revokeObjectURL(src); }
}

// figure: a picture inside an article, with a description and an optional caption instead of a credit
export function PhotoDialog({ current, onClose, onPick, figure = false, email = false }) {
  const [tab, setTab] = useState('upload');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [lib, setLib] = useState(null);
  const [chosen, setChosen] = useState(null);
  const [alt, setAlt] = useState('');
  const [credit, setCredit] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (tab !== 'library' || lib) return;
    api('photos').then((r) => { setLib(r.data.photos || []); if (!r.ok) setErr(r.data.error); });
  }, [tab, lib]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);

  const pickFile = (f) => {
    setErr('');
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { setErr('Use a JPEG, PNG or WebP picture.'); return; }
    const url = URL.createObjectURL(f);
    const i = new Image();
    i.onload = () => setPreview({ url, w: i.naturalWidth, h: i.naturalHeight });
    i.onerror = () => setErr('This browser cannot open that file as a picture.');
    i.src = url;
    setFile(f);
  };
  const choose = (p) => { setChosen(p); setAlt(p.alt || ''); setCredit(figure ? '' : p.credit || ''); setErr(''); };

  const use = async () => {
    setErr('');
    if (!alt.trim()) { setErr('Add a description: say what the picture shows.'); return; }
    if (!figure && !credit.trim()) { setErr('Add the credit: the photographer or the site it comes from, for example Pexels.'); return; }
    const words = figure ? { alt: alt.trim(), caption: credit.trim() } : { alt: alt.trim(), credit: credit.trim() };
    if (tab === 'library') { onPick({ asset: chosen.asset, url: chosen.url, ...words }); return; }
    setBusy(true);
    try {
      const { blob } = await shrink(file);
      const r = await api('photo?name=' + encodeURIComponent(file.name), { method: 'POST', raw: blob, type: blob.type || 'image/jpeg' });
      if (!r.ok) throw new Error(r.data.error);
      onPick({ asset: r.data.photo.asset, url: r.data.photo.url, ...words });
    } catch (e) { setErr(e.message); setBusy(false); }
  };

  const narrow = preview && (preview.w < 1200 || preview.w / preview.h < 1.25);
  const ready = tab === 'upload' ? !!preview : !!chosen;
  return (
    <Dialog title={figure ? 'Add a picture to the article' : current ? 'Change the photo' : 'Add a photo'} onClose={onClose} wide>
      <div className="cm-form">
        <div className="pa-seg pa-seg-sm" role="group" aria-label="Where the photo comes from">
          <button type="button" aria-pressed={tab === 'upload'} onClick={() => { setTab('upload'); setErr(''); }}>Upload from your computer</button>
          <button type="button" aria-pressed={tab === 'library'} onClick={() => { setTab('library'); setErr(''); }}>Choose one already on the website</button>
        </div>
        {tab === 'upload' ? (
          <>
            <label className="cm-drop" onDragOver={(ev) => ev.preventDefault()} onDrop={(ev) => { ev.preventDefault(); pickFile(ev.dataTransfer.files[0]); }}>
              {preview ? <img src={preview.url} alt="" /> : <span><strong>Choose a picture</strong> or drop it here. JPEG, PNG or WebP. Wide pictures work best.</span>}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="pa-sr" onChange={(ev) => { const f = ev.target.files[0]; ev.target.value = ''; pickFile(f); }} />
            </label>
            {preview ? <p className="pa-hint">{file.name}, {preview.w.toLocaleString('en-GB')} × {preview.h.toLocaleString('en-GB')} pixels. <label className="cm-linklike">Choose another<input type="file" accept="image/jpeg,image/png,image/webp" className="pa-sr" onChange={(ev) => { const f = ev.target.files[0]; ev.target.value = ''; pickFile(f); }} /></label></p> : null}
            {narrow && (!figure || preview.w < 1200) ? <p className="pa-note pa-note-warn">{figure ? 'This picture is small, so it may look soft.' : `This picture is ${preview.w < 1200 ? 'small' : 'not very wide'}: ${email ? 'the email shows photos twice as wide as they are high, and the website a little less' : 'the website shows photos wide (16 by 10)'}, so much of it may be cropped${preview.w < 1200 ? ', and it may look soft' : ''}.`}</p> : null}
          </>
        ) : (
          !lib ? <p className="pa-hint" role="status">Loading the photos…</p>
            : !lib.length ? <p className="pa-hint">There are no wide photos in the website's library yet. Upload one instead.</p>
              : (
                <ul className="cm-lib">
                  {lib.map((p) => (
                    <li key={p.asset}>
                      <button type="button" aria-pressed={chosen?.asset === p.asset} onClick={() => choose(p)}>
                        <img src={photoUrl(p.url, 480)} alt="" loading="lazy" />
                        <span>{p.alt || 'No description'}</span>
                        {p.asset === current?.asset ? <small>Chosen now</small> : p.newsletter ? <small>Used in a newsletter</small> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              )
        )}
        {ready ? (
          <div className="pa-grid2">
            <label className="pa-field">Description for screen readers<input className="pa-input" value={alt} onChange={(ev) => setAlt(ev.target.value)} placeholder="What the picture shows" /></label>
            {figure
              ? <label className="pa-field">Caption (optional)<input className="pa-input" value={credit} onChange={(ev) => setCredit(ev.target.value)} placeholder="Shown under the picture" /></label>
              : <label className="pa-field">Credit<input className="pa-input" value={credit} onChange={(ev) => setCredit(ev.target.value)} placeholder="For example: Pexels" /></label>}
          </div>
        ) : null}
        {err ? <p className="pa-note pa-note-warn" role="alert">{err}</p> : null}
        <p className="pa-hint">{tab === 'upload' ? 'The picture is added to the website\'s picture library. ' : ''}{figure ? 'It goes where the cursor was.' : 'Nothing changes until you save.'}</p>
        <div className="cm-dialog-acts">
          <button type="button" className="pa-btn" disabled={!ready || busy} onClick={use}>{busy ? 'Uploading…' : figure ? 'Add the picture' : 'Use this photo'}</button>
          <button type="button" className="pa-btn pa-btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </Dialog>
  );
}
