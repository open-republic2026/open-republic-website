// One blog, report, news piece, podcast, event or media coverage in Comms: the page as the website will show it, who
// approves it, the checks, what happened so far, and the buttons the person's role allows. Whoever wrote it sends it for
// review; the lead of its practice approves it (a comms manager or an owner when the lead wrote it, cannot sign in, or
// there is none). Nobody approves what they wrote.
import React, { useCallback, useEffect, useState } from 'react';
import { api, go, parseHash, fmtDay, StatePill, plural, Avatar, Dialog } from './ui.jsx';
import PagePreview from './PagePreview.jsx';
import { Activity, NoteDialog } from './Item.jsx';

const WHAT = {
  created: 'started it', edited: 'edited it', submitted: 'sent it for review', comment: 'commented', changes: 'asked for changes',
  aside: 'set it aside', restore: 'brought it back', approved: 'approved it', published: 'published it', discarded: 'threw away the changes',
  unpublished: 'took it off the website',
};
const SAVED = { new: 'Saved as a draft. Nobody is told until you send it for review.', 1: 'Saved.', same: 'Nothing had changed, so nothing was saved.' };
const listOf = (s) => (['review', 'changes'].includes(s) ? '#/' : s === 'writing' ? '#/drafts' : s === 'aside' ? '#/aside' : '#/done');
const firstName = (n) => String(n || '').split(' ')[0];
const orList = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} or ${xs[xs.length - 1]}` : xs[0] || '');

export default function PieceItem({ id, viewer, onChanged }) {
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState('');
  const [notice, setNotice] = useState(() => {
    const s = parseHash().params.get('saved');
    return SAVED[s] ? { text: SAVED[s] } : null;
  });
  const load = useCallback(async () => {
    const r = await api('item?id=' + encodeURIComponent(id));
    if (r.ok) { setItem(r.data); setError(''); } else setError(r.data.error || 'This could not be loaded.');
  }, [id]);
  useEffect(() => { setItem(null); load(); }, [load]);

  const act = async (op, body, done) => {
    const r = await api(op, { method: 'POST', body: { id, ...body } });
    if (!r.ok) return { error: r.data.error || 'That did not work. Please try again.' };
    onChanged();
    if (r.data.deleted) { go('/drafts'); return { ok: true }; }
    await load();
    if (done) setNotice(typeof done === 'function' ? done(r.data) : done);
    return { ok: true, data: r.data };
  };

  if (error) return <div className="pa-stack"><a className="pa-back" href="#/drafts">← Back</a><p className="pa-note pa-note-warn" role="alert">{error}</p></div>;
  if (!item) return <div className="pa-loading" role="status">Loading…</div>;
  const a = item.allow;
  const ap = item.approval;
  const warn = item.checks.filter((c) => c.level !== 'ok');
  const stops = item.checks.filter((c) => c.level === 'stop');
  const who = item.piece.kind === 'mention' ? 'this media coverage' : `this ${item.kindName.toLowerCase()}`;
  const approvers = ap.lead && ap.lead.access && !ap.lead.author ? [ap.lead.name] : ap.eligible.map((p) => p.name);

  return (
    <div className="pa-stack">
      <a className="pa-back" href={listOf(item.state)}>← Back to the list</a>
      <div className="cm-head">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '900px' }}>
          <p className="cm-row-k"><span className="cm-kind" data-kind={item.kind}>{item.kindName}</span>{ap.practiceName ? <span>{ap.practiceName}</span> : null}{item.piece.date ? <span>{fmtDay(item.piece.date)}</span> : null}</p>
          <h1 className="pa-h1">{item.title || '(no title yet)'}</h1>
          <p className="cm-head-m"><StatePill state={item.state} text={item.stateText} />
            <span>{item.state === 'review' ? `Waiting for ${orList(approvers)} to approve it.`
              : item.state === 'changes' ? 'Changes were asked for: edit it, then send it for review again.'
                : item.state === 'writing' ? (item.changesToLive ? 'Changes to the page on the website, not sent for review yet. The website shows the page as it was.' : 'A draft: nobody is asked to approve it until it is sent for review.')
                  : item.state === 'published' ? `On the website.${item.approvedBy ? ` Approved by ${item.approvedBy} on ${fmtDay(item.approvedAt)}.` : ''}` : ''}</span></p>
        </div>
      </div>

      {notice ? <p className={`pa-note${notice.warn ? ' pa-note-warn' : ''}`} role="status">{notice.text}</p> : null}

      {(a.edit || a.submit || a.submitBlocked || a.approve || a.approveBlocked || a.changes || a.restore || a.unpublish || a.aside || a.delete || a.discard) ? (
        <div className="cm-actions" role="group" aria-label="What you can do">
          {a.approve ? <button type="button" className="pa-btn" onClick={() => setDialog('approve')}>Approve and publish</button> : null}
          {a.approveBlocked ? <span className="cm-blocked">Fix the red check before approving.</span> : null}
          {a.submit ? <button type="button" className="pa-btn" onClick={() => setDialog('submit')}>Send for review</button> : null}
          {a.submitBlocked ? <span className="cm-blocked">Fix the red {stops.length === 1 ? 'check' : 'checks'} before sending it for review.</span> : null}
          {a.edit ? <a className="pa-btn pa-btn-ghost" href={`#/item/${id}/edit`}>{item.live && !item.hasDraft ? 'Change the page' : 'Edit'}</a> : null}
          {a.changes ? <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setDialog('changes')}>Ask for changes</button> : null}
          {a.restore ? <button type="button" className="pa-btn" onClick={() => act('note', { what: 'restore' }, { text: 'It is back in Drafts.' })}>Bring it back</button> : null}
          {a.unpublish || a.aside || a.discard || a.delete ? (
            <span className="cm-actions-end">
              {a.unpublish ? <button type="button" className="pa-linkbtn pa-danger" onClick={() => setDialog('unpublish')}>Take it off the website</button> : null}
              {a.aside ? <button type="button" className="pa-linkbtn pa-danger" onClick={() => setDialog('aside')}>Set aside</button> : null}
              {a.discard ? <button type="button" className="pa-linkbtn pa-danger" onClick={() => setDialog('discard')}>Throw away the changes</button> : null}
              {a.delete ? <button type="button" className="pa-linkbtn pa-danger" onClick={() => setDialog('delete')}>Delete the draft</button> : null}
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="pa-split cm-split">
        <section className="pa-card" aria-label="Preview">
          <div className="pa-card-h"><h2 className="pa-h2">{item.kind === 'mention' ? 'How it shows on the website' : 'The website page'}</h2>
            {item.live && item.url ? <a className="pa-linkbtn" href={item.url} target="_blank" rel="noreferrer">{item.kind === 'mention' ? 'Open the article' : 'Open the live page'}</a> : null}</div>
          <PagePreview page={item.page} published={item.live && !item.hasDraft}
            note={item.changesToLive ? 'Your changes, not on the website yet: the website keeps the page as it was until they are approved.' : undefined} />
        </section>

        <aside className="pa-stack" aria-label="About it">
          <ApprovalCard item={item} />
          <section className="pa-card">
            <div className="pa-card-h"><h2 className="pa-h2">Checks</h2><span className="pa-muted" style={{ fontSize: '14px' }}>{warn.length ? plural(warn.length, 'thing', 'things') + ' to look at' : 'All clear'}</span></div>
            <ul className="cm-checks">{item.checks.length ? item.checks.map((k, i) => <li key={i} data-level={k.level}><span className="cm-check-i" aria-label={k.level === 'ok' ? 'Fine' : k.level === 'stop' ? 'Must fix' : 'Look at this'} />{k.text}</li>) : <li data-level="ok"><span className="cm-check-i" aria-label="Fine" />Everything the website needs is there.</li>}</ul>
          </section>
          <section className="pa-card">
            <div className="pa-card-h"><h2 className="pa-h2">Where it goes</h2></div>
            <dl className="pa-dl cm-dl">
              <dt>Website</dt><dd>{item.kind === 'mention' ? <>News and insights, under Media mentions{item.piece.url ? <>, linking to <a href={item.piece.url} target="_blank" rel="noreferrer">{item.piece.outlet || 'the article'}</a></> : null}</>
                : item.piece.slug ? <>{item.live ? 'At ' : 'Will be at '}{item.live ? <a href={item.url} target="_blank" rel="noreferrer">open-republic.co{item.url}</a> : <>open-republic.co/insights/{item.piece.slug}/</>}</> : 'Its web address is made from the title.'}</dd>
              {item.writer ? <><dt>Started by</dt><dd>{item.writer.name || item.writer.email}</dd></> : null}
            </dl>
          </section>
          <Activity item={item} viewer={viewer} what={WHAT} first={null} onPost={(note) => act('note', { what: 'comment', note })} />
        </aside>
      </div>

      {dialog === 'submit' ? <NoteDialog title="Send for review" label="A note for whoever approves it (optional)" button="Send for review"
        lead={`${orList(approvers)} ${approvers.length > 1 ? 'are' : 'is'} emailed a link to read and approve ${who}.${warn.length ? ` ${plural(warn.length, 'check asks', 'checks ask')} you to look at something first.` : ''}`}
        onClose={() => setDialog('')}
        onDone={(note) => act('submit', { note }, (d) => ({ text: `Sent for review. ${d.to?.length ? `${orList(d.to)} ${d.sent ? 'has an email with the link' : 'will see it under To approve'}.` : ''}` }))} /> : null}
      {dialog === 'approve' ? <ApproveDialog item={item} warn={warn} onClose={() => setDialog('')}
        onDone={() => act('approve', {}, { text: item.kind === 'mention' ? 'Approved. It shows in News and insights once the website has rebuilt, in a few minutes.' : 'Approved and published. The page shows on the website once it has rebuilt, in a few minutes.' })} /> : null}
      {dialog === 'changes' ? <NoteDialog title="Ask for changes" label="What should change?" button="Ask for changes" required
        lead="Its authors are emailed your note. It comes back to you when they send it for review again." onClose={() => setDialog('')}
        onDone={(note) => act('note', { what: 'changes', note }, { text: 'Changes asked for. Its authors have your note.' })} /> : null}
      {dialog === 'aside' ? <NoteDialog title={`Set ${who} aside`} label="Why (optional)" button="Set aside" danger
        lead="It will not be published. The draft stays, under Set aside, and its authors or whoever approves it can bring it back." onClose={() => setDialog('')}
        onDone={async (note) => { const r = await act('note', { what: 'aside', note }); if (r.ok) go('/aside'); return r; }} /> : null}
      {dialog === 'delete' ? <NoteDialog title="Delete the draft?" button="Delete it" danger noNote
        lead="The draft and its activity are deleted. This cannot be undone. Pictures and PDFs stay in the website's library." onClose={() => setDialog('')}
        onDone={() => act('delete', {})} /> : null}
      {dialog === 'discard' ? <NoteDialog title="Throw away the changes?" button="Throw them away" danger noNote
        lead="The changes are deleted. The page on the website stays as it is." onClose={() => setDialog('')}
        onDone={() => act('delete', {}, { text: 'The changes are thrown away. The website keeps the page as it was.' })} /> : null}
      {dialog === 'unpublish' ? <NoteDialog title="Take it off the website?" button="Take it off" danger noNote
        lead={`${item.kind === 'mention' ? 'It no longer shows in News and insights' : 'The page is removed and its address stops working'} once the website has rebuilt, in a few minutes. It becomes a draft again, and goes back up once it is approved.`}
        onClose={() => setDialog('')} onDone={() => act('unpublish', {}, { text: 'Taken off the website. It is a draft again, in Drafts.' })} /> : null}
    </div>
  );
}

// Who approves it: the practice's lead, else (or when the lead wrote it or is away) a comms manager or an owner
function ApprovalCard({ item }) {
  const ap = item.approval;
  const l = ap.lead;
  const backups = ap.backups.map((b) => `${b.name} (${b.role})`);
  return (
    <section className="pa-card cm-lead" aria-labelledby="pi-ap">
      <div className="pa-card-h"><h2 className="pa-h2" id="pi-ap">Who approves it</h2></div>
      <div className="pa-card-b">
        {l ? (
          <div className="cm-lead-p">
            <Avatar person={l} size={48} />
            <p><strong>{l.name}</strong>{l.you ? <span className="pa-chip cm-you">You</span> : null}<span className="cm-sub">Leads {ap.practiceName}</span></p>
          </div>
        ) : null}
        <p className="pa-hint">
          {ap.nobody ? 'Nobody can approve it yet: everyone who approves is named as one of its authors. An owner can add a comms manager on the Team page.'
            : l && l.author ? `${firstName(l.name)} leads ${ap.practiceName} but is one of its authors, so ${orList(backups) || 'a comms manager or an owner'} approves it.`
              : l && !l.access ? `${firstName(l.name)} cannot sign in to Comms yet, so ${orList(backups) || 'a comms manager or an owner'} approves it. An owner can give ${firstName(l.name)} access on the Team page.`
                : l ? `${firstName(l.name)} reviews and approves it.${backups.length ? ` If ${firstName(l.name)} is away, ${orList(backups)} can approve it instead.` : ''}`
                  : `No practice is chosen, so ${orList(backups) || 'a comms manager or an owner'} approves it.`}
        </p>
        <p className="pa-hint" style={{ marginTop: '8px' }}>Nobody approves what they wrote.</p>
      </div>
    </section>
  );
}

function ApproveDialog({ item, warn, onClose, onDone }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const r = await onDone();
    setBusy(false);
    if (r?.error) setErr(r.error); else onClose();
  };
  return (
    <Dialog title="Approve and publish" onClose={onClose}>
      <form onSubmit={submit} className="cm-form">
        <p style={{ margin: 0 }}>{item.kind === 'mention' ? 'Approving puts it in News and insights on open-republic.co' : item.live ? 'Approving replaces the page on open-republic.co with this version' : `Approving publishes the page at open-republic.co/insights/${item.piece.slug}/`}. It shows once the website has rebuilt, in a few minutes. Its authors are emailed.</p>
        {warn.length ? (
          <div className="pa-note pa-note-warn"><strong>{plural(warn.length, 'thing', 'things')} to look at first:</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: '18px' }}>{warn.map((k, i) => <li key={i}>{k.text}</li>)}</ul></div>
        ) : null}
        {err ? <p className="pa-note pa-note-warn" role="alert">{err}</p> : null}
        <div className="cm-dialog-acts">
          <button type="submit" className="pa-btn" disabled={busy}>{busy ? 'Publishing…' : 'Approve and publish'}</button>
          <button type="button" className="pa-btn pa-btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}
