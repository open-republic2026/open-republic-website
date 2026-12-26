// The list of projects: a thin line, the years and practice on the left, the title, client and place on the right, and
// the whole row opens the project (Toch, 26 December 2026: "follow the style of the insights page"). Used by the
// Experience page and by "Related experience" under each project. The rows are the ones in news/NewsRows.jsx.
import React from 'react';

export default function ProjectRows({ projects = [], headingLevel = 2 }) {
  const Title = `h${headingLevel}`;
  return (
    <ul className="nw-rows">
      {projects.map((p) => (
        <li key={p.slug} className="nw-row">
          <div className="nw-row-meta">
            {p.years && <p className="nw-date">{p.years}</p>}
            <p className="nw-kind">{p.practiceLabel}</p>
          </div>
          <div className="nw-row-main">
            <Title className="nw-row-title"><a href={p.href}>{p.title}</a></Title>
            <p className="nw-row-sub">{p.client && <span>{p.client}</span>}{p.where && <span>{p.where}</span>}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
