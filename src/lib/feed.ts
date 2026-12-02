import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import type { ListItem } from './content';

/** RSS feed from list items. Drafts are already excluded by the content helpers. */
export function feed(context: APIContext, title: string, description: string, items: ListItem[]) {
  return rss({
    title,
    description,
    site: new URL(import.meta.env.BASE_URL, context.site),
    items: items
      .sort((a, b) => b.date.valueOf() - a.date.valueOf())
      .map((i) => ({
        title: i.title,
        description: i.description,
        pubDate: i.date,
        link: i.href,
        categories: i.tags.map((t) => t.label),
      })),
    customData: '<language>en</language>',
  });
}
