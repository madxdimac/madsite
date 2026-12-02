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
| `npm run dev` | Dev server at `http://localhost:4321/madsite/` |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Serve `dist/` locally to check a production build |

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
| `src/components/` | Theme-agnostic components (`Icon`) |
| `src/styles/` | `tokens.css` (Dracula variables) and `base.css` |
| `src/site.config.ts` | Placeholder name, links and nav (moves to content in Phase 2) |
| `public/` | Static files: favicon, `resume.pdf` (placeholder) |
