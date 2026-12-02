import type { APIContext } from 'astro';
import { feed, siteName } from '../lib/feed';

export const GET = (context: APIContext) => feed(context, siteName, 'Everything: articles, posts and game releases.');
