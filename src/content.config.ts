import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Schemas follow PLAN.md §4.

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      draft: z.boolean().default(false),
      readingTime: z.number().int().positive().optional(),
    }),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      draft: z.boolean().default(false),
      topic: z.enum(['dnd', 'gamedev', 'other']),
      series: z.string().optional(),
      readingTime: z.number().int().positive().optional(),
    }),
});

const games = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/games' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      tagline: z.string(),
      version: z.string(),
      releaseDate: z.coerce.date(),
      genre: z.string().optional(),
      engine: z.string().optional(),
      playtime: z.string().optional(),
      keyArt: image(),
      keyArtAlt: z.string().default(''),
      trailer: z.object({
        provider: z.enum(['youtube', 'vimeo']),
        id: z.string(),
      }),
      screenshots: z.array(image()).optional(),
      downloads: z.array(
        z.object({
          platform: z.enum(['windows', 'macos', 'linux', 'web', 'other']),
          label: z.string(),
          url: z.url(),
          size: z.string().optional(),
          sha256: z.string().optional(),
        }),
      ),
      itchUrl: z.url().optional(),
      feedbackEnabled: z.boolean().default(true),
      draft: z.boolean().default(false),
    }),
});

// Singleton: src/content/site/profile.yaml
const site = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/site' }),
  schema: z.object({
    name: z.string(),
    initials: z.string().max(3),
    role: z.string(),
    headline: z.string(),
    location: z.string().optional(),
    summary: z.string(),
    stack: z.string().optional(),
    openTo: z.array(z.string()).default([]),
    linkedinUrl: z.url().optional(),
    githubUrl: z.url().optional(),
    itchUrl: z.url().optional(),
    email: z.email().optional(),
    resumePath: z.string().default('/resume.pdf'),
    skills: z.array(z.object({ name: z.string(), level: z.number().min(0).max(1) })).default([]),
  }),
});

export const collections = { articles, posts, games, site };
