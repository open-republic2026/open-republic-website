// The list of projects: a thin line, the years and practice on the left, the title, client and place on the right, and
// the whole row opens the project (Toch, 26 December 2026: "follow the style of the insights page"). Used by the
// Experience page, by "Related experience" under each project, and one by one in ExperienceSection.jsx. The rows are the
// ones in news/NewsRows.jsx.
import React from 'react';

// showing: 'practice', 'workstreams' or 'role' (the person's own, on a profile), the line under the years
export function ProjectRow({ project: p, headingLevel = 2, showing = 'practice' }) {
  const Title = `h${headingLevel}`;
  const kinds = { workstreams: p.workstreams, role: [p.role] }[showing] || [p.practiceLabel];
  return (
    <li className="nw-row">
      <div className="nw-row-meta">
        {p.years && <p className="nw-date">{p.years}</p>}
        <p className="nw-kind">{kinds.map((k, i) => <React.Fragment key={k}>{i > 0 && ', '}<span>{k}</span></React.Fragment>)}</p>
      </div>
      <div className="nw-row-main">
        <Title className="nw-row-title"><a href={p.href}>{p.title}</a></Title>
        <p className="nw-row-sub">{p.client && <span>{p.client}</span>}{p.where && <span>{p.where}</span>}</p>
      </div>
    </li>
  );
}

export default function ProjectRows({ projects = [], headingLevel = 2 }) {
  return <ul className="nw-rows">{projects.map((p) => <ProjectRow key={p.slug} project={p} headingLevel={headingLevel} />)}</ul>;
}
