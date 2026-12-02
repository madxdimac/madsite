// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';

// Hosted on GitHub Pages as a project site: https://<user>.github.io/<repo>/
// For a user site (<user>.github.io) or a custom domain, set BASE to '/'
// (and SITE to the custom origin). Internal links go through src/lib/url.ts,
// so nothing else needs to change.
const SITE = 'https://madxdimac.github.io';
const BASE = '/madsite';

// The Keystatic editor (PLAN.md §5) runs only on the dev server. Its routes
// render on demand, which a static GitHub Pages build can't serve, so it is
// left out of `astro build` entirely.
//
// Keystatic hard-codes /keystatic and /api/keystatic, so it can't work under a
// base path. The dev server therefore runs at the root (localhost:4321/), while
// builds use BASE. `npm run preview` serves the build under BASE to check it.
const isDev = process.argv.includes('dev');

export default defineConfig({
  site: SITE,
  base: isDev ? '/' : BASE,
  output: 'static',
  integrations: [
    mdx(),
    sitemap({ filter: (page) => !page.includes('/keystatic') }),
    icon(),
    ...(isDev ? [react(), keystatic()] : []),
  ],
  markdown: {
    shikiConfig: { theme: 'dracula' },
  },
});
