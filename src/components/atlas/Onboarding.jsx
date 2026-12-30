// Policy Atlas: the set-up steps a new client goes through after confirming their email, with no one at Open Republic
// involved (Toch, 20 December 2026). Each step saves as it goes, so a client can stop and come back. When they finish,
// Policy Atlas opens on everything tracked in their markets since January 2022 (with where each matter stands), the
// news as it comes in and the events policymakers attend, with flags for what could matter to them.
import React, { useState } from 'react';
import { topicName, jurisdictionName, sectorName, planName } from '../../lib/atlas/taxonomy.js';
import { api, and, RECORD_SINCE } from './ui.jsx';
import { TrackedNote } from './Record.jsx';
import { OrgFields, TopicPicker, MarketPicker, choicesOf, countryRule } from './Setup.jsx';

const STEPS = ['Your organisation', 'Topics', 'Countries and regional bodies', 'Review'];

export default function Onboarding({ data, as, onDone }) {
  const org = data.org;
  const [step, setStep] = useState(0);
  const [v, setV] = useState(() => {
    const c = choicesOf(org);
    // a free plan with one country: nothing chosen yet
    return c;
  });
  const [state, setState] = useState({ saving: false, error: '' });
  const set = (patch) => setV((x) => ({ ...x, ...patch }));
  const { limit } = countryRule(org);

  const save = async (body, next) => {
    setState({ saving: true, error: '' });
    const r = await api('setup', { method: 'POST', as, body });
    if (!r.ok) return setState({ saving: false, error: r.data.error || 'That did not save. Please try again.' });
    setState({ saving: false, error: '' });
    if (next === 'done') return onDone();
    setStep(next);
    window.scrollTo(0, 0);
  };
  const forStep = [
    () => ({ about: v.about, sectors: v.sectors, dpi: v.dpi, names: v.names, ...(org.association ? {} : { watch: v.watch }) }),
    () => ({ topics: v.topics }),
    () => ({ countries: v.countries, blocs: v.blocs }),
    () => ({ finish: true }),
  ];
  const canGo = [true, v.topics.length > 0, v.countries.length > 0, true][step];
  const why = ['', 'Choose at least one topic.', 'Choose a country.', ''][step];

  return (
    <div className="pa-stack" style={{ maxWidth: '980px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <p className="pa-kicker">Set up Policy Atlas · {planName(org.plan)}</p>
        <h1 className="pa-h1">{step === 0 ? `Welcome, ${org.name}` : STEPS[step]}</h1>
        <p className="pa-lead">{[
          'Tell us what you do, and Policy Atlas will follow the policy that could affect you. It takes a few minutes, and you can change any of it later in Settings.',
          'Choose the topics you follow. The list is broad on purpose: pick as many as you like, and add more whenever you need to.',
          org.rules?.blocs === false ? 'Choose the country you follow.' : `Choose ${limit === 1 ? 'the country' : 'the countries'} you follow, and the regional bodies whose rules reach ${limit === 1 ? 'it' : 'them'}.`,
          'Check your choices. When you finish, Policy Atlas starts tracking for you straight away.',
        ][step]}</p>
      </div>
      <ol className="pa-wizard" aria-label="Steps">
        {STEPS.map((t, i) => <li key={t} data-done={i < step ? '' : undefined} aria-current={i === step ? 'step' : undefined}>{i < step ? <button type="button" className="pa-linkbtn" onClick={() => setStep(i)}>{t}</button> : t}</li>)}
      </ol>
      <section className="pa-card pa-card-b" style={{ padding: 'clamp(18px,2.4vw,28px)' }}>
        {step === 0 ? <OrgFields v={v} set={set} association={org.association} /> : null}
        {step === 1 ? <TopicPicker v={v} set={set} /> : null}
        {step === 2 ? <div className="pa-form"><MarketPicker org={org} v={v} set={set} /><TrackedNote codes={v.countries} limit={org.matterLimit} /></div> : null}
        {step === 3 ? (
          <div className="pa-form">
            <dl className="pa-review">
              <dt>{org.association ? 'Your members include' : 'Your company is'}</dt><dd>{v.sectors.length ? and(v.sectors.map(sectorName)) : 'Not said'}</dd>
              <dt>Names flagged as aimed at you</dt><dd>{v.names.length ? v.names.join(', ') : 'None'}</dd>
              {org.association ? null : <><dt>Companies you watch</dt><dd>{v.watch.length ? v.watch.join(', ') : 'None'}</dd></>}
              <dt>Topics · {v.topics.length}</dt><dd>{v.topics.slice(0, 10).map(topicName).join(', ')}{v.topics.length > 10 ? ` and ${v.topics.length - 10} more` : ''}</dd>
              <dt>{v.countries.length === 1 ? 'Country' : 'Countries'}</dt><dd>{and(v.countries.map(jurisdictionName))}</dd>
              {org.rules?.blocs === false ? null : <><dt>Regional bodies</dt><dd>{v.blocs.length ? and(v.blocs.map(jurisdictionName)) : 'None'}</dd></>}
            </dl>
            <div className="pa-note">
              <strong>What happens next.</strong> Policy Atlas brings together every policy matter in your markets since {RECORD_SINCE}, with where each stands today. It follows the news as it comes in and the events policymakers attend. It flags what could matter to you, and keeps what is aimed at you by name apart from what affects everyone. Where we are still adding a market, you will see it marked, and its matters appear as they are added.
            </div>
          </div>
        ) : null}
      </section>
      {state.error ? <p className="pa-note pa-note-warn" role="alert">{state.error}</p> : null}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
        <button type="button" className="pa-btn" disabled={state.saving || !canGo} onClick={() => save(forStep[step](), step === 3 ? 'done' : step + 1)}>
          {state.saving ? 'Saving…' : step === 3 ? 'Finish and open Policy Atlas' : 'Save and continue'}
        </button>
        {step > 0 ? <button type="button" className="pa-btn pa-btn-ghost" disabled={state.saving} onClick={() => setStep(step - 1)}>Back</button> : null}
        {!canGo && why ? <span className="pa-muted" style={{ fontSize: '14px' }}>{why}</span> : null}
      </div>
    </div>
  );
}
