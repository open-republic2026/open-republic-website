// Who has access to Comms. Everyone can see the list; owners add people (they get an email with a sign-in link that
// works for 7 days), change roles and take people off. Owners named in Netlify (COMMS_OWNERS) are always owners.
import React, { useCallback, useEffect, useState } from 'react';
import { api, fmtDay, Dialog } from './ui.jsx';

const ROLES = [
  ['viewer', 'Viewer', 'Reads everything and comments.'],
  ['editor', 'Editor', 'Also edits issues; cannot approve them.'],
  ['approver', 'Approver', 'Also approves: publishes the page and sends or schedules the email.'],
  ['owner', 'Owner', 'Also adds and removes people and changes their roles.'],
];

export default function Team({ viewer }) {
  const [members, setMembers] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ name: '', email: '', role: 'approver' });
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(null);
  const owner = viewer.can.people;

  const load = useCallback(async () => {
    const r = await api('team');
    if (r.ok) setMembers(r.data.members); else setError(r.data.error || 'The team could not be loaded.');
  }, []);
  useEffect(() => { load(); }, [load]);

  const change = async (body, done) => {
    setBusy(true); setError(''); setNotice('');
    const r = await api('team', { method: 'POST', body });
    setBusy(false);
    if (!r.ok) { setError(r.data.error || 'That did not work.'); return false; }
    await load();
    setNotice(typeof done === 'function' ? done(r.data) : done);
    return true;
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
        <p className="pa-kicker">Comms</p>
        <h1 className="pa-h1">Team</h1>
        <p className="pa-lead">Who can sign in to Comms, and what each person can do. People sign in with a link sent to their email; there are no passwords.</p>
      </div>
      {error ? <p className="pa-note pa-note-warn" role="alert">{error}</p> : null}
      {notice ? <p className="pa-note" role="status">{notice}</p> : null}

      <section className="pa-card" aria-labelledby="tm-h">
        <div className="pa-card-h"><h2 className="pa-h2" id="tm-h">People with access{members ? ` (${members.length})` : ''}</h2></div>
        {!members ? <p className="pa-empty" role="status">Loading…</p> : (
          <div className="cm-table-wrap">
            <table className="cm-table">
              <thead><tr><th scope="col">Name</th><th scope="col">Role</th><th scope="col">Added</th><th scope="col">Last signed in</th>{owner ? <th scope="col"><span className="pa-sr">Remove</span></th> : null}</tr></thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.email}>
                    <td><strong>{m.name || m.email}</strong>{m.name ? <span className="cm-sub">{m.email}</span> : null}{m.email === viewer.email ? <span className="cm-sub">You</span> : null}</td>
                    <td>
                      {owner && !m.fixed && m.email !== viewer.email ? (
                        <select className="pa-input cm-role" aria-label={`Role for ${m.name || m.email}`} value={m.role} disabled={busy}
                          onChange={(ev) => change({ op: 'role', email: m.email, role: ev.target.value }, `${m.name || m.email} is now ${ROLES.find((r) => r[0] === ev.target.value)[1].toLowerCase()}.`)}>
                          {ROLES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                        </select>
                      ) : <span>{m.roleName}{m.fixed ? <span className="cm-sub">Always an owner</span> : null}</span>}
                    </td>
                    <td>{m.addedAt ? fmtDay(m.addedAt) : '·'}{m.addedBy && m.addedBy !== 'COMMS_OWNERS' ? <span className="cm-sub">by {members.find((x) => x.email === m.addedBy)?.name || m.addedBy}</span> : null}</td>
                    <td>{m.lastSignIn ? fmtDay(m.lastSignIn) : 'Not yet'}</td>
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
              <label className="pa-field">Name<input className="pa-input" value={form.name} onChange={(ev) => setForm({ ...form, name: ev.target.value })} autoComplete="off" /></label>
              <label className="pa-field">Email<input className="pa-input" type="email" required value={form.email} onChange={(ev) => setForm({ ...form, email: ev.target.value })} autoComplete="off" /></label>
            </div>
            <fieldset className="cm-roles">
              <legend className="cm-label">Role</legend>
              {ROLES.map(([k, l, what]) => (
                <label key={k} className="cm-roleopt">
                  <input type="radio" name="role" value={k} checked={form.role === k} onChange={() => setForm({ ...form, role: k })} />
                  <span><strong>{l}</strong> {what}</span>
                </label>
              ))}
            </fieldset>
            <div><button type="submit" className="pa-btn" disabled={busy || !form.email}>{busy ? 'Adding…' : 'Add and send the invitation'}</button></div>
          </form>
        </section>
      ) : (
        <section className="pa-card"><div className="pa-card-b"><p className="pa-hint">Your role is {viewer.roleName.toLowerCase()}. An owner adds people and changes roles.</p>
          <ul className="cm-rolelist">{ROLES.map(([k, l, what]) => <li key={k}><strong>{l}</strong> {what}</li>)}</ul></div></section>
      )}

      {removing ? (
        <Dialog title={`Take ${removing.name || removing.email} off Comms?`} onClose={() => setRemoving(null)}>
          <div className="cm-form">
            <p style={{ margin: 0 }}>They will no longer be able to sign in. What they did stays in each issue's activity. You can add them again later.</p>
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
