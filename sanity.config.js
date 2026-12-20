// Sanity Studio, the content editor, served at /studio on the website. It has two workspaces (Policy Atlas added on
// 20 December 2026), chosen from the menu next to the Studio's name:
// - "Open Republic website" (/studio/open-republic/): the website's content, in the public dataset "production";
// - "Policy Atlas" (/studio/policy-atlas/): the client policy portal's policy matters, news, events, clients and their requests, in the
//   private dataset "atlas". Publishing there never rebuilds the website (the Netlify build hook only listens to
//   "production"), and the portal reads it live through netlify/functions/atlas.mjs.
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './sanity/schemaTypes/index.js';
import { atlasSchemaTypes } from './sanity/atlasSchemaTypes/index.js';
import { STAGES, REQUEST_STATUS } from './src/lib/atlas/taxonomy.js';

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID || import.meta.env.SANITY_STUDIO_PROJECT_ID || '';
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || import.meta.env.SANITY_STUDIO_DATASET || 'production';

const website = {
  name: 'open-republic',
  title: 'Open Republic website',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list().title('Content').items([
          S.documentTypeListItem('project').title('Experience'),
          // People: the Open Republic team and the Senior Advisors (People entries with the role "Senior Advisor")
          S.listItem().title('People').schemaType('person').child(
            S.list().title('People').items([
              S.listItem().title('Open Republic team').child(S.documentList().title('Open Republic team').schemaType('person')
                .filter('_type == "person" && kind != "advisor"').defaultOrdering([{ field: 'order', direction: 'asc' }])),
              S.listItem().title('Senior Advisors').child(S.documentList().title('Senior Advisors').schemaType('person')
                .filter('_type == "person" && kind == "advisor"').initialValueTemplates([S.initialValueTemplateItem('senior-advisor')])),
              S.divider(),
              S.listItem().title('Everyone').child(S.documentTypeList('person').title('Everyone')),
            ]),
          ),
          // Every organisation, one entry each, ticked as a client, a partner and/or a Learning Network member (Toch,
          // 1 December 2026). Each opens with its details and the experience entries linked to it, where a new entry can
          // be added already linked to that organisation.
          S.listItem().title('Clients and partners').schemaType('partner').child(
            S.documentTypeList('partner').title('Clients, partners and network members').child((id) => {
              const pid = id.replace(/^drafts\./, '');
              return S.list().title('Organisation').items([
                S.listItem().title('Details').child(S.document().schemaType('partner').documentId(pid)),
                S.listItem().title('Experience with this organisation').child(
                  S.documentList().title('Experience with this organisation').schemaType('project')
                    .filter('_type == "project" && references($pid)').params({ pid })
                    .initialValueTemplates([S.initialValueTemplateItem('project-for-partner', { partnerId: pid })]),
                ),
              ]);
            }),
          ),
          S.listItem().title('Insights').schemaType('insight').child(
            S.list().title('Insights').items([
              S.listItem().title('All insights').child(S.documentTypeList('insight').title('All insights').defaultOrdering([{ field: 'date', direction: 'desc' }])),
              S.divider(),
              ...[['news', 'News'], ['research', 'Research'], ['blog', 'Blogs'], ['podcast', 'Podcasts'], ['event', 'Events']].map(([k, t]) =>
                S.listItem().title(t).child(
                  S.documentList().title(t).schemaType('insight').filter('_type == "insight" && kind == $k').params({ k })
                    .defaultOrdering([{ field: 'date', direction: 'desc' }]).initialValueTemplates([S.initialValueTemplateItem('insight-of-kind', { kind: k })]),
                )),
              S.divider(),
              // the "Media mentions" tab on the Insights page, and the strip on the homepage and About
              S.documentTypeListItem('mediaMention').title('Media mentions'),
            ]),
          ),
          // Global South DPI Learning Network: its institutions (each with a profile page) and its Senior Advisors
          S.listItem().title('Learning Network').child(
            S.list().title('Global South DPI Learning Network').items([
              // the same Organisation entries as Clients and partners, filtered to those ticked as network members
              S.listItem().title('Network institutions').child(S.documentList().title('Network institutions').schemaType('partner')
                .filter('_type == "partner" && "network" in relationship').initialValueTemplates([S.initialValueTemplateItem('network-member')])),
              S.listItem().title('Senior Advisors').child(S.documentList().title('Senior Advisors').schemaType('person')
                .filter('_type == "person" && kind == "advisor"').initialValueTemplates([S.initialValueTemplateItem('senior-advisor')])),
            ]),
          ),
          S.documentTypeListItem('role').title('Open roles'),
          S.documentTypeListItem('hub').title('Hubs'),
          S.divider(),
          S.listItem().title('Website settings').id('siteSettings').child(S.document().schemaType('siteSettings').documentId('siteSettings')),
        ]),
    }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    templates: (t) => [
      ...t.filter(({ schemaType }) => schemaType !== 'siteSettings'),
      { id: 'senior-advisor', title: 'Senior Advisor', schemaType: 'person', value: () => ({ kind: 'advisor', title: 'Senior Advisor', order: 99 }) },
      { id: 'network-member', title: 'Learning Network member', schemaType: 'partner', value: () => ({ relationship: ['network'], showOnHomepage: true, order: 99 }) },
      { id: 'insight-of-kind', title: 'Insight of this type', schemaType: 'insight', parameters: [{ name: 'kind', type: 'string' }], value: ({ kind }) => ({ kind, date: new Date().toISOString().slice(0, 10) }) },
      {
        id: 'project-for-partner', title: 'Experience entry for this client or partner', schemaType: 'project',
        parameters: [{ name: 'partnerId', type: 'string' }],
        value: ({ partnerId }) => ({ origin: 'dp', clients: [{ _type: 'reference', _ref: partnerId, _key: 'c' + Math.random().toString(36).slice(2, 9) }] }),
      },
    ],
  },
  document: {
    actions: (prev, ctx) => (ctx.schemaType === 'siteSettings' ? prev.filter(({ action }) => !['duplicate', 'delete', 'unpublish'].includes(action)) : prev),
  },
};

// Policy Atlas: one list per kind of content; matters also by where they stand, requests by where they stand
const byStage = (S, type, title, field, pairs, order) => S.listItem().title(title).schemaType(type).child(
  S.list().title(title).items([
    S.listItem().title(`All`).child(S.documentTypeList(type).title(title).defaultOrdering(order)),
    S.divider(),
    ...pairs.map(([k, t]) =>
      S.listItem().title(t).child(
        S.documentList().title(t).schemaType(type).filter(`_type == "${type}" && ${field} == $k`).params({ k }).defaultOrdering(order),
      )),
  ]),
);
const atlas = {
  name: 'policy-atlas',
  title: 'Policy Atlas',
  subtitle: 'Client policy portal',
  projectId,
  dataset: import.meta.env.PUBLIC_SANITY_ATLAS_DATASET || 'atlas',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list().title('Policy Atlas').items([
          byStage(S, 'atlasIssue', 'Policy matters', 'stage', STAGES, [{ field: '_updatedAt', direction: 'desc' }]),
          S.documentTypeListItem('atlasNews').title('News'),
          S.documentTypeListItem('atlasEvent').title('Events'),
          S.divider(),
          S.documentTypeListItem('atlasOrganisation').title('Clients'),
          byStage(S, 'atlasDeepDive', 'Client requests', 'status', REQUEST_STATUS, [{ field: 'date', direction: 'desc' }]),
        ]),
    }),
    visionTool(),
  ],
  schema: { types: atlasSchemaTypes },
};

export default defineConfig([website, atlas]);
