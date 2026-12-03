import { defineType, defineField, defineArrayMember } from 'sanity';
import { PARTNER_GROUPS, PRACTICES, WORKSTREAMS } from '../../src/lib/taxonomy.js';

// "Organisation": every client, partner and Global South DPI Learning Network member, one entry each (Toch, 1 December
// 2026). Tick all the relationships that apply: an organisation can be a client and a network member at the same time
// (for example a central bank we have worked for that also joins the network), and it is listed once on the Clients and
// partners page, in its group, marked "Learning Network member" when that is ticked.
// - Clients and partners appear on the Clients and partners page (and get a page of their own) once an experience
//   entry is linked to them.
// - Learning Network members always appear there, and also on the network members page with a profile page at
//   /learning-network/members/<web address>/. When an institution signs up on the website (the "learning-network"
//   form in Netlify), the Partnership Lead checks the registration and enters it here: the Learning Network fields
//   follow the sign-up form, in the same order.
// Senior Advisors are People entries with the role "Senior Advisor", not entries here.
export const RELATIONSHIPS = [
  { title: 'Client', value: 'client' },
  { title: 'Partner', value: 'partner' },
  { title: 'Global South DPI Learning Network member', value: 'network' },
];
export const MEMBER_TYPES = ['Central bank', 'Identity agency', 'Payment switch operator', 'Data exchange operator', 'Data management agency',
  'Data protection authority', 'Financial institution', 'Service provider', 'Government ministry or agency', 'Other'];
export const EXCHANGE_FORMATS = ['Virtual calls', 'Learning visits to the institution', 'Expert-to-expert engagement'];

const isMember = (doc) => Array.isArray(doc?.relationship) && doc.relationship.includes('network');
const notMember = ({ document }) => !isMember(document);
const memberRequired = (r) => r.custom((v, ctx) => (isMember(ctx.document) && !v ? 'Needed for a Learning Network member' : true));

export default defineType({
  name: 'partner',
  title: 'Organisation',
  type: 'document',
  groups: [
    { name: 'basics', title: 'Organisation', default: true },
    { name: 'network', title: 'Learning Network', hidden: notMember },
    { name: 'share', title: 'What they can share', hidden: notMember },
    { name: 'contact', title: 'Contact person', hidden: notMember },
    { name: 'work', title: 'Projects and contributions', hidden: notMember },
  ],
  fields: [
    defineField({
      name: 'relationship', title: 'Relationship', type: 'array', group: 'basics', of: [{ type: 'string' }],
      options: { list: RELATIONSHIPS, layout: 'grid' },
      description: 'Tick all that apply. Ticking "Global South DPI Learning Network member" opens the Learning Network tabs and gives the organisation a profile on the network members page.',
      validation: (r) => r.min(1).error('Tick at least one'),
    }),
    defineField({ name: 'cleared', title: 'Cleared for publication', type: 'boolean', group: 'basics', initialValue: false, description: 'Only organisations that have agreed to be named appear on the website. For a Learning Network member, tick once its registration is accepted.' }),
    defineField({ name: 'name', title: 'Name', type: 'string', group: 'basics', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Web address', type: 'slug', group: 'basics', options: { source: 'name' }, description: 'For example central-bank-of-liberia. Used for its Clients and partners page (/partners/<web address>/) and its network profile (/learning-network/members/<web address>/).', validation: (r) => r.required() }),
    defineField({ name: 'short', title: 'Short form', type: 'string', group: 'basics', description: 'For example AfDB. Up to five letters. Not shown on the website (names only, no logos).', validation: (r) => r.max(5) }),
    defineField({ name: 'group', title: 'Group', type: 'string', group: 'basics', options: { list: PARTNER_GROUPS.map((g) => ({ title: g.title, value: g.key })) }, description: 'The group it sits in on the Clients and partners page.', validation: (r) => r.required() }),
    defineField({ name: 'where', title: 'Country or region', type: 'string', group: 'basics', validation: memberRequired }),
    defineField({ name: 'work', title: 'Selected work (one line)', type: 'string', group: 'basics', description: 'For a client or partner: the work behind the relationship, shown on its card.' }),
    defineField({ name: 'showOnHomepage', title: 'Show in the homepage Clients and partners strip', type: 'boolean', group: 'basics', initialValue: false }),
    defineField({ name: 'homeOrder', title: 'Order in the homepage strip', type: 'number', group: 'basics', hidden: ({ parent }) => !parent?.showOnHomepage }),
    defineField({ name: 'order', title: 'Order', type: 'number', group: 'basics', initialValue: 99, description: 'Lower numbers come first on the network members page; otherwise alphabetical.' }),

    // ---------------- Learning Network member (shown only when that relationship is ticked)
    defineField({ name: 'institutionType', title: 'Type of institution', type: 'string', group: 'network', hidden: notMember, options: { list: MEMBER_TYPES }, description: 'Shown above the name on the members page card and the profile.', validation: memberRequired }),
    defineField({ name: 'website', title: 'Website', type: 'string', group: 'network', hidden: notMember, description: 'As given on the sign-up form. Any text is accepted; when it looks like a web address (www.example.org or https://...), the profile shows a "Visit their website" button.' }),
    defineField({ name: 'since', title: 'Member since', type: 'date', group: 'network', hidden: notMember, options: { dateFormat: 'MMMM YYYY' }, description: 'Shown on the profile as month and year.' }),
    defineField({ name: 'line', title: 'One line on their experience', type: 'string', group: 'network', hidden: notMember, description: 'Shown on the members page card and under the name on the profile (and on the Clients and partners card when there is no selected work), for example "Running a national switch and onboarding participants".', validation: (r) => r.max(140) }),
    defineField({ name: 'about', title: 'About the institution', type: 'array', group: 'network', hidden: notMember, of: [defineArrayMember({ type: 'text', rows: 4 })], description: 'One or two short paragraphs.' }),
    defineField({ name: 'practices', title: 'Practices', type: 'array', group: 'share', hidden: notMember, of: [{ type: 'string' }],
      options: { list: PRACTICES.map((p) => ({ title: p.title, value: p.key })), layout: 'grid' },
      description: 'The practice areas they ticked on the sign-up form. Drives the Practice filter on the members page.' }),
    defineField({ name: 'workstreams', title: 'Workstreams', type: 'array', group: 'share', hidden: notMember, of: [{ type: 'string' }], options: { list: WORKSTREAMS.map((w) => ({ title: w, value: w })), layout: 'grid' } }),
    defineField({ name: 'topics', title: 'Topics they can share', type: 'array', group: 'share', hidden: notMember, of: [{ type: 'string' }], description: 'Short lines, for example "Onboarding banks and mobile money providers".' }),
    defineField({ name: 'formats', title: 'How they can host exchanges', type: 'array', group: 'share', hidden: notMember, of: [{ type: 'string' }], options: { list: EXCHANGE_FORMATS, layout: 'grid' } }),
    defineField({
      name: 'contact', title: 'Contact person', type: 'object', group: 'contact', hidden: notMember,
      fields: [
        defineField({ name: 'name', title: 'Name', type: 'string' }),
        defineField({ name: 'title', title: 'Job title', type: 'string' }),
        defineField({ name: 'email', title: 'Email address', type: 'string' }),
        defineField({ name: 'phone', title: 'Phone or WhatsApp', type: 'string' }),
      ],
    }),
    defineField({ name: 'showContact', title: 'Show the contact person\'s name and job title on the profile', type: 'boolean', group: 'contact', hidden: notMember, initialValue: false,
      description: 'Tick only if they agreed on the sign-up form ("Open Republic may show my name and job title..."). Otherwise the profile says to talk to us and we will put people in touch.' }),
    defineField({ name: 'showContactDetails', title: 'Also show their email address and phone number', type: 'boolean', group: 'contact', initialValue: false,
      hidden: ({ document, parent }) => !isMember(document) || !parent || !parent.showContact, description: 'Only with their written agreement.' }),
    defineField({ name: 'projects', title: 'Projects they have supported', type: 'array', group: 'work', hidden: notMember, of: [defineArrayMember({ type: 'reference', to: [{ type: 'project' }] })],
      description: 'Experience entries they contributed to as a peer exchange partner. Only entries cleared for publication appear. (Work we did for them as a client is linked from the experience entry itself.)' }),
    defineField({ name: 'contributions', title: 'Other contributions to the network', type: 'array', group: 'work', hidden: notMember, of: [{ type: 'string' }],
      description: 'For example "Co-facilitated the learning session on instant payment oversight, March 2027".' }),
  ],
  orderings: [{ title: 'Name', name: 'name', by: [{ field: 'name', direction: 'asc' }] }],
  preview: {
    select: { title: 'name', where: 'where', cleared: 'cleared', rel: 'relationship' },
    prepare: ({ title, where, cleared, rel }) => {
      const labels = (rel || []).map((v) => ({ client: 'Client', partner: 'Partner', network: 'Learning Network member' }[v])).filter(Boolean);
      return { title, subtitle: [cleared ? '' : 'Not cleared', labels.join(', '), where].filter(Boolean).join(' · ') };
    },
  },
});
