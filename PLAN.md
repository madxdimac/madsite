# Personal site — build plan

> **For Claude Code:** This is the spec for the site. Read this file fully before writing code. The visual reference is in `mockups/` (open the HTML files in a browser; the black bar at the top of each mockup is a page switcher for the mockup only and is **not** part of the site). Build in the phase order in §9, and stop for review at the end of each phase.

---

## 1. Goals

A personal/semi-professional website with two halves:

- **Professional:** LinkedIn, résumé, and data-science articles, plus a Medium-style editor for writing new ones (images and video included).
- **Personal:** hobby articles (D&D, game dev), and game pages with a trailer, downloads, and a feedback form.

Design: **Dracula palette**, with three candidate aesthetics that are all mocked up:

1. **Terminal** (`mockups/terminal.html`): shell prompts, `ls -l` listings, window chrome, and a vim-style status bar.
2. **Notebook** (`mockups/notebook.html`): a JupyterLab-style shell with a file browser, `In [n]:` / `Out[n]:` cells, dataframe tables, and ipywidget-style forms.
3. **Minimal** (`mockups/minimal.html`): a clean, modern editorial site (large type, generous whitespace, rounded cards), with tech and data-science touches: a dot-grid hero, a stats panel with a sparkline, mono metadata, skill bars, and data-viz cover art.

**Decided: Minimal is the primary theme.** Keep content and layout separate so Terminal and Notebook can be added later as extra themes (§6.4, Phase 6).

### Non-goals (v1)
- No custom auth system, user accounts, or comments.
- No self-hosted video or large binaries in the repo.
- No database unless the feedback storage upgrade in §7.3 is chosen.
- No server-side code in production. The site is static files on GitHub Pages (§2.1), so nothing may need an adapter, server endpoints, or on-demand rendering.
- No editing from the live site. The CMS runs only on the owner's machine (§5).
- No paid services. Everything in §2 must stay on a free plan.

---

## 2. Tech stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | **Astro 7** (static output) | Content collections, MDX, island components where needed |
| Language | TypeScript | `strict: true` |
| Content | Markdown/MDX in `src/content/` | Typed with Zod schemas via `astro:content` |
| CMS / editor | **Keystatic**, local mode only | `/keystatic` admin UI available in `astro dev` only; never part of the production build (§5) |
| Keystatic deps | `@keystatic/core`, `@keystatic/astro`, `@astrojs/react`, `react`, `react-dom` | Required by Keystatic's admin UI; React is used only by the admin, not by public pages |
| Styling | Plain CSS with custom properties (no Tailwind) | Tokens in `src/styles/tokens.css` (start from `mockups/tokens.css`) |
| Fonts | JetBrains Mono (mono), Inter (prose) | Self-host via `@fontsource/*`, not Google Fonts CDN |
| Icons | Tabler Icons (`@tabler/icons-webfont` or `astro-icon`) | Nerd Font glyphs optional for the `ls` listings |
| Code highlighting | Shiki (built into Astro) with the `dracula` theme | |
| Video | YouTube/Vimeo embeds | Use a lite-embed component (load the iframe on click). No Cloudflare Stream (paid) |
| Game builds | **itch.io** (primary) and/or GitHub Releases | Site links out; nothing large in the repo |
| Feedback form | **Formspree** (free plan) | The site's own themed HTML form POSTs to Formspree. Free plan is about 50 submissions/month. Fallback: Tally embed (§7.3) |
| Hosting | **GitHub Pages** | Built and deployed by GitHub Actions on push to `main` (§2.1) |
| Extras | `@astrojs/rss`, `@astrojs/sitemap`, OG image generation (`astro-og-canvas` or Satori) | All generated at build time |

### 2.1 Hosting on GitHub Pages
- **Public repo.** Pages from a private repo needs a paid GitHub plan. Everything committed is publicly readable, including `draft: true` entries, so unfinished writing that must stay private should be kept outside the repo.
- **Deploy:** a GitHub Actions workflow (`.github/workflows/deploy.yml`) using `withastro/action` and `actions/deploy-pages`, triggered on push to `main`. In the repo settings, set Pages → Source to "GitHub Actions".
- **Static output only:** `output: 'static'` and no adapter.
- **Base path:** set `site` (and `base` if served from `https://<user>.github.io/<repo>/`) in `astro.config.mjs`. All internal links and asset URLs must go through a helper that prefixes `import.meta.env.BASE_URL`, so a later move to a custom domain or user site (`<user>.github.io`, base `/`) is a one-line config change. With a custom domain, add `public/CNAME`.
- **Redirects:** Pages has no server redirects. Use Astro's `redirects` config, which emits static meta-refresh pages, for `/games` → `/personal#games` if that option is chosen.
- **No preview deploys** on PRs. Preview with `npm run build && npm run preview` locally.
- **Upgrade path:** if editing from the live site is wanted later, move to Cloudflare Pages or Netlify (both free) and switch Keystatic to `github` storage (§5).

---

## 3. Information architecture

```
/                              Welcome (terminal "home dir" / welcome.ipynb)
/pro                           Professional profile: summary, links, article index
/pro/articles/[slug]           Data-science article
/personal                      Personal hub: hobby posts and games
/personal/posts/[slug]         Hobby article (D&D / gamedev)
/games                         Game index (may just redirect to /personal#games)
/games/[slug]                  Game page: trailer, downloads, feedback form
/resume.pdf                    Static file in /public
/rss.xml, /pro/rss.xml, /personal/rss.xml
/keystatic                     CMS admin, local dev server only (not deployed)
/404                           Themed ("command not found" / NameError)
```

Section accent colors (used for headings, active nav, tags, and card hover):

| Section | Accent |
|---|---|
| professional | purple `#bd93f9` |
| personal | pink `#ff79c6` |
| games | green `#50fa7b` |
| links / meta | cyan `#8be9fd` |

---

## 4. Content model (`src/content.config.ts`)

```ts
// articles — professional data-science writing
articles: {
  title: string
  description: string            // used for preview cards + meta description
  date: date
  updated?: date
  tags: string[]                 // e.g. ["ml", "forecasting"]
  cover?: image
  coverAlt?: string
  draft: boolean (default false)
  readingTime?: number           // computed at build if absent
}

// posts — personal/hobby writing
posts: {
  title, description, date, updated?, cover?, coverAlt?, draft
  topic: "dnd" | "gamedev" | "other"
  series?: string                // e.g. "cragmaw-campaign" for session recaps
}

// games
games: {
  title: string                 // slug = file name (src/content/games/<slug>.mdx)
  tagline: string
  version: string                // "0.4.0"
  releaseDate: date
  genre?: string
  engine?: string
  playtime?: string              // "~2 hrs", shown in the meta strip
  keyArt: image
  keyArtAlt: string (default "")
  trailer: { provider: "youtube" | "vimeo", id: string }
  screenshots?: image[]
  downloads: Array<{
    platform: "windows" | "macos" | "linux" | "web" | "other"
    label: string                // "windows-x64.zip"
    url: string                  // itch.io / GitHub Releases URL
    size?: string                // "212 MB"
    sha256?: string
  }>
  itchUrl?: string
  feedbackEnabled: boolean (default true)
  draft: boolean (default false)
  body: MDX                      // description, features, controls, known issues
}

// site (singleton, e.g. src/content/site/profile.yaml)
// Grouped by the page each field appears on; Keystatic shows one form section per group.
profile: {
  name, initials,                                   // everywhere: logo, footer, bylines, feeds
  home:     { eyebrow?, heading?, summary? },                  // home hero
  pro:      { headline, summary?, role?, location?, stack?,    // /pro header and side panel
              openTo: string[], skills: {name, level}[] },
  personal: { description, eyebrow?, heading, lede?, featured,      // /personal text
              featuredBadge?, downloadLabel, trailerLabel, readLabel, postsHeading, emptyText },
  games:    { description, eyebrow?, heading, lede?, emptyText },     // /games list text
  links:    { resume, linkedin?, github?, itch?, email? },     // /pro buttons and footer
}
// Optional fields left empty are hidden; required text left empty falls back to a default.
// home.heading is one multi-line field: line breaks are kept and *words* render purple
// (src/lib/heading.ts); empty shows "Hi, I'm <name>.".
// pro.summary is also /pro's meta description; personal/games.description are theirs.
// personal.featured picks the card at the top of /personal: { discriminant: auto | none | game | post,
// value?: slug }. auto = newest game; a missing or (in production) draft choice falls back to auto.
// links.resume is a file in public/ (default /resume.pdf) or a full URL.
// Individual game pages take their text from the game's entry, not the profile.
```

Drafts (`draft: true`) are excluded from production builds and RSS feeds but are visible in dev.

### MDX components available inside articles
- `<Figure src alt caption />` uses an optimized image with a caption in comment color.
- `<Video provider id title />` is a lite embed.
- `<Callout type="note|warn|tip">`.
- `<Chart>` (optional, Phase 6) renders a small chart from inline data.
- Code fences are highlighted by Shiki with the Dracula theme and get a copy button.

---

## 5. Editor (Medium-style authoring)

**Decided: Keystatic, local mode only**, at `http://localhost:4321/keystatic` while `npm run dev` is running.

- Collections mirror §4 (articles, posts, games, and the profile singleton).
- Body field: Keystatic's `fields.mdx` rich-text editor with image upload (stored to `src/assets/images/<collection>/<slug>/`) and **custom component blocks** for `Video`, `Callout`, and `Figure`, so videos are inserted from a toolbar button and nobody has to hand-write MDX.
- Storage: `local` only. The editor writes files into the working copy.
- **Keep it out of the production build.** Keystatic's admin and API routes render on demand, which a static build without an adapter can't do. In `astro.config.mjs`, register the `keystatic()` integration (and `@astrojs/react` / `@astrojs/markdoc` if they're only needed by it) only when running the dev server, for example by checking the Astro command or an env var. `npm run build` must succeed with no adapter.
- **Base path:** Keystatic hard-codes `/keystatic` and `/api/keystatic`, so `astro dev` runs with base `/` while builds use `/madsite`. Use `npm run preview` to check base-path URLs.
- **No Markdoc:** bodies use `fields.mdx`, so `@astrojs/markdoc` isn't installed.
- **Publishing workflow:** `npm run dev` → write in `/keystatic` → review the changed files → `git commit` and `git push` → GitHub Actions builds and deploys to Pages. Document this in `README.md`.
- No admin auth is needed, because the admin never exists on the public site.
- The terminal mockup's `/admin editor` page shows the *intended feel*. Restyling Keystatic's UI is **out of scope for v1**.

**Upgrade path (only if the owner asks):** to edit from any browser, move hosting to Cloudflare Pages or Netlify (free), add the matching Astro adapter, and switch Keystatic to `github` storage with its GitHub app auth, so edits become commits to `main`. TinaCMS is not planned: it needs Tina Cloud or a self-hosted backend.

---

## 6. Design system

### 6.1 Tokens
Start from `mockups/tokens.css`. Required custom properties:

```
--bg #282a36   --bg-dark #21222c   --bg-darker #191a21   --current #44475a
--fg #f8f8f2   --comment #6272a4   --cyan #8be9fd   --green #50fa7b
--orange #ffb86c   --pink #ff79c6   --purple #bd93f9   --red #ff5555   --yellow #f1fa8c
--mono "JetBrains Mono"   --sans "Inter"
```

### 6.2 Typography rules (both themes)
- Chrome, headings, metadata, code, and nav use **mono**.
- **Long-form body text uses sans (Inter)** at 17px / 1.75 line-height with a 720px max measure. This is deliberate: mono body text is tiring to read in essays.
- `--comment` (#6272a4) is low-contrast. Use it only for ≥12px secondary metadata, never for body copy or anything essential.

### 6.3 Theme specs

**Terminal** (`mockups/terminal.html`)
- Every page sits in a window: a title bar with three dots and the path (`you@site: ~/professional`), plus section tabs on the right.
- Page headers are rendered as a prompt plus a command (`you@site:~/professional$ ls -lt articles/`).
- The welcome page has ASCII-art name / neofetch-style info, an `ls -l --icons` directory listing (each row is a real `<a>`), a `tail` of recent posts, and a blinking cursor.
- Article page: frontmatter shown as a `---` block, markdown-style `#` / `##` prefixes on headings (CSS `::before`), and an `(END) — q to return` footer.
- Game page: `mpv trailer.mp4` above the video, a `ls releases/` download grid, and a `./feedback --interactive` form with `$ `-prefixed labels.
- A vim-style status bar sits at the bottom of the window.
- **Optional command line** (Phase 6): a small island where `help`, `ls`, `cd <section>`, `open <slug>`, `theme <name>`, and `clear` navigate the site. Must be progressive enhancement only: every destination is also a normal link.

**Notebook** (`mockups/notebook.html`)
- App shell: a menu bar (File/Edit/View…), an icon rail, a **file browser sidebar that is the site nav** (sections are `.ipynb` "files"), a tab bar, a notebook toolbar, and a status bar ("Python 3 | Idle").
- Content is a vertical list of **cells**:
  - *Markdown cell*: no prompt; this is where prose lives.
  - *Code cell*: `In [n]:` prompt in purple, with a Shiki-highlighted code block.
  - *Output cell*: `Out[n]:` prompt in pink, rendering a "dataframe" table, a widget row (buttons), an SVG chart, a video, or a form.
- Article indexes render as **dataframe tables** with tag-filter checkboxes. Section links render as **widget cards**.
- The feedback form looks like an ipywidgets form (range slider for rating), and on submit shows `<Response [200]>`.
- Easter egg: a `roll("1d20")` cell on the personal page.
- On mobile (<860px), the rail and sidebar collapse into a hamburger menu and the prompts stack above their cells.

**Minimal** (`mockups/minimal.html`)
- A sticky, translucent top bar: a logo mark (initials in a purple rounded square), icon-plus-label nav (Professional / Personal / Games), and search and RSS icon buttons.
- **Type:** Inter for headings and body (display 56px, −0.035em tracking, weight 700). JetBrains Mono only for *data-like* things: dates, tags, counts, eyebrow labels (`── DATA · GAMES · DICE`), captions and code.
- **Home:**
  - The hero has a faded dot-grid background, a headline with a purple accent phrase, and a lede (eyebrow, heading and lede are editable in the profile's `home` group). No CTA buttons: the section tiles below link to each section, and the résumé is on /pro.
  - A stats panel sits on the right: counts per section, computed at build time, and a 12-month posts-per-month sparkline.
  - Then three section tiles with tinted icon squares, and a "Latest" list with date, title and description in rows, plus a tag chip.
- **Professional:**
  - An avatar block, the role headline, and link buttons.
  - A side panel with a key/value `dl` and skill bars (mono labels with a 0–1 value).
  - Article cards with **data-viz cover art**. When no cover image is set, generate a simple SVG motif from the article's tag: scatter plus trend line for ml, an area band for forecasting, bars with error lines for experimentation.
- **Article:**
  - A 700px editorial column with 18px/1.8 body text, a byline with share icons, and a sticky "on this page" table of contents on wide screens.
  - Code blocks have a language label. Figures sit in bordered boxes.
  - Callouts get a tinted border, not a heavy fill.
  - Previous/next cards at the bottom.
  - **Chart convention:** series colors go purple → pink → cyan → green → orange.
- **Game page:**
  - A header with a back link and an itch.io button.
  - Trailer (16:9 card with a green play button) beside a downloads column (platform icon, name, mono details, download icon).
  - A 4-up meta strip (version, released, engine, playtime).
  - The feedback section puts the form on the right (a segmented 1–5 rating control) and an optional "avg rating" mini-histogram on the left. Leave that histogram out unless feedback data is stored (§7.3 upgrade).
- **Editor reference:** the `editor` page in the mockup shows a Medium-like writing surface (big title and subtitle inputs, a floating format bar, and a "+" block inserter for image, video, code, chart and callout). This is the target feel if the CMS is ever customized. It is not a v1 requirement.
- **Motion:** only subtle hover lifts on tiles (2px), turned off under `prefers-reduced-motion`.

### 6.4 Supporting multiple themes (if chosen)
- Content and routes are theme-agnostic. Themes are **layout component sets**: `src/themes/terminal/*`, `src/themes/notebook/*` and `src/themes/minimal/*`, each exporting `BaseLayout`, `PageHeader`, `ArticleList`, `ArticleLayout`, `GameLayout`, and `FeedbackForm`, plus page components (`HomePage`, `ProPage`, `PersonalPage`, `GamesPage`) because each theme's pages differ in structure, not just styling. Route files in `src/pages/` only fetch data and pass it to these; they import them from `src/theme.ts`, the single place the active theme is chosen.
- The active theme is picked at build time via `SITE_THEME` env (simplest). Optionally, add a client toggle that stores the choice in `localStorage` and swaps a `data-theme` attribute. That requires both layouts to render the same DOM skeleton, so prefer the build-time option unless runtime switching is explicitly wanted.

### 6.5 Accessibility and quality bars
- All nav is real `<a>` links; the command line and notebook "run" metaphors are decoration only.
- Respect `prefers-reduced-motion` (disable the cursor blink and typing effects).
- Text contrast ≥ 4.5:1 for body text (fg/bg passes; check pink and purple on `--bg-dark`).
- Visible focus rings (purple outline).
- Lighthouse targets: Performance ≥ 95, Accessibility ≥ 95, SEO ≥ 95.
- Responsive down to 360px.

---

## 7. Features in detail

### 7.1 Professional page
- Summary block (from the profile singleton).
- Link buttons: LinkedIn, résumé PDF (download), GitHub, and email (obfuscated or a `mailto:`).
- Article index: newest first, client-side tag filter (a small island; works without JS by showing all), and pagination after 12 items.
- Notebook theme only: a skills bar chart rendered from `profile.skills`.

### 7.2 Game page
- The trailer uses a lite embed (thumbnail plus play button; the iframe loads on click).
- The downloads grid comes from `downloads[]`, with platform icons, sizes, an optional sha256, and an itch.io link.
- MDX body for description, controls, and known issues; screenshots as a lightbox gallery (optional).
- The feedback form (§7.3) is pre-filled with the game slug and version as hidden fields.

### 7.3 Feedback form
- Fields: name (optional), email (optional), rating 1–5, kind (general / bug / feature idea), message (required), plus hidden `game` and `version` fields.
- **Decided: Formspree, free plan** (about 50 submissions/month). The form is the theme's own HTML (terminal `$ ` labels, notebook widgets, minimal's segmented rating control), with `action` set to the Formspree endpoint. Keep the form ID in one config value, not in each theme's component.
- Without JS, the form does a normal POST and Formspree shows its own confirmation page. With JS, a small island submits with `fetch` (`Accept: application/json`) and shows inline success and error states in the theme's style.
- Spam: add a honeypot field (Formspree's `_gotcha`).
- **Fallback if the free limit is outgrown:** a Tally embed. Tally's free plan has no submission cap, but it accepts no POST from a custom form. It's an iframe with limited styling, so it won't match the mockup designs.
- Upgrade path (only if asked): a Supabase `feedback` table (free tier) with RLS allowing insert-only from anon, written to from the client so it still works on static hosting, then a private notebook or dashboard to analyze the feedback.

### 7.4 SEO and sharing
- Per-page `<title>` and meta description, canonical URL, and a generated OG image per article/game in the site's theme (good for LinkedIn shares).
- RSS feeds (all, pro, personal) and a sitemap.

---

## 8. Project structure

```
/
├── PLAN.md                     ← this file
├── mockups/                    ← visual reference (do not ship)
├── public/
│   ├── resume.pdf
│   └── favicon.svg
├── src/
│   ├── content.config.ts
│   ├── content/
│   │   ├── articles/*.mdx
│   │   ├── posts/*.mdx
│   │   ├── games/*.mdx
│   │   └── site/profile.yaml
│   ├── assets/images/…
│   ├── components/             ← theme-agnostic: Video, Figure, Callout, SEO, Icon
│   ├── themes/
│   │   ├── terminal/           ← BaseLayout, PageHeader, ArticleList, ArticleLayout, GameLayout, FeedbackForm, CommandLine
│   │   ├── notebook/           ← same interface
│   │   └── minimal/            ← same interface (+ CoverArt.astro for generated SVG covers)
│   ├── pages/
│   │   ├── index.astro
│   │   ├── pro/index.astro
│   │   ├── pro/articles/[...slug].astro
│   │   ├── personal/index.astro
│   │   ├── personal/posts/[...slug].astro
│   │   ├── games/index.astro
│   │   ├── games/[slug].astro
│   │   ├── 404.astro
│   │   └── rss.xml.ts (+ section feeds)
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── base.css
│   │   └── prose.css
│   └── lib/                    ← reading time, sorting, tag helpers
├── .github/workflows/deploy.yml ← build and deploy to GitHub Pages
├── keystatic.config.ts
├── astro.config.mjs            ← site/base for Pages; keystatic() only in dev
└── package.json
```

---

## 9. Build phases (stop for review after each)

**Status (2026-12-02):** Phases 1–4 are built and deployed to https://madxdimac.github.io/madsite/.
The owner is editing real content through Keystatic. Phase 5 is next; it needs a decision on
share images (`satori` + `@resvg/resvg-js` for generated per-page images, or one static image).

**Phase 1: Scaffold**
- Prerequisites: Node.js LTS (22 or newer) and git. Initialize the git repo and create a **public** GitHub repo.
- `npm create astro@latest` (minimal, TS strict). Add MDX, sitemap, and fontsource packages.
- Create `tokens.css`, `base.css`, and the Minimal `BaseLayout` (sticky top bar and footer). Pages import layouts from `src/theme.ts`, never from a theme folder directly.
- Stub every route in §3 with placeholder content. Build internal links with the base-path helper (§2.1).
- Add `.github/workflows/deploy.yml` and set `site`/`base` for GitHub Pages (§2.1).
- ✅ Done when: the site deploys to GitHub Pages from a push to `main`, every route renders inside the Minimal layout, and nav works under the Pages base path.

**Phase 2: Content collections and pages**
- Schemas from §4, and 2 sample entries per collection (lorem content plus one real code block, image, and video).
- Welcome, Pro, Personal, and article layouts matching `mockups/minimal.html`.
- Shiki Dracula theme, reading time, tag pills, and preview cards.
- ✅ Done when: the pages visually match the mockup, drafts are hidden in production, and the sample articles render code, images, and video.

**Phase 3: Games**
- Games collection, `/games/[slug]` layout, lite video embed, and the downloads grid.
- Feedback form wired to Formspree (§7.3), with honeypot, success, and error states, working both with and without JS.
- ✅ Done when: a test submission arrives in the inbox and the page matches the mockup.

**Phase 4: CMS**
- Keystatic config for all collections, plus the profile singleton.
- Image uploads and custom blocks for Video, Callout, and Figure.
- Local storage mode, with the integration loaded only by the dev server (§5). Document the write → commit → push workflow in `README.md`.
- ✅ Done when: the owner can write an article with an image and a video in `/keystatic` on their machine, commit and push it, and see it live after the deploy; and `npm run build` still produces a fully static site with no `/keystatic` route.

**Phase 5: Polish and SEO**
- RSS feeds, OG images, 404 page, favicon, and meta tags.
- Accessibility pass (§6.5), reduced-motion handling, and mobile layout.
- ✅ Done when: Lighthouse targets are met on home, an article, and a game page.

**Phase 6: Extras (optional, ask first)**
- Terminal command-line island.
- Additional theme sets (§6.4) from whichever mockups weren't chosen as the primary theme.
- `<Chart>` MDX component and a tag-filter island.

---

## 10. Conventions for Claude Code

- Keep components small. Theme components must not import from the other theme.
- No inline hex colors in components; always use token variables.
- Every interactive enhancement must work (or degrade to links/static content) without JS.
- Don't add dependencies beyond §2 without asking.
- Commit at the end of each phase with a clear message, and summarize what changed and any open questions.

## 11. Decisions made
- **Theme:** Minimal first; others later (§1).
- **Framework:** Astro 7, the current major version when Phase 1 started (2026-12-02).
- **Hosting:** GitHub Pages from a public repo, deployed by GitHub Actions (§2.1). A custom domain may come later.
- **CMS:** Keystatic, local mode only; not deployed (§5).
- **Feedback:** Formspree free plan with a themed custom form; Tally embed as the fallback (§7.3).
- **Cost:** no paid services.

## 12. Open questions for the owner
1. Add Terminal and/or Notebook as extra themes later? If so, build-time or runtime switch?
2. ~~GitHub Pages URL~~ Answered: project site at `madxdimac.github.io/madsite/` (§11). Custom domain: maybe later.
3. Game hosting: itch.io, GitHub Releases, or both?
4. Real content: name, headline, summary, skills, LinkedIn/GitHub links and résumé (hosted URL) are in the profile. Still to come: real articles, posts and game details; the sample entries are placeholders.
