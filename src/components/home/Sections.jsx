// Three homepage sections in the open, white style (Toch, 26 December 2026, after a trial of the whole page in the style of
// the OpenAI Foundation's: "I prefer the old style", but keep the lifecycle and hubs sections of the trial, with the map on
// white, and show the latest stories as lines, as on News and insights, without pictures).
import React from 'react';
import FootprintMap from './FootprintMap.jsx';
import NewsRows from '../news/NewsRows.jsx';

const STAGES = [
  ['Shape', 'Set the direction', 'Research, diagnostics and strategy that decide what to change, why and in what order, and the policy and regulation that make it possible.'],
  ['Deliver', 'Make it happen', 'Delivery units, programme management and hands-on support that turn strategies and reforms into results, alongside the people who own them.'],
  ['Sustain', 'Prove and sustain the impact', 'Inclusion, impact measurement and research that widen use, show what has changed and shape the next strategy.'],
];
const WORKSTREAMS = [
  ['Strategy', 'strategy'], ['Policy', 'policy'], ['Programme management', 'programme-management'], ['Inclusion', 'inclusion'],
  ['Impact measurement', 'impact-measurement'], ['Research and insight', 'research-and-insight'], ['Artificial intelligence', 'ai'],
];
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];

export function Lifecycle() {
  return (
    <section className="nw-wrap hm-part nl-split">
      <div className="hm-side">
        <h2>With you through the whole lifecycle</h2>
        <p>Our seven workstreams form one lifecycle, from the first diagnosis and strategy to delivery, inclusion, artificial intelligence (AI) and proof of impact. One team stays with you throughout, whether the work is a strategy, a reform, a product or a programme.</p>
      </div>
      <div>
        <ol className="hm-stages">
          {STAGES.map(([stage, title, text]) => <li key={stage}><p className="nw-date">{stage}</p><div><h3>{title}</h3><p>{text}</p></div></li>)}
        </ol>
        <h3 className="hm-sub">Our seven workstreams</h3>
        <ul className="hm-links">{WORKSTREAMS.map(([name, slug]) => <li key={slug}><a href={`/what-we-do/${slug}/`}>{name}</a></li>)}</ul>
      </div>
    </section>
  );
}

export function Hubs({ map = {} }) {
  const hubs = map.hubs || [];
  const word = WORDS[hubs.length] || String(hubs.length);
  return (
    <section id="where" className="nw-wrap hm-part hm-where">
      <div className="hm-side">
        <h2>{`${word} hubs, one global team`}</h2>
        <p>We work wherever our clients need us, across emerging markets, in English, French and Portuguese.</p>
        <p>{`Our ${word.toLowerCase()} hubs are where our people are based. We hire globally, and everyone in the team, wherever they live, is affiliated with one of these hubs.`}</p>
        <ul className="hm-hubs">{hubs.map((h) => <li key={h.city}><strong>{h.city}</strong><span>{h.country}</span></li>)}</ul>
      </div>
      <FootprintMap map={map} />
    </section>
  );
}

export function Latest({ items = [] }) {
  if (!items.length) return null;
  return (
    <section id="insights" className="nw-wrap hm-part hm-last">
      <h2>Latest from our specialists</h2>
      <NewsRows items={items} headingLevel={3} />
      <a href="/insights/" className="nw-btn">See all news and insights</a>
    </section>
  );
}
