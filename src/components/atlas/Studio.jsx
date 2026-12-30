// Policy Atlas Studio: where Open Republic's team runs Policy Atlas, inside the portal (Toch, 20 December 2026: "Let me
// do everything from the Atlas as an Open Republic studio manager", instead of going to the Sanity Studio). The team
// reviews what the tracker found (approve it, edit it first or discard it), adds and edits policy matters, news and
// events, and follows every client request. Saving publishes at once: clients see it straight away, and those with
// emails on hear about new policy matters and stage changes within the hour. The server side is
// netlify/lib/atlas-studio.mjs.
// Pages: Review (#/), the back record waiting for approval (#/studio/record, one country at #/studio/record/<code>), Policy matters (#/studio/matters; one at #/studio/matter/<id>, a new one at
// #/studio/matter/new), News (#/studio/news, #/studio/story/<id>), Events (#/studio/events, #/studio/event/<id>) and
// Requests (#/studio/requests). Clients are in Clients.jsx.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AREAS, TOPICS, TYPES, STAGES, SCOPES, SECTORS, IMPORTANCE, EVENT_FORMATS, BLOCS, AFRICA, AFRICAN_COUNTRIES,
  jurisdictionName, stageName, topicArea, formatName, requestKindName, requestStatusName, REQUEST_KINDS, UPGRADE_PLAN,
  UPGRADE_CONTACT_HOURS, planName, subregionName,
} from '../../lib/atlas/taxonomy.js';
import { COUNTRY_LIST } from '../../lib/country-list.js';
import {
  api, fmtDate, todayISO, hrefFor, matterHref, plural, PageHead, Back, Arrow, StagePill, RangePicker, readRange, keepRange,
  rangeDates, rangeLabel, useRanged, daysAgo, contactBy, RECORD_SINCE,
} from './ui.jsx';
import { ChipChoice, TagInput } from './Setup.jsx';
import { ReportsWaiting } from './Reports.jsx';
import { tracked } from './Record.jsx';

const WHAT = { matter: 'policy matter', news: 'news story', event: 'event' };
const LIST = { matter: '#/studio/matters', news: '#/studio/news', event: '#/studio/events' };
const ALL = { matter: 'All policy matters', news: 'All news', event: 'All events' };
export const editHref = (kind, id) => `#/studio/${kind === 'news' ? 'story' : kind}/${encodeURIComponent(id)}`;
const OPEN = (r) => !['delivered', 'closed'].includes(r.status);

// ---- Upgrade requests (Toch, 20 December 2026: "where do I see that request?") ----
// The plan a client was on when it asked, and the one it asked for (older requests: worked out from its plan now)
export function upgradePlans(r, orgs) {
  const from = r.fromPlan || (orgs.find((o) => o.id === r.orgId) || {}).plan || '';
  const to = r.toPlan || UPGRADE_PLAN[from] || '';
  const short = (k) => planName(k).replace(' (free)', '').replace('Association Policy Desk: free policy tracking', 'Association Policy Desk free tracking').replace('Association Policy Desk: annual retainer', 'the Association Policy Desk retainer');
  if (r.region) return { from, to: from, text: `Add ${subregionName(r.region)}` };
  return { from, to, text: from && to ? `${short(from)} to ${short(to)}` : 'Plan upgrade' };
}
// "Contact by Tue 22 Dec, 14:41 · 1 day left", until the team marks the request as contacted
export function ContactDue({ r, long }) {
  if (r.kind !== 'upgrade' || r.status !== 'received') return null;
  const due = contactBy(r.requestedAt, UPGRADE_CONTACT_HOURS);
  if (!due) return null;
  return <span className={'pa-due' + (due.late ? ' pa-due-late' : '')}>{due.late ? 'Contact them now' : `Contact by ${due.when}`}{long && due.late ? `: we promised by ${due.when}` : ''} · {due.left}</span>;
}

// A message that outlives a page change: "Published" after a new item opens on its own page, "Deleted" on the list
let flash = '';
const useFlash = () => useState(() => { const t = flash; flash = ''; return t; })[0];

// Filters live in the address bar, so the back button and a shared link keep them
function useFilters(path, params, keys) {
  const f = Object.fromEntries(keys.map((k) => [k, params.get(k) || '']));
  const set = (k, v) => {
    window.history.replaceState(null, '', hrefFor(path, { ...Object.fromEntries(params), ...f, [k]: v }));
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  };
  return [f, set];
}

// ---- Inputs ----
// Regional bodies first, then African countries, then the rest of the world
function PlaceSelect({ value, onChange, id, countriesOnly = false, placeholder = 'Choose' }) {
  return (
    <select id={id} className="pa-select" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {countriesOnly ? null : <optgroup label="Regional bodies">{BLOCS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</optgroup>}
      <optgroup label="African countries">{AFRICAN_COUNTRIES.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</optgroup>
      <optgroup label="Other countries">{COUNTRY_LIST.filter(([k]) => !AFRICA.includes(k)).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</optgroup>
    </select>
  );
}

function PlacesInput({ value, onChange, label }) {
  return (
    <div className="pa-form" style={{ gap: '10px' }}>
      {value.length ? (
        <div className="pa-chips">
          {value.map((c) => <span key={c} className="pa-tagitem">{jurisdictionName(c)}<button type="button" aria-label={`Remove ${jurisdictionName(c)}`} onClick={() => onChange(value.filter((x) => x !== c))}>×</button></span>)}
        </div>
      ) : null}
      <label className="pa-field" style={{ maxWidth: '420px' }}>{label}
        <PlaceSelect value="" placeholder="Add a country or regional body" onChange={(c) => { if (c && !value.includes(c)) onChange([...value, c]); }} />
      </label>
    </div>
  );
}

// Topics by policy area, folded; the areas with a chosen topic start open
function TopicChoice({ value, onChange }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(() => new Set(value.map(topicArea).filter(Boolean)));
  const on = new Set(value);
  const query = q.trim().toLowerCase();
  const flip = (area) => setOpen((s) => { const n = new Set(s); if (n.has(area)) n.delete(area); else n.add(area); return n; });
  return (
    <div className="pa-form" style={{ gap: '12px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 20px', alignItems: 'end', justifyContent: 'space-between' }}>
        <label className="pa-field" style={{ flex: '1 1 240px', maxWidth: '420px' }}>Find a topic
          <input className="pa-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="For example QR codes, stablecoins, eKYC" />
        </label>
        <p className="pa-chip" style={{ margin: 0, padding: '8px 12px', fontSize: '14px' }} aria-live="polite">{plural(value.length, 'topic', 'topics')} chosen</p>
      </div>
      <div className="pa-areas">
        {AREAS.map(([area, name]) => {
          const topics = TOPICS.filter((t) => t[2] === area && (!query || t[1].toLowerCase().includes(query) || name.toLowerCase().includes(query)));
          if (!topics.length) return null;
          const n = TOPICS.filter((t) => t[2] === area && on.has(t[0])).length;
          const expanded = query || open.has(area);
          return (
            <section key={area} className="pa-area" data-on={n ? '' : undefined}>
              <div className="pa-area-h">
                <button type="button" className="pa-area-t" aria-expanded={!!expanded} onClick={() => flip(area)}>
                  <span>{name}</span><span className="pa-area-n">{n ? `${n} chosen` : `${TOPICS.filter((t) => t[2] === area).length} topics`}</span>
                </button>
              </div>
              {expanded ? (
                <div className="pa-chips" style={{ padding: '4px 16px 16px' }}>
                  {topics.map(([k, t]) => <button key={k} type="button" className="pa-choice" aria-pressed={on.has(k)} onClick={() => onChange(on.has(k) ? value.filter((x) => x !== k) : [...value, k])}>{t}</button>)}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Seg({ options, value, onChange, label }) {
  return (
    <div className="pa-seg" role="group" aria-label={label}>
      {options.map(([k, t]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)}>{t}</button>)}
    </div>
  );
}

const tmp = () => 'n' + Math.random().toString(36).slice(2, 10);

// The matter's timeline, newest first. An entry with a stage marks when the matter moved to it.
function TimelineEditor({ value, onChange }) {
  const setAt = (i, patch) => onChange(value.map((u, j) => (j === i ? { ...u, ...patch } : u)));
  return (
    <div className="pa-form" style={{ gap: '14px' }}>
      <button type="button" className="pa-btn pa-btn-ghost" style={{ alignSelf: 'flex-start', minHeight: '42px' }}
        onClick={() => onChange([{ _tmp: tmp(), date: todayISO(), headline: '', detail: '', stage: '', url: '' }, ...value])}>Add a timeline entry</button>
      {value.length ? (
        <ol className="pa-repeat">
          {value.map((u, i) => (
            <li key={u._key || u._tmp}>
              <div className="pa-grid3">
                <label className="pa-field">Date<input className="pa-input" type="date" value={u.date || ''} onChange={(e) => setAt(i, { date: e.target.value })} /></label>
                <label className="pa-field">How exact the date is
                  <select className="pa-select" value={u.precision || ''} onChange={(e) => setAt(i, { precision: e.target.value })}>
                    <option value="">The exact day</option>
                    <option value="month">Only the month is known</option>
                    <option value="year">Only the year is known</option>
                  </select>
                </label>
                <label className="pa-field">Moved to
                  <select className="pa-select" value={u.stage || ''} onChange={(e) => setAt(i, { stage: e.target.value })}>
                    <option value="">No change of stage</option>
                    {STAGES.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
                  </select>
                </label>
              </div>
              <label className="pa-field">What happened<input className="pa-input" value={u.headline || ''} maxLength={160} placeholder="For example: Central bank publishes the draft for comment" onChange={(e) => setAt(i, { headline: e.target.value })} /></label>
              <label className="pa-field">More detail<textarea className="pa-textarea" style={{ minHeight: '72px' }} value={u.detail || ''} onChange={(e) => setAt(i, { detail: e.target.value })} /></label>
              <label className="pa-field">Link to the source<input className="pa-input" type="url" value={u.url || ''} placeholder="https://" onChange={(e) => setAt(i, { url: e.target.value })} /></label>
              <button type="button" className="pa-linkbtn pa-danger" style={{ alignSelf: 'flex-start' }} onClick={() => onChange(value.filter((_, j) => j !== i))}>Remove this entry</button>
            </li>
          ))}
        </ol>
      ) : <p className="pa-hint" style={{ margin: 0 }}>No entries yet. Add one for each step: announced, draft published, open for comment, adopted, in force.</p>}
    </div>
  );
}

function SourcesEditor({ value, onChange }) {
  const setAt = (i, patch) => onChange(value.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  return (
    <div className="pa-form" style={{ gap: '12px' }}>
      {value.map((s, i) => (
        <div key={s._key || s._tmp} className="pa-source">
          <label className="pa-field">Title<input className="pa-input" value={s.title || ''} placeholder="For example: Draft regulations (PDF)" onChange={(e) => setAt(i, { title: e.target.value })} /></label>
          <label className="pa-field">Link<input className="pa-input" type="url" value={s.url || ''} placeholder="https://" onChange={(e) => setAt(i, { url: e.target.value })} /></label>
          <button type="button" className="pa-linkbtn pa-danger" onClick={() => onChange(value.filter((_, j) => j !== i))}>Remove</button>
        </div>
      ))}
      <button type="button" className="pa-btn pa-btn-ghost" style={{ alignSelf: 'flex-start', minHeight: '42px' }} onClick={() => onChange([...value, { _tmp: tmp(), title: '', url: '' }])}>Add a source</button>
    </div>
  );
}

// The policy matters a news story is about: the ones in the story's country first, or any found by name
function MatterPicker({ value, onChange, matters, place }) {
  const [q, setQ] = useState('');
  const byId = useMemo(() => Object.fromEntries(matters.map((m) => [m._id, m])), [matters]);
  const query = q.trim().toLowerCase();
  const options = matters.filter((m) => !value.includes(m._id)
    && (query ? `${m.title} ${jurisdictionName(m.jurisdiction)}`.toLowerCase().includes(query) : !!place && m.jurisdiction === place)).slice(0, 8);
  return (
    <div className="pa-form" style={{ gap: '10px' }}>
      {value.length ? (
        <ul className="pa-picked">
          {value.map((id) => (
            <li key={id}>
              <span><strong>{byId[id]?.title || 'A policy matter that has been deleted'}</strong>{byId[id] ? <span className="pa-muted"> · {jurisdictionName(byId[id].jurisdiction)}</span> : null}</span>
              <button type="button" className="pa-linkbtn pa-danger" onClick={() => onChange(value.filter((x) => x !== id))}>Remove</button>
            </li>
          ))}
        </ul>
      ) : null}
      <label className="pa-field" style={{ maxWidth: '520px' }}>Find a policy matter
        <input className="pa-input" type="search" value={q} placeholder="Part of its title, or a country" onChange={(e) => setQ(e.target.value)} />
      </label>
      {options.length ? (
        <div className="pa-chips">
          {options.map((m) => <button key={m._id} type="button" className="pa-choice" onClick={() => { onChange([...value, m._id]); setQ(''); }}>+ {m.title}<span className="pa-muted" style={{ fontWeight: 500 }}> · {jurisdictionName(m.jurisdiction)}</span></button>)}
        </div>
      ) : <p className="pa-hint" style={{ margin: 0 }}>{query ? 'No policy matter matches.' : place ? `No ${value.length ? 'other ' : ''}policy matters in ${jurisdictionName(place)}. Type to find one elsewhere.` : 'Choose the country first, or type to find one.'}</p>}
    </div>
  );
}

const Card = ({ title, hint, children }) => (
  <section className="pa-card">
    <div className="pa-card-h" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
      <h2 className="pa-h2">{title}</h2>
      {hint ? <p className="pa-hint" style={{ margin: 0 }}>{hint}</p> : null}
    </div>
    <div className="pa-card-b pa-form">{children}</div>
  </section>
);

// ---- The three forms ----
const BLANK = {
  matter: () => ({ title: '', jurisdiction: '', authority: '', type: '', stage: 'announced', scope: 'ecosystem', targets: [], topics: [], areas: [], sectors: [],
    importance: 'medium', summary: '', whyItMatters: '', whatNext: '', announced: todayISO(), commentDeadline: '', effectiveDate: '', updates: [], sources: [], notes: '' }),
  news: () => ({ title: '', date: todayISO(), jurisdiction: '', publisher: '', url: '', summary: '', topics: [], sectors: [], mentions: [], matters: [] }),
  event: () => ({ title: '', organiser: '', start: '', end: '', city: '', country: '', format: '', jurisdictions: [], topics: [], policymakers: '', summary: '', url: '', registration: '' }),
};

function MatterForm({ v, set, orig }) {
  const today = todayISO();
  const moved = orig && v.stage !== orig.stage && !v.updates.some((u) => u.stage === v.stage);
  return (
    <>
      <Card title="The policy matter">
        <label className="pa-field">Title<input className="pa-input" value={v.title} maxLength={140} placeholder="For example: National Payment Systems (Amendment) Bill" onChange={(e) => set({ title: e.target.value })} /></label>
        <div className="pa-grid2">
          <label className="pa-field">Country or regional body<PlaceSelect value={v.jurisdiction} onChange={(jurisdiction) => set({ jurisdiction })} /></label>
          <label className="pa-field">Authority<input className="pa-input" value={v.authority} placeholder="For example: Central Bank of Kenya" onChange={(e) => set({ authority: e.target.value })} /></label>
          <label className="pa-field">What kind of policy<select className="pa-select" value={v.type} onChange={(e) => set({ type: e.target.value })}><option value="">Choose</option>{TYPES.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
          <label className="pa-field">Where it stands<select className="pa-select" value={v.stage} onChange={(e) => set({ stage: e.target.value })}>{STAGES.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        </div>
        {moved ? (
          <div className="pa-note pa-note-warn" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 16px', alignItems: 'center' }}>
            <span>You moved it from {stageName(orig.stage)} to {stageName(v.stage)}. Add a timeline entry so clients see when and why.</span>
            <button type="button" className="pa-btn pa-btn-ghost" style={{ minHeight: '40px' }} onClick={() => set({ updates: [{ _tmp: tmp(), date: today, stage: v.stage, headline: '', detail: '', url: '' }, ...v.updates] })}>Add the entry</button>
          </div>
        ) : null}
        <div className="pa-field">How much it could matter
          <Seg options={IMPORTANCE} value={v.importance} onChange={(importance) => set({ importance })} label="How much it could matter" />
          <span className="pa-hint">High matters are flagged to every client whose markets they touch.</span>
        </div>
        <div className="pa-field">Who it is aimed at
          <Seg options={SCOPES} value={v.scope} onChange={(scope) => set({ scope })} label="Who it is aimed at" />
        </div>
        <div className="pa-field">Companies it names
          <span className="pa-hint">Clients who are named, or who watch a named company, see it marked as aimed at them.</span>
          <TagInput value={v.targets} onChange={(targets) => set({ targets })} placeholder="Type a name and press Enter" label="Companies it names" />
        </div>
      </Card>
      <Card title="What clients read">
        <label className="pa-field">What it is<textarea className="pa-textarea" value={v.summary} maxLength={900} placeholder="Two to four sentences: what it does, and for whom." onChange={(e) => set({ summary: e.target.value })} /></label>
        <label className="pa-field">Why it matters<textarea className="pa-textarea" value={v.whyItMatters} maxLength={900} onChange={(e) => set({ whyItMatters: e.target.value })} /></label>
        <label className="pa-field">What happens next<textarea className="pa-textarea" style={{ minHeight: '90px' }} value={v.whatNext} maxLength={600} onChange={(e) => set({ whatNext: e.target.value })} /></label>
        <div className="pa-grid3">
          <label className="pa-field">First announced<input className="pa-input" type="date" value={v.announced} onChange={(e) => set({ announced: e.target.value })} /></label>
          <label className="pa-field">Comments close<input className="pa-input" type="date" value={v.commentDeadline} onChange={(e) => set({ commentDeadline: e.target.value })} /></label>
          <label className="pa-field">Takes effect<input className="pa-input" type="date" value={v.effectiveDate} onChange={(e) => set({ effectiveDate: e.target.value })} /></label>
        </div>
      </Card>
      <Card title="Topics and who it affects" hint="Clients see a policy matter when it is in their markets and touches their topics. The policy areas of the topics you choose are added by themselves.">
        <TopicChoice value={v.topics} onChange={(topics) => set({ topics })} />
        <div className="pa-field">Other policy areas it touches
          <ChipChoice options={AREAS} value={v.areas} onChange={(areas) => set({ areas })} label="Policy areas" />
        </div>
        <div className="pa-field">Who it affects
          <ChipChoice options={SECTORS} value={v.sectors} onChange={(sectors) => set({ sectors })} label="Who it affects" />
        </div>
      </Card>
      <Card title="Timeline" hint="Newest first. Clients with policy matter emails on are emailed when the stage changes.">
        <TimelineEditor value={v.updates} onChange={(updates) => set({ updates })} />
      </Card>
      <Card title="Sources">
        <SourcesEditor value={v.sources} onChange={(sources) => set({ sources })} />
      </Card>
      <Card title="Internal notes" hint="Only the team sees these.">
        <label className="pa-field">Notes<textarea className="pa-textarea" style={{ minHeight: '90px' }} value={v.notes} onChange={(e) => set({ notes: e.target.value })} /></label>
      </Card>
    </>
  );
}

function NewsForm({ v, set, data }) {
  return (
    <>
      <Card title="The story">
        <label className="pa-field">Headline<input className="pa-input" value={v.title} maxLength={180} onChange={(e) => set({ title: e.target.value })} /></label>
        <div className="pa-grid2">
          <label className="pa-field">Date<input className="pa-input" type="date" value={v.date} max={todayISO()} onChange={(e) => set({ date: e.target.value })} /></label>
          <label className="pa-field">Country or regional body<PlaceSelect value={v.jurisdiction} onChange={(jurisdiction) => set({ jurisdiction })} /></label>
          <label className="pa-field">Source<input className="pa-input" value={v.publisher} placeholder="For example: Business Daily" onChange={(e) => set({ publisher: e.target.value })} /></label>
          <label className="pa-field">Link to the story<input className="pa-input" type="url" value={v.url} placeholder="https://" onChange={(e) => set({ url: e.target.value })} /></label>
        </div>
        <label className="pa-field">In short<textarea className="pa-textarea" style={{ minHeight: '96px' }} value={v.summary} maxLength={600} placeholder="One or two sentences in our words." onChange={(e) => set({ summary: e.target.value })} /></label>
      </Card>
      <Card title="Policy matters it is about" hint="The story shows on each of these policy matters, and clients following them see it.">
        <MatterPicker value={v.matters} onChange={(matters) => set({ matters })} matters={data.matters} place={v.jurisdiction} />
      </Card>
      <Card title="Topics and who it affects">
        <TopicChoice value={v.topics} onChange={(topics) => set({ topics })} />
        <div className="pa-field">Who it affects
          <ChipChoice options={SECTORS} value={v.sectors} onChange={(sectors) => set({ sectors })} label="Who it affects" />
        </div>
        <div className="pa-field">Companies it names
          <span className="pa-hint">Clients who are named, or who watch a named company, see it marked as aimed at them.</span>
          <TagInput value={v.mentions} onChange={(mentions) => set({ mentions })} placeholder="Type a name and press Enter" label="Companies it names" />
        </div>
      </Card>
    </>
  );
}

function EventForm({ v, set }) {
  return (
    <>
      <Card title="The event">
        <label className="pa-field">Name<input className="pa-input" value={v.title} maxLength={160} onChange={(e) => set({ title: e.target.value })} /></label>
        <div className="pa-grid2">
          <label className="pa-field">Organiser<input className="pa-input" value={v.organiser} onChange={(e) => set({ organiser: e.target.value })} /></label>
          <label className="pa-field">Kind of event<select className="pa-select" value={v.format} onChange={(e) => set({ format: e.target.value })}><option value="">Choose</option>{EVENT_FORMATS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
          <label className="pa-field">Starts<input className="pa-input" type="date" value={v.start} onChange={(e) => set({ start: e.target.value })} /></label>
          <label className="pa-field">Ends<input className="pa-input" type="date" value={v.end} min={v.start || undefined} onChange={(e) => set({ end: e.target.value })} /><span className="pa-hint">Leave empty for a one-day event.</span></label>
          <label className="pa-field">City<input className="pa-input" value={v.city} onChange={(e) => set({ city: e.target.value })} /></label>
          <label className="pa-field">Country<PlaceSelect value={v.country} onChange={(country) => set({ country })} countriesOnly placeholder="Online, or choose" /></label>
          <label className="pa-field">Event page<input className="pa-input" type="url" value={v.url} placeholder="https://" onChange={(e) => set({ url: e.target.value })} /></label>
          <label className="pa-field">How to take part<input className="pa-input" value={v.registration} placeholder="For example: free, register by 10 March" onChange={(e) => set({ registration: e.target.value })} /></label>
        </div>
        <label className="pa-field">In short<textarea className="pa-textarea" style={{ minHeight: '90px' }} value={v.summary} maxLength={600} onChange={(e) => set({ summary: e.target.value })} /></label>
        <label className="pa-field">Policymakers expected<textarea className="pa-textarea" style={{ minHeight: '72px' }} value={v.policymakers} maxLength={600} placeholder="For example: the Governor of the Central Bank of Kenya, the PS for ICT" onChange={(e) => set({ policymakers: e.target.value })} /></label>
      </Card>
      <Card title="Who sees it" hint="Clients following any of these markets see the event, and its topics flag it for them.">
        <PlacesInput value={v.jurisdictions} onChange={(jurisdictions) => set({ jurisdictions })} label="Markets it matters to" />
        <TopicChoice value={v.topics} onChange={(topics) => set({ topics })} />
      </Card>
    </>
  );
}

const FORMS = { matter: MatterForm, news: NewsForm, event: EventForm };

// The editor every kind shares: loads the draft or the published version, saves and publishes, deletes
// a saved item keeps its empty dates empty: only a new one starts from today
const DATED = ['announced', 'date'];
function fill(kind, doc) {
  const blank = BLANK[kind]();
  const v = Object.fromEntries(Object.keys(blank).map((k) => [k, doc[k] ?? (DATED.includes(k) ? '' : blank[k])]));
  if (kind === 'matter') {
    v.updates = (v.updates || []).map((u) => ({ date: '', headline: '', detail: '', stage: '', url: '', ...u }));
    v.sources = (v.sources || []).map((s) => ({ title: '', url: '', ...s }));
  }
  return v;
}

const SAVED = {
  matter: (created) => (created ? 'Published. Clients in its markets see it now, and those with policy matter emails on hear within the hour.' : 'Saved and published. If it moved stage, clients with policy matter emails on hear within the hour.'),
  news: (created) => (created ? 'Published. Clients see it now, and it goes into their next news roundup.' : 'Saved and published. Clients see the change now.'),
  event: (created) => (created ? 'Published. Clients see it on their Events page now.' : 'Saved and published. Clients see the change now.'),
};

export function Editor({ kind, id, data, reload, reloadReview }) {
  const isNew = id === 'new';
  const first = useFlash();
  const [s, setS] = useState(isNew ? { status: 'ready', v: BLANK[kind](), orig: null, hasDraft: false, published: false, slug: '' } : { status: 'loading' });
  const [msg, setMsg] = useState({ text: first, bad: false });
  const [busy, setBusy] = useState('');
  const [dirty, setDirty] = useState(false);
  const [sure, setSure] = useState(false);

  const fetchDoc = useCallback(async () => {
    const r = await api(`staff/doc?kind=${kind}&id=${encodeURIComponent(id)}`);
    if (!r.ok) return setS({ status: 'error', error: r.data.error || 'It could not load. Please try again.' });
    const v = fill(kind, r.data.doc);
    setS({ status: 'ready', v, orig: v, hasDraft: r.data.hasDraft, published: r.data.published, slug: r.data.doc.slug?.current || '' });
  }, [kind, id]);
  useEffect(() => { if (!isNew) fetchDoc(); }, [isNew, fetchDoc]);
  // closing the tab with unsaved changes asks first
  useEffect(() => {
    if (!dirty) return undefined;
    const on = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', on);
    return () => window.removeEventListener('beforeunload', on);
  }, [dirty]);

  const leave = (e) => { if (dirty && !window.confirm('Leave without saving your changes?')) e.preventDefault(); };
  const back = <a className="pa-back" href={LIST[kind]} onClick={leave}><Back /> {ALL[kind]}</a>;
  if (s.status === 'loading') return <div className="pa-stack">{back}<p className="pa-muted" role="status">Loading…</p></div>;
  if (s.status === 'error') return <div className="pa-stack">{back}<p className="pa-note pa-note-warn">{s.error}</p></div>;

  const set = (patch) => { setS((x) => ({ ...x, v: { ...x.v, ...patch } })); setDirty(true); setMsg({ text: '', bad: false }); setSure(false); };
  const save = async () => {
    setBusy('save');
    const r = await api('staff/save', { method: 'POST', body: { ...s.v, kind, id: isNew ? '' : id } });
    setBusy('');
    if (!r.ok) return setMsg({ text: r.data.error || 'That did not save. Please try again.', bad: true });
    setDirty(false);
    reload();
    reloadReview();
    if (isNew) {
      flash = SAVED[kind](true);
      window.location.hash = editHref(kind, r.data.id);
      return undefined;
    }
    setMsg({ text: SAVED[kind](false), bad: false });
    return fetchDoc();
  };
  const remove = async () => {
    setBusy('delete');
    const r = await api('staff/delete', { method: 'POST', body: { kind, id } });
    setBusy('');
    if (!r.ok) { setSure(false); return setMsg({ text: r.data.error || 'That did not delete. Please try again.', bad: true }); }
    setDirty(false);
    flash = `Deleted: ${s.v.title || WHAT[kind]}.`;
    reload();
    reloadReview();
    window.location.hash = LIST[kind];
    return undefined;
  };

  const Form = FORMS[kind];
  const name = WHAT[kind];
  return (
    <div className="pa-stack">
      {back}
      <PageHead kicker={`Policy Atlas Studio · ${isNew ? `new ${name}` : name}`} title={isNew ? `Add ${kind === 'event' ? 'an' : 'a'} ${name}` : (s.orig?.title || s.v.title || 'Untitled')}>
        {kind === 'matter' && s.published && s.slug ? <a className="pa-btn pa-btn-ghost" href={matterHref(s.slug)} onClick={leave}>See it as clients do</a> : null}
      </PageHead>
      {s.hasDraft ? (
        <p className="pa-note pa-note-warn" style={{ margin: 0 }}>
          {s.published
            ? 'The tracker proposed changes that are not published yet, and they are shown here. Saving publishes them with your edits. To drop them instead, discard them on the Review page.'
            : 'The tracker found this and it is not published yet. Check it, then save to publish it, or discard it on the Review page.'}
        </p>
      ) : null}
      <div className="pa-stack pa-editor">
        <Form v={s.v} set={set} orig={s.orig} data={data} />
      </div>
      <div className="pa-savebar">
        <div className="pa-savebar-in">
          <button type="button" className="pa-btn" disabled={!!busy} onClick={save}>{busy === 'save' ? 'Publishing…' : isNew ? 'Publish' : 'Save and publish'}</button>
          <span role="status" aria-live="polite" className={(msg.bad ? 'pa-bad' : 'pa-muted') + (msg.text ? '' : ' pa-savebar-hint')} style={{ fontSize: '14px', flex: '1 1 240px' }}>
            {msg.text || (dirty ? 'You have changes that are not saved.' : 'Saving publishes at once.')}
          </span>
          {!isNew ? (sure ? (
            <span className="pa-confirm">
              <span>Delete it for good? Clients will no longer see it.</span>
              <button type="button" className="pa-btn pa-btn-danger" disabled={!!busy} onClick={remove}>{busy === 'delete' ? 'Deleting…' : 'Delete'}</button>
              <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setSure(false)}>Keep it</button>
            </span>
          ) : <button type="button" className="pa-linkbtn pa-danger" onClick={() => setSure(true)}>Delete<span className="pa-wide"> this {name}</span></button>) : null}
        </div>
      </div>
    </div>
  );
}

// ---- Review: what the tracker found ----
const WHAT_FOUND = { matter: ['New policy matter', 'Policy matter update'], news: ['New news story', 'News story update'], event: ['New event', 'Event update'] };

function ReviewItem({ item, byId, onDone }) {
  const [busy, setBusy] = useState('');
  const [sure, setSure] = useState(false);
  const [err, setErr] = useState('');
  const act = async (op) => {
    setBusy(op);
    const r = await api('staff/' + op, { method: 'POST', body: { id: item.id } });
    setBusy('');
    if (!r.ok) return setErr(r.data.error || 'That did not work. Please try again.');
    return onDone(op === 'approve' ? `Published: ${item.title}.` : `Discarded: ${item.title}.`);
  };
  // dates read as on the rest of the portal (20 Dec 2026), also at the start of each timeline line
  const shown = (field, text) => (field === 'matters' ? text.split(', ').map((id) => byId[id]?.title || 'a deleted policy matter').join('; ')
    : text.replace(/(^|\n)(\d{4}-\d{2}-\d{2})/g, (_, lead, d) => lead + fmtDate(d)));
  const changes = item.changes.filter((c) => c.field !== 'stage' && c.field !== 'areas');
  const moved = item.kind === 'matter' && item.stageBefore && item.stage && item.stageBefore !== item.stage;
  return (
    <li className="pa-card pa-rev">
      <div className="pa-card-b pa-stack" style={{ gap: '12px' }}>
        <p className="pa-kicker" style={{ fontSize: '12px' }}>{WHAT_FOUND[item.kind][item.isNew ? 0 : 1]}{item.jurisdiction ? ` · ${jurisdictionName(item.jurisdiction)}` : ''}{item.updatedAt ? ` · found ${fmtDate(item.updatedAt)}` : ''}</p>
        <h3 className="pa-rev-t">{item.title}</h3>
        {item.kind === 'matter' && item.stage ? (
          <p className="pa-rev-stage">
            {moved ? <><StagePill stage={item.stageBefore} /><Arrow /></> : null}
            <StagePill stage={item.stage} />
            {moved ? <span className="pa-muted">Stage change</span> : null}
          </p>
        ) : null}
        {item.isNew && item.summary ? <p className="pa-rev-sum">{item.summary}</p> : null}
        {changes.length ? (
          <dl className="pa-review pa-rev-changes">
            {changes.map((c) => (
              <React.Fragment key={c.field}>
                <dt>{c.field === 'updates' && c.added ? 'New in the timeline' : c.label}</dt>
                <dd>{c.before ? <del>{shown(c.field, c.before)}</del> : null}<span>{c.after ? shown(c.field, c.after) : 'Removed'}</span></dd>
              </React.Fragment>
            ))}
          </dl>
        ) : null}
        {err ? <p className="pa-note pa-note-warn" role="alert" style={{ margin: 0 }}>{err}</p> : null}
        <div className="pa-actions">
          <button type="button" className="pa-btn" disabled={!!busy} onClick={() => act('approve')}>{busy === 'approve' ? 'Publishing…' : 'Approve and publish'}</button>
          <a className="pa-btn pa-btn-ghost" href={editHref(item.kind, item.id)}>Edit first</a>
          {sure ? (
            <span className="pa-confirm">
              <span>Discard what the tracker found?</span>
              <button type="button" className="pa-btn pa-btn-danger" disabled={!!busy} onClick={() => act('discard')}>{busy === 'discard' ? 'Discarding…' : 'Discard'}</button>
              <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setSure(false)}>Keep it</button>
            </span>
          ) : <button type="button" className="pa-linkbtn pa-danger" onClick={() => setSure(true)}>Discard</button>}
        </div>
      </div>
    </li>
  );
}

// The page's own boxes link to a section further down: scroll to it and leave the address (the page) as it is
const jumpTo = (id) => (e) => {
  e.preventDefault();
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ block: 'start' });
  el.focus({ preventScroll: true });
};

export function StudioHome({ data, review, reload, reloadReview }) {
  const [done, setDone] = useState(useFlash());
  const byId = useMemo(() => Object.fromEntries(data.matters.map((m) => [m._id, m])), [data.matters]);
  const items = review.items;
  const open = data.requests.filter(OPEN).sort((a, b) => (a.requestedAt || '').localeCompare(b.requestedAt || ''));
  const markets = new Set(data.matters.map((m) => m.jurisdiction)).size;
  const news30 = data.news.filter((n) => daysAgo(n.date) <= 30).length;
  const signedUp = data.orgs.filter((o) => o.source === 'sign-up').length;
  const upgrades = open.filter((r) => r.kind === 'upgrade');
  const onDone = (text) => { setDone(text); reload(); reloadReview(); };
  return (
    <div className="pa-stack">
      <PageHead kicker="Policy Atlas Studio" title="Review"
        lead="What the tracker found and has not published, and the weekly policy reports waiting for approval. Approve as it is, edit first, or discard. Once published, clients see it at once." />
      {upgrades.length ? (
        <section className="pa-card pa-upgrades" aria-labelledby="pa-up">
          <div className="pa-card-h">
            <h2 id="pa-up" className="pa-h2">{upgrades.length === 1 ? 'A client asks to upgrade' : `${upgrades.length} clients ask to upgrade`}</h2>
            <a href="#/studio/requests?kind=upgrade" style={{ fontSize: '14px', fontWeight: 700 }}>All upgrade requests</a>
          </div>
          <ul className="pa-ups pa-card-b">
            {upgrades.map((r) => (
              <li key={r._id}>
                <a href={`#/studio/request/${encodeURIComponent(r._id)}`}><strong>{r.org}</strong>: {upgradePlans(r, data.orgs).text}</a>
                <p className="pa-ups-meta">
                  <span className="pa-muted">Asked {fmtDate(r.requestedAt)}{r.requestedBy ? ` by ${r.requestedBy}` : ''}{r.status === 'received' ? '' : ` · ${requestStatusName(r.status, r.kind, r.region)}`}</span>
                  <ContactDue r={r} />
                </p>
              </li>
            ))}
          </ul>
          <p className="pa-hint pa-card-b" style={{ margin: 0 }}>We tell clients we will be in touch within {UPGRADE_CONTACT_HOURS} hours. Open a request for the next steps: contact them, send the invoice and the contract, then switch their plan.</p>
        </section>
      ) : null}
      <div className="pa-kpis pa-kpis-6">
        <a className="pa-kpi" href="#pa-review" onClick={jumpTo('pa-review')}><span className="pa-kpi-n">{items ? items.length : '·'}</span><span className="pa-kpi-l">Waiting for review</span><span className="pa-kpi-s">New policy matters and changes</span></a>
        <a className="pa-kpi" href="#pa-reports" onClick={jumpTo('pa-r-wait')}><span className="pa-kpi-n">{items ? (review.reports || []).filter((r) => r.status === 'draft').length : '·'}</span><span className="pa-kpi-l">Reports to approve</span><span className="pa-kpi-s">Weekly policy reports</span></a>
        <a className="pa-kpi" href="#/studio/matters"><span className="pa-kpi-n">{data.matters.length}</span><span className="pa-kpi-l">Policy matters</span><span className="pa-kpi-s">In {plural(markets, 'market', 'markets')}</span></a>
        <a className="pa-kpi" href="#/studio/news"><span className="pa-kpi-n">{news30}</span><span className="pa-kpi-l">News stories</span><span className="pa-kpi-s">In the last 30 days</span></a>
        <a className="pa-kpi" href="#/studio/requests"><span className="pa-kpi-n">{open.length}</span><span className="pa-kpi-l">Open client requests</span><span className="pa-kpi-s">Not yet delivered</span></a>
        <a className="pa-kpi" href="#/clients"><span className="pa-kpi-n">{data.orgs.length}</span><span className="pa-kpi-l">Clients</span><span className="pa-kpi-s">{signedUp ? `${signedUp} signed up on their own` : 'None signed up on their own yet'}</span></a>
      </div>
      <ReportsWaiting reports={review.reports} today={data.today} />
      {(review.record || []).length ? (
        <section className="pa-card pa-waiting" aria-labelledby="pa-rec">
          <div className="pa-card-h"><h2 id="pa-rec" className="pa-h2">Back record to approve</h2><a href="#/studio/record" style={{ fontSize: '14px', fontWeight: 700 }}>Read and approve</a></div>
          <p className="pa-card-b" style={{ margin: 0, fontSize: '15px', lineHeight: 1.6 }}>{tracked(sumRecord(review.record))} since {RECORD_SINCE} wait in {plural(review.record.length, 'country or regional body', 'countries and regional bodies')}. Clients see them once you approve them, one country at a time or all together. Nobody gets an email about them.</p>
        </section>
      ) : null}
      <div className="pa-split">
        <section className="pa-stack" style={{ gap: '14px' }} aria-labelledby="pa-review" >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <h2 id="pa-review" className="pa-h2" tabIndex={-1} style={{ scrollMarginTop: '96px' }}>Waiting for review{items && items.length ? ` · ${items.length}` : ''}</h2>
            <button type="button" className="pa-linkbtn" style={{ color: '#137BB0' }} onClick={reloadReview}>Check again</button>
          </div>
          {done ? <p className="pa-note" role="status" style={{ margin: 0 }}>{done}</p> : null}
          {review.error ? <p className="pa-note pa-note-warn" style={{ margin: 0 }}>{review.error}</p> : null}
          {!items ? <section className="pa-card"><p className="pa-empty" role="status">Loading…</p></section>
            : items.length ? <ul className="pa-revs">{items.map((it) => <ReviewItem key={it.id + it.updatedAt} item={it} byId={byId} onDone={onDone} />)}</ul>
              : (
                <section className="pa-card">
                  <p className="pa-empty">Nothing is waiting. New policy matters and stage changes the tracker finds come here first; news and events go straight to clients. You can also add anything yourself.</p>
                </section>
              )}
        </section>
        <div className="pa-stack" style={{ gap: '16px' }}>
          <section className="pa-card" aria-labelledby="pa-add">
            <div className="pa-card-h"><h2 id="pa-add" className="pa-h2">Add</h2></div>
            <div className="pa-card-b" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <a className="pa-btn" href="#/studio/matter/new">Add a policy matter</a>
              <a className="pa-btn pa-btn-ghost" href="#/studio/story/new">Add a news story</a>
              <a className="pa-btn pa-btn-ghost" href="#/studio/event/new">Add an event</a>
            </div>
          </section>
          <section className="pa-card" aria-labelledby="pa-open">
            <div className="pa-card-h"><h2 id="pa-open" className="pa-h2">Client requests</h2><a href="#/studio/requests" style={{ fontSize: '14px', fontWeight: 700 }}>All</a></div>
            {open.length ? (
              <ul className="pa-links pa-card-b">
                {open.slice(0, 6).map((r) => (
                  <li key={r._id}>
                    <a href={`#/studio/request/${encodeURIComponent(r._id)}`}><strong>{r.title}</strong></a><br />
                    <span className="pa-muted" style={{ fontSize: '13.5px' }}>{r.org} · {requestKindName(r.kind, r.region)} · {requestStatusName(r.status, r.kind, r.region)} · asked {fmtDate(r.requestedAt)}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="pa-empty">No open requests.</p>}
          </section>
        </div>
      </div>
    </div>
  );
}

// ---- The back record (Toch, 30 December 2026: past policy matters for all 54 countries) ----
const sumRecord = (rows) => rows.reduce((t, r) => ({ matters: t.matters + r.matters, developments: t.developments + r.developments }), { matters: 0, developments: 0 });

// Every place with something waiting, and a way to approve them all
export function StudioRecord({ review, reload, reloadReview }) {
  const rows = review.record || [];
  const [state, setState] = useState({ sure: false, at: '', done: useFlash(), error: '' });
  const total = sumRecord(rows);
  // one place at a time, so a failure stops there and what was approved stays approved
  const approveAll = async () => {
    let n = 0;
    for (const [i, r] of rows.entries()) {
      setState({ sure: true, at: `Publishing ${jurisdictionName(r.code)}, ${i + 1} of ${rows.length}…`, done: '', error: '' });
      const res = await api('staff/approve-record', { method: 'POST', body: { country: r.code } });
      if (!res.ok) {
        setState({ sure: false, at: '', done: n ? `Published ${plural(n, 'policy matter', 'policy matters')}.` : '', error: `${jurisdictionName(r.code)}: ${res.data.error || 'that did not work. Please try again.'}` });
        reload(); reloadReview();
        return;
      }
      n += res.data.published;
    }
    setState({ sure: false, at: '', done: `Published ${plural(n, 'policy matter', 'policy matters')}. Clients see them now.`, error: '' });
    reload(); reloadReview();
  };
  return (
    <div className="pa-stack">
      <a className="pa-back" href="#/"><Back /> Review</a>
      <PageHead kicker="Policy Atlas Studio" title="Back record"
        lead={rows.length ? `${tracked(total)} since ${RECORD_SINCE}, in ${plural(rows.length, 'country or regional body', 'countries and regional bodies')}. Open one to read it before you approve it. Clients who follow it see it at once, with no email.` : 'Nothing is waiting. Every past policy matter has been approved.'} />
      {state.done ? <p className="pa-note" role="status" style={{ margin: 0 }}>{state.done}</p> : null}
      {state.error ? <p className="pa-note pa-note-warn" role="alert" style={{ margin: 0 }}>{state.error}</p> : null}
      {review.items === null ? <section className="pa-card"><p className="pa-empty" role="status">Loading…</p></section> : rows.length ? (
        <>
          <div className="pa-actions">
            {state.sure ? (
              <span className="pa-confirm">
                <span>{state.at || `Publish all ${total.matters} without reading each country?`}</span>
                <button type="button" className="pa-btn" disabled={!!state.at} onClick={approveAll}>{state.at ? 'Publishing…' : 'Publish all'}</button>
                {state.at ? null : <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setState({ ...state, sure: false })}>Not yet</button>}
              </span>
            ) : <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setState({ sure: true, at: '', done: '', error: '' })}>Approve every country at once</button>}
          </div>
          <section className="pa-card" aria-label="Waiting, by country or regional body">
            <div style={{ overflowX: 'auto' }}>
              <table className="pa-table">
                <thead><tr><th scope="col">Country or regional body</th><th scope="col">Policy matters</th><th scope="col">Developments</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.code}><th scope="row"><a href={`#/studio/record/${encodeURIComponent(r.code)}`}>{jurisdictionName(r.code)}</a></th><td>{r.matters}</td><td>{r.developments}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

// One waiting matter in full: what clients will read, its timeline and its sources
function RecordItem({ item, onDone }) {
  const [busy, setBusy] = useState('');
  const [sure, setSure] = useState(false);
  const [err, setErr] = useState('');
  const act = async (op) => {
    setBusy(op);
    const r = await api('staff/' + op, { method: 'POST', body: { id: item.id } });
    setBusy('');
    if (!r.ok) return setErr(r.data.error || 'That did not work. Please try again.');
    return onDone(op === 'approve' ? `Published: ${item.title}.` : `Discarded: ${item.title}.`);
  };
  return (
    <li className="pa-card pa-rev">
      <div className="pa-card-b pa-stack" style={{ gap: '12px' }}>
        <h3 className="pa-rev-t">{item.title}</h3>
        <p className="pa-rev-stage"><StagePill stage={item.stage} />{item.authority ? <span className="pa-muted">{item.authority}</span> : null}{item.importance === 'high' ? <span className="pa-muted">· High importance</span> : null}</p>
        {item.summary ? <p className="pa-rev-sum">{item.summary}</p> : null}
        {item.whyItMatters ? <p className="pa-rev-sum"><strong>Why it matters:</strong> {item.whyItMatters}</p> : null}
        {item.whatNext ? <p className="pa-rev-sum"><strong>What happens next:</strong> {item.whatNext}</p> : null}
        <ul className="pa-rec-tl">
          {item.updates.map((u) => <li key={u._key || u.date + u.headline}><span>{fmtDate(u.date, u.precision)}</span><span>{u.url ? <a href={u.url} target="_blank" rel="noopener noreferrer">{u.headline}<span className="pa-sr"> (opens in a new tab)</span></a> : u.headline}{u.stage ? ` (${stageName(u.stage).toLowerCase()})` : ''}</span></li>)}
        </ul>
        {err ? <p className="pa-note pa-note-warn" role="alert" style={{ margin: 0 }}>{err}</p> : null}
        <div className="pa-actions">
          <button type="button" className="pa-btn pa-btn-ghost" disabled={!!busy} onClick={() => act('approve')}>{busy === 'approve' ? 'Publishing…' : 'Approve this one'}</button>
          <a className="pa-btn pa-btn-ghost" href={editHref('matter', item.id)}>Edit first</a>
          {sure ? (
            <span className="pa-confirm"><span>Discard it?</span>
              <button type="button" className="pa-btn pa-btn-danger" disabled={!!busy} onClick={() => act('discard')}>{busy === 'discard' ? 'Discarding…' : 'Discard'}</button>
              <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setSure(false)}>Keep it</button>
            </span>
          ) : <button type="button" className="pa-linkbtn pa-danger" onClick={() => setSure(true)}>Discard</button>}
        </div>
      </div>
    </li>
  );
}

// One country's back record, to read and approve together
export function StudioRecordPlace({ code, reload, reloadReview }) {
  const [state, setState] = useState({ items: null, error: '', done: useFlash() });
  const [busy, setBusy] = useState(false);
  const load = useCallback(async (done = '') => {
    const r = await api('staff/record?country=' + encodeURIComponent(code));
    setState((s) => ({ items: r.ok ? r.data.items : [], error: r.ok ? '' : r.data.error || 'This record could not load. Please try again.', done: done || s.done }));
  }, [code]);
  useEffect(() => { load(); }, [load]);
  const after = (text) => { load(text); reload(); reloadReview(); };
  const items = state.items;
  const name = jurisdictionName(code);
  const approve = async () => {
    setBusy(true);
    const r = await api('staff/approve-record', { method: 'POST', body: { country: code, ids: items.map((x) => x.id) } });
    setBusy(false);
    if (!r.ok) return setState((s) => ({ ...s, error: r.data.error || 'That did not work. Please try again.' }));
    window.scrollTo(0, 0);
    return after(`Published ${plural(r.data.published, 'policy matter', 'policy matters')} for ${name}. Clients who follow it see them now.`);
  };
  const button = items?.length ? <button type="button" className="pa-btn" disabled={busy} onClick={approve}>{busy ? 'Publishing…' : items.length === 1 ? 'Approve and publish' : `Approve all ${items.length} and publish`}</button> : null;
  return (
    <div className="pa-stack">
      <a className="pa-back" href="#/studio/record"><Back /> Back record</a>
      <PageHead kicker="Back record" title={name} lead={items?.length ? `${tracked({ matters: items.length, developments: items.reduce((n, x) => n + x.updates.length, 0) })} since ${RECORD_SINCE}. Read them, then approve them together or one by one.` : ''}>{button}</PageHead>
      {state.done ? <p className="pa-note" role="status" style={{ margin: 0 }}>{state.done}</p> : null}
      {state.error ? <p className="pa-note pa-note-warn" role="alert" style={{ margin: 0 }}>{state.error}</p> : null}
      {!items ? <section className="pa-card"><p className="pa-empty" role="status">Loading…</p></section>
        : items.length ? <ul className="pa-revs">{items.map((it) => <RecordItem key={it.id + it.updatedAt} item={it} onDone={after} />)}</ul>
          : <section className="pa-card"><p className="pa-empty">Nothing is waiting for {name}.</p></section>}
      {items && items.length > 3 ? <div>{button}</div> : null}
    </div>
  );
}

// ---- Lists ----
function Flash() {
  const text = useFlash();
  return text ? <p className="pa-note" role="status" style={{ margin: 0 }}>{text}</p> : null;
}

const placeOptions = (codes) => [...new Set(codes.filter(Boolean))].sort((a, b) => jurisdictionName(a).localeCompare(jurisdictionName(b)));

export function StudioMatters({ data, route, review }) {
  const [f, set] = useFilters('/studio/matters', route.params, ['q', 'place', 'stage']);
  const waiting = new Set((review.items || []).filter((x) => x.kind === 'matter').map((x) => x.id));
  const places = placeOptions(data.matters.map((m) => m.jurisdiction));
  const q = f.q.trim().toLowerCase();
  const list = data.matters
    .filter((m) => (!f.place || m.jurisdiction === f.place) && (!f.stage || m.stage === f.stage) && (!q || `${m.title} ${m.authority || ''}`.toLowerCase().includes(q)))
    .sort((a, b) => (b.updated || '').localeCompare(a.updated || ''));
  return (
    <div className="pa-stack">
      <PageHead kicker="Policy Atlas Studio" title="Policy matters" lead={`${plural(data.matters.length, 'policy matter', 'policy matters')} in ${plural(places.length, 'market', 'markets')}. Open one to edit it, add to its timeline or change where it stands.`}>
        <a className="pa-btn" href="#/studio/matter/new">Add a policy matter</a>
      </PageHead>
      <Flash />
      <div className="pa-card pa-studio-filters">
        <label className="pa-field" style={{ flex: '1 1 240px' }}>Search<input className="pa-input" type="search" value={f.q} placeholder="Title or authority" onChange={(e) => set('q', e.target.value)} /></label>
        <label className="pa-field" style={{ minWidth: '220px' }}>Country or regional body<select className="pa-select" value={f.place} onChange={(e) => set('place', e.target.value)}><option value="">All</option>{places.map((c) => <option key={c} value={c}>{jurisdictionName(c)}</option>)}</select></label>
        <label className="pa-field" style={{ minWidth: '180px' }}>Where it stands<select className="pa-select" value={f.stage} onChange={(e) => set('stage', e.target.value)}><option value="">All</option>{STAGES.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
      </div>
      <section className="pa-card" aria-label="Policy matters">
        {list.length ? (
          <div style={{ overflowX: 'auto' }}>
            <table className="pa-table">
              <thead><tr><th scope="col">Policy matter</th><th scope="col">Where</th><th scope="col">Stage</th><th scope="col">Last updated</th></tr></thead>
              <tbody>
                {list.map((m) => (
                  <tr key={m._id}>
                    <th scope="row">
                      <a href={editHref('matter', m._id)}>{m.title}</a>
                      <span className="pa-muted" style={{ display: 'block', fontWeight: 500, fontSize: '13px' }}>
                        {m.authority || ''}{m.importance === 'high' ? `${m.authority ? ' · ' : ''}High importance` : ''}{waiting.has(m._id) ? ' · ' : ''}{waiting.has(m._id) ? <a href="#/">Changes waiting for review</a> : null}
                      </span>
                    </th>
                    <td>{jurisdictionName(m.jurisdiction)}</td>
                    <td><StagePill stage={m.stage} deadline={m.commentDeadline} /></td>
                    <td style={{ whiteSpace: 'nowrap' }}>{fmtDate(m.updated, m.updatedPrecision)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="pa-empty">No policy matters match.</p>}
      </section>
    </div>
  );
}

export function StudioNews({ data, route }) {
  const today = data.today || todayISO();
  const p = route.params;
  const [f, set] = useFilters('/studio/news', p, ['q', 'place']);
  const r = readRange(p, 'studio-news', '90');
  const setRange = (next) => {
    keepRange('studio-news', next);
    window.history.replaceState(null, '', hrefFor('/studio/news', { ...f, range: next.range, from: next.range === 'custom' ? next.from : '', to: next.range === 'custom' ? next.to : '' }));
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  };
  const got = useRanged('news', rangeDates(r, today), data, '');
  const all = got.list || [];
  const places = placeOptions(all.map((n) => n.jurisdiction));
  const q = f.q.trim().toLowerCase();
  const list = all.filter((n) => (!f.place || n.jurisdiction === f.place) && (!q || `${n.title} ${n.publisher || ''}`.toLowerCase().includes(q)))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return (
    <div className="pa-stack">
      <PageHead kicker="Policy Atlas Studio" title="News" lead={got.list ? `${plural(all.length, 'story', 'stories')}, ${rangeLabel(r, today).toLowerCase()}. Open one to edit it or link it to its policy matters.` : 'Loading the stories…'}>
        <a className="pa-btn" href="#/studio/story/new">Add a news story</a>
      </PageHead>
      <Flash />
      <div className="pa-card pa-studio-filters">
        <label className="pa-field" style={{ flex: '1 1 240px' }}>Search<input className="pa-input" type="search" value={f.q} placeholder="Headline or source" onChange={(e) => set('q', e.target.value)} /></label>
        <label className="pa-field" style={{ minWidth: '220px' }}>Country or regional body<select className="pa-select" value={f.place} onChange={(e) => set('place', e.target.value)}><option value="">All</option>{places.map((c) => <option key={c} value={c}>{jurisdictionName(c)}</option>)}</select></label>
        <RangePicker value={r} onChange={setRange} today={today} max={today} />
      </div>
      {got.error ? <p className="pa-note pa-note-warn" style={{ margin: 0 }}>{got.error}</p> : null}
      <section className="pa-card" aria-label="News">
        {got.loading ? <p className="pa-empty" role="status">Loading…</p> : list.length ? (
          <div style={{ overflowX: 'auto' }}>
            <table className="pa-table">
              <thead><tr><th scope="col">Story</th><th scope="col">Where</th><th scope="col">Date</th></tr></thead>
              <tbody>
                {list.map((n) => (
                  <tr key={n._id}>
                    <th scope="row">
                      <a href={editHref('news', n._id)}>{n.title}</a>
                      <span className="pa-muted" style={{ display: 'block', fontWeight: 500, fontSize: '13px' }}>{n.publisher || 'No source given'}{(n.matters || []).length ? ` · on ${plural(n.matters.length, 'policy matter', 'policy matters')}` : ' · not linked to a policy matter'}</span>
                    </th>
                    <td>{jurisdictionName(n.jurisdiction)}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{fmtDate(n.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="pa-empty">No stories match.</p>}
      </section>
    </div>
  );
}

export function StudioEvents({ data, route }) {
  const today = data.today || todayISO();
  const [f, set] = useFilters('/studio/events', route.params, ['q', 'when']);
  const when = f.when || 'upcoming';
  const q = f.q.trim().toLowerCase();
  const isPast = (e) => (e.end || e.start || '') < today;
  const list = data.events
    .filter((e) => (when === 'past' ? isPast(e) : !isPast(e)) && (!q || `${e.title} ${e.organiser || ''} ${e.city || ''}`.toLowerCase().includes(q)))
    .sort((a, b) => (when === 'past' ? (b.start || '').localeCompare(a.start || '') : (a.start || '').localeCompare(b.start || '')));
  return (
    <div className="pa-stack">
      <PageHead kicker="Policy Atlas Studio" title="Events" lead="The events policymakers attend. Clients see those in their markets.">
        <a className="pa-btn" href="#/studio/event/new">Add an event</a>
      </PageHead>
      <Flash />
      <div className="pa-card pa-studio-filters">
        <label className="pa-field" style={{ flex: '1 1 240px' }}>Search<input className="pa-input" type="search" value={f.q} placeholder="Name, organiser or city" onChange={(e) => set('q', e.target.value)} /></label>
        <Seg options={[['upcoming', 'Coming up'], ['past', 'Past 12 months']]} value={when} onChange={(k) => set('when', k === 'upcoming' ? '' : k)} label="Which events" />
      </div>
      <section className="pa-card" aria-label="Events">
        {list.length ? (
          <div style={{ overflowX: 'auto' }}>
            <table className="pa-table">
              <thead><tr><th scope="col">Event</th><th scope="col">Where</th><th scope="col">When</th></tr></thead>
              <tbody>
                {list.map((e) => (
                  <tr key={e._id}>
                    <th scope="row">
                      <a href={editHref('event', e._id)}>{e.title}</a>
                      <span className="pa-muted" style={{ display: 'block', fontWeight: 500, fontSize: '13px' }}>{[e.organiser, e.format ? formatName(e.format) : ''].filter(Boolean).join(' · ')}</span>
                    </th>
                    <td>{[e.city, e.country ? jurisdictionName(e.country) : 'Online'].filter(Boolean).join(', ')}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{fmtDate(e.start)}{e.end && e.end !== e.start ? ` to ${fmtDate(e.end)}` : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="pa-empty">{when === 'past' ? 'No past events match.' : 'No events coming up match.'}</p>}
      </section>
    </div>
  );
}

export function StudioRequests({ data, route }) {
  const [f, set] = useFilters('/studio/requests', route.params, ['show', 'kind', 'client']);
  const show = f.show || 'open';
  const list = data.requests.filter((r) => (show === 'open' ? OPEN(r) : show === 'done' ? !OPEN(r) : true) && (!f.kind || r.kind === f.kind) && (!f.client || r.orgId === f.client));
  // the clients that have asked for something, for the Client filter (a client page links here with its own)
  const asked = [...new Map(data.requests.map((r) => [r.orgId, (data.orgs.find((o) => o.id === r.orgId) || {}).name || r.org || r.orgId])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const clientName = f.client ? (asked.find(([k]) => k === f.client) || [])[1] || (data.orgs.find((o) => o.id === f.client) || {}).name || '' : '';
  const fresh = data.requests.filter((r) => r.status === 'received').length;
  return (
    <div className="pa-stack">
      <PageHead kicker="Policy Atlas Studio" title="Requests" lead={`Every deep dive, policy response, question and plan upgrade clients have asked for${fresh ? `; ${plural(fresh, 'new one is', 'new ones are')} waiting for us` : ''}. Open one to update the client, upload what we wrote or, for an upgrade, follow the steps to switch their plan.`} />
      <div className="pa-card pa-studio-filters">
        <Seg options={[['open', 'Open'], ['done', 'Delivered or closed'], ['all', 'All']]} value={show} onChange={(k) => set('show', k === 'open' ? '' : k)} label="Which requests" />
        <label className="pa-field" style={{ minWidth: '200px' }}>Kind
          <select className="pa-select" value={f.kind} onChange={(e) => set('kind', e.target.value)}><option value="">All kinds</option>{REQUEST_KINDS.map(([k, t]) => <option key={k} value={k}>{k === 'upgrade' ? 'Plans and regions' : t}</option>)}</select>
        </label>
        <label className="pa-field" style={{ minWidth: '240px' }}>Client
          <select className="pa-select" value={f.client} onChange={(e) => set('client', e.target.value)}>
            <option value="">All clients</option>
            {f.client && !asked.some(([k]) => k === f.client) ? <option value={f.client}>{clientName || 'This client'}</option> : null}
            {asked.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
          </select>
        </label>
      </div>
      <section className="pa-card" aria-label="Requests">
        {list.length ? (
          <div style={{ overflowX: 'auto' }}>
            <table className="pa-table">
              <thead><tr><th scope="col">Request</th><th scope="col">Client</th><th scope="col">Where it stands</th><th scope="col">Asked</th></tr></thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r._id}>
                    <th scope="row">
                      <a href={`#/studio/request/${encodeURIComponent(r._id)}`}>{r.title}</a>
                      <span className="pa-muted" style={{ display: 'block', fontWeight: 500, fontSize: '13px' }}>{r.kind === 'upgrade' ? `${r.region ? 'New region' : 'Plan upgrade'} · ${upgradePlans(r, data.orgs).text}` : requestKindName(r.kind)}{r.price ? ` · ${r.price}` : ''}{r.lead ? ` · Lead: ${r.lead.name}` : ''}</span>
                    </th>
                    <td>{r.orgId ? <a href={`#/client/${encodeURIComponent(r.orgId)}`} style={{ fontWeight: 600 }}>{r.org || 'Client'}</a> : '·'}</td>
                    <td>{r.status === 'received' ? <strong>New</strong> : requestStatusName(r.status, r.kind, r.region)}<ContactDue r={r} /></td>
                    <td style={{ whiteSpace: 'nowrap' }}>{fmtDate(r.requestedAt)}<span className="pa-muted" style={{ display: 'block', fontSize: '13px' }}>{r.requestedBy || ''}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="pa-empty">{f.client ? `No ${show === 'open' ? 'open ' : ''}requests from ${clientName || 'this client'}${show === 'open' ? '. Choose All to see their earlier ones' : ''}.` : show === 'open' ? (f.kind ? 'No open requests of this kind.' : 'No open requests.') : 'No requests here.'}</p>}
      </section>
    </div>
  );
}
