// The roles in Open Republic Comms, in the order the Team page lists them. Shared by the server
// (netlify/lib/comms-core.mjs) and the Team page, so both say the same. what: the Team page; you: the invitation
// ("As a writer, you can ..."). A higher rank can do everything a lower one can. Whatever their role, the lead of a
// practice approves what is written for that practice first; the comms manager then gives the final approval (steps.js).
export const ROLES = {
  viewer: { name: 'Viewer', rank: 1, what: 'Reads everything and comments.', you: 'read everything and comment' },
  writer: { name: 'Writer', rank: 2, what: 'Also writes blogs, reports, news and the rest, and changes what they wrote.', you: 'write blogs, reports and news, change what you wrote, and comment' },
  editor: { name: 'Editor', rank: 3, what: 'Also changes anything the team is working on, newsletters included.', you: 'write, change anything the team is working on, and comment' },
  approver: { name: 'Comms manager', rank: 4, what: 'Sees everything before it goes out. Changes it or asks for changes, gives the final approval, publishes it, and sends the newsletters. Names who stands in when they are away.', you: 'see everything before it goes out, change it or ask for changes, give it the final approval and publish it' },
  owner: { name: 'Owner', rank: 5, what: 'Also chooses the practice leads, adds and removes people, and can choose who stands in for the comms manager. Gives the final approval while there is no comms manager, or when they are away and nobody stands in.', you: 'write and change everything, choose the practice leads, add people, choose who stands in for the comms manager, and give the final approval when nobody else can' },
};
export const ROLE_ORDER = Object.keys(ROLES);
export const aRole = (role) => `${/^[aeiou]/i.test(ROLES[role].name) ? 'an' : 'a'} ${ROLES[role].name.toLowerCase()}`;
export const LEAD_NOTE = 'Whatever their role, the lead of a practice is the first to approve what is written for that practice, except what they wrote themselves.';
