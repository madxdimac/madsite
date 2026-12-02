import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '../site.config';

// Phase 1: valid but empty feeds. Items are added once collections exist.
export function feed(context: APIContext, title: string, description: string) {
  return rss({
    title,
    description,
    site: new URL(import.meta.env.BASE_URL, context.site),
    items: [],
    customData: '<language>en</language>',
  });
}

export const siteName = site.name;
