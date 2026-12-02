// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import icon from 'astro-icon';

// Hosted on GitHub Pages as a project site: https://<user>.github.io/<repo>/
// For a user site (<user>.github.io) or a custom domain, set BASE to '/'
// (and SITE to the custom origin). Internal links go through src/lib/url.ts,
// so nothing else needs to change.
const SITE = 'https://madxdimac.github.io';
const BASE = '/madsite';

export default defineConfig({
  site: SITE,
  base: BASE,
  output: 'static',
  integrations: [mdx(), sitemap(), icon()],
  markdown: {
    shikiConfig: { theme: 'dracula' },
  },
});
