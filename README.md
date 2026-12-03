# madsite

Personal site: data science writing, D&D and game dev posts, and game pages.
Built with [Astro](https://astro.build), Dracula palette, Minimal theme.
The full spec is in [`PLAN.md`](PLAN.md); visual references are in [`mockups/`](mockups/).

## Requirements

- Node.js 22.23.4 or newer (the current LTS is fine)
- git

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Dev server at `http://localhost:4321/`, with the editor at `/keystatic` |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Serve `dist/` at `http://localhost:4321/madsite/` to check a production build |

## Deploying

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and
publishes it to GitHub Pages. One-time setup in the GitHub repo:
**Settings → Pages → Source: GitHub Actions**.

The site is served from `https://madxdimac.github.io/madsite/`. To move it to a user site
or a custom domain, change `SITE` and `BASE` in `astro.config.mjs`. Internal links all go
through `url()` in `src/lib/url.ts`, so nothing else needs to change. For a custom domain,
also add `public/CNAME`.

## Layout

| Path | Purpose |
|---|---|
| `src/pages/` | Routes (theme-agnostic) |
| `src/theme.ts` | Picks the active theme; pages import layouts from here |
| `src/themes/minimal/` | Minimal theme: layout, page header, styles |
| `src/components/` | Theme-agnostic components: `Icon`, and the MDX blocks `Figure`, `Video`, `Callout` |
| `src/styles/` | `tokens.css` (Dracula variables), `base.css`, `prose.css` (article text and MDX blocks) |
| `src/content/` | Articles, posts, games (MDX) and `site/profile.yaml` (name, then `home`, `pro`, `personal`, `games` and `links` groups, one per section of the Keystatic Profile form) |
| `src/content.config.ts` | Content schemas |
| `src/assets/images/` | Images used by content (optimized at build) |
| `src/lib/` | Content helpers (drafts, sorting, reading time), tags, URLs, RSS |
| `src/site.config.ts` | Site description and nav |
| `public/` | Static files: favicon, `resume.pdf` (placeholder; unused while `links.resume` points to a URL) |

## Writing and publishing

1. `npm run dev`, then open **http://localhost:4321/keystatic**.
2. Write or edit articles, posts, games and your profile. Use the toolbar's image button
   for inline images, and the **+** menu for Figure, Video and Callout blocks.
   Images are saved under `src/assets/images/<collection>/<slug>/`.
3. Press **Save**. Keystatic writes the files into `src/content/` (nothing is published yet).
4. Check the page at http://localhost:4321/, then commit and push:
   `git add -A && git commit -m "New post" && git push`
5. GitHub Actions builds and deploys; the change is live in about a minute.

Page text that isn't an article, post or game (the home intro, the Professional, Personal and
Games page headings and intros) is under **Profile**, in one section per page. In the home
**Heading**, each new line starts a new line on the page and `*words in asterisks*` show in purple.

The editor exists only on your machine; it is never part of the live site.
The dev server runs without the `/madsite` base path because Keystatic doesn't
support one; `npm run preview` checks the real paths.

You can also edit the files directly:

- Articles: `src/content/articles/<slug>.mdx` (frontmatter: title, description, date, tags)
- Posts: `src/content/posts/<slug>.mdx` (title, description, date, topic: dnd | gamedev | other)
- Games: `src/content/games/<slug>.mdx` (see `src/content.config.ts`)

Set `draft: true` to keep an entry out of the production build; it still shows in `npm run dev`.
Inside a body you can use `<Figure src alt caption />`, `<Video provider="youtube" id="…" title="…" />`
and `<Callout type="note|tip|warn">…</Callout>` without importing them.

## Game feedback

The feedback form on each game page posts to Formspree (free plan, about 50 submissions a month).
Submissions arrive by email at the Formspree account's address. The form ID is set once, in
`feedback.formspreeId` in `src/site.config.ts`. Set `feedbackEnabled: false` in a game's
frontmatter to hide its form.
