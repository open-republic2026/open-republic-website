// Who leads each practice and who has access to Comms. Everyone can see both; owners choose the leads (from the
// Open Republic team on the website), add people (they get an email with a sign-in link that works for 7 days),
// change roles and take people off. Owners named in Netlify (COMMS_OWNERS) are always owners. A practice's lead
// approves what is written for it first and leads its newsletter, where it has one; the comms manager publishes it.
import React, { useCallback, useEffect, useState } from 'react';
import { api, fmtDay, Dialog, Field, Avatar } from './ui.jsx';
import { HowItGoesOut } from './Steps.jsx';
import StandIns from './StandIns.jsx';
import { ROLES, ROLE_ORDER, LEAD_NOTE } from '../../lib/comms/roles.js';

export default function Team({ viewer, onChanged }) {
  const [members, setMembers] = useState(null);
  const [leads, setLeads] = useState(null);
  const [people, setPeople] = useState([]);
  const [cover, setCover] = useState({ standIns: [], today: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ name: '', email: '', role: 'writer' });
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(null);
  const owner = viewer.can.people;

  const load = useCallback(async () => {
    const r = await api('team');
    if (r.ok) { setMembers(r.data.members); setLeads(r.data.practices || []); setPeople(r.data.people || []); setCover({ standIns: r.data.standIns || [], today: r.data.today }); } else setError(r.data.error || 'The team could not be loaded.');
  }, []);
  useEffect(() => { load(); }, [load]);

  // onError: where a dialog shows what went wrong, in place of the top of the page
  const change = async (body, done, path = 'team', onError = setError) => {
    setBusy(true); setError(''); setNotice('');
    const r = await api(path, { method: 'POST', body });
    setBusy(false);
    if (!r.ok) { onError(r.data.error || 'That did not work.'); return false; }
    await load();
    onChanged();
    setNotice(typeof done === 'function' ? done(r.data) : done);
    return true;
  };

  // colleagues on the website who cannot sign in yet: choosing one fills in the email on their profile
  const without = people.filter((p) => p.email && !(members || []).some((m) => m.email === p.email));
  const pickName = (name) => {
    const p = without.find((q) => q.name === name);
    const filled = people.some((q) => q.email && q.email === form.email);
    setForm({ ...form, name, email: p ? p.email : filled ? '' : form.email });
  };

  const add = async (ev) => {
    ev.preventDefault();
    const ok = await change({ op: 'add', ...form }, (d) => (d.invited === false
      ? `${form.email} can now sign in, but the invitation email did not go. Ask them to go to the Comms page and enter their email.`
      : `${form.email} has been added and has an email with a link to sign in (it works for 7 days).`));
    if (ok) setForm({ name: '', email: '', role: form.role });
  };

  return (
    <div className="pa-stack">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '860px' }}>
        <h1 className="pa-h1">Team</h1>
        <p className="pa-lead">Who leads each practice, who can sign in, and what each person can do. People sign in with a link sent to their email. There are no passwords.</p>
      </div>
      {error ? <p className="pa-note pa-note-warn" role="alert">{error}</p> : null}
      {notice ? <p className="pa-note" role="status">{notice}</p> : null}

      {owner && members && !members.some((m) => m.role === 'approver') ? (
        <p className="pa-note pa-note-warn"><strong>There is no comms manager yet.</strong> Everything needs the comms manager's final approval before it goes out. Until you add one below, the owners give it. What an owner writes needs its practice lead to approve it first, so it waits when there is no lead who can.</p>
      ) : null}

      {members ? (
        <section className="pa-card" aria-labelledby="tm-how">
          <div className="pa-card-h"><h2 className="pa-h2" id="tm-how">How something goes out</h2></div>
          <div className="pa-card-b"><HowItGoesOut managers={members.filter((m) => (m.role === 'approver' && !m.away) || m.standsInFor).map((m) => ({ name: m.name || m.email, standsIn: m.standsInFor?.name, until: m.standsInFor?.until }))} owners={members.filter((m) => m.role === 'owner').map((m) => m.name || m.email)} /></div>
        </section>
      ) : null}

      {members?.some((m) => m.role === 'approver') ? <StandIns {...cover} members={members} viewer={viewer} busy={busy} change={change} /> : null}

      <section className="pa-card" aria-labelledby="tm-leads">
        <div className="pa-card-h"><h2 className="pa-h2" id="tm-leads">Practice leads</h2></div>
        <div className="pa-card-b cm-form">
          <p className="pa-hint" style={{ margin: 0 }}>The lead of a practice is the first to approve the blogs, reports and news written for it, and its newsletter goes out from them. When the lead wrote it or cannot sign in, it goes straight to the comms manager. To hand one newsletter issue to someone else, open it and change its lead.</p>
          {!leads ? <p className="pa-empty" role="status">Loading…</p> : (
            <ul className="cm-leads">
              {leads.map((l) => (
                <li key={l.practice}>
                  <p><strong>{l.name}</strong><span className="cm-sub">{l.newsletter ? `Newsletter: ${l.newsletter.name}, ${l.newsletter.day}s` : 'No newsletter'}</span></p>
                  <div className="cm-leads-p">
                    <Avatar person={l.person || { name: '?' }} size={40} />
                    {owner ? (
                      <select className="pa-input cm-role" aria-label={`Lead of ${l.name}`} value={l.person?.id || ''} disabled={busy}
                        onChange={(ev) => { const p = people.find((x) => x.id === ev.target.value); change({ practice: l.practice, person: ev.target.value }, p ? `${p.name} now leads ${l.name}${!l.newsletter ? '' : l.newsletter.name === l.name ? ' and its newsletter' : ` and ${l.newsletter.name}`}.` : `${l.name} has no lead now: what is written for it goes straight to the comms manager.`, 'leads'); }}>
                        <option value="">No lead</option>
                        {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    ) : <strong>{l.person ? l.person.name : 'No lead'}</strong>}
                  </div>
                  <div>
                    {l.person ? <p>{l.person.title}<span className="cm-sub">{l.access ? `Signs in as ${l.access.toLowerCase()}` : 'Cannot sign in to Comms yet'}</span></p> : <p className="cm-sub">What is written for it goes straight to the comms manager.</p>}
                    {l.person && !l.access && owner ? (
                      <button type="button" className="pa-linkbtn" disabled={busy}
                        onClick={() => change({ op: 'add', email: l.person.email, name: l.person.name, role: 'editor' }, (d) => (d.invited === false ? `${l.person.name} can now sign in, but the invitation email did not go.` : `${l.person.name} can now sign in (as editor) and has an email with a link at ${l.person.email}.`))}>
                        Give {l.person.name.split(' ')[0]} access
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="pa-card" aria-labelledby="tm-h">
        <div className="pa-card-h"><h2 className="pa-h2" id="tm-h">People with access{members ? ` (${members.length})` : ''}</h2></div>
        {!members ? <p className="pa-empty" role="status">Loading…</p> : (
          <div className="cm-table-wrap">
            <table className="cm-table">
              <thead><tr><th scope="col">Name</th><th scope="col">Role</th><th scope="col">Added</th><th scope="col">Last signed in</th>{owner ? <th scope="col"><span className="pa-sr">Remove</span></th> : null}</tr></thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.email}>
                    <td><strong>{m.name || m.email}</strong>{m.name ? <span className="cm-sub">{m.email}</span> : null}{m.email === viewer.email ? <span className="cm-sub">You</span> : null}{m.away ? <span className="cm-sub">Away: {m.away.name} stands in</span> : null}{m.standsInFor ? <span className="cm-sub">Stands in for {m.standsInFor.name} as comms manager</span> : null}</td>
                    <td>
                      {owner && !m.fixed && m.email !== viewer.email ? (
                        <select className="pa-input cm-role" aria-label={`Role for ${m.name || m.email}`} value={m.role} disabled={busy}
                          onChange={(ev) => change({ op: 'role', email: m.email, role: ev.target.value }, `${m.name || m.email} is now ${ROLES[ev.target.value].name.toLowerCase()}.${ev.target.value === 'approver' ? '' : cover.standIns.filter((x) => x.manager === m.email).map((x) => ` ${x.name} no longer stands in for them.`).join('')}`)}>
                          {ROLE_ORDER.map((k) => <option key={k} value={k}>{ROLES[k].name}</option>)}
                        </select>
                      ) : <span>{m.roleName}{m.fixed ? <span className="cm-sub">Always an owner</span> : null}</span>}
                    </td>
                    <td data-l="Added">{m.addedAt ? fmtDay(m.addedAt) : '·'}{m.addedBy && m.addedBy !== 'COMMS_OWNERS' ? <span className="cm-sub"> by {members.find((x) => x.email === m.addedBy)?.name || m.addedBy}</span> : null}</td>
                    <td data-l="Last signed in:">{m.lastSignIn ? fmtDay(m.lastSignIn) : 'Not yet'}</td>
                    {owner ? (
                      <td>{!m.fixed && m.email !== viewer.email ? (
                        <button type="button" className="pa-linkbtn cm-del" disabled={busy}
                          onClick={() => setRemoving(m)}>Remove</button>
                      ) : null}</td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {owner ? (
        <section className="pa-card" aria-labelledby="tm-add">
          <div className="pa-card-h"><h2 className="pa-h2" id="tm-add">Add someone</h2></div>
          <form className="pa-card-b cm-form" onSubmit={add}>
            <div className="pa-grid2">
              <Field label="Name" hint="Choose a colleague from the website, and the email fills itself in, or type a new name.">
                <input className="pa-input" list="tm-people" value={form.name} autoComplete="off" onChange={(ev) => pickName(ev.target.value)} />
              </Field>
              <datalist id="tm-people">{without.map((p) => <option key={p.id} value={p.name}>{p.title}</option>)}</datalist>
              <Field label="Email" hint="The invitation goes here. Comms uses the same email to know what they wrote."><input className="pa-input" type="email" required value={form.email} onChange={(ev) => setForm({ ...form, email: ev.target.value })} autoComplete="off" /></Field>
            </div>
            <fieldset className="cm-roles">
              <legend className="cm-label">Role</legend>
              <p className="pa-hint" style={{ margin: '0 0 2px' }}>Each role can do what the ones above it can. {LEAD_NOTE}</p>
              {ROLE_ORDER.map((k) => (
                <label key={k} className="cm-roleopt">
                  <input type="radio" name="role" value={k} checked={form.role === k} onChange={() => setForm({ ...form, role: k })} />
                  <span><strong>{ROLES[k].name}.</strong> {ROLES[k].what}</span>
                </label>
              ))}
            </fieldset>
            <div><button type="submit" className="pa-btn" disabled={busy || !form.email}>{busy ? 'Adding…' : 'Add and send the invitation'}</button></div>
          </form>
        </section>
      ) : (
        <section className="pa-card"><div className="pa-card-b"><p className="pa-hint">Your role is {viewer.roleName.toLowerCase()}. An owner adds people and changes roles. {LEAD_NOTE}</p>
          <ul className="cm-rolelist">{ROLE_ORDER.map((k) => <li key={k}><strong>{ROLES[k].name}.</strong> {ROLES[k].what}</li>)}</ul></div></section>
      )}

      {removing ? (
        <Dialog title={`Take ${removing.name || removing.email} off Comms?`} onClose={() => setRemoving(null)}>
          <div className="cm-form">
            <p style={{ margin: 0 }}>They will no longer be able to sign in. What they wrote keeps their name, and what they did stays in the activity. You can add them again later.</p>
            {cover.standIns.filter((s) => s.person === removing.email).map((s) => <p key={s.manager} style={{ margin: 0 }}>They are named to stand in for {members.find((m) => m.email === s.manager)?.name || s.manager}. That ends too, so choose someone else.</p>)}
            <div className="cm-dialog-acts">
              <button type="button" className="pa-btn pa-btn-danger" disabled={busy} onClick={async () => { const m = removing; setRemoving(null); await change({ op: 'remove', email: m.email }, `${m.name || m.email} no longer has access.`); }}>Take them off</button>
              <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setRemoving(null)}>Cancel</button>
            </div>
          </div>
        </Dialog>
      ) : null}
    </div>
  );
}
