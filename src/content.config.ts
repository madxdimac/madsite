import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Schemas follow PLAN.md §4. Keystatic (keystatic.config.ts) writes these files,
// and writes `null` or "" for optional fields left blank, so optional fields go
// through opt(), which treats both as missing.
const opt = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === null || v === '' ? undefined : v), schema.optional());

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      updated: opt(z.coerce.date()),
      tags: z.array(z.string()).default([]),
      cover: opt(image()),
      coverAlt: opt(z.string()),
      draft: z.boolean().default(false),
      readingTime: opt(z.number().int().positive()),
    }),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      updated: opt(z.coerce.date()),
      cover: opt(image()),
      coverAlt: opt(z.string()),
      draft: z.boolean().default(false),
      topic: z.enum(['dnd', 'gamedev', 'other']),
      series: opt(z.string()),
      readingTime: opt(z.number().int().positive()),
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
      genre: opt(z.string()),
      engine: opt(z.string()),
      playtime: opt(z.string()),
      keyArt: image(),
      keyArtAlt: z.string().nullish().transform((v) => v ?? ''),
      trailer: z.object({
        provider: z.enum(['youtube', 'vimeo']),
        id: z.string(),
      }),
      screenshots: opt(z.array(image())),
      downloads: z.array(
        z.object({
          platform: z.enum(['windows', 'macos', 'linux', 'web', 'other']),
          label: z.string(),
          url: z.url(),
          size: opt(z.string()),
          sha256: opt(z.string()),
        }),
      ),
      itchUrl: opt(z.url()),
      feedbackEnabled: z.boolean().default(true),
      draft: z.boolean().default(false),
    }),
});

// Singleton: src/content/site/profile.yaml. Grouped by where each field appears,
// matching the sections of the Profile form in keystatic.config.ts.
const site = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/site' }),
  schema: z.object({
    // Everywhere: logo, footer, bylines, feeds
    name: z.string(),
    initials: z.string().max(3),
    // Home page hero
    home: z
      .object({
        eyebrow: opt(z.string()),
        taglineAccent: opt(z.string()),
        tagline: opt(z.string()),
        summary: opt(z.string()),
      })
      .prefault({}),
    // Professional page header and side panel
    pro: z
      .object({
        headline: z.string(),
        summary: opt(z.string()),
        role: opt(z.string()),
        location: opt(z.string()),
        stack: opt(z.string()),
        openTo: z.array(z.string()).default([]),
        skills: z.array(z.object({ name: z.string(), level: z.number().min(0).max(1) })).default([]),
      }),
    // Buttons on home and /pro, and the footer
    links: z
      .object({
        resume: z.preprocess((v) => (v === null || v === '' ? undefined : v), z.string().default('/resume.pdf')),
        linkedin: opt(z.url()),
        github: opt(z.url()),
        itch: opt(z.url()),
        email: opt(z.email()),
      })
      .prefault({}),
  }),
});

export const collections = { articles, posts, games, site };
