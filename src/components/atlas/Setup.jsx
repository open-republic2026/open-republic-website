// Policy Atlas: the pieces a client uses to say what it does and what it tracks, shared by the set-up steps after
// sign-up (Onboarding.jsx) and the Settings page. Toch, 20 December 2026: the client says what its business is, the
// services it provides and the parts of DPI it covers, picks from broad topic lists ("as broad as possible"), and
// chooses its countries and the regional bodies it follows; it can always come back and add more. Later the same day:
// associations track no companies (not even their members), only what names the association itself, and the free
// plans cover one country with no regional bodies.
import React, { useMemo, useState } from 'react';
import {
  AREAS, TOPICS, SECTORS, DPI, BLOCS, SUBREGIONS, AFRICA, AFRICAN_COUNTRIES, areaName, suggestTopics, jurisdictionName,
} from '../../lib/atlas/taxonomy.js';
import { and } from './ui.jsx';

// ---- Small inputs ----
export function ChipChoice({ options, value, onChange, label, max }) {
  const on = new Set(value);
  const toggle = (k) => {
    const next = on.has(k) ? value.filter((x) => x !== k) : [...value, k];
    if (max && next.length > max) return;
    onChange(next);
  };
  return (
    <div className="pa-chips" role="group" aria-label={label}>
      {options.map(([k, t]) => <button key={k} type="button" className="pa-choice" aria-pressed={on.has(k)} onClick={() => toggle(k)}>{t}</button>)}
    </div>
  );
}

// Names typed one by one (Enter or comma adds one)
export function TagInput({ value, onChange, placeholder, label, id }) {
  const [text, setText] = useState('');
  const add = (raw) => {
    const parts = raw.split(',').map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
    if (!parts.length) return;
    const have = new Set(value.map((v) => v.toLowerCase()));
    onChange([...value, ...parts.filter((p) => !have.has(p.toLowerCase()))].slice(0, 40));
    setText('');
  };
  return (
    <div className="pa-tags">
      {value.map((v) => (
        <span key={v} className="pa-tagitem">{v}<button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((x) => x !== v))}>×</button></span>
      ))}
      <input id={id} className="pa-tags-in" value={text} placeholder={value.length ? '' : placeholder} aria-label={label}
        onChange={(e) => (e.target.value.endsWith(',') ? add(e.target.value) : setText(e.target.value))}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(text); } else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1)); }}
        onBlur={() => add(text)} />
    </div>
  );
}

// ---- 1. The organisation ----
export function OrgFields({ v, set, association }) {
  return (
    <div className="pa-form">
      <label className="pa-field" htmlFor="pa-about">{association ? 'What your association does, and whom it represents' : 'What your company does, and the services it provides'}
        <textarea id="pa-about" className="pa-textarea" style={{ minHeight: '96px' }} maxLength={1500} value={v.about} onChange={(e) => set({ about: e.target.value })}
          placeholder={association ? 'For example: the national association of payment service providers, with 40 members across banks, fintechs and mobile money.' : 'For example: we run card acquiring and online payments for merchants in East Africa, and a mobile wallet in Kenya.'} />
      </label>
      <div className="pa-field">{association ? 'Whom your members include' : 'What your company is'}
        <span className="pa-hint">Choose all that apply. Policy Atlas flags matters that affect {association ? 'your members' : 'companies like yours'}.</span>
        <ChipChoice options={SECTORS} value={v.sectors} onChange={(sectors) => set({ sectors })} label={association ? 'Whom your members include' : 'What your company is'} />
      </div>
      <div className="pa-field">Which parts of digital public infrastructure {association ? 'your members work in' : 'you work in'}
        <span className="pa-hint">Payments, digital identity, data exchange and the open economy, and e-government services.</span>
        <ChipChoice options={DPI.map(([k, t]) => [k, t])} value={v.dpi} onChange={(dpi) => set({ dpi })} label="Parts of DPI" />
      </div>
      <div className="pa-field">{association ? 'Your association\'s names' : 'Your company\'s names and brands'}
        <span className="pa-hint">Matters and news that name {association ? 'your association' : 'you'} are flagged as aimed at you, apart from those that affect everyone.</span>
        <TagInput value={v.names} onChange={(names) => set({ names })} placeholder="Type a name and press Enter" label="Names" />
      </div>
      {association ? null : (
        <div className="pa-field">Companies to watch
          <span className="pa-hint">Competitors, partners or providers. Matters and news that name them are flagged, for example a decision aimed at Visa and Mastercard.</span>
          <TagInput value={v.watch} onChange={(watch) => set({ watch })} placeholder="Type a name and press Enter" label="Companies to watch" />
        </div>
      )}
    </div>
  );
}

// ---- 2. Topics ----
export function TopicPicker({ v, set }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(() => new Set(v.topics.map((t) => TOPICS.find((x) => x[0] === t)?.[2]).filter(Boolean)));
  const on = new Set(v.topics);
  const suggested = useMemo(() => suggestTopics({ sectors: v.sectors, dpi: v.dpi }).filter((t) => !on.has(t)), [v.sectors, v.dpi, v.topics]); // eslint-disable-line react-hooks/exhaustive-deps
  // the areas the client's parts of DPI open first, then the rest
  const first = new Set(v.dpi.flatMap((k) => DPI.find((d) => d[0] === k)?.[2] || []));
  const areas = [...AREAS].sort((a, b) => first.has(b[0]) - first.has(a[0]));
  const query = q.trim().toLowerCase();
  const toggle = (k) => set({ topics: on.has(k) ? v.topics.filter((x) => x !== k) : [...v.topics, k] });
  const setArea = (area, all) => {
    const keys = TOPICS.filter((t) => t[2] === area).map((t) => t[0]);
    set({ topics: all ? [...new Set([...v.topics, ...keys])] : v.topics.filter((t) => !keys.includes(t)) });
  };
  const flip = (area) => setOpen((s) => { const n = new Set(s); n.has(area) ? n.delete(area) : n.add(area); return n; });
  return (
    <div className="pa-form">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 20px', alignItems: 'end', justifyContent: 'space-between' }}>
        <label className="pa-field" style={{ flex: '1 1 260px', maxWidth: '420px' }}>Find a topic
          <input className="pa-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="For example QR codes, stablecoins, eKYC" />
        </label>
        <p className="pa-chip" style={{ margin: 0, padding: '8px 12px', fontSize: '14px' }} aria-live="polite">{v.topics.length} of {TOPICS.length} topics chosen</p>
      </div>
      {suggested.length ? (
        <div className="pa-note" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <span><strong>Suggested for {v.sectors.length || v.dpi.length ? 'organisations like yours' : 'you'}:</strong> {suggested.slice(0, 8).map((t) => TOPICS.find((x) => x[0] === t)?.[1]).join(', ')}{suggested.length > 8 ? ` and ${suggested.length - 8} more` : ''}.</span>
          <button type="button" className="pa-btn pa-btn-ghost" style={{ alignSelf: 'flex-start', minHeight: '40px' }} onClick={() => set({ topics: [...new Set([...v.topics, ...suggested])] })}>Add the suggestions</button>
        </div>
      ) : null}
      <div className="pa-areas">
        {areas.map(([area, name]) => {
          const topics = TOPICS.filter((t) => t[2] === area && (!query || t[1].toLowerCase().includes(query) || name.toLowerCase().includes(query)));
          if (!topics.length) return null;
          const n = TOPICS.filter((t) => t[2] === area && on.has(t[0])).length;
          const total = TOPICS.filter((t) => t[2] === area).length;
          const expanded = query || open.has(area);
          return (
            <section key={area} className="pa-area" data-on={n ? '' : undefined}>
              <div className="pa-area-h">
                <button type="button" className="pa-area-t" aria-expanded={!!expanded} onClick={() => flip(area)}>
                  <span>{name}</span><span className="pa-area-n">{n ? `${n} of ${total}` : `${total} topics`}</span>
                </button>
                <button type="button" className="pa-linkbtn" style={{ color: '#137BB0', fontSize: '13.5px' }} onClick={() => setArea(area, n < total)}>{n < total ? 'Choose all' : 'Clear'}</button>
              </div>
              {expanded ? (
                <div className="pa-chips" style={{ padding: '4px 16px 16px' }}>
                  {topics.map(([k, t]) => <button key={k} type="button" className="pa-choice" aria-pressed={on.has(k)} onClick={() => toggle(k)}>{t}</button>)}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}

// ---- 3. Countries and regional bodies ----
// The countries a client may pick: any African country up to its plan's number, or any in the subregions the team set
export function countryRule(org) {
  if (org.countryLimit === 'subregion' && org.subregions.length) {
    const allowed = org.subregions.flatMap((k) => SUBREGIONS.find((s) => s[0] === k)?.[2] || []);
    return { allowed, limit: allowed.length };
  }
  return { allowed: AFRICA, limit: Number(org.countryLimit) || 1 };
}

// Regional bodies that overlap: shown beside each so the client can decide (Toch: "EAC... overlap with COMESA")
function overlapNote(code, countries) {
  if (code === 'AFRICA') return '';
  const b = BLOCS.find((x) => x[0] === code);
  const mine = countries.filter((c) => b[2].includes(c));
  const parts = BLOCS.filter((x) => x[0] !== code && x[0] !== 'AFRICA')
    .map((o) => [o[0], mine.filter((c) => o[2].includes(c))])
    .filter(([, cs]) => cs.length);
  if (!parts.length) return '';
  if (mine.length === 1) return `${jurisdictionName(mine[0])} is also in ${and(parts.map((p) => p[0]))}.`;
  return 'Of your countries, ' + parts.map(([o, cs], i) => `${and(cs.map(jurisdictionName))} ${i ? 'in' : cs.length === 1 ? 'is also in' : 'are also in'} ${o}`).join('; ') + '.';
}

export function MarketPicker({ org, v, set }) {
  const { allowed, limit } = countryRule(org);
  const one = limit === 1;
  const byRegion = SUBREGIONS.map(([k, name, codes]) => [k, name, AFRICAN_COUNTRIES.filter(([c]) => codes.includes(c) && allowed.includes(c))]).filter(([, , cs]) => cs.length);
  const withBlocs = org.rules?.blocs !== false; // the free plans cover one country and no regional bodies
  const possible = withBlocs ? BLOCS.filter(([, , members]) => members.some((c) => v.countries.includes(c))) : [];
  const chooseCountries = (countries) => {
    if (!withBlocs) return set({ countries, blocs: [] });
    // keep the regional bodies still possible; tick the new ones by default
    const before = new Set(BLOCS.filter(([, , m]) => m.some((c) => v.countries.includes(c))).map(([k]) => k));
    const now = BLOCS.filter(([, , m]) => m.some((c) => countries.includes(c))).map(([k]) => k);
    set({ countries, blocs: now.filter((k) => v.blocs.includes(k) || !before.has(k)) });
  };
  const toggle = (c) => {
    if (one) return chooseCountries([c]);
    if (v.countries.includes(c)) return chooseCountries(v.countries.filter((x) => x !== c));
    if (v.countries.length >= limit) return;
    chooseCountries([...v.countries, c]);
  };
  return (
    <div className="pa-form">
      <div className="pa-field">{one ? 'Your country' : `Your countries (up to ${limit})`}
        <span className="pa-hint">{one
          ? (org.association ? 'Your plan covers one country: the one your association works in. If your members work across several, write to us.' : 'Your plan covers one country. Policy Advisory covers every country in a subregion and its regional bodies.')
          : `Your plan covers ${org.subregions.map((k) => SUBREGIONS.find((s) => s[0] === k)?.[1]).filter(Boolean).join(' and ') || 'these countries'}. Choose the ones you follow: ${v.countries.length} of ${limit} chosen.`}</span>
        <div className="pa-regions">
          {byRegion.map(([k, name, cs]) => (
            <fieldset key={k} className="pa-region">
              <legend>{name}</legend>
              <div className="pa-chips">
                {cs.map(([c, n]) => <button key={c} type="button" className="pa-choice" aria-pressed={v.countries.includes(c)} disabled={!one && !v.countries.includes(c) && v.countries.length >= limit} onClick={() => toggle(c)}>{n}</button>)}
              </div>
            </fieldset>
          ))}
        </div>
      </div>
      {withBlocs ? null : (
        <p className="pa-note" style={{ margin: 0 }}>{org.association
          ? 'Regional bodies, such as the EAC, COMESA or ECOWAS, come with the Association Policy Desk annual retainer.'
          : 'Regional bodies, such as the EAC, COMESA or ECOWAS, come with Policy Advisory, which also covers every country in your subregion.'}</p>
      )}
      {withBlocs ? <div className="pa-field">Regional bodies
        <span className="pa-hint">{v.countries.length ? 'The regional bodies your countries belong to. Their rules, payment systems and competition authorities can apply across borders. Untick any you do not need.' : 'Choose a country first.'}</span>
        {possible.length ? (
          <ul className="pa-blocs">
            {possible.map(([code, name, , about]) => {
              const note = overlapNote(code, v.countries);
              const checked = v.blocs.includes(code);
              return (
                <li key={code}>
                  <label className="pa-bloc" data-on={checked ? '' : undefined}>
                    <input type="checkbox" checked={checked} onChange={() => set({ blocs: checked ? v.blocs.filter((b) => b !== code) : [...v.blocs, code] })} />
                    <span><strong>{name}</strong><span className="pa-hint" style={{ display: 'block' }}>{about}{note ? ' ' + note : ''}</span></span>
                  </label>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div> : null}
    </div>
  );
}

// The values the editors work on, from what the portal knows about the organisation
export const choicesOf = (org) => ({
  about: org.about || '', sectors: org.sectors || [], dpi: org.dpi || [], names: org.names?.length ? org.names : [org.name],
  watch: org.association ? [] : org.watch || [], topics: org.topics || [], countries: org.countries || [], blocs: org.blocs || [],
});
