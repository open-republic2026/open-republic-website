// One blog, report, news piece, podcast, event or media coverage in Comms: the page as the website will show it, who
// approves it, the checks, what happened so far, and the buttons the person's role allows. Whoever wrote it sends it for
// review; the lead of its practice approves it, then the comms manager, who publishes it (src/lib/comms/steps.js).
import React, { useCallback, useEffect, useState } from 'react';
import { api, go, parseHash, fmtDay, kenyaParts, StatePill, Dialog } from './ui.jsx';
import PagePreview from './PagePreview.jsx';
import { Activity, NoteDialog } from './Item.jsx';
import { ApprovalCard, PassDialog, SkipTick, approveLabel, askedNames, waitingText } from './Steps.jsx';
import { PIECE_KINDS, listWith } from '../../lib/comms/pieces.js';

const WHAT = {
  created: 'started it', edited: 'edited it', submitted: 'sent it for review', comment: 'commented', changes: 'asked for changes',
  aside: 'set it aside', restore: 'brought it back', leadok: 'approved it as practice lead', approved: 'gave the final approval', published: 'published it', discarded: 'threw away the changes',
  unpublished: 'took it off the website',
};
const SAVED = { new: 'Saved as a draft. Nobody is told about it until you send it for review.', 1: 'Saved.', back: 'Saved. The practice lead had approved it before this change, so it is back with them to approve.', same: 'Nothing had changed, so nothing was saved.' };
const listOf = (s) => (s === 'review' ? '#/' : ['writing', 'changes'].includes(s) ? '#/drafts' : s === 'aside' ? '#/aside' : '#/done');

export default function PieceItem({ id, viewer, onChanged }) {
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');
  // the editor's "Send for review" opens the draft's page with the note to its approver
  const [dialog, setDialog] = useState(() => (parseHash().params.get('send') ? 'submit' : ''));
  const [notice, setNotice] = useState(() => {
    const s = parseHash().params.get('saved');
    return SAVED[s] ? { text: SAVED[s] } : null;
  });
  const load = useCallback(async () => {
    const r = await api('item?id=' + encodeURIComponent(id));
    if (r.ok) { setItem(r.data); setError(''); } else setError(r.data.error || 'This could not be loaded.');
  }, [id]);
  useEffect(() => { setItem(null); load(); }, [load]);
  // said once: going back or opening the page again does not say it, or open the dialog, a second time
  useEffect(() => { if (parseHash().params.toString()) window.history.replaceState(null, '', `#/item/${id}`); }, [id]);

  const act = async (op, body, done) => {
    const r = await api(op, { method: 'POST', body: { id, ...body } });
    if (r.data.conflict) await load(); // show the version it has now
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
  const who = `this ${PIECE_KINDS[item.piece.kind].noun}`;
  const lastAsk = item.state === 'changes' ? item.history.find((h) => h.what === 'changes') : null;

  return (
    <div className="pa-stack">
      <a className="pa-back" href={listOf(item.state)}>← Back to the list</a>
      <div className="cm-head">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '900px' }}>
          <p className="cm-row-k"><span className="cm-kind" data-kind={item.kind}>{item.kindName}</span>{ap.practiceName ? <span>{ap.practiceName}</span> : null}{item.piece.date ? <span>{fmtDay(item.piece.date)}</span> : null}</p>
          <h1 className="pa-h1">{item.title || '(no title yet)'}</h1>
          <p className="cm-head-m"><StatePill state={item.state} text={item.stateText} />
            <span>{item.state === 'review' ? waitingText(ap)
              : item.state === 'changes' ? 'Make the changes, then send it for review again.'
                : item.state === 'writing' ? (item.changesToLive ? 'Changes to a page on the website, not sent for review yet. The website shows the page as it was.' : 'Nobody is asked to approve it until it is sent for review.')
                  : item.state === 'published' ? `On the website.${item.approvedBy ? ` Approved by ${item.approvedBy} on ${fmtDay(item.approvedAt)}.` : ''}` : ''}</span></p>
        </div>
      </div>

      {notice ? <p className={`pa-note${notice.warn ? ' pa-note-warn' : ''}`} role="status">{notice.text}</p> : null}

      {lastAsk ? <div className="cm-asked"><p><strong>{lastAsk.name || lastAsk.by}</strong> asked for changes:</p><p>{lastAsk.note}</p></div> : null}

      {(a.edit || a.submit || a.submitBlocked || a.approve || a.approveBlocked || a.changes || a.restore || a.unpublish || a.aside || a.delete || a.discard) ? (
        <div className="cm-actions" role="group" aria-label="What you can do">
          {a.approve && !ap.skips.length ? <button type="button" className="pa-btn" onClick={() => setDialog('approve')}>{approveLabel(ap)}</button> : null}
          {a.approveBlocked ? <span className="cm-blocked">{stops.length === 1 ? 'One check is' : `${stops.length} checks are`} red. It can be approved once {stops.length === 1 ? 'that is' : 'they are'} fixed.</span> : null}
          {a.submit ? <button type="button" className="pa-btn" onClick={() => setDialog('submit')}>Send for review</button> : null}
          {a.submitBlocked ? <span className="cm-blocked">{stops.length === 1 ? 'One thing is' : `${stops.length} things are`} left to do before it can go for review. See Checks.</span> : null}
          {a.edit ? <a className="pa-btn pa-btn-ghost" href={`#/item/${id}/edit`}>{item.live && !item.hasDraft ? 'Change the page' : 'Edit'}</a> : null}
          {a.changes ? <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setDialog('changes')}>Ask for changes</button> : null}
          {a.approve && ap.skips.length ? <button type="button" className="pa-btn pa-btn-ghost" onClick={() => setDialog('approve')}>{approveLabel(ap)}</button> : null}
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
            note={item.changesToLive ? 'With the changes, which are not on the website yet. The website keeps the page as it was until they have the final approval.' : undefined} />
        </section>

        <aside className="pa-stack" aria-label="About it">
          <ApprovalCard item={item} />
          <section className="pa-card">
            <div className="pa-card-h"><h2 className="pa-h2">Checks</h2><span className="pa-muted" style={{ fontSize: '14px' }}>{warn.length ? `${warn.length} to look at` : 'All clear'}</span></div>
            <ul className="cm-checks">{item.checks.length ? item.checks.map((k, i) => <li key={i} data-level={k.level}><span className="cm-check-i" role="img" aria-label={k.level === 'ok' ? 'Fine' : k.level === 'stop' ? 'Must fix' : 'Look at this'} />{k.text}</li>) : <li data-level="ok"><span className="cm-check-i" aria-label="Fine" />Everything the website needs is there.</li>}</ul>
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

      {dialog === 'submit' && a.submit ? <NoteDialog title="Send for review" label={`A note for ${askedNames(ap, 'and')} (optional)`} button="Send for review"
        lead={`${askedNames(ap, 'and')} will get an email with a link to read and approve ${who}.${ap.stage === 'lead' && !ap.both ? ` After that, ${listWith(ap.final.map((p) => (p.you ? 'you' : p.name)), 'or')} ${ap.final.length === 1 && ap.final[0].you ? 'give' : 'gives'} the final approval, which publishes it.` : ' That approval publishes it.'}${warn.length ? ` Worth a look first: ${warn.map((c) => c.text).join(' ')}` : ''}`}
        onClose={() => setDialog('')}
        onDone={(note) => act('submit', { note }, (d) => ({ text: `Sent for review. ${d.to?.length ? `${listWith(d.to, 'and')} ${d.sent ? `${d.to.length > 1 ? 'have' : 'has'} an email with the link` : 'will see it under To approve, but the email did not go: tell them yourself'}.` : ''}`, warn: !d.sent }))} /> : null}
      {dialog === 'approve' && a.approve && !ap.publishes ? <PassDialog ap={ap} what={item.live ? 'The website keeps the page as it is' : 'It is not on the website'} onClose={() => setDialog('')}
        onDone={(note) => act('approve', { rev: item.rev, note }, (d) => ({ text: `Approved. It is with ${listWith(d.to, 'or')} now for the final approval${d.sent ? '' : ', but the email did not go: tell them yourself'}.`, warn: !d.sent }))} /> : null}
      {dialog === 'approve' && a.approve && ap.publishes ? <ApproveDialog item={item} warn={warn} onClose={() => setDialog('')}
        onDone={(today, instead) => act('approve', { rev: item.rev, today, instead }, { text: item.kind === 'mention' ? 'Approved. It will show in News and insights in a few minutes.' : 'Approved and published. The page will be on the website in a few minutes.' })} /> : null}
      {dialog === 'changes' ? <NoteDialog title="Ask for changes" label="What should change?" button="Ask for changes" required
        lead={`Its authors get an email with your note.${ap.leadDone && !ap.leadDone.you ? ` So does ${ap.leadDone.name}, who approved it.` : ''} When they send it back, ${ap.lead?.access && !ap.lead.author ? `${ap.lead.you ? 'you approve' : 'the practice lead approves'} it again first.` : 'you hear from Comms.'}`} onClose={() => setDialog('')}
        onDone={(note) => act('note', { what: 'changes', note }, { text: 'Changes asked for. Its authors have your note.' })} /> : null}
      {dialog === 'aside' ? <NoteDialog title={`Set ${who} aside`} label="Why (optional)" button="Set aside" danger
        lead="It will not be published for now. The draft moves to Set aside, its authors are told, and they or whoever approves it can bring it back." onClose={() => setDialog('')}
        onDone={async (note) => { const r = await act('note', { what: 'aside', note }); if (r.ok) go('/aside'); return r; }} /> : null}
      {dialog === 'delete' ? <NoteDialog title="Delete the draft?" button="Delete it" danger noNote
        lead="The draft and its activity are deleted. This cannot be undone. Pictures and PDFs stay in the website's library." onClose={() => setDialog('')}
        onDone={() => act('delete', {})} /> : null}
      {dialog === 'discard' ? <NoteDialog title="Throw away the changes?" button="Throw them away" danger noNote
        lead="The changes are deleted. The page on the website stays as it is." onClose={() => setDialog('')}
        onDone={() => act('delete', {}, { text: 'The changes are thrown away. The website keeps the page as it was.' })} /> : null}
      {dialog === 'unpublish' ? <NoteDialog title="Take it off the website?" button="Take it off" danger noNote
        lead={`${item.kind === 'mention' ? 'It no longer shows in News and insights' : 'The page goes and its address stops working'} in a few minutes. It becomes a draft again, and goes back up once it is approved again.`}
        onClose={() => setDialog('')} onDone={() => act('unpublish', {}, { text: 'Taken off the website. It is a draft again, in Drafts.' })} /> : null}
    </div>
  );
}

function ApproveDialog({ item, warn, onClose, onDone }) {
  const x = item.piece;
  const now = new Date().toISOString();
  const day = kenyaParts(now).date;
  // a page usually goes up on a later day than it was started: offer to date it the day it goes up (a report keeps the
  // date on its cover unless the approver says otherwise)
  const offer = x.kind !== 'mention' && !item.live && x.date !== day;
  const [today, setToday] = useState(offer && x.kind !== 'research');
  const [instead, setInstead] = useState(false);
  const { skips } = item.approval;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    const r = await onDone(offer && today, instead);
    setBusy(false);
    if (r?.error) setErr(r.error); else onClose();
  };
  return (
    <Dialog title={skips.length ? approveLabel(item.approval) : 'Approve and publish'} onClose={onClose}>
      <form onSubmit={submit} className="cm-form">
        <p style={{ margin: 0 }}>{x.kind === 'mention' ? 'It goes into News and insights on open-republic.co' : item.live ? 'It replaces the page that is on open-republic.co now' : `The page goes up at open-republic.co/insights/${x.slug}/`} in a few minutes, and its authors{item.approval.leadDone ? ' and the practice lead' : ''} are told by email.</p>
        <SkipTick skips={skips} checked={instead} onChange={setInstead} />
        {offer ? (
          <label className="cm-tick cm-tick-top"><input type="checkbox" checked={today} onChange={(ev) => setToday(ev.target.checked)} />
            <span>Date it today, {fmtDay(now)}<span className="cm-sub">Its date is {fmtDay(x.date)} now. The newest come first on the website.</span></span></label>
        ) : null}
        {warn.length ? (
          <div className="pa-note pa-note-warn"><strong>Worth a look first:</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: '18px' }}>{warn.map((k, i) => <li key={i}>{k.text}</li>)}</ul></div>
        ) : null}
        {err ? <p className="pa-note pa-note-warn" role="alert">{err}</p> : null}
        <div className="cm-dialog-acts">
          <button type="submit" className="pa-btn" disabled={busy || (skips.length > 0 && !instead)}>{busy ? 'Publishing…' : 'Approve and publish'}</button>
          <button type="button" className="pa-btn pa-btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}
