// The article of a blog, report or news piece: a text box with the parts the website shows (paragraphs, headings,
// quotes, bullets and numbers, bold, italic, links and pictures). Text pasted from Google Docs, Word or a web page
// keeps its headings, lists, bold and links and loses the rest. The text is kept as the website's Portable Text
// (src/lib/comms/pieces.js), converted when it is read: ref.current.blocks().
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { htmlToPortableText } from '@portabletext/html';
import { compileSchema, defineSchema } from '@portabletext/schema';
import { blocksToHtml, cleanBlocks, newKey, readingTime } from '../../lib/comms/pieces.js';
import { photoUrl, Dialog } from './ui.jsx';
import { PhotoDialog } from './Photo.jsx';

const schema = compileSchema(defineSchema({
  styles: [{ name: 'normal' }, { name: 'h2' }, { name: 'h3' }, { name: 'blockquote' }],
  lists: [{ name: 'bullet' }, { name: 'number' }],
  decorators: [{ name: 'strong' }, { name: 'em' }],
  annotations: [{ name: 'link', fields: [{ name: 'href', type: 'string' }] }],
  blockObjects: [{ name: 'figure', fields: [{ name: 'asset', type: 'object' }, { name: 'alt', type: 'string' }, { name: 'caption', type: 'string' }] }],
}));
// a picture in the box is a <figure> that carries its asset, description and caption
const figureRule = {
  deserialize(el, _next, createBlock) {
    if (el.nodeType !== 1 || el.tagName !== 'FIGURE' || !el.getAttribute('data-asset')) return undefined;
    return createBlock({ _type: 'figure', asset: { _type: 'reference', _ref: el.getAttribute('data-asset') }, alt: el.getAttribute('data-alt') || '', caption: el.getAttribute('data-caption') || '' });
  },
};
const rename = (el, tag) => { const n = el.ownerDocument.createElement(tag); n.innerHTML = el.innerHTML; el.replaceWith(n); };
// HTML (from this box, or pasted) to the website's Portable Text: one heading level more than the website has
// becomes a heading it has, and anything it cannot show is dropped
export function htmlToBlocks(html) {
  const doc = new DOMParser().parseFromString(`<!doctype html><body>${html}</body>`, 'text/html');
  doc.querySelectorAll('h1').forEach((el) => rename(el, 'h2'));
  doc.querySelectorAll('h4,h5,h6').forEach((el) => rename(el, 'h3'));
  doc.querySelectorAll('script,style,meta,link,title').forEach((el) => el.remove());
  // Google Docs text is read span by span, so a link inside a span would lose its address: lift such spans away
  doc.querySelectorAll('span').forEach((el) => { if (el.querySelector('a')) el.replaceWith(...el.childNodes); });
  const blocks = htmlToPortableText(doc.body.innerHTML, { schema, rules: [figureRule], keyGenerator: newKey });
  return cleanBlocks(blocks);
}
const textToHtml = (t) => {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const paras = /\n\s*\n/.test(t) ? t.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ')) : t.split(/\n/);
  return paras.map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
};

const STYLES = [['p', 'Text'], ['h2', 'Heading'], ['h3', 'Subheading'], ['blockquote', 'Quote']];

const BodyEditor = forwardRef(function BodyEditor({ value, onDirty, words = 0, label = 'Article', hint = 'Write here, or paste it from Google Docs or Word.', id = 'cm-body', initialHtml }, ref) {
  const box = useRef(null);
  const saved = useRef(null);
  const [state, setState] = useState({ style: 'p', bold: false, italic: false, ul: false, ol: false, link: false });
  const [link, setLink] = useState(null);
  const [picking, setPicking] = useState(false);
  const [figure, setFigure] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    box.current.innerHTML = initialHtml || blocksToHtml(value || [], (r, w) => photoUrl(assetUrlOf(r), w)) || '<p><br></p>';
    // a new line is a new paragraph, as the website shows it (browsers start with <div>)
    document.execCommand('defaultParagraphSeparator', false, 'p');
    showHint();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useImperativeHandle(ref, () => ({ blocks: () => htmlToBlocks(box.current.innerHTML), html: () => box.current.innerHTML }), []);

  // the grey line that says what goes here, while the box holds nothing but its first empty paragraph
  const showHint = () => box.current.toggleAttribute('data-empty', /^(<p>(<br>)?<\/p>|<br>)?$/.test(box.current.innerHTML));
  const changed = useCallback(() => { showHint(); setMsg(''); onDirty?.(box.current.innerHTML); }, [onDirty]);
  const inBox = (node) => !!node && box.current.contains(node.nodeType === 1 ? node : node.parentNode);
  const remember = () => {
    const sel = window.getSelection();
    saved.current = sel && sel.rangeCount && inBox(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
  };
  const restore = () => {
    box.current.focus({ preventScroll: true });
    if (saved.current) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(saved.current); }
  };
  // the buttons show what is on where the cursor is
  useEffect(() => {
    const on = () => {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount || !inBox(sel.anchorNode)) return;
      let n = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentNode;
      let style = 'p';
      let isLink = false;
      for (; n && n !== box.current; n = n.parentNode) {
        const t = n.tagName?.toLowerCase();
        if (t === 'a') isLink = true;
        if (['h2', 'h3', 'blockquote'].includes(t)) style = t;
      }
      setState({ style, bold: document.queryCommandState('bold'), italic: document.queryCommandState('italic'), ul: document.queryCommandState('insertUnorderedList'), ol: document.queryCommandState('insertOrderedList'), link: isLink });
    };
    document.addEventListener('selectionchange', on);
    return () => document.removeEventListener('selectionchange', on);
  }, []);

  const cmd = (c, arg) => {
    box.current.focus({ preventScroll: true });
    document.execCommand(c, false, arg);
    changed();
  };
  const setStyle = (tag) => cmd('formatBlock', state.style === tag && tag !== 'p' ? 'p' : tag);
  const startLink = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount || !inBox(sel.anchorNode)) { setMsg('Select the words to link first.'); return; }
    remember();
    setLink({ url: 'https://', err: '' });
  };
  const addLink = () => {
    const url = link.url.trim();
    if (!/^https?:\/\/[^\s/.]+\.\S+$/.test(url) && !/^\/[^\s]*$/.test(url) && !/^mailto:[^\s@]+@[^\s@]+$/.test(url)) { setLink({ ...link, err: 'A web address starts with https:// (or / for a page on our website).' }); return; }
    restore();
    document.execCommand('createLink', false, url);
    setLink(null);
    changed();
  };
  // a picture goes on its own line after the paragraph or list the cursor is in, or in place of an empty line; with
  // the cursor nowhere yet, at the end
  const insertPicture = (p) => {
    setPicking(false);
    const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const holder = document.createElement('div');
    holder.innerHTML = `<figure contenteditable="false" data-asset="${esc(p.asset)}" data-alt="${esc(p.alt)}" data-caption="${esc(p.caption)}" tabindex="0" role="button" aria-label="Picture: ${esc(p.alt)}. Press Enter to change its description or take it out."><img src="${esc(photoUrl(p.url, 1200))}" alt="${esc(p.alt)}"><figcaption>${esc(p.caption || p.alt)}</figcaption></figure>`;
    const figureEl = holder.firstChild;
    let at = saved.current?.startContainer || null;
    while (at && at.parentNode !== box.current) at = at.parentNode;
    at = at || box.current.lastElementChild;
    const blank = at && at.nodeName === 'P' && !at.textContent.trim() && !at.querySelector('img');
    if (blank) at.before(figureEl); else if (at) at.after(figureEl); else box.current.append(figureEl);
    let next = figureEl.nextElementSibling;
    if (!next || next.nodeName !== 'P') { next = document.createElement('p'); next.innerHTML = '<br>'; figureEl.after(next); }
    // go on writing below it
    box.current.focus({ preventScroll: true });
    const sel = window.getSelection();
    sel.collapse(next, 0);
    remember();
    figureEl.scrollIntoView({ block: 'nearest' });
    changed();
  };
  const paste = (ev) => {
    ev.preventDefault();
    const html = ev.clipboardData.getData('text/html');
    const text = ev.clipboardData.getData('text/plain');
    // an address pasted over selected words links them
    const sel = window.getSelection();
    if (/^https?:\/\/\S+$/.test(text.trim()) && sel && !sel.isCollapsed && inBox(sel.anchorNode)) { document.execCommand('createLink', false, text.trim()); changed(); return; }
    let out = '';
    if (html) {
      try { out = blocksToHtml(htmlToBlocks(html).filter((b) => b._type === 'block')); } catch { out = ''; }
    }
    if (!out && text) out = textToHtml(text);
    if (!out) return;
    // a few words go into the paragraph; paragraphs go in as paragraphs
    const single = /^<p>[^]*<\/p>$/.test(out) && out.indexOf('<p>', 1) < 0;
    if (single) document.execCommand('insertHTML', false, out.slice(3, -4));
    else document.execCommand('insertHTML', false, out);
    changed();
    const lost = [/<img\b/i.test(html) ? 'pictures' : '', /<table\b/i.test(html) ? 'tables' : ''].filter(Boolean);
    if (lost.length) setMsg(lost.includes('tables') ? `The words are in, but not the ${lost.join(' or the ')} as they were. Add pictures with the Picture button, and check what was in a table.` : 'The words are in, but not the pictures: add those with the Picture button.');
  };
  const openFigure = (ev) => {
    const f = ev.target.closest?.('figure');
    if (!f || !box.current.contains(f)) return false;
    setFigure({ el: f, alt: f.getAttribute('data-alt') || '', caption: f.getAttribute('data-caption') || '' });
    return true;
  };
  const btn = (on, label2, click, title, key) => (
    <button key={key || label2} type="button" aria-pressed={on} title={title} onMouseDown={(e) => e.preventDefault()} onClick={click}>{label2}</button>
  );

  return (
    <div className="cm-rt cm-body">
      <div className="cm-rt-bar" role="toolbar" aria-label={`Formatting for ${label}`}>
        <span className="cm-rt-group" role="group" aria-label="Kind of paragraph">
          {STYLES.map(([tag, name]) => btn(state.style === tag, name, () => setStyle(tag), undefined, tag))}
        </span>
        <span className="cm-rt-group" role="group" aria-label="Text">
          {btn(state.bold, <b>B</b>, () => cmd('bold'), 'Bold (Ctrl+B)', 'b')}
          {btn(state.italic, <i>I</i>, () => cmd('italic'), 'Italic (Ctrl+I)', 'i')}
        </span>
        <span className="cm-rt-group" role="group" aria-label="Lists">
          {btn(state.ul, 'Bullets', () => cmd('insertUnorderedList'))}
          {btn(state.ol, 'Numbers', () => cmd('insertOrderedList'))}
        </span>
        <span className="cm-rt-group" role="group" aria-label="Links and pictures">
          {btn(false, 'Link', startLink)}
          {state.link ? btn(false, 'Remove link', () => cmd('unlink')) : null}
          {btn(false, 'Picture', () => { remember(); setPicking(true); })}
        </span>
      </div>
      {msg ? <p className="cm-rt-msg" role="status">{msg}</p> : null}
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
        ref={box} id={id} className="cm-rt-box cm-body-box" data-hint={hint} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={label}
        onInput={changed} onPaste={paste} onDrop={(ev) => { if (ev.dataTransfer.files.length) { ev.preventDefault(); setMsg('Add pictures with the Picture button, so each has a description.'); } }} onClick={openFigure} onKeyUp={remember} onMouseUp={remember}
        onKeyDown={(ev) => {
          if (ev.key === 'Enter' && ev.target.tagName === 'FIGURE' && openFigure(ev)) { ev.preventDefault(); return; }
          if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); startLink(); }
        }}
      />
      <p className="pa-hint">{words ? <strong className="cm-words">{readingTime(words)}</strong> : null} Paste from Google Docs or Word: headings, lists, bold and links stay. Add pictures with the Picture button.</p>
      {picking ? <PhotoDialog figure current={null} onClose={() => setPicking(false)} onPick={insertPicture} /> : null}
      {figure ? (
        <Dialog title="Picture in the article" onClose={() => setFigure(null)}>
          <div className="cm-form">
            <label className="pa-field">Description for screen readers<input className="pa-input" value={figure.alt} onChange={(ev) => setFigure({ ...figure, alt: ev.target.value })} /></label>
            <label className="pa-field">Caption (optional)<input className="pa-input" value={figure.caption} onChange={(ev) => setFigure({ ...figure, caption: ev.target.value })} /></label>
            <div className="cm-dialog-acts">
              <button type="button" className="pa-linkbtn cm-del" style={{ marginRight: 'auto' }} onClick={() => { figure.el.remove(); setFigure(null); changed(); }}>Take the picture out</button>
              <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setFigure(null)}>Cancel</button>
              <button type="button" className="pa-btn" onClick={() => {
                const f = figure.el;
                f.setAttribute('data-alt', figure.alt.trim());
                f.setAttribute('data-caption', figure.caption.trim());
                const img = f.querySelector('img');
                if (img) img.alt = figure.alt.trim();
                f.setAttribute('aria-label', `Picture: ${figure.alt.trim() || 'no description yet'}. Press Enter to change its description or take it out.`);
                const cap = f.querySelector('figcaption');
                if (cap) cap.textContent = figure.caption.trim() || figure.alt.trim();
                setFigure(null);
                changed();
              }}>Save</button>
            </div>
          </div>
        </Dialog>
      ) : null}
    </div>
  );
});
export default BodyEditor;

// The picture's address from its asset id (the box only knows the id when it opens)
function assetUrlOf(ref) {
  const m = /^image-([0-9a-f]+)-(\d+x\d+)-(\w+)$/.exec(ref || '');
  return m ? `https://cdn.sanity.io/images/y30kjbe0/production/${m[1]}-${m[2]}.${m[3]}` : '';
}
