import { defineType, defineField } from 'sanity';
import { PERSON_PRACTICES, WORKSTREAMS } from '../../src/lib/taxonomy.js';
import { COUNTRIES } from '../../src/lib/countries.js';

export default defineType({
  name: 'person',
  title: 'Person',
  type: 'document',
  groups: [
    { name: 'basics', title: 'Basics', default: true },
    { name: 'profile', title: 'Profile page' },
    { name: 'meetings', title: 'Meetings' },
  ],
  fields: [
    defineField({ name: 'name', title: 'Full name', type: 'string', group: 'basics', validation: (r) => r.required() }),
    defineField({ name: 'slug', title: 'Web address', type: 'slug', group: 'basics', options: { source: 'name' }, description: 'The end of the profile page address, for example tochukwu-egesi.', validation: (r) => r.required() }),
    defineField({ name: 'firstName', title: 'First name (as used on buttons, for example "Email Toch")', type: 'string', group: 'basics' }),
    // Senior Advisors of the Global South DPI Learning Network are People too: they appear on the People page (in their own
    // section), on the Network members page and with a profile page like the team's, but not in the About photo row, on the
    // meetings page, in the contact form list or on the homepage map.
    defineField({ name: 'kind', title: 'Role', type: 'string', group: 'basics', initialValue: 'team',
      options: { list: [{ title: 'Open Republic team', value: 'team' }, { title: 'Senior Advisor (Global South DPI Learning Network)', value: 'advisor' }], layout: 'radio' },
      validation: (r) => r.required() }),
    defineField({ name: 'title', title: 'Job title', type: 'string', group: 'basics', description: 'For Senior Advisors: "Senior Advisor".', validation: (r) => r.required() }),
    // Toch, 29 December 2026: "when a staff is being set up, we should be able to select their practices".
    defineField({ name: 'practices', title: 'Practices', type: 'array', group: 'basics', of: [{ type: 'string' }],
      options: { list: PERSON_PRACTICES.map((p) => ({ title: p.title, value: p.key })), layout: 'grid' },
      description: 'Tick every practice they work in, starting with the one they lead. For someone who works across the whole firm, tick them all. Shown on their profile and under "Talk to me about" on the meetings page, in the order ticked. For Senior Advisors, also used by the Practice filter on the Network members page.',
      validation: (r) => r.min(1).error('Tick at least one practice') }),
    defineField({ name: 'basedIn', title: 'Country they are based in', type: 'string', group: 'basics', options: { list: COUNTRIES },
      hidden: ({ parent }) => !parent || parent.kind !== 'advisor', description: 'Shown on their tile, card and profile in place of a hub.',
      validation: (r) => r.custom((v, ctx) => (ctx.parent && ctx.parent.kind === 'advisor' && !v ? 'Choose the country they are based in' : true)) }),
    defineField({ name: 'memberLine', title: 'One line on their experience (Network members card)', type: 'string', group: 'basics',
      hidden: ({ parent }) => !parent || parent.kind !== 'advisor', description: 'For example "Former head of payment systems at a central bank".', validation: (r) => r.max(140) }),
    defineField({ name: 'email', title: 'Email address', type: 'string', group: 'basics', description: 'Used by the "Copy email" button on their profile and on any practice page they lead, and to deliver contact form messages addressed to them. Until it is entered, "Copy email" copies the general address from Website settings.', validation: (r) => r.regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { name: 'email' }).error('Enter a valid email address') }),
    defineField({ name: 'hub', title: 'Hub', type: 'reference', to: [{ type: 'hub' }], group: 'basics', hidden: ({ parent }) => !!parent && parent.kind === 'advisor',
      validation: (r) => r.custom((v, ctx) => (ctx.parent && ctx.parent.kind !== 'advisor' && !v ? 'Choose their hub' : true)) }),
    defineField({ name: 'photo', title: 'Photo', type: 'image', group: 'basics', options: { hotspot: true }, description: 'Square, at least 400 by 400 pixels. Shown in a circle. Without one, a plain placeholder shows.' }),
    defineField({ name: 'linkedin', title: 'LinkedIn profile link', type: 'url', group: 'basics' }),
    defineField({ name: 'order', title: 'Order on the People page', type: 'number', group: 'basics', initialValue: 99 }),
    defineField({ name: 'bookingUrl', title: 'Booking page link', type: 'url', group: 'meetings', description: 'Their Google Calendar booking page (calendar.app.google/...). Leave empty and the "Schedule a meeting" buttons go to the contact page. Senior Advisors usually have none.' }),
    defineField({ name: 'languages', title: 'Languages', type: 'array', group: 'meetings', of: [{ type: 'string' }], options: { layout: 'tags' }, description: 'For example English, French, Portuguese. Used by the meeting-language filter.' }),
    // Hidden since 29 December 2026, because no page shows them any more; what was entered before is kept.
    defineField({ name: 'workstreams', title: 'Workstreams', type: 'array', group: 'profile', hidden: true, of: [{ type: 'string' }],
      options: { list: WORKSTREAMS.map((w) => ({ title: w, value: w })), layout: 'grid' } }),
    defineField({ name: 'expertise', title: 'Areas of expertise', type: 'array', group: 'profile', hidden: true, of: [{ type: 'string' }] }),
    defineField({ name: 'intro', title: 'Opening paragraph', type: 'text', rows: 3, group: 'profile' }),
    defineField({ name: 'bio', title: 'Further paragraphs', type: 'array', group: 'profile', of: [{ type: 'text', rows: 4 }] }),
    defineField({ name: 'education', title: 'Education', type: 'array', group: 'profile', of: [{ type: 'string' }] }),
    // Experience highlights come from the Projects: tick "Show first in their Experience highlights" on the project's team.
    defineField({ name: 'countries', title: 'Countries they have worked in', type: 'array', group: 'profile', of: [{ type: 'string' }], options: { list: COUNTRIES }, description: 'Adds these countries to the map on the homepage.' }),
  ],
  orderings: [{ title: 'People page order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name', subtitle: 'title', media: 'photo' } },
  initialValue: { kind: 'team' },
});
