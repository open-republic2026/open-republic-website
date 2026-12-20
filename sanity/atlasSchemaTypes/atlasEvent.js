import { defineType, defineField, defineArrayMember } from 'sanity';
import { TOPICS, EVENT_FORMATS, JURISDICTIONS, jurisdictionName, areaName, formatName } from '../../src/lib/atlas/taxonomy.js';
import { COUNTRY_LIST } from '../../src/lib/country-list.js';

const list = (pairs) => pairs.map(([value, title]) => ({ value, title }));

// An event that policymakers attend: a conference, a regulators' forum, a public consultation meeting or a workshop.
// Clients see the events in their markets (the countries and regional bodies listed under "Markets it matters to").
export default defineType({
  name: 'atlasEvent',
  title: 'Event',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Name', type: 'string', validation: (r) => r.required().max(160) }),
    defineField({ name: 'organiser', title: 'Organiser', type: 'string' }),
    defineField({ name: 'start', title: 'Starts', type: 'date', validation: (r) => r.required() }),
    defineField({ name: 'end', title: 'Ends', type: 'date', description: 'Leave empty for a one-day event.' }),
    defineField({ name: 'city', title: 'City', type: 'string', description: 'Or "Online".' }),
    defineField({ name: 'country', title: 'Country', type: 'string', options: { list: list(COUNTRY_LIST) } }),
    defineField({ name: 'format', title: 'Kind of event', type: 'string', options: { list: list(EVENT_FORMATS) } }),
    defineField({ name: 'jurisdictions', title: 'Markets it matters to', type: 'array', of: [defineArrayMember({ type: 'string' })], options: { list: list(JURISDICTIONS) },
      validation: (r) => r.min(1), description: 'The host country, and the regional bodies (or AFRICA) whose policymakers attend.' }),
    defineField({ name: 'topics', title: 'Topics', type: 'array', of: [defineArrayMember({ type: 'string' })],
      options: { list: TOPICS.map(([value, title, area]) => ({ value, title: `${title} (${areaName(area)})` })) } }),
    defineField({ name: 'policymakers', title: 'Policymakers expected', type: 'text', rows: 2,
      description: 'Who usually attends or speaks, from the programme or past editions, for example "Central bank governors from the EAC; the Ministry of ICT".' }),
    defineField({ name: 'summary', title: 'In short', type: 'text', rows: 3 }),
    defineField({ name: 'url', title: 'Event page', type: 'url' }),
    defineField({ name: 'registration', title: 'How to take part', type: 'string', description: 'For example "Free, registration required" or "Invitation only".' }),
  ],
  orderings: [{ title: 'Soonest first', name: 'start', by: [{ field: 'start', direction: 'asc' }] }],
  preview: {
    select: { title: 'title', start: 'start', city: 'city', format: 'format', j: 'jurisdictions' },
    prepare: ({ title, start, city, format, j }) => ({ title, subtitle: [start, city, formatName(format), (j || []).map(jurisdictionName).join(', ')].filter(Boolean).join(' · ') }),
  },
});
