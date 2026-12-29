// One newsletter issue in Comms: the email exactly as Brevo will send it, the page as the website will show it, the
// checks, what happened so far (edits, comments, approval), and the buttons the person's role allows.
import React, { useCallback, useEffect, useState } from 'react';
import { api, go, ago, parseHash, fmtDay, fmtWhen, kenyaParts, fromKenya, StatePill, Masthead, Dialog, plural } from './ui.jsx';
import { listWith } from '../../lib/comms/steps.js';
import PagePreview from './PagePreview.jsx';
import { ApprovalCard, PassDialog, SkipTick, approveLabel, waitingText } from './Steps.jsx';

const WHAT = {
  edited: 'edited', comment: 'commented', changes: 'asked for changes', aside: 'set it aside', restore: 'brought it back',
  leadok: 'approved it as its lead', approved: 'gave the final approval', published: 'published the page', sent: 'sent the email', scheduled: 'scheduled the email',
  unscheduled: 'stopped the schedule', 'email-failed': 'tried to send the email; it did not go', lead: 'changed the lead',
};

export default function Item({ id, viewer, onChanged }) {
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');
  const [view, setView] = useState('email');
  const [width, setWidth] = useState('desktop');
  const [dialog, setDialog] = useState('');
  const [notice, setNotice] = useState(() => {
    const saved = parseHash().params.get('saved');
    return saved === '1' ? { text: 'Saved. The email in Brevo and the draft page now have your changes.' }
      : saved === 'back' ? { text: 'Saved. Its lead had approved it before this change, so it is back with them to approve.' }
      : saved === 'same' ? { text: 'Nothing had changed, so nothing was saved.' } : null;
  });
  const [busy, setBusy] = useState('');
  const load = useCallback(async () => {
    const r = await api('item?id=' + encodeURIComponent(id));
    if (r.ok) { setItem(r.data); setError(''); } else setError(r.data.error || 'This issue could not be loaded.');
  }, [id]);
  useEffect(() => { setItem(null); load(); }, [load]);

  const act = async (op, body, done) => {
    setBusy(op);
    const r = await api(op, { method: 'POST', body: { id, ...body } });
    setBusy('');
    if (r.data.conflict) await load(); // show the version it has now
    if (!r.ok) return { error: r.data.error || 'That did not work. Please try again.' };
    await load();
    onChanged();
    if (done) setNotice(typeof done === 'function' ? done(r.data) : done);
    return { ok: true, data: r.data };
  };

  if (error) return <div className="pa-stack"><a className="pa-back" href="#/">← Back to the list</a><p className="pa-note pa-note-warn" role="alert">{error}</p></div>;
  if (!item) return <div className="pa-loading" role="status">Loading the issue…</div>;
  const a = item.allow;
  const ap = item.approval;
  const warn = item.checks.filter((c) => c.level !== 'ok');
  const c = item.campaign;
  const subscribers = c?.listSize != null ? plural(c.listSize, 'subscriber', 'subscribers') : 'subscribers';

  return (
    <div className="pa-stack">
      <a className="pa-back" href={item.state === 'aside' ? '#/aside' : ['review', 'changes'].includes(item.state) ? '#/' : '#/done'}>← Back to the list</a>
      <div className="cm-head">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '900px' }}>
          <p className="cm-row-k"><Masthead item={item} /><span>{item.weekly ? `Issue ${item.issue || '?'} · ${item.period}` : 'Pilot issue'}</span></p>
          <h1 className="pa-h1">{item.title}</h1>
          <p className="cm-head-m"><StatePill state={item.state} text={item.stateText} />
            <span>{item.state === 'scheduled' ? `The email goes ${fmtWhen(c?.scheduledAt)} (Kenya time).`
              : item.state === 'sent' ? `Sent ${fmtWhen(c?.sentDate)} to ${subscribers}.`
                : item.state === 'review' ? `${waitingText(ap)} ${item.name} usually goes out on ${item.day}s.`
                  : item.state === 'changes' ? `${item.name} usually goes out on ${item.day}s.` : ''}
              {item.approvedBy ? ` Approved by ${item.approvedBy} on ${fmtDay(item.approvedAt)}.` : ''}</span></p>
        </div>
      </div>

      {notice ? <p className={`pa-note${notice.warn ? ' pa-note-warn' : ''}`} role="status">{notice.text}</p> : null}

      {(a.approve || a.approveBlocked || a.edit || a.changes || a.test || a.send || a.unschedule || a.restore) ? (
        <div className="cm-actions" role="group" aria-label="What you can do">
          {a.approve && !ap.skips.length ? <button type="button" className="pa-btn" onClick={() => setDialog('approve')}>{approveLabel(ap)}</button> : null}
          {a.approveBlocked ? <span className="cm-blocked">Fix what is marked red under Checks, then it can be approved.</span> : null}
          {a.send ? <button type="button" className="pa-btn" onClick={() => setDialog('send')}>Send the email</button> : null}
          {a.edit ? <a className="pa-btn pa-btn-ghost" href={`#/item/${id}/edit`}>Edit</a> : null}
          {a.test ? <button type="button" className="pa-btn pa-btn-ghost" disabled={busy === 'test'} onClick={async () => {
            const r = await act('test', {}, (d) => ({ text: `A test of the email is on its way to ${d.to}. It is marked as a test and goes to nobody else.` }));
            if (r.error) setNotice({ text: r.error, warn: true });
          }}>{busy === 'test' ? 'Sending…' : 'Email me a test'}</button> : null}
          {a.changes ? <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setDialog('changes')}>Ask for changes</button> : null}
          {a.approve && ap.skips.length ? <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setDialog('approve')}>{approveLabel(ap)}</button> : null}
          {a.unschedule ? <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setDialog('unschedule')}>Stop the scheduled email</button> : null}
          {a.restore ? <button type="button" className="pa-btn" onClick={() => act('note', { what: 'restore' }, { text: 'It is back on the list to approve.' })}>Bring it back to approve</button> : null}
          {a.aside ? <button type="button" className="pa-linkbtn pa-danger" onClick={() => setDialog('aside')}>Set aside</button> : null}
        </div>
      ) : null}

      <div className="pa-split cm-split">
        <section className="pa-card" aria-label="Preview">
          <div className="pa-card-h cm-preview-h">
            <div className="pa-seg pa-seg-sm" role="tablist" aria-label="Preview">
              <button type="button" role="tab" aria-selected={view === 'email'} aria-pressed={view === 'email'} onClick={() => setView('email')}>The email</button>
              <button type="button" role="tab" aria-selected={view === 'page'} aria-pressed={view === 'page'} onClick={() => setView('page')}>The website page</button>
            </div>
            {view === 'email' ? (
              <div className="pa-seg pa-seg-sm" aria-label="Width">
                <button type="button" aria-pressed={width === 'desktop'} onClick={() => setWidth('desktop')}>Computer</button>
                <button type="button" aria-pressed={width === 'phone'} onClick={() => setWidth('phone')}>Phone</button>
              </div>
            ) : null}
          </div>
          {view === 'email' ? (
            <div className="cm-email">
              <dl className="cm-inbox">
                <div><dt>From</dt><dd>{c?.sender?.name || 'Open Republic'} &lt;{c?.sender?.email || 'hello@open-republic.co'}&gt;{c?.replyTo && c.replyTo !== (c?.sender?.email || 'hello@open-republic.co') ? <span className="pa-muted">, replies to {c.replyTo}</span> : null}</dd></div>
                <div><dt>Subject</dt><dd><strong>{item.subject}</strong></dd></div>
                <div><dt>Preview</dt><dd>{item.preheader}</dd></div>
              </dl>
              {!item.emailFromBrevo ? <p className="pa-note pa-note-warn" style={{ margin: '0 0 12px' }}>No email draft was found in Brevo for this issue. This is how the email would look.</p> : null}
              {!item.exact && a.edit ? <p className="pa-note" style={{ margin: '0 0 12px' }}>The email in Brevo has small differences from what the editor shows (it may have been changed in Brevo). If you edit, the email is rebuilt from the editor.</p> : null}
              <EmailFrame html={item.emailHtml} width={width} />
            </div>
          ) : <PagePreview page={item.page} published={item.published && !item.hasDraft} />}
        </section>

        <aside className="pa-stack" aria-label="About this issue">
          <ApprovalCard item={item} onLead={a.lead ? () => setDialog('lead') : null}>
            <p className="pa-hint">{ap.lead ? `${ap.lead.name} signs it${item.lead.own ? `. ${item.name} is usually led by ${item.newsletterLead || 'nobody'}` : ''}.` : ''}</p>
          </ApprovalCard>
          <section className="pa-card">
            <div className="pa-card-h"><h2 className="pa-h2">Checks</h2><span className="pa-muted" style={{ fontSize: '14px' }}>{warn.length ? plural(warn.length, 'thing', 'things') + ' to look at' : 'All clear'}</span></div>
            <ul className="cm-checks">{item.checks.map((k, i) => <li key={i} data-level={k.level}><span className="cm-check-i" aria-label={k.level === 'ok' ? 'Fine' : k.level === 'stop' ? 'Must fix' : 'Look at this'} />{k.text}</li>)}</ul>
          </section>
          <section className="pa-card">
            <div className="pa-card-h"><h2 className="pa-h2">Where it goes</h2></div>
            <dl className="pa-dl cm-dl">
              <dt>Email</dt><dd>{c ? <>{c.name}<br /><span className="pa-muted">Brevo campaign {c.id}, {c.status === 'queued' ? 'scheduled' : c.status}, to {subscribers}</span></> : 'No email draft in Brevo'}</dd>
              {c?.stats && c.status === 'sent' ? <><dt>So far</dt><dd>{[plural(c.stats.delivered || 0, 'delivered', 'delivered'), plural(c.stats.uniqueViews || 0, 'open', 'opens'), plural(c.stats.uniqueClicks || 0, 'click', 'clicks'), plural(c.stats.unsubscriptions || 0, 'unsubscribe', 'unsubscribes')].join(' · ')}</dd></> : null}
              <dt>Website</dt><dd>{item.page?.slug ? <>{item.hasDraft ? 'Will be at ' : 'At '}<a href={`/insights/${item.page.slug}/`} target="_blank" rel="noreferrer">open-republic.co/insights/{item.page.slug}/</a></> : '(no page)'}</dd>
            </dl>
          </section>
          <Activity item={item} viewer={viewer} onPost={(note) => act('note', { what: 'comment', note })} />
        </aside>
      </div>

      {dialog === 'approve' && a.approve && !ap.publishes ? <PassDialog ap={ap} what="Nothing is published or sent" onClose={() => setDialog('')}
        onDone={(note) => act('approve', { rev: item.rev, note }, (d) => ({ text: `Approved. It is with ${listWith(d.to, 'or')} now for the final approval${d.sent ? '' : ', but the email did not go: tell them yourself'}.`, warn: !d.sent }))} /> : null}
      {dialog === 'approve' && a.approve && ap.publishes ? <ApproveDialog item={item} warn={warn} onClose={() => setDialog('')} onDone={async (body) => {
        const r = await act('approve', { ...body, rev: item.rev }, (d) => ({ text: d.warning || (body.email === 'now' ? `Approved. The page is published (it shows on the website in a few minutes) and the email is on its way to ${subscribers}.` : body.email === 'schedule' ? `Approved. The page is published and the email goes ${fmtWhen(body.at)} (Kenya time).` : 'Approved. The page is published. Send the email from here when you are ready.'), warn: !!d.warning }));
        if (r.ok) setDialog('');
        return r;
      }} /> : null}
      {dialog === 'send' ? <ApproveDialog item={item} warn={[]} later onClose={() => setDialog('')} onDone={async (body) => {
        const r = await act('send', body, () => ({ text: body.email === 'now' ? `The email is on its way to ${subscribers}.` : `The email goes ${fmtWhen(body.at)} (Kenya time).` }));
        if (r.ok) setDialog('');
        return r;
      }} /> : null}
      {dialog === 'changes' ? <NoteDialog title="Ask for changes" label="What should change?" button="Ask for changes" required
        lead={ap.lead?.access && !ap.lead.you ? `${ap.lead.name}, its lead, gets an email with your note, and approves it again once the changes are made.` : 'Anyone who can edit it can make them. It then waits for approval again.'} onClose={() => setDialog('')}
        onDone={(note) => act('note', { what: 'changes', note }, { text: 'Marked as needing changes. It stays on the list to approve.' })} /> : null}
      {dialog === 'lead' ? <LeadDialog item={item} onClose={() => setDialog('')}
        onDone={(person) => act('lead', { person }, (d) => (d.unchanged ? null : { text: 'The lead has changed for this issue.' }))} /> : null}
      {dialog === 'aside' ? <NoteDialog title="Set this issue aside" label="Why (optional)" button="Set aside" danger lead="It will not be published or sent. The draft stays, and a comms manager, an owner or the lead can bring it back." onClose={() => setDialog('')}
        onDone={async (note) => { const r = await act('note', { what: 'aside', note }); if (r.ok) go('/aside'); return r; }} /> : null}
      {dialog === 'unschedule' ? <NoteDialog title="Stop the scheduled email" button="Stop it" danger noNote lead="The email will not go at the scheduled time. You can send or schedule it again from here." onClose={() => setDialog('')}
        onDone={() => act('unschedule', {}, { text: 'The scheduled email is stopped. It has not been sent.' })} /> : null}
    </div>
  );
}

// The email in a sealed frame: no scripts, links open in a new tab
function EmailFrame({ html, width }) {
  const doc = String(html || '').replace(/<head>/i, '<head><base target="_blank">');
  return (
    <div className="cm-frame" data-w={width}>
      <iframe title="The email as subscribers will see it" srcDoc={doc} sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" style={{ width: width === 'phone' ? '390px' : '100%' }}
        onLoad={(e) => { try { e.currentTarget.style.height = Math.max(600, e.currentTarget.contentDocument?.documentElement?.scrollHeight || 0) + 'px'; } catch { e.currentTarget.style.height = '2400px'; } }} />
    </div>
  );
}

export function Activity({ item, viewer, onPost, what = WHAT, first }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <section className="pa-card">
      <div className="pa-card-h"><h2 className="pa-h2">Activity</h2></div>
      <div className="pa-card-b">
        <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); const r = await onPost(text); setBusy(false); if (r.error) setErr(r.error); else { setText(''); setErr(''); } }} className="cm-comment">
          <label className="pa-field" htmlFor="cm-c">Comment
            <textarea id="cm-c" className="pa-textarea" style={{ minHeight: '80px' }} value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="For the team: a question, a fix to make, a thought" />
          </label>
          {err ? <p className="pa-note pa-note-warn" role="alert">{err}</p> : null}
          <button type="submit" className="pa-btn pa-btn-ghost" disabled={busy || !text.trim()} style={{ alignSelf: 'flex-start', minHeight: '40px' }}>{busy ? 'Posting…' : 'Post comment'}</button>
        </form>
        <ol className="cm-history">
          {item.history.map((h) => (
            <li key={h._key} data-what={h.what}>
              <p><strong>{h.name || h.by}</strong> {what[h.what] || h.what} <time dateTime={h.at} title={`${fmtWhen(h.at)}, Kenya time`}>{ago(h.at)}</time></p>
              {h.note ? <p className={h.what === 'comment' || h.what === 'changes' ? 'cm-quote' : 'pa-muted'}>{h.note}</p> : null}
            </li>
          ))}
          {first !== undefined ? first : <li data-what="arrived"><p><strong>The weekly task</strong> prepared this issue <time dateTime={item.date}>{fmtDay(item.date)}</time></p></li>}
        </ol>
      </div>
    </section>
  );
}

function LeadDialog({ item, onClose, onDone }) {
  const [people, setPeople] = useState(null);
  const [pick, setPick] = useState(item.lead?.own ? item.lead.id : '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { api('team').then((r) => setPeople(r.ok ? r.data.people : [])); }, []);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const r = await onDone(pick);
    setBusy(false);
    if (r.error) setErr(r.error); else onClose();
  };
  return (
    <Dialog title="Who leads this issue?" onClose={onClose}>
      <form className="cm-form" onSubmit={submit}>
        <p className="pa-hint">The lead signs the issue and approves it first. This changes it for this issue only; the Team page sets each newsletter's lead.</p>
        <label className="pa-field" htmlFor="cm-lead-pick">Lead
          <select id="cm-lead-pick" className="pa-input" value={pick} onChange={(e) => setPick(e.target.value)} disabled={!people}>
            <option value="">{item.name}'s lead{item.newsletterLead ? ` (${item.newsletterLead})` : ''}</option>
            {(people || []).map((p) => <option key={p.id} value={p.id}>{p.name}{p.title ? `, ${p.title}` : ''}</option>)}
          </select>
        </label>
        {err ? <p className="pa-note pa-note-warn" role="alert">{err}</p> : null}
        <div className="cm-dialog-acts">
          <button type="submit" className="pa-btn" disabled={busy || !people}>{busy ? 'Saving…' : 'Save'}</button>
          <button type="button" className="pa-btn pa-btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}

function ApproveDialog({ item, warn, later, onClose, onDone }) {
  const c = item.campaign;
  const slot = kenyaParts(item.nextSlot);
  const [email, setEmail] = useState(c && ['draft', 'suspended'].includes(c.status) ? 'now' : 'none');
  const [date, setDate] = useState(slot.date);
  const [time, setTime] = useState(slot.time);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [instead, setInstead] = useState(false);
  const skips = later ? [] : item.approval.skips;
  const n = c?.listSize;
  const who = n != null ? plural(n, 'subscriber', 'subscribers') : 'the subscribers';
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    const r = await onDone({ email, at: email === 'schedule' ? fromKenya(date, time) : '', ...(skips.length ? { instead } : {}) });
    setBusy(false);
    if (r?.error) setErr(r.error);
  };
  const label = later ? (email === 'now' ? `Send to ${who} now` : 'Schedule the email')
    : email === 'now' ? `Approve, publish and send to ${who}` : email === 'schedule' ? 'Approve, publish and schedule' : 'Approve and publish the page';
  return (
    <Dialog title={later ? 'Send the email' : skips.length ? approveLabel(item.approval) : 'Approve and publish'} onClose={onClose} wide>
      <form onSubmit={submit} className="cm-form">
        {!later ? <p style={{ margin: 0 }}>Approving publishes the issue's page on open-republic.co (it shows once the website has rebuilt, in a few minutes){c ? ` and sends the email to ${who} of ${item.name}` : ''}.</p> : null}
        <SkipTick skips={skips} checked={instead} onChange={setInstead} />
        {warn.length ? (
          <div className="pa-note pa-note-warn"><strong>{plural(warn.length, 'thing', 'things')} to look at first:</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: '18px' }}>{warn.map((k, i) => <li key={i}>{k.text}</li>)}</ul></div>
        ) : null}
        {c ? (
          <fieldset className="pa-field" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ marginBottom: '6px' }}>The email</legend>
            <div className="pa-seg">
              <button type="button" aria-pressed={email === 'now'} onClick={() => setEmail('now')}>Send it now</button>
              <button type="button" aria-pressed={email === 'schedule'} onClick={() => setEmail('schedule')}>Schedule it</button>
              {!later ? <button type="button" aria-pressed={email === 'none'} onClick={() => setEmail('none')}>Not yet</button> : null}
            </div>
          </fieldset>
        ) : <p className="pa-note pa-note-warn">There is no email draft in Brevo for this issue, so only the page is published.</p>}
        {email === 'schedule' ? (
          <div className="pa-grid2">
            <label className="pa-field" htmlFor="cm-d">Day<input id="cm-d" type="date" className="pa-input" value={date} min={kenyaParts(new Date().toISOString()).date} onChange={(e) => setDate(e.target.value)} required /></label>
            <label className="pa-field" htmlFor="cm-t">Time, Kenya time (EAT)<input id="cm-t" type="time" className="pa-input" value={time} onChange={(e) => setTime(e.target.value)} required /></label>
          </div>
        ) : null}
        {email === 'none' && c ? <p className="pa-muted" style={{ margin: 0 }}>The email stays a draft in Brevo. Send or schedule it from this page later.</p> : null}
        {err ? <p className="pa-note pa-note-warn" role="alert">{err}</p> : null}
        <div className="cm-dialog-acts">
          <button type="submit" className="pa-btn" disabled={busy || (skips.length > 0 && !instead)}>{busy ? 'Working…' : label}</button>
          <button type="button" className="pa-btn pa-btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}

export function NoteDialog({ title, label, button, lead, required, danger, noNote, onClose, onDone }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <Dialog title={title} onClose={onClose}>
      <form className="cm-form" onSubmit={async (e) => { e.preventDefault(); setBusy(true); const r = await onDone(note); setBusy(false); if (r?.error) setErr(r.error); else onClose(); }}>
        {lead ? <p style={{ margin: 0 }}>{lead}</p> : null}
        {noNote ? null : <label className="pa-field" htmlFor="cm-n">{label}<textarea id="cm-n" className="pa-textarea" value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} required={required} /></label>}
        {err ? <p className="pa-note pa-note-warn" role="alert">{err}</p> : null}
        <div className="cm-dialog-acts">
          <button type="submit" className={`pa-btn${danger ? ' pa-btn-danger' : ''}`} disabled={busy || (required && !note.trim())}>{busy ? 'Working…' : button}</button>
          <button type="button" className="pa-btn pa-btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}
