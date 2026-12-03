import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { url } from './url';
import { tagColor, topicMeta, type TokenColor } from './tags';

export type Article = CollectionEntry<'articles'>;
export type Post = CollectionEntry<'posts'>;
export type Game = CollectionEntry<'games'>;
export type Profile = CollectionEntry<'site'>['data'];
/** The card at the top of /personal (Profile → Personal page → Featured item). */
export type Featured = { kind: 'game'; game: Game } | { kind: 'post'; post: Post };

/** Drafts show in `astro dev` and are dropped from production builds. */
const published = ({ data }: { data: { draft: boolean } }) => !import.meta.env.PROD || !data.draft;
const newestFirst = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.valueOf() - a.data.date.valueOf();

export async function getArticles(): Promise<Article[]> {
  return (await getCollection('articles', published)).sort(newestFirst);
}

export async function getPosts(): Promise<Post[]> {
  return (await getCollection('posts', published)).sort(newestFirst);
}

export async function getGames(): Promise<Game[]> {
  return (await getCollection('games', published)).sort(
    (a, b) => b.data.releaseDate.valueOf() - a.data.releaseDate.valueOf(),
  );
}

export async function getProfile(): Promise<Profile> {
  const entry = await getEntry('site', 'profile');
  if (!entry) throw new Error('Missing src/content/site/profile.yaml');
  return entry.data;
}

/** Minutes to read, from frontmatter if set, else ~230 words per minute. */
export function readingTime(entry: Article | Post): number {
  if (entry.data.readingTime) return entry.data.readingTime;
  const text = (entry.body ?? '')
    .replace(/^import .*$/gm, '')
    .replace(/<[^>]+>/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

/** ISO date (YYYY-MM-DD), matching the mono metadata style. */
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export const articleHref = (a: Article) => url(`/pro/articles/${a.id}/`);
export const postHref = (p: Post) => url(`/personal/posts/${p.id}/`);
export const gameHref = (g: Game) => url(`/games/${g.id}/`);

/** A theme-agnostic row for lists that mix articles, posts and releases. */
export interface ListItem {
  kind: 'article' | 'post' | 'release';
  id: string;
  href: string;
  title: string;
  description: string;
  date: Date;
  tags: { label: string; color: TokenColor; icon?: string }[];
  readingTime?: number;
  cover?: ImageMetadata;
  coverAlt?: string;
}

export const articleItem = (a: Article): ListItem => ({
  kind: 'article',
  id: a.id,
  href: articleHref(a),
  title: a.data.title,
  description: a.data.description,
  date: a.data.date,
  tags: a.data.tags.map((t) => ({ label: t, color: tagColor(t) })),
  readingTime: readingTime(a),
  cover: a.data.cover,
  coverAlt: a.data.coverAlt,
});

export const postItem = (p: Post): ListItem => {
  const topic = topicMeta(p.data.topic);
  return {
    kind: 'post',
    id: p.id,
    href: postHref(p),
    title: p.data.title,
    description: p.data.description,
    date: p.data.date,
    tags: [{ label: p.data.topic, color: topic.color, icon: topic.icon }],
    readingTime: readingTime(p),
    cover: p.data.cover,
    coverAlt: p.data.coverAlt,
  };
};

export const releaseItem = (g: Game): ListItem => ({
  kind: 'release',
  id: g.id,
  href: gameHref(g),
  title: `${g.data.title} v${g.data.version} is out`,
  description: g.data.tagline,
  date: g.data.releaseDate,
  tags: [{ label: 'release', color: 'green' }],
});

/** Count items per calendar month for the 12 months ending with `end`'s month. */
export function monthlyCounts(dates: Date[], end = new Date(), months = 12): number[] {
  const counts = new Array<number>(months).fill(0);
  const endIndex = end.getUTCFullYear() * 12 + end.getUTCMonth();
  for (const d of dates) {
    const offset = endIndex - (d.getUTCFullYear() * 12 + d.getUTCMonth());
    if (offset >= 0 && offset < months) counts[months - 1 - offset]++;
  }
  return counts;
}

/** Previous (older) and next (newer) neighbours in a newest-first list. */
export function neighbours<T extends { id: string }>(list: T[], id: string) {
  const i = list.findIndex((e) => e.id === id);
  return { prev: list[i + 1], next: i > 0 ? list[i - 1] : undefined };
}
