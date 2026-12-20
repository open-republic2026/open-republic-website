import { defineType, defineField } from 'sanity';

// One open role on the Careers page. Roles are listed in order; an "open application" shows as the highlighted
// card below the list (for exceptional people who have not seen a role that fits).
export default defineType({
  name: 'role',
  title: 'Open role',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Role', type: 'string', description: 'For example "Senior Associate". For the open application, the heading of the card.', validation: (r) => r.required() }),
    defineField({ name: 'summary', title: 'One or two lines on the role', type: 'text', rows: 3, validation: (r) => r.max(320) }),
    defineField({ name: 'team', title: 'Practice or team', type: 'string', description: 'For example "All practices" or "Senior bench, all practices".' }),
    defineField({ name: 'location', title: 'Location', type: 'string', description: 'Usually "Global": we hire everywhere.' }),
    defineField({ name: 'url', title: 'Dover job link', type: 'url', validation: (r) => r.uri({ scheme: ['https'] }),
      description: 'The job posting on Dover (jobs.dover.com), where candidates upload their CV, complete the capability checklist and apply. Leave empty to use the careers page link in Website settings.' }),
    defineField({ name: 'open', title: 'Open application', type: 'boolean', initialValue: false,
      description: 'Tick for the open application card ("Show us what you can do"), shown below the list. Link it to the open application on Dover.' }),
    defineField({ name: 'order', title: 'Order', type: 'number', initialValue: 99 }),
  ],
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'title', location: 'location', open: 'open' },
    prepare: ({ title, location, open }) => ({ title, subtitle: open ? 'Open application' : location }),
  },
});
