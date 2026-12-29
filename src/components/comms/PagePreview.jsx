// The page as the website shows it (src/pages/insights/[slug].astro): the date, the type, the title and its authors with
// the photo beside them, the buttons (report, event, original), then the article. A close likeness for reading, not the
// website itself. Media coverage shows as its row on News and insights, which opens the article where it was published.
import React from 'react';
import { fmtDay, cropUrl, photoUrl, Avatar } from './ui.jsx';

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

export function Blocks({ body, imageUrl }) {
  const out = [];
  let list = null;
  let listTag = '';
  (body || []).forEach((b, i) => {
    if (b._type === 'figure') {
      list = null;
      const url = imageUrl ? imageUrl(b) : '';
      out.push(<figure key={b._key || i} className="cm-page-fig">{url ? <img src={photoUrl(url, 1200)} alt={b.alt || ''} /> : null}{b.caption ? <figcaption>{b.caption}</figcaption> : null}</figure>);
      return;
    }
    if (b._type !== 'block') return;
    if (b.listItem) {
      const tag = b.listItem === 'number' ? 'ol' : 'ul';
      if (!list || listTag !== tag) { list = []; listTag = tag; const T = tag; out.push(<T key={'l' + i}>{list}</T>); }
      list.push(<li key={b._key || i}>{spans(b)}</li>);
      return;
    }
    list = null;
    const T = b.style === 'h2' ? 'h2' : b.style === 'h3' ? 'h3' : b.style === 'blockquote' ? 'blockquote' : 'p';
    out.push(<T key={b._key || i}>{spans(b)}</T>);
  });
  return out;
}

const names = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const WRITTEN = ['research', 'news', 'blog', 'newsletter'];
const PEOPLE_HEADING = { research: 'Written by', news: 'Written by', blog: 'About the author', podcast: 'Hosted by', event: 'Who you will meet' };
const KEY_HEADING = { research: 'Key points', news: 'Key points', blog: 'Key points', podcast: 'In this episode', event: 'Talk to us about' };

// page: the newsletter issue's page (itemDetail) or a piece's (pieces.js pagePreview); by: who signs a newsletter
export default function PagePreview({ page, published, by, note }) {
  if (!page) return <p className="pa-empty">There is no page for this.</p>;
  if (page.kind === 'mention') return <MentionPreview page={page} published={published} note={note} />;
  const kind = page.kind || 'newsletter';
  const img = page.image;
  const focus = img?.hotspot && typeof img.hotspot.x === 'number' ? [img.hotspot.x, img.hotspot.y] : null;
  const fx = focus ? `${Math.round(focus[0] * 100)}% ${Math.round(focus[1] * 100)}%` : '50% 50%';
  const authors = page.authors || (by ? [{ name: by }] : []);
  const actions = [
    kind === 'event' && 'Book a meeting at the event',
    kind === 'event' && page.externalUrl && 'Event website',
    kind === 'podcast' && page.externalUrl && 'Play the episode',
    kind === 'research' && page.file && 'Download the report (PDF)',
    ['research', 'news', 'blog'].includes(kind) && page.externalUrl && 'Read the original',
  ].filter(Boolean);
  const figureUrl = (b) => {
    const m = /^image-([0-9a-f]+)-(\d+x\d+)-(\w+)$/.exec(b.asset?._ref || '');
    return m ? `https://cdn.sanity.io/images/y30kjbe0/production/${m[1]}-${m[2]}.${m[3]}` : '';
  };
  return (
    <div className="cm-page">
      <p className="cm-page-note">{note || (published ? 'On the website now.' : 'Not on the website yet: the final approval publishes it.')}</p>
      <div className="cm-page-hero">
        <div className="cm-page-text">
          <p className="cm-page-k">{fmtDay(page.date)}<br />{page.kicker || page.label}{page.episode || page.duration ? <><br />{[page.episode, page.duration].filter(Boolean).join(' · ')}</> : null}</p>
          <div>
            <h2>{page.title || <span className="pa-muted">(no title yet)</span>}</h2>
            {WRITTEN.includes(kind) && authors.length ? <p className="cm-page-by">By {names(authors.map((a) => a.name))}</p> : null}
            {actions.length ? <p className="cm-page-acts">{actions.map((a) => <span key={a} className="cm-page-btn">{a}</span>)}</p> : null}
          </div>
        </div>
        {img ? (
          <figure className="cm-page-photo">
            <img src={cropUrl(img.url, 1120, 700, focus)} alt={img.alt || ''} style={{ objectPosition: fx }} />
            {img.credit ? <figcaption>Photo: {img.credit}</figcaption> : null}
          </figure>
        ) : <div className="cm-page-pattern"><div className="or-marks or-marks-panel" aria-hidden="true" /></div>}
      </div>
      <div className="cm-page-body">
        {page.summary ? <p className="cm-page-sum">{page.summary}</p> : null}
        {page.event?.length ? <dl className="cm-page-facts">{page.event.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl> : null}
        {kind === 'podcast' ? (
          <div className="cm-page-part"><h3>Listen to this episode</h3>
            <p>{page.externalUrl || page.listenLinks?.length ? 'Listen in the podcast app you already use.' : 'The episode will be available here soon.'}{page.listenLinks?.length ? ` Also on ${page.listenLinks.map((l) => l.label).join(', ')}.` : ''}</p></div>
        ) : null}
        {page.keyPoints?.length ? <div className="cm-page-part"><h3>{KEY_HEADING[kind] || 'Key points'}</h3><ul>{page.keyPoints.map((k, i) => <li key={i}>{k}</li>)}</ul></div> : null}
        <Blocks body={page.body} imageUrl={figureUrl} />
        {page.guests?.length ? <div className="cm-page-part"><h3>Guests</h3><ul>{page.guests.map((g, i) => <li key={i}>{g.name}{g.role ? `, ${g.role}` : ''}</li>)}</ul></div> : null}
        {page.authors?.length && PEOPLE_HEADING[kind] ? (
          <div className="cm-page-part"><h3>{kind === 'blog' && page.authors.length > 1 ? 'About the authors' : PEOPLE_HEADING[kind]}</h3>
            <ul className="cm-page-people">{page.authors.map((a) => <li key={a.name}><Avatar person={a} size={40} /><span><strong>{a.name}</strong>{a.title ? <span className="cm-sub">{a.title}</span> : null}</span></li>)}</ul></div>
        ) : null}
      </div>
    </div>
  );
}

// Media coverage: its row on News and insights (the publication's logo, the headline, one line, the specialists)
function MentionPreview({ page, published, note }) {
  return (
    <div className="cm-page">
      <p className="cm-page-note">{note || (published ? 'On the website now, in News and insights and on the homepage strip.' : 'Not on the website yet: it shows after the final approval.')}</p>
      <div className="cm-page-mention">
        <p className="cm-page-k">{fmtDay(page.date)}<br />{page.kicker}</p>
        <div>
          {page.logo ? <img className="cm-page-logo" src={photoUrl(page.logo, 400)} alt={page.outlet} /> : <p className="cm-page-outlet">{page.outlet || '(publication)'}</p>}
          <h2>{page.headline || <span className="pa-muted">(no headline yet)</span>}</h2>
          {page.summary ? <p>{page.summary}</p> : null}
          {page.people?.length ? <p className="cm-page-by">{names(page.people.map((p) => p.name))}</p> : null}
          {page.url ? <p><a href={page.url} target="_blank" rel="noreferrer">Opens the article on {page.outlet || 'the publication\'s site'}</a></p> : null}
        </div>
      </div>
    </div>
  );
}
