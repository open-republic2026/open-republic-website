import { defineType, defineField, defineArrayMember } from 'sanity';
import { PRACTICES } from '../../src/lib/taxonomy.js';
import { COUNTRIES, REGIONS } from '../../src/lib/countries.js';

// "Media mentions": one article that mentions Open Republic. The newest four show in the strip on the homepage and
// About (with "See more media mentions"); all of them show under the "Media mentions" tab on the Insights page.
// Every card opens the article where it was published, in a new tab.
export default defineType({
  name: 'mediaMention',
  title: 'Media mention',
  type: 'document',
  groups: [
    { name: 'content', title: 'Article', default: true },
    { name: 'filters', title: 'Filters' },
  ],
  fields: [
    defineField({ name: 'outlet', title: 'Publication', type: 'string', group: 'content', description: 'For example "TechCabal". Used as the logo\'s description, in "Media mention · TechCabal" and, until the logo is added, in its place.', validation: (r) => r.required() }),
    defineField({ name: 'logo', title: 'Publication logo', type: 'image', group: 'content', description: 'The cards lead with the publication\'s logo, in place of its name. Use the official file from the publication (its press or brand page), ideally SVG or a PNG with a transparent background at least 400 pixels wide. Until it is added, the card shows the name.', validation: (r) => r.required().warning('Add the logo: media mention cards show logos, not names.') }),
    defineField({ name: 'headline', title: 'Headline', type: 'string', group: 'content', description: 'The article headline, as published.', validation: (r) => r.required().max(160) }),
    defineField({ name: 'url', title: 'Link to the article', type: 'url', group: 'content', description: 'Clicking the card opens this, in a new tab.', validation: (r) => r.required().uri({ scheme: ['http', 'https'] }) }),
    defineField({ name: 'date', title: 'Date published', type: 'date', group: 'content', description: 'Newest first; shown as month and year.', validation: (r) => r.required() }),
    defineField({ name: 'summary', title: 'One line on the article', type: 'text', rows: 2, group: 'content', description: 'Optional. Shown under the headline on the Insights page, for example "Betty Chiwayu on what makes instant payments inclusive".', validation: (r) => r.max(200) }),
    defineField({ name: 'show', title: 'Show on the website', type: 'boolean', group: 'content', initialValue: true, description: 'Untick to hide it everywhere without deleting it.' }),
    defineField({ name: 'people', title: 'Specialists featured or quoted', type: 'array', group: 'filters', of: [defineArrayMember({ type: 'reference', to: [{ type: 'person' }] })], description: 'Optional. Shown on the card and used by the Specialist filter on the Insights page.' }),
    defineField({ name: 'practice', title: 'Practice', type: 'string', group: 'filters', options: { list: PRACTICES.map((p) => ({ title: p.title, value: p.key })) }, description: 'Optional. Used by the Practice filter.' }),
    defineField({ name: 'countries', title: 'Countries or regions', type: 'array', of: [{ type: 'string' }], group: 'filters', options: { list: REGIONS.concat(COUNTRIES) }, description: 'Optional. Used by the Country or region filter.' }),
  ],
  orderings: [{ title: 'Newest first', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
  preview: {
    select: { title: 'headline', outlet: 'outlet', date: 'date', media: 'logo', show: 'show' },
    prepare: ({ title, outlet, date, media, show }) => ({ title, subtitle: [show === false ? 'Hidden' : '', outlet, date].filter(Boolean).join(' · '), media }),
  },
});
