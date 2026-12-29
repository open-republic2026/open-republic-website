import { defineType, defineField } from 'sanity';
import { COUNTRIES } from '../../src/lib/countries.js';

export default defineType({
  name: 'siteSettings',
  title: 'Website settings',
  type: 'document',
  fields: [
    defineField({ name: 'launchWelcome', title: 'Show the launch welcome', type: 'boolean', initialValue: true, description: 'The pop-up that welcomes first-time visitors with four ways to be part of Open Republic, and the "Be part of it" bar at the top of every page. Untick when the launch period is over.' }),
    defineField({ name: 'email', title: 'Contact email', type: 'string', initialValue: 'hello@open-republic.co' }),
    defineField({ name: 'x', title: 'X page', type: 'url', description: 'The four social media logos are in the footer of every page. A logo becomes a link once its page address is filled in here.' }),
    defineField({ name: 'facebook', title: 'Facebook page', type: 'url' }),
    defineField({ name: 'linkedin', title: 'LinkedIn company page', type: 'url' }),
    defineField({ name: 'instagram', title: 'Instagram page', type: 'url' }),
    defineField({ name: 'address', title: 'Office address', type: 'text', rows: 4, description: 'Shown beside Nairobi under "Our hubs" on the contact page, with the line breaks you type here. Leave out the city and country, which the list already shows. Left empty, it shows the headquarters in Nairobi.' }),
    defineField({ name: 'projectsEmail', title: 'Project enquiries email', type: 'string', initialValue: 'business@open-republic.co', description: 'Shown as "Project enquiries" under Other ways to reach us on the Contact page.' }),
    defineField({ name: 'phone', title: 'Phone number (calls and WhatsApp)', type: 'string', description: 'International format with the country code, for example +971 4 123 4567. Shown under Other ways to reach us on the Contact page with "Call us" and "WhatsApp us" buttons. Leave empty to hide.' }),
    defineField({ name: 'phoneWhatsApp', title: 'This number takes WhatsApp messages', type: 'boolean', initialValue: true, description: 'Untick to hide the "WhatsApp us" button.' }),
    defineField({ name: 'insightsHeading', title: 'News and insights page: heading', type: 'string', initialValue: 'News and insights' }),
    defineField({ name: 'insightsIntro', title: 'News and insights page: introduction', type: 'text', rows: 2, description: 'Optional. A sentence under the heading.' }),
    defineField({ name: 'careersUrl', title: 'Careers page (Dover)', type: 'url', description: 'The Dover careers page (https://jobs.dover.com/open-republic). Used for "See all roles" and by any open role without its own Dover job link.' }),
    defineField({ name: 'introBookingUrl', title: 'Book an introduction: Business Services Lead\'s calendar', type: 'url', description: 'The Business Services Lead\'s booking page (for example a Google Calendar booking page). The "Book an introduction" button on the Schedule a meeting page opens it in a new tab. Leave empty to send people to the contact page.' }),
    defineField({ name: 'extraCountries', title: 'Other countries where our specialists have worked', type: 'array', of: [{ type: 'string' }], options: { list: COUNTRIES }, description: 'Shown on the homepage map alongside project countries and the countries listed on each person.' }),
  ],
  preview: { prepare: () => ({ title: 'Website settings' }) },
});
