// The list of news and insights: a thin line, the date and type on the left, the title on the right, and the whole
// row opens the page (Toch, 26 December 2026: in the style of the OpenAI Foundation's news page). Used by the News and
// insights page and by "More news and insights" under each article.
import React from 'react';

const Away = () => (
  <svg className="nw-away" width="16" height="16" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 11L11 3M5 3h6v6" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
);

export function NewsRow({ item: it, headingLevel = 2 }) {
  const Title = `h${headingLevel}`;
  return (
    <li className="nw-row">
      <div className="nw-row-meta">
        {it.dateLabel && <p className="nw-date">{it.dateLabel}</p>}
        <p className="nw-kind">{it.kicker}</p>
      </div>
      <Title className="nw-row-title">
        {it.isMedia
          ? <a href={it.href} target="_blank" rel="noopener" aria-label={`${it.title} (opens in a new tab)`}>{it.title}<Away /></a>
          : <a href={it.href}>{it.title}</a>}
      </Title>
    </li>
  );
}

export default function NewsRows({ items = [], headingLevel = 2 }) {
  return <ul className="nw-rows">{items.map((it) => <NewsRow key={it.slug} item={it} headingLevel={headingLevel} />)}</ul>;
}
