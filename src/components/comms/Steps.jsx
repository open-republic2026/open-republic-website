// The two approvals (src/lib/comms/steps.js) as the pages show them: the practice lead, then the comms manager, who
// publishes. One card, one set of words and one pair of dialogs for newsletters and everything else.
import React from 'react';
import { Avatar, fmtDay } from './ui.jsx';
import { NoteDialog } from './Item.jsx';
import { leadStepText, finalStepText, listWith, withRole, untilText } from '../../lib/comms/steps.js';

const first = (name) => String(name || '').split(' ')[0];
const meFirst = (people) => people.map((p) => (p.you ? 'you' : p.name)).sort((p, q) => (q === 'you') - (p === 'you'));
export const askedNames = (ap, word = 'or') => listWith(meFirst(ap.asked), word);

// "Waiting for Judith Mwangoe to approve it", "Judith Mwangoe approved it. Waiting for you to give the final approval"
export function waitingText(ap) {
  if (ap.nobody) return 'Nobody can give it the final approval yet.';
  if (ap.stage === 'lead') return `Waiting for ${askedNames(ap)} to approve it.${ap.both ? '' : ` Then it goes to ${listWith(meFirst(ap.final), 'or')} for the final approval.`}`;
  return `${ap.leadDone ? `${ap.leadDone.you ? 'You' : ap.leadDone.name} approved it${ap.leadDone.at ? ` on ${fmtDay(ap.leadDone.at)}` : ''}. ` : ''}Waiting for ${askedNames(ap)} to give the final approval.`;
}
// The button: the lead approves; the comms manager approves and publishes; someone stepping in says whom they go without
export function approveLabel(ap) {
  if (!ap.publishes) return 'Approve';
  if (!ap.skips.length) return 'Approve and publish';
  return ap.skips.length > 1 ? 'Publish without waiting' : `Publish without ${ap.skips[0].standsIn ? first(ap.skips[0].name) : `the ${ap.skips[0].role === 'practice lead' ? 'lead' : 'comms manager'}`}`;
}

// Who approves it, step by step. item: a piece or a newsletter issue; onLead: opens "Who leads this issue?"
export function ApprovalCard({ item, onLead, children }) {
  const ap = item.approval;
  const l = ap.lead;
  const waiting = item.state === 'review';
  const out = !['writing', 'review', 'changes', 'aside'].includes(item.state);
  const hasLead = l && l.access && !l.author;
  const at = { lead: ap.leadDone ? 'done' : !hasLead ? 'none' : waiting && ap.stage === 'lead' ? 'now' : 'next', final: waiting && ap.stage === 'final' ? 'now' : 'next' };
  return (
    <section className="pa-card cm-lead" aria-labelledby="cm-ap">
      <div className="pa-card-h"><h2 className="pa-h2" id="cm-ap">{out && !ap.newsletter ? 'Who approves a change' : 'Who approves it'}</h2>{onLead ? <button type="button" className="pa-linkbtn" onClick={onLead}>Change the lead</button> : null}</div>
      <div className="pa-card-b">
        <ol className="cm-steps">
          <Step n="1" at={at.lead} title="Practice lead" person={l} text={leadStepText(ap)} done={ap.leadDone?.at ? `Approved ${fmtDay(ap.leadDone.at)}` : 'Approved'} />
          <Step n="2" at={at.final} title={ap.final[0]?.role === 'owner' ? 'Owner' : 'Comms manager'} people={ap.final} text={finalStepText(ap)} />
        </ol>
        {children}
      </div>
    </section>
  );
}
const AT = { now: 'It is here now', none: 'Not needed' };
function Step({ n, at, title, person, people = [], text, done }) {
  const name = person ? person.name : listWith(people.map((p) => p.name), 'or');
  const you = person ? person.you : people.some((p) => p.you);
  return (
    <li data-at={at} aria-current={at === 'now' ? 'step' : undefined}>
      <span className="cm-step-n" aria-hidden="true">{at === 'done' ? '✓' : n}</span>
      <div>
        <p className="cm-step-k">{title}{at === 'done' || AT[at] ? <span>{at === 'done' ? done : AT[at]}</span> : null}</p>
        {name ? <p className="cm-step-p">{person ? <Avatar person={person} size={32} /> : null}<strong>{name}{you ? ' (you)' : ''}</strong></p> : null}
        {text ? <p className="pa-hint">{text}</p> : null}
      </div>
    </li>
  );
}

// The lead's approval: nothing is published yet, and the comms manager can be told something
export function PassDialog({ ap, what, onClose, onDone }) {
  const to = listWith(ap.final.map((p) => p.name), 'or');
  return <NoteDialog title="Approve it" button={`Approve and send to ${ap.final.length === 1 && ap.final[0].role === 'comms manager' && !ap.final[0].standsIn ? 'the comms manager' : to}`} label={`A note for ${to} (optional)`}
    lead={`It goes to ${to} for the final approval, with an email. ${what} until then.`} onClose={onClose} onDone={onDone} />;
}

// Going ahead without someone who normally approves it: said once, on purpose
export function SkipTick({ skips, checked, onChange }) {
  if (!skips.length) return null;
  const names = listWith(skips.map(withRole), 'and');
  const manager = skips.find((p) => p.role === 'comms manager');
  return (
    <label className="cm-tick cm-tick-top"><input type="checkbox" required checked={checked} onChange={(ev) => onChange(ev.target.checked)} />
      <span>Go ahead without {names}<span className="cm-sub">Only when {skips.length > 1 ? 'they are' : `${first(skips[0].name)} is`} away: {skips.length > 1 ? 'they have' : `${first(skips[0].name)} has`} not approved it, and will get an email that it went out.{manager ? ' If it is for longer, choose who stands in on the Team page.' : ''}</span></span></label>
  );
}

// How anything goes out, for the Team page
// managers: the comms managers who are here and whoever stands in for one ({ name, standsIn, until }); owners: names
export function HowItGoesOut({ managers, owners }) {
  const covers = managers.find((m) => m.standsIn);
  return (
    <ol className="cm-how">
      <li><b aria-hidden="true">1</b><p><strong>Someone writes it</strong><span>A blog, a report, news or anything else. The weekly newsletters are prepared for you.</span></p></li>
      <li><b aria-hidden="true">2</b><p><strong>The practice lead approves it</strong><span>Or changes it, or asks for changes.</span></p></li>
      <li><b aria-hidden="true">3</b><p><strong>The comms manager approves and publishes it</strong><span>{covers ? `${covers.name} stands in for ${covers.standsIn}${untilText(covers.until)} and sees everything before it goes out.` : managers.length ? `${listWith(managers.map((m) => m.name), 'or')} sees everything before it goes out.` : `There is no comms manager yet, so ${listWith(owners, 'or')} does this.`}</span></p></li>
    </ol>
  );
}
