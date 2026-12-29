// On the Team page: who stands in for the comms manager while they are away. The comms manager names someone, or an
// owner does, who can also choose someone else (netlify/lib/comms-standin.mjs).
import React, { useState } from 'react';
import { Dialog, Field, fmtDay } from './ui.jsx';
import { ROLES } from '../../lib/comms/roles.js';

export default function StandIns({ members, standIns, today, viewer, busy, change }) {
  const [open, setOpen] = useState(null);
  const managers = members.filter((m) => m.role === 'approver');
  const nameOf = (m) => m.name || m.email;
  return (
    <section className="pa-card" aria-labelledby="tm-away">
      <div className="pa-card-h"><h2 className="pa-h2" id="tm-away">When the comms manager is away</h2></div>
      <div className="pa-card-b cm-form">
        <p className="pa-hint" style={{ margin: 0 }}>The comms manager chooses who stands in for them, or an owner does. An owner can choose someone else at any time. While someone stands in, everything goes to them for the final approval, and they publish it.</p>
        <ul className="cm-leads">
          {managers.map((m) => {
            const s = standIns.find((x) => x.manager === m.email);
            const me = m.email === viewer.email;
            const may = me || viewer.can.people;
            return (
              <li key={m.email}>
                <p><strong>{nameOf(m)}{me ? ' (you)' : ''}</strong><span className="cm-sub">Comms manager{s?.now ? ', away' : ''}</span></p>
                <div>
                  {s ? <p><strong>{s.name}{s.person === viewer.email ? ' (you)' : ''} {s.now ? 'stands in' : 'will stand in'}</strong><span className="cm-sub">{s.now ? '' : `From ${fmtDay(s.from)}`}{s.until ? `${s.now ? 'Until' : ' until'} ${fmtDay(s.until)}` : s.now ? 'Until someone ends it' : ', until someone ends it'}</span></p>
                    : <p>{me ? 'You give the final approval.' : `${nameOf(m)} gives the final approval.`}<span className="cm-sub">Nobody is standing in.</span></p>}
                </div>
                <div className="cm-away-acts">
                  {may ? <button type="button" className={s ? 'pa-linkbtn' : 'pa-btn pa-btn-ghost'} disabled={busy} onClick={() => setOpen(m)}>{s ? 'Change' : 'Choose who stands in'}</button> : null}
                  {may && s ? <button type="button" className="pa-linkbtn" disabled={busy}
                    onClick={() => change({ manager: m.email, end: true }, s.now ? `${me ? 'You are' : `${nameOf(m)} is`} the comms manager again. ${s.person === viewer.email ? '' : `${s.name} has an email about it.`}` : `${s.name} will not stand in.`, 'standin')}>{s.now ? (me ? 'I am back' : 'End it now') : 'Cancel it'}</button> : null}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      {open ? <StandInDialog manager={open} me={open.email === viewer.email} current={standIns.find((x) => x.manager === open.email)} members={members} today={today} busy={busy} change={change} onClose={() => setOpen(null)} /> : null}
    </section>
  );
}

function StandInDialog({ manager, me, current, members, today, busy, change, onClose }) {
  const [f, setF] = useState({ person: current?.person || '', from: current?.from || today, until: current?.until || '' });
  const [error, setError] = useState('');
  const name = manager.name || manager.email;
  const p = members.find((m) => m.email === f.person);
  const save = async (ev) => {
    ev.preventDefault();
    setError('');
    const day = (d) => fmtDay(d);
    const ok = await change({ manager: manager.email, ...f }, `${p?.name || f.person} ${f.from <= today ? 'now stands in' : `will stand in from ${day(f.from)}`} for ${me ? 'you' : name}${f.until ? ` until ${day(f.until)}` : ''}, and has an email about it.`, 'standin', setError);
    if (ok) onClose();
  };
  return (
    <Dialog title={me ? 'Who stands in for you?' : `Who stands in for ${name}?`} onClose={onClose}>
      <form className="cm-form" onSubmit={save}>
        {error ? <p className="pa-note pa-note-warn" role="alert" style={{ margin: 0 }}>{error}</p> : null}
        <Field label="Person" hint="Anyone who can sign in to Comms. An owner can add someone first.">
          <select className="pa-input" required value={f.person} onChange={(ev) => setF({ ...f, person: ev.target.value })}>
            <option value="">Choose someone</option>
            {members.filter((m) => m.email !== manager.email).map((m) => <option key={m.email} value={m.email}>{m.name || m.email} ({ROLES[m.role].name.toLowerCase()})</option>)}
          </select>
        </Field>
        <div className="pa-grid2">
          <Field label="First day"><input type="date" className="pa-input" required min={current && current.from < today ? current.from : today} value={f.from} onChange={(ev) => setF({ ...f, from: ev.target.value })} /></Field>
          <Field label="Last day (optional)" hint="Leave it empty if you do not know yet."><input type="date" className="pa-input" min={f.from > today ? f.from : today} value={f.until} onChange={(ev) => setF({ ...f, until: ev.target.value })} /></Field>
        </div>
        <p className="pa-hint" style={{ margin: 0 }}>On those days {p ? (p.name || p.email).split(' ')[0] : 'they'} can do everything the comms manager can, except choose another stand-in. {me ? 'You' : name.split(' ')[0]} can end it at any time.</p>
        <div className="cm-dialog-acts">
          <button type="submit" className="pa-btn" disabled={busy || !f.person}>{busy ? 'Saving…' : current ? 'Save' : 'Choose and tell them'}</button>
          <button type="button" className="pa-btn pa-btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}
