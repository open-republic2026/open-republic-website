import { defineType, defineField, defineArrayMember } from 'sanity';
import { TOPICS, SECTORS, SUBREGIONS, PLANS, DPI, BLOCS, planName, areaName } from '../../src/lib/atlas/taxonomy.js';
import { COUNTRY_LIST } from '../../src/lib/country-list.js';

const list = (pairs) => pairs.map(([value, title]) => ({ value, title }));

// A client company or association on Policy Atlas. Most set themselves up: they sign up with a work email, which
// creates this record on the free plan, then choose what they track. Open Republic moves them to a paid plan (here or
// on the portal's Clients page). Everyone under People signs in with a link sent to their email; colleagues with the
// same email domain join by signing up. Open Republic's own team (any address at open-republic.co) signs in without
// being listed and sees everything.
export default defineType({
  name: 'atlasOrganisation',
  title: 'Organisation',
  type: 'document',
  groups: [
    { name: 'plan', title: 'Plan and access', default: true },
    { name: 'tracking', title: 'What they track' },
    { name: 'people', title: 'People' },
  ],
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'string', group: 'plan', validation: (r) => r.required() }),
    defineField({ name: 'kind', title: 'Kind', type: 'string', group: 'plan', options: { list: [{ value: 'company', title: 'Company' }, { value: 'association', title: 'Association' }], layout: 'radio', direction: 'horizontal' }, initialValue: 'company' }),
    defineField({ name: 'plan', title: 'Plan', type: 'string', group: 'plan', options: { list: list(PLANS) }, validation: (r) => r.required() }),
    defineField({ name: 'planStart', title: 'Plan started', type: 'date', group: 'plan', description: 'Deep dives and policy responses are counted from this date each year (a trial runs a month from it).' }),
    defineField({ name: 'active', title: 'Access on', type: 'boolean', group: 'plan', initialValue: true, description: 'Untick to stop everyone in this organisation from signing in.' }),
    defineField({ name: 'accessUntil', title: 'Access until', type: 'date', group: 'plan', description: 'For example the end of a contract. Leave empty for no end date.' }),
    defineField({ name: 'subregions', title: 'Subregions', type: 'array', group: 'plan', of: [defineArrayMember({ type: 'string' })], options: { list: SUBREGIONS.map(([value, title]) => ({ value, title })), layout: 'grid' },
      description: 'Policy Advisory and Policy Engagement cover every country in a subregion: the client then picks among them.' }),
    defineField({ name: 'countryLimit', title: 'Countries they can pick', type: 'number', group: 'plan', description: 'Leave empty for the plan\'s number (one on the free plans).' }),
    defineField({ name: 'domains', title: 'Email domains', type: 'array', group: 'plan', of: [defineArrayMember({ type: 'string' })], options: { layout: 'tags' },
      description: 'People who sign up with an address at one of these (for example "acme.com") join this organisation.' }),
    defineField({ name: 'source', title: 'How they joined', type: 'string', group: 'plan', readOnly: true }),
    defineField({ name: 'signedUpAt', title: 'Signed up on', type: 'date', group: 'plan', readOnly: true }),
    defineField({ name: 'notes', title: 'Internal notes', type: 'text', rows: 3, group: 'plan' }),

    defineField({ name: 'about', title: 'What they do', type: 'text', rows: 3, group: 'tracking' }),
    defineField({ name: 'sectors', title: 'Their sector', type: 'array', group: 'tracking', of: [defineArrayMember({ type: 'string' })], options: { list: list(SECTORS), layout: 'grid' },
      description: 'Who they are, or whom an association represents.' }),
    defineField({ name: 'dpi', title: 'Parts of DPI they work in', type: 'array', group: 'tracking', of: [defineArrayMember({ type: 'string' })], options: { list: DPI.map(([value, title]) => ({ value, title })), layout: 'grid' } }),
    defineField({ name: 'topics', title: 'Topics', type: 'array', group: 'tracking', of: [defineArrayMember({ type: 'string' })],
      options: { list: TOPICS.map(([value, title, area]) => ({ value, title: `${title} (${areaName(area)})` })) } }),
    defineField({ name: 'countries', title: 'Countries', type: 'array', group: 'tracking', of: [defineArrayMember({ type: 'string' })], options: { list: list(COUNTRY_LIST) } }),
    defineField({ name: 'blocs', title: 'Regional bodies', type: 'array', group: 'tracking', of: [defineArrayMember({ type: 'string' })], options: { list: BLOCS.map(([value, title]) => ({ value, title })) },
      description: 'Leave empty for none. If this was never set, they follow every body their countries belong to.' }),
    defineField({ name: 'names', title: 'Their names', type: 'array', group: 'tracking', of: [defineArrayMember({ type: 'string' })], options: { layout: 'tags' },
      description: 'The company and its brands. Matters and stories that name them are flagged as aimed at them.' }),
    defineField({ name: 'watch', title: 'Companies they watch', type: 'array', group: 'tracking', of: [defineArrayMember({ type: 'string' })], options: { layout: 'tags' },
      description: 'Competitors, partners or (for an association) members.' }),
    defineField({ name: 'areas', title: 'Policy areas (set from the topics)', type: 'array', group: 'tracking', of: [defineArrayMember({ type: 'string' })], readOnly: true }),
    defineField({ name: 'onboardedAt', title: 'Finished setting up', type: 'datetime', group: 'tracking', readOnly: true }),

    defineField({ name: 'members', title: 'People', type: 'array', group: 'people',
      of: [defineArrayMember({ type: 'object', name: 'member', fields: [
        defineField({ name: 'name', title: 'Name', type: 'string', validation: (r) => r.required() }),
        defineField({ name: 'email', title: 'Work email', type: 'string', validation: (r) => r.required().email() }),
        defineField({ name: 'jobTitle', title: 'Job title', type: 'string' }),
        defineField({ name: 'addedAt', title: 'Added', type: 'datetime', readOnly: true }),
      ], preview: { select: { title: 'name', subtitle: 'email' } } })] }),
  ],
  preview: {
    select: { title: 'name', plan: 'plan', active: 'active' },
    prepare: ({ title, plan, active }) => ({ title, subtitle: (active === false ? 'Access off · ' : '') + planName(plan) }),
  },
});
