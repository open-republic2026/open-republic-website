import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import sanity from '@sanity/astro';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV || 'production', process.cwd(), '');
const projectId = env.PUBLIC_SANITY_PROJECT_ID || env.SANITY_PROJECT_ID || '';
const dataset = env.PUBLIC_SANITY_DATASET || env.SANITY_DATASET || 'production';

const integrations = [
  react(),
  sitemap({
    filter: (page) => !/\/(studio|atlas|comms|login|[a-z-]*thanks)\//.test(page),
  }),
];

// The content editor (Sanity Studio) is served at /studio once a Sanity project is connected.
if (projectId) {
  integrations.unshift(
    sanity({ projectId, dataset, useCdn: false, apiVersion: '2025-01-01', studioBasePath: '/studio' }),
  );
}

export default defineConfig({
  site: env.SITE_URL || 'https://open-republic.co',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', assets: 'assets' },
  integrations,
});
