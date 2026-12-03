import { defineType, defineField } from 'sanity';
import { COUNTRIES } from '../../src/lib/countries.js';

export default defineType({
  name: 'hub',
  title: 'Hub',
  type: 'document',
  fields: [
    defineField({ name: 'city', title: 'City', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'country', title: 'Country', type: 'string', options: { list: COUNTRIES }, validation: (r) => r.required() }),
    defineField({ name: 'lat', title: 'Latitude', type: 'number', description: 'For the map marker. Nairobi is -1.29.', validation: (r) => r.required().min(-90).max(90) }),
    defineField({ name: 'lon', title: 'Longitude', type: 'number', description: 'For the map marker. Nairobi is 36.82.', validation: (r) => r.required().min(-180).max(180) }),
    defineField({ name: 'timeZone', title: 'Time zone', type: 'string', description: 'For example Africa/Nairobi. Used to show local time on the meetings page.', validation: (r) => r.required() }),
    defineField({ name: 'utcLabel', title: 'Time zone label', type: 'string', description: 'For example UTC+3.' }),
    defineField({ name: 'order', title: 'Order', type: 'number', initialValue: 99 }),
  ],
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'city', subtitle: 'country' } },
});
