import { defineType, defineField, defineArrayMember } from 'sanity';
import { PRACTICES, WORKSTREAMS } from '../../src/lib/taxonomy.js';
import { COUNTRIES, REGIONS } from '../../src/lib/countries.js';

export default defineType({
  name: 'project',
  title: 'Experience entry',
  type: 'document',
  fields: [
    defineField({ name: 'cleared', title: 'Cleared for publication', type: 'boolean', initialValue: false, description: 'Only entries cleared by the client and the team appear on the website.' }),
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Web address', type: 'slug', options: { source: 'title' }, validation: (r) => r.required() }),
    defineField({ name: 'origin', title: 'Delivered by', type: 'string', options: { list: [{ title: 'Open Republic', value: 'dp' }, { title: 'Our specialists, in previous roles', value: 'earlier' }], layout: 'radio' }, initialValue: 'dp', validation: (r) => r.required() }),
    defineField({ name: 'practice', title: 'Practice', type: 'string', options: { list: PRACTICES.map((p) => ({ title: p.title, value: p.key })) }, validation: (r) => r.required() }),
    defineField({ name: 'client', title: 'Client (as written on the page)', type: 'string', description: 'For example "Central Bank of Liberia, World Bank financed".' }),
    defineField({
      name: 'clients', title: 'Clients and partners', type: 'array',
      description: 'The organisations this work was for or with. Each one lists this entry on its own page, and this entry links to them.',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'partner' }] })],
    }),
    defineField({ name: 'countries', title: 'Countries or regions', type: 'array', of: [{ type: 'string' }], options: { list: REGIONS.concat(COUNTRIES) } }),
    defineField({ name: 'years', title: 'Years', type: 'string', description: 'For example "2025 to 2027".' }),
    defineField({ name: 'workstreams', title: 'Workstreams', type: 'array', of: [{ type: 'string' }], options: { list: WORKSTREAMS, layout: 'grid' } }),
    defineField({
      name: 'team', title: 'Our team on this work', type: 'array',
      of: [defineArrayMember({
        type: 'object', name: 'teamMember',
        fields: [
          { name: 'person', title: 'Person', type: 'reference', to: [{ type: 'person' }] },
          { name: 'role', title: 'Role', type: 'string' },
          { name: 'highlight', title: 'Show first in their Experience highlights', type: 'boolean', initialValue: false, description: 'Their profile page shows four entries, with their role. Ticked ones come first; the rest are filled in the order of the Experience page.' },
        ],
        preview: { select: { title: 'person.name', subtitle: 'role', highlight: 'highlight' }, prepare: ({ title, subtitle, highlight }) => ({ title: (highlight ? '★ ' : '') + (title || ''), subtitle }) },
      })],
    }),
    defineField({ name: 'summary', title: 'Summary (one or two sentences)', type: 'text', rows: 3, validation: (r) => r.required().max(320) }),
    defineField({ name: 'challenge', title: 'The challenge', type: 'text', rows: 6 }),
    defineField({ name: 'scope', title: 'Scope of work', type: 'array', of: [{ type: 'text', rows: 2 }] }),
    defineField({ name: 'outputs', title: 'Key outputs', type: 'array', of: [{ type: 'text', rows: 2 }] }),
    defineField({ name: 'order', title: 'Order on the Experience page', type: 'number', initialValue: 99 }),
  ],
  orderings: [{ title: 'Experience page order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'title', client: 'client', cleared: 'cleared' },
    prepare: ({ title, client, cleared }) => ({ title, subtitle: (cleared ? '' : 'Not cleared · ') + (client || '') }),
  },
});
