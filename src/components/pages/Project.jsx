// A project page (/experience/<name>/). The navy top with its pattern, the two columns and the blue closing band are the
// original design, which Toch keeps; the lighter headings, open layout, thin lines and list of related work follow the
// OpenAI Foundation's pages (Toch, 26 December 2026).
import React from 'react';
import ProjectRows from '../experience/ProjectRows.jsx';

const Mark = ({ color }) => (
  <svg className="xp-mark" width="12" height="20" viewBox="0 0 12 20" aria-hidden="true"><path d="M0 6.8L12 0V13.2L0 20Z" fill={color} /></svg>
);

export default function Project({ project: p, related = [] }) {
  const facts = [['Client', p.client], ['Where', p.where], ['When', p.years]].filter(([, value]) => value);
  return (
    <div className="nw xp" style={{ '--xp-color': p.color }}>
      <section className="xp-hero">
        <div className="nw-wrap xp-hero-in">
          <div className="xp-hero-text">
            <h1>{p.title}</h1>
            <p>{p.summary}</p>
            <dl>{facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
          </div>
          <div className="dp-wide xp-hero-pattern"><img src={p.pattern} alt="" /></div>
        </div>
      </section>

      <div className="nw-wrap">
        <div className="xp-body">
          <div className="xp-main">
            <section>
              <h2>The challenge</h2>
              <p className="xp-challenge">{p.challenge}</p>
            </section>
            {p.scope.length > 0 && (
              <section>
                <h2>Scope of work</h2>
                <ul className="xp-scope">{p.scope.map((text) => <li key={text}><Mark color={p.color} /><span>{text}</span></li>)}</ul>
              </section>
            )}
            {p.outputs.length > 0 && (
              <section>
                <h2>Key outputs</h2>
                <ul className="xp-outputs">{p.outputs.map((text) => <li key={text}>{text}</li>)}</ul>
              </section>
            )}
          </div>

          <aside className="xp-side">
            {p.team.length > 0 && (
              <section>
                <h2>{p.ours ? 'Our team' : 'Our specialists'}</h2>
                {!p.ours && <p className="xp-note">Our specialists did this work in previous roles, before Open Republic.</p>}
                <ul className="xp-team">
                  {p.team.map((m) => (
                    <li key={m.href}>
                      <img src={m.photo} alt="" width="60" height="60" loading="lazy" />
                      <div>
                        <a href={m.href}>{m.name}</a>
                        <p>{m.title}</p>
                        {m.role && <p className="xp-role"><span>Role:</span> {m.role}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {p.clients.length > 0 && (
              <section>
                <h2>Clients and partners</h2>
                <ul className="xp-links">{p.clients.map((c) => <li key={c.href}><a href={c.href}>{c.name}</a></li>)}</ul>
              </section>
            )}
            <section>
              <h2>Practice</h2>
              <ul className="xp-links"><li><a href={p.practiceHref}>{p.practiceTitle}</a></li></ul>
            </section>
            {p.workstreams.length > 0 && (
              <section>
                <h2>Workstreams</h2>
                <ul className="xp-links">{p.workstreams.map((w) => <li key={w.href}><a href={w.href}>{w.name}</a></li>)}</ul>
              </section>
            )}
            <section className="xp-ask">
              <h2>Want to know more about this work?</h2>
              <p>Tell us what you are working on and we will connect you with the specialists who led it.</p>
              <a href="/contact/">Contact the team</a>
            </section>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="nw-next xp-next">
            <div className="nw-next-head">
              <h2>Related experience</h2>
              <a href="/experience/" className="nw-link">All experience</a>
            </div>
            <ProjectRows projects={related} headingLevel={3} />
          </section>
        )}
      </div>

      <section className="dp-band xp-band">
        <div className="nw-wrap">
          <h2>Working on something similar?</h2>
          <a href="/contact/">Talk to us</a>
        </div>
      </section>
    </div>
  );
}
