// The experience part of every practice and workstream page, and of every profile (projects only, Toch the same day):
// the projects as lines with a button to the full list, then
// the latest stories under the homepage's own heading, "Latest from our specialists". Same light list as the homepage,
// same rows as the Experience page (Toch, 29 December 2026: "everything should align", "add this for all workstreams and
// practices"). Before, these sections were cards.
// projects: projectRows() in lib/content.js; latest: latestRows(). Neither returns anything unpublished, and a part with
// nothing to show is left out (Identity has no published project yet). latestTitle, latestHref and latestLabel change the
// heading and button of the stories, for a profile. latestAlways keeps that part even without stories.
// showing: what stands under the years, 'practice' on a workstream page, 'workstreams' on a practice page and 'role' on
// a profile. children: a second link beside the last button.
import React from 'react';
import { ProjectRow } from './ProjectRows.jsx';
import NewsRows from '../news/NewsRows.jsx';

export default function ExperienceSection({ title, projects = [], latest = [], showing = 'practice', allHref, allLabel, latestTitle = 'Latest from our specialists', latestHref = '/insights/', latestLabel = 'See all news and insights', latestAlways = false, children }) {
  const showLatest = latest.length > 0 || latestAlways;
  return (
    <>
      {projects.length > 0 && (
        <section id="experience" className="nw nw-exp">
          <div className="nw-wrap nw-light">
            <h2>{title}</h2>
            <ul className="nw-rows">{projects.map((p) => <ProjectRow key={p.slug} project={p} headingLevel={3} showing={showing} />)}</ul>
            <div className="nw-acts"><a href={allHref} className="nw-btn">{allLabel}</a>{!showLatest && children}</div>
          </div>
        </section>
      )}
      {showLatest && (
        <section id="latest" className="nw nw-exp">
          <div className="nw-wrap nw-light">
            <h2>{latestTitle}</h2>
            <NewsRows items={latest} headingLevel={3} />
            <div className="nw-acts"><a href={latestHref} className="nw-btn">{latestLabel}</a>{children}</div>
          </div>
        </section>
      )}
    </>
  );
}
