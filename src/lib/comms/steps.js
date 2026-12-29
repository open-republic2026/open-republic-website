// The two approvals everything in Comms needs before it goes out (Toch, 29 December 2026): "it goes to the practice lead
// for approval. The practice lead reviews it and approves it, or makes edits or requests for edits, and then it goes to
// the comms manager for approval and publication. The comms manager needs to see anything before it leaves."
//
// Step 1, the practice lead: reads it, changes it or asks for changes, and approves it. Nothing is published by that.
// There is no step 1 when the lead wrote it, cannot sign in, or there is none.
// Step 2, the comms manager: reads it, changes it or asks for changes, and gives the final approval, which publishes it.
// An owner does this while there is no comms manager.
//
// So that somebody other than its author has always approved what goes out: a comms manager (or owner) who wrote it can
// publish it once the practice lead has approved it, but not when there is no step 1.
// When someone is away, a comms manager or owner can go ahead without the lead, and an owner without the comms manager.
// They have to say so (skips), and whoever was left out is told by email.
//
// Shared by the server (comms-core.mjs for newsletters, comms-pieces.mjs for the rest) and the pages, so the form says
// who approves something exactly as the server will decide it.
const FINAL_ROLES = { approver: 'comms manager', owner: 'owner' };
const NONE = new Set();

// lead: { email, name } or null; wrote: the emails of whoever wrote it (none for a newsletter, which the weekly task
// prepares); approved: the lead's approval, if it still counts ({ by, name, at }); members: who can sign in
export function approvalSteps({ lead = null, wrote = NONE, approved = null }, members = []) {
  const leadCanSignIn = !!lead && members.some((m) => m.email === lead.email);
  const leadIsAuthor = !!lead && wrote.has(lead.email);
  const leadDone = approved && approved.by && !wrote.has(approved.by) ? approved : null;
  const stage = lead && leadCanSignIn && !leadIsAuthor && !leadDone ? 'lead' : 'final';
  const reviewed = stage === 'lead' || !!leadDone;
  const pool = members.filter((m) => FINAL_ROLES[m.role] && (reviewed || !wrote.has(m.email)))
    .map((m) => ({ email: m.email, name: m.name || m.email, role: FINAL_ROLES[m.role] }));
  const managers = pool.filter((p) => p.role === 'comms manager');
  const owners = pool.filter((p) => p.role === 'owner');
  const final = managers.length ? managers : owners;
  return {
    lead, leadCanSignIn, leadIsAuthor, leadDone, stage, wrote,
    final, standIns: managers.length ? owners : [],
    hasManager: members.some((m) => m.role === 'approver'),
    // asked: who it waits for now, and who is emailed
    asked: stage === 'lead' ? [{ email: lead.email, name: lead.name, role: 'practice lead' }] : final,
    nobody: !final.length,
  };
}

// What one person may do at the step it is at. approve: it is theirs to approve, or they may step in; publishes: their
// approval is the final one; skips: the people whose approval they would go ahead without
export function approvalRights(S, viewer) {
  const has = (list) => !!viewer && list.some((p) => p.email === viewer.email);
  const mine = !!viewer && S.wrote.has(viewer.email);
  const isLead = !!viewer && !!S.lead && S.lead.email === viewer.email;
  const final = has(S.final);
  const standIn = has(S.standIns);
  const r = { mine, isLead, approve: false, publishes: false, skips: [] };
  // a lead who is also the comms manager (or the owner, while there is none) has then seen it as both
  if (S.stage === 'lead' && isLead) return { ...r, approve: true, publishes: final };
  if (!(final || standIn) || (S.stage === 'lead' && mine)) return r;
  return { ...r, approve: true, publishes: true, skips: [...(S.stage === 'lead' ? S.asked : []), ...(final ? [] : S.final)] };
}

export const stageText = (S) => (S.nobody ? 'Waiting for approval' : S.stage === 'lead' ? 'With the practice lead' : S.final[0].role === 'owner' ? 'With an owner' : 'With the comms manager');
export const listWith = (xs, word) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} ${word} ${xs[xs.length - 1]}` : xs[0] || '');
export const namesWithRoles = (people, word = 'and') => listWith(people.map((p) => `${p.name} (${p.role})`), word);

// What the pages need of it, without anyone's email address
export function approvalView(S, viewer) {
  const R = approvalRights(S, viewer);
  const bare = (list) => list.map(({ email, name, role }) => ({ name, role, you: !!viewer && email === viewer.email }));
  return {
    stage: S.stage, nobody: S.nobody, hasManager: S.hasManager,
    // the lead is also the one who gives the final approval, so theirs does both
    both: S.stage === 'lead' && S.final.some((p) => p.email === S.lead.email),
    leadDone: S.leadDone ? { name: S.leadDone.name || S.leadDone.by, at: S.leadDone.at || '', you: !!viewer && S.leadDone.by === viewer.email } : null,
    final: bare(S.final), standIns: bare(S.standIns), asked: bare(S.asked),
    publishes: R.publishes, skips: bare(R.skips),
  };
}

// Each step in a sentence. ap: approvalView with lead ({ name, access, author }) and what the lead leads (leads).
// The card has the person's name above it, so those who have a part say only what they do
const first = (name) => String(name || '').split(' ')[0];
export function leadStepText(ap) {
  const l = ap.lead;
  const on = ap.nobody ? '' : `, so it goes straight to ${ap.final[0].role === 'owner' ? 'an owner' : 'the comms manager'}`;
  if (ap.leadDone) return '';
  if (l?.author) return `${first(l.name)} leads ${ap.leads} and wrote it${on}.`;
  if (l && !l.access) return `${first(l.name)} leads ${ap.leads} but cannot sign in to Comms yet${on}. An owner can give ${first(l.name)} access on the Team page.`;
  if (l) return `Leads ${ap.leads}. Reads it, changes it or asks for changes, and approves it.`;
  return `${ap.none}${on}.`;
}
export function finalStepText(ap) {
  if (ap.nobody) return 'Nobody can give the final approval yet: the only people who can are the ones who wrote it, and no practice lead reads it first. An owner can add a comms manager on the Team page.';
  if (ap.both) return `${first(ap.lead.name)} also gives the final approval${ap.hasManager ? '' : ', as an owner, because there is no comms manager yet'}, so approving it once ${ap.newsletter ? 'publishes it and sends the email' : 'publishes it'}.`;
  const who = listWith(ap.final.map((p) => p.name), 'or');
  const what = 'eads it, changes it or asks for changes, and gives the final approval.';
  const then = `That ${ap.newsletter ? 'publishes it and sends the email' : 'publishes it'}.`;
  if (ap.final[0].role !== 'owner') return `R${what} ${then}`;
  return `${ap.hasManager ? 'The comms manager wrote it' : 'There is no comms manager yet'}, so ${who} r${what} ${then}`;
}
// Both in one line, for the form
export function approvalText(ap) {
  if (ap.nobody) return finalStepText(ap);
  if (ap.both) return `${ap.lead.name} leads ${ap.leads} and also gives the final approval, so approving it once publishes it.`;
  const who = `${listWith(ap.final.map((p) => p.name), 'or')} (${ap.final[0].role})`;
  if (ap.stage === 'lead') return `${ap.lead.name} leads ${ap.leads} and approves it first. ${who} then gives the final approval and publishes it.`;
  return `${leadStepText(ap)} ${who} gives the final approval and publishes it.`;
}
