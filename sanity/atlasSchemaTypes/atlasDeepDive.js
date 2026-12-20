import { defineType, defineField, defineArrayMember } from 'sanity';
import { REQUEST_KINDS, REQUEST_STATUS, requestKindName, requestStatusName } from '../../src/lib/atlas/taxonomy.js';

const list = (pairs) => pairs.map(([value, title]) => ({ value, title }));

// A client's request and what Open Republic delivers for it: a deep dive, a policy response, an introduction, an answer
// or a plan upgrade. Clients send most of these from the portal; the team updates them from the portal's Clients page
// (or here) and attaches the PDF. Only that client (and Open Republic) sees it. (The type is still called atlasDeepDive:
// deep dives were the first kind.)
export default defineType({
  name: 'atlasDeepDive',
  title: 'Client request',
  type: 'document',
  groups: [
    { name: 'main', title: 'Request', default: true },
    { name: 'delivery', title: 'Delivery' },
  ],
  fields: [
    defineField({ name: 'kind', title: 'Kind', type: 'string', group: 'main', options: { list: list(REQUEST_KINDS) }, initialValue: 'deep-dive' }),
    defineField({ name: 'title', title: 'Title', type: 'string', group: 'main', validation: (r) => r.required() }),
    defineField({ name: 'organisation', title: 'For', type: 'reference', group: 'main', to: [{ type: 'atlasOrganisation' }], validation: (r) => r.required() }),
    defineField({ name: 'status', title: 'Where it stands', type: 'string', group: 'main', initialValue: 'received', options: { list: list(REQUEST_STATUS) },
      description: 'The client sees this. "Delivered" also needs the PDF or a summary.' }),
    defineField({ name: 'issues', title: 'Policy matters it covers', type: 'array', group: 'main', of: [defineArrayMember({ type: 'reference', to: [{ type: 'atlasIssue' }] })] }),
    defineField({ name: 'message', title: 'What the client asked', type: 'text', rows: 4, group: 'main', readOnly: ({ document }) => !!document?.requestedAt }),
    defineField({ name: 'requestedBy', title: 'Asked by', type: 'string', group: 'main', readOnly: true }),
    defineField({ name: 'requestedAt', title: 'Asked on', type: 'datetime', group: 'main', readOnly: true }),
    defineField({ name: 'price', title: 'Price', type: 'string', group: 'main', description: 'For example US$5,000 for a policy response without the retainer.' }),
    defineField({ name: 'date', title: 'Date', type: 'date', group: 'delivery', validation: (r) => r.required(), description: 'When it was asked for, or delivered for older records.' }),
    defineField({ name: 'updates', title: 'Updates for the client', type: 'array', group: 'delivery',
      of: [defineArrayMember({ type: 'object', name: 'update', fields: [
        defineField({ name: 'date', title: 'Date', type: 'date', validation: (r) => r.required() }),
        defineField({ name: 'text', title: 'Update', type: 'text', rows: 2, validation: (r) => r.required() }),
      ], preview: { select: { title: 'text', subtitle: 'date' } } })] }),
    defineField({ name: 'summary', title: 'In short', type: 'text', rows: 4, group: 'delivery' }),
    defineField({ name: 'file', title: 'PDF', type: 'file', group: 'delivery', options: { accept: 'application/pdf' } }),
    defineField({ name: 'deliveredAt', title: 'Delivered on', type: 'date', group: 'delivery' }),
  ],
  orderings: [{ title: 'Newest first', name: 'date', by: [{ field: 'date', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', org: 'organisation.name', date: 'date', status: 'status', kind: 'kind' },
    prepare: ({ title, org, date, status, kind }) => ({ title, subtitle: [org, requestKindName(kind || 'deep-dive'), date, requestStatusName({ requested: 'received', writing: 'drafting' }[status] || status)].filter(Boolean).join(' · ') }),
  },
});
