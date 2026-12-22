// The issue's page as the website shows it (src/pages/insights/[slug].astro): navy header, the story's photo as a
// wide band with its credit, then the article. A close likeness for reading, not the website itself.
import React from 'react';
import { fmtDay, cropUrl } from './ui.jsx';

function spans(b) {
  const defs = Object.fromEntries((b.markDefs || []).map((m) => [m._key, m.href]));
  return (b.children || []).map((c, i) => {
    let node = c.text;
    const marks = c.marks || [];
    if (marks.includes('em')) node = <em>{node}</em>;
    if (marks.includes('strong')) node = <strong>{node}</strong>;
    const href = marks.map((k) => defs[k]).find(Boolean);
    if (href) node = <a href={href} target="_blank" rel="noreferrer">{node}</a>;
    return <React.Fragment key={c._key || i}>{node}</React.Fragment>;
  });
}

export function Blocks({ body }) {
  const out = [];
  let list = null;
  (body || []).forEach((b, i) => {
    if (b._type !== 'block') return;
    if (b.listItem) {
      if (!list) { list = []; out.push(<ul key={'l' + i}>{list}</ul>); }
      list.push(<li key={b._key || i}>{spans(b)}</li>);
      return;
    }
    list = null;
    const T = b.style === 'h2' ? 'h2' : b.style === 'h3' ? 'h3' : b.style === 'blockquote' ? 'blockquote' : 'p';
    out.push(<T key={b._key || i}>{spans(b)}</T>);
  });
  return out;
}

export default function PagePreview({ page, published }) {
  if (!page) return <p className="pa-empty">There is no page for this issue.</p>;
  const img = page.image;
  const focus = img?.hotspot && typeof img.hotspot.x === 'number' ? [img.hotspot.x, img.hotspot.y] : null;
  const fx = focus ? `${Math.round(focus[0] * 100)}% ${Math.round(focus[1] * 100)}%` : '50% 50%';
  return (
    <div className="cm-page">
      <p className="cm-page-note">{published ? 'On the website now.' : 'Not on the website yet: it is published when the issue is approved.'}</p>
      <div className="cm-page-hero">
        <p className="cm-page-k">Newsletter · {page.label}</p>
        <h2>{page.title}</h2>
        <p className="cm-page-sum">{page.summary}</p>
        <p className="cm-page-by">Tochukwu Egesi · {fmtDay(page.date)}</p>
      </div>
      {img ? (
        <figure className="cm-page-photo">
          <img src={cropUrl(img.url, 1400, 467, focus)} alt={img.alt || ''} style={{ objectPosition: fx }} />
          {img.credit ? <figcaption>Photo: {img.credit}</figcaption> : null}
        </figure>
      ) : <div className="cm-page-pattern" aria-hidden="true" />}
      <div className="cm-page-body"><Blocks body={page.body} /></div>
    </div>
  );
}
