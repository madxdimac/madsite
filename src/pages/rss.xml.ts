import type { APIContext } from 'astro';
import { feed } from '../lib/feed';
import { getArticles, getPosts, getGames, getProfile, articleItem, postItem, releaseItem } from '../lib/content';

export async function GET(context: APIContext) {
  const [profile, articles, posts, games] = await Promise.all([getProfile(), getArticles(), getPosts(), getGames()]);
  return feed(context, profile.name, 'Everything: articles, posts and game releases.', [
    ...articles.map(articleItem),
    ...posts.map(postItem),
    ...games.map(releaseItem),
  ]);
}
