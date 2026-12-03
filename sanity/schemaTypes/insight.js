import { defineType, defineField, defineArrayMember } from 'sanity';
import { INSIGHT_KINDS, PATTERN_CHOICES, PRACTICES } from '../../src/lib/taxonomy.js';
import { COUNTRIES, REGIONS } from '../../src/lib/countries.js';

// One Insight is one card on the Insights page and one page at /insights/<web address>/.
// The tabs below follow the page from top to bottom; fields for podcasts and events appear only for those types.
const only = (...kinds) => ({ parent }) => !kinds.includes(parent?.kind);
const KIND_TITLE = Object.fromEntries(INSIGHT_KINDS.map((k) => [k.key, k.title]));

export default defineType({
  name: 'insight',
  title: 'Insight',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'people', title: 'People' },
    { name: 'details', title: 'Podcast, event or report' },
    { name: 'card', title: 'Picture and card' },
    { name: 'filters', title: 'Filters' },
  ],
  fields: [
    // ---------------------------------------------------------------- Content: the header and the article
    defineField({ name: 'title', title: 'Title', type: 'string', group: 'content', validation: (r) => r.required().max(120) }),
    defineField({ name: 'slug', title: 'Web address', type: 'slug', group: 'content', options: { source: 'title' }, description: 'The page lives at /insights/<web address>/.', validation: (r) => r.required() }),
    defineField({ name: 'kind', title: 'Type', type: 'string', group: 'content', options: { list: INSIGHT_KINDS.map((k) => ({ title: k.title, value: k.key })), layout: 'radio' },
      description: 'Decides the tab it appears under and the parts of the page it gets: a key points box and report download (research), the author at the top (blog), a player (podcast) or event details (event).', validation: (r) => r.required() }),
    defineField({ name: 'label', title: 'Label after the type', type: 'string', group: 'content', description: 'Shown as "Research · Payments" or "Blog · Our approach". For example a practice, a theme, a month or the podcast name.' }),
    defineField({ name: 'date', title: 'Date', type: 'date', group: 'content', initialValue: () => new Date().toISOString().slice(0, 10),
      description: 'Publication date, shown on the card and the page. Newest first on the website.', validation: (r) => r.required() }),
    defineField({ name: 'summary', title: 'Summary', type: 'text', rows: 3, group: 'content', description: 'One or two sentences. Shown on the card and under the title on the page.', validation: (r) => r.required().max(320) }),
    defineField({ name: 'keyPoints', title: 'Key points', type: 'array', of: [{ type: 'text', rows: 2 }], group: 'content',
      description: 'Optional, up to five. Shown in a box above the article: "Key points" on news, research and blogs, "In this episode" on podcasts, "Talk to us about" on events.', validation: (r) => r.max(5) }),
    defineField({
      name: 'body', title: 'Article', type: 'array', group: 'content',
      description: 'Paragraphs, headings, quotes, lists, links and pictures. For a podcast, the episode notes; for an event, what it is about.',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{ title: 'Paragraph', value: 'normal' }, { title: 'Heading', value: 'h2' }, { title: 'Subheading', value: 'h3' }, { title: 'Quote', value: 'blockquote' }],
          lists: [{ title: 'Bullets', value: 'bullet' }, { title: 'Numbers', value: 'number' }],
          marks: {
            decorators: [{ title: 'Bold', value: 'strong' }, { title: 'Italic', value: 'em' }],
            annotations: [{ name: 'link', type: 'object', title: 'Link', fields: [{ name: 'href', type: 'url', title: 'Address', validation: (r) => r.uri({ allowRelative: true, scheme: ['http', 'https', 'mailto'] }) }] }],
          },
        }),
        defineArrayMember({
          type: 'image', name: 'figure', title: 'Picture', options: { hotspot: true },
          fields: [
            { name: 'alt', title: 'Description for screen readers', type: 'string', validation: (r) => r.required() },
            { name: 'caption', title: 'Caption', type: 'string' },
          ],
        }),
      ],
    }),

    // ---------------------------------------------------------------- People
    defineField({ name: 'authors', title: 'Authors, hosts or who you will meet', type: 'array', group: 'people', of: [defineArrayMember({ type: 'reference', to: [{ type: 'person' }] })],
      description: 'Shown as "Written by" on news and research, "About the author" on blogs (the first author also opens the post), "Hosted by" on podcasts and "Who you will meet" on events, linking to their profiles. Also drives the Specialist filter.',
      validation: (r) => r.custom((v, ctx) => (ctx.document?.kind === 'blog' && !(v && v.length) ? 'A blog needs an author.' : true)) }),
    defineField({ name: 'guests', title: 'Guests', type: 'array', group: 'people', hidden: only('podcast'),
      of: [defineArrayMember({ type: 'object', name: 'guest', fields: [{ name: 'name', title: 'Name', type: 'string' }, { name: 'role', title: 'Role and organisation', type: 'string' }] })] }),

    // ---------------------------------------------------------------- Podcast, event or report
    defineField({ name: 'episode', title: 'Episode', type: 'string', group: 'details', description: 'For example "Episode 4".', hidden: only('podcast') }),
    defineField({ name: 'duration', title: 'Length', type: 'string', group: 'details', description: 'For example "38 minutes".', hidden: only('podcast') }),
    defineField({ name: 'audio', title: 'Audio file', type: 'file', group: 'details', options: { accept: 'audio/*' }, description: 'Plays on the page.', hidden: only('podcast') }),
    defineField({ name: 'listenLinks', title: 'Listen on', type: 'array', group: 'details', hidden: only('podcast'), description: 'Buttons under the player, for example Spotify or Apple Podcasts.',
      of: [defineArrayMember({ type: 'object', name: 'listenLink', fields: [{ name: 'label', title: 'Platform', type: 'string' }, { name: 'url', title: 'Address', type: 'url' }] })] }),
    defineField({ name: 'eventDate', title: 'Event date', type: 'date', group: 'details', hidden: only('event'),
      description: 'Once this date has passed, the page says the event has taken place and stops offering meetings at it.' }),
    defineField({ name: 'eventWhen', title: 'When (as shown)', type: 'string', group: 'details', description: 'For example "Tuesday 9 March 2027".', hidden: only('event') }),
    defineField({ name: 'eventTime', title: 'Time', type: 'string', group: 'details', description: 'For example "09:00 to 17:00, East Africa Time".', hidden: only('event') }),
    defineField({ name: 'eventWhere', title: 'Where', type: 'string', group: 'details', description: 'Venue and city, or "Online".', hidden: only('event') }),
    defineField({ name: 'eventFormat', title: 'Format', type: 'string', group: 'details', options: { list: ['In person', 'Online', 'In person and online'] }, hidden: only('event') }),
    defineField({ name: 'file', title: 'Report (PDF)', type: 'file', group: 'details', options: { accept: 'application/pdf' }, description: 'Adds a "Download the report" box beside the article.', hidden: only('research') }),
    defineField({ name: 'externalUrl', title: 'Link elsewhere', type: 'url', group: 'details',
      description: 'Optional. Event: its website or registration page. Podcast: the episode on the podcast host. News, research or blog published elsewhere: the original, shown as "Read the original". The insight always keeps its own page here.',
      validation: (r) => r.uri({ allowRelative: true, scheme: ['http', 'https'] }) }),

    // ---------------------------------------------------------------- Picture and card
    defineField({ name: 'featured', title: 'Feature at the top of the Insights page', type: 'boolean', group: 'card', initialValue: false,
      description: 'Shown large above the filters. If none is ticked, the newest insight is featured; if several are, the newest of them.' }),
    defineField({ name: 'image', title: 'Picture', type: 'image', group: 'card', options: { hotspot: true },
      description: 'Optional. Cropped to 16:9 on cards and to a wide band on the page; set the hotspot on the important part. Without one, the brand pattern below is used.' }),
    defineField({ name: 'pattern', title: 'Brand pattern', type: 'string', group: 'card', options: { list: PATTERN_CHOICES }, initialValue: 'insight-field', hidden: ({ parent }) => !!parent?.image }),
    defineField({ name: 'imagePosition', title: 'Pattern position', type: 'string', group: 'card', options: { list: ['center', 'right center', 'left center'] }, initialValue: 'center', hidden: ({ parent }) => !!parent?.image }),
    defineField({ name: 'cta', title: 'Link text on the card', type: 'string', group: 'card', description: 'Optional. Defaults: "Read more" (news), "Read the research", "Read the blog", "Listen to the episode", "Find out more" (events).' }),

    // ---------------------------------------------------------------- Filters
    defineField({ name: 'practice', title: 'Practice', type: 'string', group: 'filters', options: { list: PRACTICES.map((p) => ({ title: p.title, value: p.key })) }, description: 'Optional. Shown as a tag on the card and used by the Practice filter.' }),
    defineField({ name: 'countries', title: 'Countries or regions', type: 'array', of: [{ type: 'string' }], group: 'filters', options: { list: REGIONS.concat(COUNTRIES) }, description: 'Optional. Used by the Country or region filter.' }),
  ],
  orderings: [{ title: 'Newest first', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', kind: 'kind', date: 'date', media: 'image', featured: 'featured' },
    prepare: ({ title, kind, date, media, featured }) => ({ title, subtitle: [featured ? '★ Featured' : '', KIND_TITLE[kind] || '', date || ''].filter(Boolean).join(' · '), media }),
  },
});
