import type { APIContext } from 'astro';
import { feed, siteName } from '../../lib/feed';

export const GET = (context: APIContext) => feed(context, `${siteName} · Professional`, 'Data science articles.');
