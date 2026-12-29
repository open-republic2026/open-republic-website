// The roles in Open Republic Comms, in the order the Team page lists them. Shared by the server
// (netlify/lib/comms-core.mjs) and the Team page, so both say the same. what: the Team page; you: the invitation
// ("As a writer, you can ..."). A higher rank can do everything a lower one can. Whatever their role, the lead of a
// practice approves what is written for that practice, except what they wrote themselves.
export const ROLES = {
  viewer: { name: 'Viewer', rank: 1, what: 'Reads everything and comments.', you: 'read everything and comment' },
  writer: { name: 'Writer', rank: 2, what: 'Also writes blogs, reports, news and the rest, and changes what they wrote.', you: 'write blogs, reports and news, change what you wrote, and comment' },
  editor: { name: 'Editor', rank: 3, what: 'Also changes anything the team is working on, newsletters included.', you: 'write, change anything the team is working on, and comment' },
  approver: { name: 'Comms manager', rank: 4, what: 'Also approves everything except what they wrote, and sends or schedules the newsletters. Steps in when a lead is away.', you: 'write, change anything, and approve everything except what you wrote' },
  owner: { name: 'Owner', rank: 5, what: 'Also chooses the practice leads, and adds and removes people.', you: 'write, change and approve everything except what you wrote, choose the practice leads, and add people' },
};
export const ROLE_ORDER = Object.keys(ROLES);
export const aRole = (role) => `${/^[aeiou]/i.test(ROLES[role].name) ? 'an' : 'a'} ${ROLES[role].name.toLowerCase()}`;
export const LEAD_NOTE = 'Whatever their role, the lead of a practice approves what is written for that practice, except what they wrote themselves.';
