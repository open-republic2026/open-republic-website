import { defineType, defineField, defineArrayMember } from 'sanity';
import { TOPICS, SECTORS, JURISDICTIONS, jurisdictionName, areaName } from '../../src/lib/atlas/taxonomy.js';

const list = (pairs) => pairs.map(([value, title]) => ({ value, title }));

// One policy news story on Policy Atlas: a report, a press release or an official notice, in one country or regional
// body. Clients see the stories in their markets as they come in, flagged when a story is on one of their topics, names
// them or a company they watch, or moves a matter flagged for them. Link a story to the matters it is about.
export default defineType({
  name: 'atlasNews',
  title: 'News story',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Headline', type: 'string', validation: (r) => r.required().max(180),
      description: 'A plain headline in our words: what happened, who did it.' }),
    defineField({ name: 'date', title: 'Date', type: 'date', validation: (r) => r.required() }),
    defineField({ name: 'jurisdiction', title: 'Country or regional body', type: 'string', options: { list: list(JURISDICTIONS) }, validation: (r) => r.required() }),
    defineField({ name: 'publisher', title: 'Source', type: 'string', description: 'For example "Central Bank of Kenya" or "TechCabal".' }),
    defineField({ name: 'url', title: 'Link', type: 'url', validation: (r) => r.required() }),
    defineField({ name: 'summary', title: 'In short', type: 'text', rows: 3, validation: (r) => r.max(600),
      description: 'One to three sentences in our words. Do not paste the article.' }),
    defineField({ name: 'topics', title: 'Topics', type: 'array', of: [defineArrayMember({ type: 'string' })],
      options: { list: TOPICS.map(([value, title, area]) => ({ value, title: `${title} (${areaName(area)})` })) } }),
    defineField({ name: 'sectors', title: 'Who it affects', type: 'array', of: [defineArrayMember({ type: 'string' })], options: { list: list(SECTORS), layout: 'grid' } }),
    defineField({ name: 'mentions', title: 'Companies it names', type: 'array', of: [defineArrayMember({ type: 'string' })], options: { layout: 'tags' },
      description: 'Clients whose name, or a company they watch, is listed here see the story as aimed at them.' }),
    defineField({ name: 'matters', title: 'Policy matters it is about', type: 'array', of: [defineArrayMember({ type: 'reference', to: [{ type: 'atlasIssue' }] })],
      description: 'The story shows on each matter\'s page. Add the development to the matter\'s timeline too if it moves the matter on.' }),
  ],
  orderings: [{ title: 'Newest first', name: 'date', by: [{ field: 'date', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', date: 'date', jurisdiction: 'jurisdiction', publisher: 'publisher' },
    prepare: ({ title, date, jurisdiction, publisher }) => ({ title, subtitle: [date, jurisdictionName(jurisdiction), publisher].filter(Boolean).join(' · ') }),
  },
});
