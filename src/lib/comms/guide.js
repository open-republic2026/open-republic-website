// The guide to Comms for everyone who uses it (Toch, 29 December 2026: "draft a 2-5 guide for all the users on how the
// comms tool is used and managed. this guide should be available on the comms tool, the onboarding document and in the
// relevant folders in the shared drive"). The words are here once: Guide.jsx shows them in Comms, and the Google Doc in
// the shared drive is made from them (GUIDE_DOC). When something changes here, change the Doc too, and the other way round.
//
// Blocks: { p }, { steps: [[what, how]] }, { points: [text] }, { table: { head, rows } }, { note: [title, text] }.
// In the text: **bold**, and [words](#/team) for a page of Comms.
import { ROLES, ROLE_ORDER } from './roles.js';
import { PIECE_KINDS, PIECE_ORDER } from './pieces.js';
import { AREAS } from './newsletter.js';
import { PRACTICES } from '../taxonomy.js';

export const GUIDE_DOC = 'https://docs.google.com/document/d/1vlbsQyF4HpYuElZIh_MeQBtfVimMPuZVOEi9-eli6Xg/edit';
const practiceOf = { payments: 'pay', identity: 'id', egov: 'egov', openeconomy: 'oe' };

export const GUIDE = {
  title: 'How to use Comms',
  lead: 'Comms is where we write, review, approve and publish everything in News and insights on our website, and our four weekly newsletters. This guide is for everyone who uses it.',
  // the three things to know if you read nothing else
  short: [
    ['Two approvals', 'Nothing goes out until the practice lead has approved it, and then the comms manager.'],
    ['Saving is safe', 'What you save stays a draft. Only the final approval publishes it.'],
    ['We email you', 'You get an email with a link when something waits for you.'],
  ],
  sections: [
    { id: 'sign-in', title: 'Sign in', blocks: [
      { steps: [
        ['Go to open-republic.co/comms', 'Enter your work email address. An owner has to add you to Comms first.'],
        ['Open the email from Open Republic Comms', 'Press the link in it within 30 minutes. There is no password.'],
        ['Start', 'You stay signed in on that browser for 30 days.'],
      ] },
      { points: ['No email? Look in your spam folder. If it is not there, ask an owner whether you are on the [Team page](#/team), and with which address.',
        'Our website opens in March 2027. Until then its pages say “Coming soon” unless you have opened our private preview link. Comms works without it.'] },
    ] },
    { id: 'roles', title: 'What you can do', blocks: [
      { p: 'Each role can do what the ones above it can. The [Team page](#/team) shows who has which role.' },
      { table: { head: ['Role', 'What they do'], rows: ROLE_ORDER.map((k) => [ROLES[k].name, ROLES[k].what]) } },
      { p: 'A **practice lead** is not a separate role. Whoever leads a practice is the first to approve what is written for it, whatever their role.' },
    ] },
    { id: 'approval', title: 'How something goes out', blocks: [
      { steps: [
        ['Someone writes it', 'They choose the practice it speaks to and send it for review.'],
        ['The practice lead approves it', 'They read it, change it or ask for changes. Their approval publishes nothing: it sends it to the comms manager.'],
        ['The comms manager approves and publishes it', 'They read it, change it or ask for changes. Their approval puts it on the website, and sends the email if it is a newsletter.'],
      ] },
      { points: [
        'It goes **straight to the comms manager** when the lead wrote it, when the lead cannot sign in to Comms, or when it speaks for the whole firm and not for one practice. A blog or a report always needs a practice.',
        'If the comms manager asks for changes, the writer makes them and the lead approves it again. The lead also approves it again when a writer or an editor changes it after their approval.',
        'Nobody publishes their own writing alone. Someone else has always approved it first.',
        'While we have no comms manager, an owner gives the final approval.',
        'A change to a page that is already on the website takes the same steps. The website keeps the old version until the change is approved.',
      ] },
    ] },
    { id: 'write', title: 'Write something', blocks: [
      { steps: [
        ['Press Write something', 'Choose what you are writing. You need to be a writer or above.'],
        ['Choose the people and the practice', 'Add every author, in the order their names should appear. The practice decides who approves it first.'],
        ['Write it, or paste it from Google Docs or Word', 'Add a summary of one or two sentences, and a photo with a description and its credit. A report can carry a PDF of up to 5.5 MB.'],
        ['Press Save as you go', 'Press See the page to read it as it will look on the website.'],
        ['Press Send for review', 'The list beside your text shows what is still missing. You can add a note for the person who approves it.'],
      ] },
      { points: ['If changes are asked for, you get an email, and it is back under [Drafts](#/drafts), marked “For you to change”. Make the changes, then send it for review again.',
        'If you close the page before saving, Comms keeps what you wrote in that browser and shows it when you come back.'] },
      { p: 'You can write six kinds of things. All of them appear in News and insights.' },
      { table: { head: ['Kind', 'What it is'], rows: PIECE_ORDER.map((k) => [PIECE_KINDS[k].name, PIECE_KINDS[k].what]) } },
    ] },
    { id: 'approve', title: 'Approve something', blocks: [
      { steps: [
        ['Open it from the email, or from To approve', 'What waits for you comes first in the list, and the number in the menu counts it.'],
        ['Read it as it will look, and read the checks', 'A red check has to be fixed before anyone can approve it. An orange one is worth a look.'],
        ['Decide', 'Press Approve, or Edit to change it yourself, or Ask for changes and say what should change. Set aside keeps it for later without publishing it.'],
      ] },
      { points: ['Questions go under Comment, on the same page. The writers, or the lead of a newsletter, get an email, and so does the person it waits for.', 'Activity shows who wrote, changed and approved it, and when.'] },
    ] },
    { id: 'newsletters', title: 'The weekly newsletters', blocks: [
      { p: 'Nobody has to start these. Each issue is prepared for us and arrives under [To approve](#/) on the morning of its day.' },
      { table: { head: ['Newsletter', 'Day', 'Practice'], rows: Object.entries(AREAS).map(([k, a]) => [a.name, a.dayName, PRACTICES.find((p) => p.key === practiceOf[k]).title]) } },
      { points: [
        '**The lead** reads both the email and the website page, and presses Email me a test to see it in their own inbox. The newsletter goes out in the lead’s name.',
        '**The comms manager** chooses when the email goes: Send it now, Schedule it (in Kenya time) or Not yet. A sent email cannot be taken back. A scheduled one can be stopped.',
        'Make every change in Comms, not in Brevo. Comms changes the email and the website page together.',
      ] },
    ] },
    { id: 'away', title: 'When someone is away', blocks: [
      { points: [
        '**The comms manager is away.** On the [Team page](#/team) they press Choose who stands in, and choose a person and the days. That person gets an email, and everything goes to them for the final approval. The comms manager presses I am back to end it early.',
        '**The comms manager cannot do it themselves.** An owner chooses who stands in, and can choose someone else at any time.',
        '**The practice lead is away.** The comms manager can publish without them, by ticking that it goes ahead without them. The lead gets an email about it. If it is for longer, an owner chooses another lead.',
        '**Nobody stands in.** An owner can publish without the comms manager in the same way.',
      ] },
    ] },
    { id: 'manage', title: 'Manage Comms', blocks: [
      { p: 'Owners do this on the [Team page](#/team).' },
      { table: { head: ['To', 'Do this'], rows: [
        ['Add someone', 'Fill in Add someone: name, work email and role. They get an email with a link that works for 7 days.'],
        ['Change what someone can do', 'Choose another role beside their name. It counts from their next click.'],
        ['Hand over the comms manager role', 'Give the new person the role Comms manager, and the old one another role.'],
        ['Choose a practice lead', 'Choose a name beside the practice. The new lead also signs its newsletter. If they cannot sign in yet, give them access beside their name.'],
        ['Take someone off', 'Press Remove on the day they leave us. What they wrote keeps their name.'],
      ] } },
      { points: ['Only the comms manager or an owner can take a page off the website. It becomes a draft again, so nothing is lost.'] },
      { note: ['Questions', 'Ask the comms manager about what we publish and when. If something in Comms does not work, tell an owner what you were doing and what you saw.'] },
    ] },
  ],
};
