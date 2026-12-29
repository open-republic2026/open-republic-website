// The experience section of a practice or workstream page: a heading, the projects (and any articles) as lines, and a
// button to the full list. It follows "Latest from our specialists" on the homepage and the rows of the Experience page
// (Toch, 29 December 2026: "everything should align"). Before, these sections were cards.
// projects: projectRows() in lib/content.js; insights: insightRows(). Neither returns anything unpublished.
// showing: what stands under the years, 'practice' on a workstream page and 'workstreams' on a practice page.
import React from 'react';
import { ProjectRow } from './ProjectRows.jsx';
import { NewsRow } from '../news/NewsRows.jsx';

export default function ExperienceSection({ title, projects = [], insights = [], showing = 'practice', allHref, allLabel, insightsLink = false }) {
  if (!projects.length && !insights.length) return null;
  return (
    <section id="experience" className="nw nw-exp">
      <div className="nw-wrap nw-light">
        <h2>{title}</h2>
        <ul className="nw-rows">
          {projects.map((p) => <ProjectRow key={p.slug} project={p} headingLevel={3} showing={showing} />)}
          {insights.map((it) => <NewsRow key={it.slug} item={it} headingLevel={3} />)}
        </ul>
        <div className="nw-actions">
          <a href={allHref} className="nw-btn">{allLabel}</a>
          {insightsLink && <a href="/insights/" className="nw-btn">See all news and insights</a>}
        </div>
      </div>
    </section>
  );
}
