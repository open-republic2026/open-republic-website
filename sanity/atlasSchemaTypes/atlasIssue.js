import { defineType, defineField, defineArrayMember } from 'sanity';
import { AREAS, TOPICS, TYPES, STAGES, SECTORS, IMPORTANCE, SCOPES, JURISDICTIONS, jurisdictionName, stageName, areaName } from '../../src/lib/atlas/taxonomy.js';

const list = (pairs) => pairs.map(([value, title]) => ({ value, title }));

// One policy matter on Policy Atlas: a law, regulation, directive, strategy, standard, consultation, or a decision or
// case aimed at named companies, in one country or regional body, followed from the first announcement to the final
// rule. Clients see the published version. (The type is still called atlasIssue: "policy issue" was its first name.)
export default defineType({
  name: 'atlasIssue',
  title: 'Policy matter',
  type: 'document',
  groups: [
    { name: 'main', title: 'The matter', default: true },
    { name: 'analysis', title: 'Analysis' },
    { name: 'timeline', title: 'Timeline and sources' },
    { name: 'internal', title: 'Internal' },
  ],
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', group: 'main', validation: (r) => r.required().max(140),
      description: 'The name of the policy, as the authority calls it where possible, for example "Draft National Payment System (Open Finance) Regulations, 2026".' }),
    defineField({ name: 'slug', title: 'Address', type: 'slug', group: 'main', options: { source: 'title', maxLength: 90 }, validation: (r) => r.required() }),
    defineField({ name: 'jurisdiction', title: 'Country or regional body', type: 'string', group: 'main', options: { list: list(JURISDICTIONS) }, validation: (r) => r.required() }),
    defineField({ name: 'authority', title: 'Authority', type: 'string', group: 'main', description: 'Who issued it, for example "Central Bank of Kenya".' }),
    defineField({ name: 'type', title: 'Type', type: 'string', group: 'main', options: { list: list(TYPES) }, validation: (r) => r.required() }),
    defineField({ name: 'stage', title: 'Where it stands', type: 'string', group: 'main', options: { list: list(STAGES) }, validation: (r) => r.required() }),
    defineField({ name: 'scope', title: 'Who it is aimed at', type: 'string', group: 'main', options: { list: list(SCOPES), layout: 'radio', direction: 'horizontal' }, initialValue: 'ecosystem',
      description: 'Ecosystem-wide: it applies to everyone in the market (a national payment bill). Aimed at named companies: a decision, case or rule about particular firms (Visa and Mastercard, Safaricom).' }),
    defineField({ name: 'targets', title: 'Companies it names', type: 'array', group: 'main', of: [defineArrayMember({ type: 'string' })], options: { layout: 'tags' },
      description: 'The companies the matter is aimed at, by the names clients use. A client whose name, or a company it watches, is listed here sees the matter as aimed at them.' }),
    defineField({ name: 'topics', title: 'Topics', type: 'array', group: 'main', of: [defineArrayMember({ type: 'string' })],
      options: { list: TOPICS.map(([value, title, area]) => ({ value, title: `${title} (${areaName(area)})` })) },
      description: 'The narrow topics clients choose when they set up Policy Atlas. Matters in a client\'s topics are flagged to them.' }),
    defineField({ name: 'areas', title: 'Policy areas', type: 'array', group: 'main', of: [defineArrayMember({ type: 'string' })], options: { list: list(AREAS), layout: 'grid' }, validation: (r) => r.min(1) }),
    defineField({ name: 'sectors', title: 'Who it affects', type: 'array', group: 'main', of: [defineArrayMember({ type: 'string' })], options: { list: list(SECTORS), layout: 'grid' } }),
    defineField({ name: 'importance', title: 'How much it could matter', type: 'string', group: 'main', options: { list: list(IMPORTANCE), layout: 'radio', direction: 'horizontal' }, initialValue: 'medium',
      description: 'A matter in one of a client\'s topics is flagged to them unless it is low. A high one, or one open for comment, is also flagged to clients whose areas or sector it touches. Anything that names a client, or a company it watches, is always flagged as aimed at them.' }),
    defineField({ name: 'summary', title: 'What it is', type: 'text', rows: 4, group: 'analysis', validation: (r) => r.required().max(900),
      description: 'Two to four sentences: what the policy does and who it applies to.' }),
    defineField({ name: 'whyItMatters', title: 'Why it matters', type: 'text', rows: 4, group: 'analysis', validation: (r) => r.max(900),
      description: 'What it changes for payment companies, fintechs, banks, mobile money providers or their associations.' }),
    defineField({ name: 'whatNext', title: 'What happens next', type: 'text', rows: 3, group: 'analysis', validation: (r) => r.max(600),
      description: 'The next step, who decides and when.' }),
    defineField({ name: 'announced', title: 'First announced', type: 'date', group: 'timeline' }),
    defineField({ name: 'commentDeadline', title: 'Comments close', type: 'date', group: 'timeline', description: 'For consultations: the last day to send comments.' }),
    defineField({ name: 'effectiveDate', title: 'Takes effect', type: 'date', group: 'timeline' }),
    defineField({ name: 'updates', title: 'Timeline', type: 'array', group: 'timeline',
      description: 'Every development, newest first: the announcement, the draft, the consultation, the final text, the start date.',
      of: [defineArrayMember({
        type: 'object', name: 'update',
        fields: [
          defineField({ name: 'date', title: 'Date', type: 'date', validation: (r) => r.required() }),
          defineField({ name: 'headline', title: 'What happened', type: 'string', validation: (r) => r.required().max(160) }),
          defineField({ name: 'detail', title: 'More detail', type: 'text', rows: 3 }),
          defineField({ name: 'stage', title: 'Stage it reached', type: 'string', options: { list: list(STAGES) } }),
          defineField({ name: 'url', title: 'Source', type: 'url' }),
        ],
        preview: { select: { title: 'headline', date: 'date', stage: 'stage' }, prepare: ({ title, date, stage }) => ({ title, subtitle: [date, stage ? stageName(stage) : ''].filter(Boolean).join(' · ') }) },
      })] }),
    defineField({ name: 'sources', title: 'Documents and sources', type: 'array', group: 'timeline',
      of: [defineArrayMember({ type: 'object', name: 'source', fields: [
        defineField({ name: 'title', title: 'Title', type: 'string', validation: (r) => r.required() }),
        defineField({ name: 'url', title: 'Link', type: 'url', validation: (r) => r.required() }),
      ] })] }),
    defineField({ name: 'notes', title: 'Internal notes', type: 'text', rows: 4, group: 'internal', description: 'Only Open Republic sees these. Clients never do.' }),
  ],
  orderings: [
    { title: 'Latest first', name: 'latest', by: [{ field: '_updatedAt', direction: 'desc' }] },
    { title: 'Country or regional body', name: 'jurisdiction', by: [{ field: 'jurisdiction', direction: 'asc' }] },
  ],
  preview: {
    select: { title: 'title', jurisdiction: 'jurisdiction', stage: 'stage' },
    prepare: ({ title, jurisdiction, stage }) => ({ title, subtitle: [jurisdictionName(jurisdiction), stageName(stage)].filter(Boolean).join(' · ') }),
  },
});
