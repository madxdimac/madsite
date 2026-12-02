import type { APIContext } from 'astro';
import { feed } from '../../lib/feed';
import { getPosts, getProfile, postItem } from '../../lib/content';

export async function GET(context: APIContext) {
  const [profile, posts] = await Promise.all([getProfile(), getPosts()]);
  return feed(context, `${profile.name} · Personal`, 'D&D and game dev posts.', posts.map(postItem));
}
