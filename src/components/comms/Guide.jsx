// "How to use Comms", for everyone who can sign in (#/guide). The words are in src/lib/comms/guide.js.
import React from 'react';
import { GUIDE, GUIDE_DOC } from '../../lib/comms/guide.js';

// **bold** and [words](address)
const rich = (text) => text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).map((s, i) => {
  if (s.startsWith('**')) return <strong key={i}>{s.slice(2, -2)}</strong>;
  const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(s);
  return m ? <a key={i} href={m[2]}>{m[1]}</a> : s;
});

function Block({ b }) {
  if (b.p) return <p>{rich(b.p)}</p>;
  if (b.steps) return <ol className="cm-g-steps">{b.steps.map(([what, how], i) => <li key={what}><b aria-hidden="true">{i + 1}</b><p><strong>{what}</strong><span>{rich(how)}</span></p></li>)}</ol>;
  if (b.points) return <ul className="cm-g-points">{b.points.map((t) => <li key={t}>{rich(t)}</li>)}</ul>;
  if (b.note) return <p className="pa-note"><strong>{b.note[0]}.</strong> {rich(b.note[1])}</p>;
  const { head, rows } = b.table;
  return (
    <div className="cm-table-wrap"><table className="cm-table cm-g-table">
      <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
    </table></div>
  );
}

export default function Guide() {
  const jump = (id) => { const h = document.getElementById(`g-${id}`); h.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); h.focus({ preventScroll: true }); };
  return (
    <div className="pa-stack cm-guide">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '860px' }}>
        <h1 className="pa-h1">{GUIDE.title}</h1>
        <p className="pa-lead">{GUIDE.lead}</p>
        {GUIDE_DOC ? <p className="pa-hint" style={{ margin: 0 }}>To print or share it, open <a href={GUIDE_DOC} target="_blank" rel="noreferrer">this guide as a Google Doc</a>.</p> : null}
      </div>
      <ul className="cm-g-short">{GUIDE.short.map(([k, t]) => <li key={k}><strong>{k}</strong><span>{t}</span></li>)}</ul>
      <div className="cm-g-body">
        <nav aria-label="In this guide" className="cm-g-nav"><p className="cm-label">In this guide</p><ul>{GUIDE.sections.map((s) => <li key={s.id}><button type="button" className="pa-linkbtn" onClick={() => jump(s.id)}>{s.title}</button></li>)}</ul></nav>
        <div className="cm-g-text">
          {GUIDE.sections.map((s) => <section key={s.id} aria-labelledby={`g-${s.id}`}><h2 className="pa-h2" id={`g-${s.id}`} tabIndex={-1}>{s.title}</h2>{s.blocks.map((b, i) => <Block key={i} b={b} />)}</section>)}
        </div>
      </div>
    </div>
  );
}
