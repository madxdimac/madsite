import type { APIContext } from 'astro';
import { feed } from '../../lib/feed';
import { getArticles, getProfile, articleItem } from '../../lib/content';

export async function GET(context: APIContext) {
  const [profile, articles] = await Promise.all([getProfile(), getArticles()]);
  return feed(context, `${profile.name} · Professional`, 'Data science articles.', articles.map(articleItem));
}
