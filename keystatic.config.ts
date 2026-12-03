// Keystatic CMS (PLAN.md §5): local mode only, available in `npm run dev` at
// http://localhost:4321/keystatic. It edits the files in src/content/; publish by committing
// and pushing. Field names here must match src/content.config.ts.
import { config, collection, singleton, fields } from '@keystatic/core';
import { block, wrapper } from '@keystatic/core/content-components';

type ImageCollection = 'articles' | 'posts' | 'games';

/** Images live in src/assets/images/<collection>/ and are referenced relative to the MDX file. */
const imageDir = (c: ImageCollection) => ({
  directory: `src/assets/images/${c}`,
  publicPath: `../../assets/images/${c}/`,
});

/** MDX body with the site's custom blocks (src/components/mdx.ts). */
const body = (c: ImageCollection) =>
  fields.mdx({
    label: 'Content',
    extension: 'mdx',
    options: { image: imageDir(c) },
    components: {
      Figure: block({
        label: 'Figure',
        description: 'An image with a caption',
        schema: {
          src: fields.image({ label: 'Image', ...imageDir(c), validation: { isRequired: true } }),
          alt: fields.text({ label: 'Alt text', description: 'Describe the image for screen readers' }),
          caption: fields.text({ label: 'Caption' }),
        },
      }),
      Video: block({
        label: 'Video',
        description: 'YouTube or Vimeo embed (loads on click)',
        schema: {
          provider: fields.select({
            label: 'Provider',
            options: [
              { label: 'YouTube', value: 'youtube' },
              { label: 'Vimeo', value: 'vimeo' },
            ],
            defaultValue: 'youtube',
          }),
          id: fields.text({ label: 'Video ID', description: 'e.g. aqz-KE-bpKQ from youtube.com/watch?v=aqz-KE-bpKQ' }),
          title: fields.text({ label: 'Title' }),
        },
      }),
      Callout: wrapper({
        label: 'Callout',
        schema: {
          type: fields.select({
            label: 'Type',
            options: [
              { label: 'Note', value: 'note' },
              { label: 'Tip', value: 'tip' },
              { label: 'Warning', value: 'warn' },
            ],
            defaultValue: 'note',
          }),
        },
      }),
    },
  });

const common = (c: ImageCollection) => ({
  title: fields.slug({ name: { label: 'Title' } }),
  description: fields.text({ label: 'Description', description: 'Shown on cards and as the meta description', multiline: true }),
  date: fields.date({ label: 'Date', defaultValue: { kind: 'today' }, validation: { isRequired: true } }),
  updated: fields.date({ label: 'Updated' }),
  cover: fields.image({ label: 'Cover image', description: 'Optional. Articles without one get generated cover art.', ...imageDir(c) }),
  coverAlt: fields.text({ label: 'Cover alt text' }),
  draft: fields.checkbox({ label: 'Draft', description: 'Hidden from the live site; still visible in npm run dev', defaultValue: false }),
});

export default config({
  storage: { kind: 'local' },
  ui: {
    brand: { name: 'madsite' },
    navigation: {
      Writing: ['articles', 'posts'],
      Games: ['games'],
      Site: ['profile'],
    },
  },
  collections: {
    articles: collection({
      label: 'Articles (professional)',
      path: 'src/content/articles/*',
      slugField: 'title',
      entryLayout: 'content',
      format: { contentField: 'content' },
      columns: ['title', 'date'],
      schema: {
        ...common('articles'),
        tags: fields.array(fields.text({ label: 'Tag' }), {
          label: 'Tags',
          itemLabel: (props) => props.value,
        }),
        content: body('articles'),
      },
    }),

    posts: collection({
      label: 'Posts (personal)',
      path: 'src/content/posts/*',
      slugField: 'title',
      entryLayout: 'content',
      format: { contentField: 'content' },
      columns: ['title', 'date'],
      schema: {
        ...common('posts'),
        topic: fields.select({
          label: 'Topic',
          options: [
            { label: 'D&D', value: 'dnd' },
            { label: 'Game dev', value: 'gamedev' },
            { label: 'Other', value: 'other' },
          ],
          defaultValue: 'dnd',
        }),
        series: fields.text({ label: 'Series', description: 'Optional, e.g. cragmaw-campaign' }),
        content: body('posts'),
      },
    }),

    games: collection({
      label: 'Games',
      path: 'src/content/games/*',
      slugField: 'title',
      entryLayout: 'content',
      format: { contentField: 'content' },
      columns: ['title', 'version'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        tagline: fields.text({ label: 'Tagline' }),
        version: fields.text({ label: 'Version', defaultValue: '0.1.0' }),
        releaseDate: fields.date({ label: 'Release date', defaultValue: { kind: 'today' }, validation: { isRequired: true } }),
        genre: fields.text({ label: 'Genre' }),
        engine: fields.text({ label: 'Engine' }),
        playtime: fields.text({ label: 'Playtime', description: 'e.g. ~2 hrs' }),
        keyArt: fields.image({ label: 'Key art', ...imageDir('games'), validation: { isRequired: true } }),
        keyArtAlt: fields.text({ label: 'Key art alt text' }),
        trailer: fields.object(
          {
            provider: fields.select({
              label: 'Provider',
              options: [
                { label: 'YouTube', value: 'youtube' },
                { label: 'Vimeo', value: 'vimeo' },
              ],
              defaultValue: 'youtube',
            }),
            id: fields.text({ label: 'Video ID' }),
          },
          { label: 'Trailer' },
        ),
        screenshots: fields.array(fields.image({ label: 'Screenshot', ...imageDir('games') }), {
          label: 'Screenshots',
        }),
        downloads: fields.array(
          fields.object({
            platform: fields.select({
              label: 'Platform',
              options: [
                { label: 'Windows', value: 'windows' },
                { label: 'macOS', value: 'macos' },
                { label: 'Linux', value: 'linux' },
                { label: 'Web', value: 'web' },
                { label: 'Other', value: 'other' },
              ],
              defaultValue: 'windows',
            }),
            label: fields.text({ label: 'Label', description: 'e.g. Windows' }),
            url: fields.url({ label: 'URL', validation: { isRequired: true } }),
            size: fields.text({ label: 'Details', description: 'e.g. x64 · .zip · 212 MB' }),
            sha256: fields.text({ label: 'SHA-256 (optional)' }),
          }),
          { label: 'Downloads', itemLabel: (props) => props.fields.label.value || props.fields.platform.value },
        ),
        itchUrl: fields.url({ label: 'itch.io page' }),
        feedbackEnabled: fields.checkbox({ label: 'Show feedback form', defaultValue: true }),
        draft: fields.checkbox({ label: 'Draft', defaultValue: false }),
        content: body('games'),
      },
    }),
  },

  singletons: {
    profile: singleton({
      label: 'Profile',
      path: 'src/content/site/profile',
      format: { data: 'yaml' },
      // Grouped by where each field appears; src/content.config.ts mirrors this shape.
      schema: {
        name: fields.text({ label: 'Name', description: 'Used everywhere: logo, footer, home heading, article bylines' }),
        initials: fields.text({ label: 'Initials', description: 'Up to 3 letters, shown in the logo and the Professional page avatar' }),

        home: fields.object(
          {
            eyebrow: fields.text({ label: 'Eyebrow', description: 'Small label above the heading, e.g. data · games · dice. Leave empty to hide.' }),
            heading: fields.text({
              label: 'Heading',
              description: "The big heading. Each new line here starts a new line on the page; wrap words in *asterisks* to show them in purple. Empty shows \"Hi, I'm <name>.\"",
              multiline: true,
            }),
            summary: fields.text({ label: 'Summary', description: 'Paragraph under the heading', multiline: true }),
          },
          { label: 'Home page', description: 'The big intro at the top of the home page' },
        ),

        pro: fields.object(
          {
            headline: fields.text({ label: 'Headline', description: 'Big heading, e.g. Data Scientist | Engineer' }),
            summary: fields.text({ label: 'Summary', description: 'Paragraph under the headline; also the page description in search results and link previews', multiline: true }),
            role: fields.text({ label: 'Role', description: 'Side panel' }),
            location: fields.text({ label: 'Location', description: 'Side panel ("based")' }),
            stack: fields.text({ label: 'Stack', description: 'Side panel, e.g. Python · SQL · dbt' }),
            openTo: fields.array(fields.text({ label: 'Item' }), { label: 'Open to', description: 'Side panel chips', itemLabel: (p) => p.value }),
            skills: fields.array(
              fields.object({
                name: fields.text({ label: 'Skill' }),
                level: fields.number({ label: 'Level (0–1)', step: 0.05, validation: { min: 0, max: 1 } }),
              }),
              { label: 'Skills', description: 'Side panel bars', itemLabel: (p) => `${p.fields.name.value} · ${p.fields.level.value ?? ''}` },
            ),
          },
          { label: 'Professional page', description: 'The header and side panel at the top of /pro' },
        ),

        personal: fields.object(
          {
            description: fields.text({ label: 'Page description', description: 'Shown in search results and link previews', multiline: true }),
            eyebrow: fields.text({ label: 'Eyebrow', description: 'Small label above the heading. Leave empty to hide.' }),
            heading: fields.text({ label: 'Heading' }),
            lede: fields.text({ label: 'Intro', description: 'Paragraph under the heading', multiline: true }),
            featured: fields.conditional(
              fields.select({
                label: 'Featured item',
                description: 'The big card at the top of the page',
                options: [
                  { label: 'Newest game', value: 'auto' },
                  { label: 'A game', value: 'game' },
                  { label: 'A post', value: 'post' },
                  { label: 'None', value: 'none' },
                ],
                defaultValue: 'auto',
              }),
              {
                auto: fields.empty(),
                none: fields.empty(),
                game: fields.relationship({ label: 'Game', collection: 'games' }),
                post: fields.relationship({ label: 'Post', collection: 'posts', description: 'A draft post is only featured in npm run dev; the live site shows the newest game instead.' }),
              },
            ),
            featuredBadge: fields.text({ label: 'Featured game badge', description: 'Green chip on the featured game card, after the version, e.g. out now. Leave empty to show just the version.' }),
            downloadLabel: fields.text({ label: 'Featured game: download button' }),
            trailerLabel: fields.text({ label: 'Featured game: trailer button' }),
            readLabel: fields.text({ label: 'Featured post: read button' }),
            postsHeading: fields.text({ label: 'Posts heading', description: 'Heading above the list of posts' }),
            emptyText: fields.text({ label: 'No posts message', description: 'Shown when there are no posts yet' }),
          },
          { label: 'Personal page', description: 'Text on /personal. Posts come from the Posts collection.' },
        ),

        games: fields.object(
          {
            description: fields.text({ label: 'Page description', description: 'Shown in search results and link previews', multiline: true }),
            eyebrow: fields.text({ label: 'Eyebrow', description: 'Small label above the heading. Leave empty to hide.' }),
            heading: fields.text({ label: 'Heading' }),
            lede: fields.text({ label: 'Intro', description: 'Paragraph under the heading', multiline: true }),
            emptyText: fields.text({ label: 'No games message', description: 'Shown when there are no games yet' }),
          },
          { label: 'Games page', description: 'Text on the /games list. Each game card and game page comes from its entry in the Games collection.' },
        ),

        links: fields.object(
          {
            resume: fields.text({ label: 'Résumé', defaultValue: '/resume.pdf', description: 'A file in public/ (e.g. /resume.pdf) or a full URL' }),
            linkedin: fields.url({ label: 'LinkedIn URL' }),
            github: fields.url({ label: 'GitHub URL' }),
            itch: fields.url({ label: 'itch.io URL', description: 'Footer only' }),
            email: fields.text({ label: 'Email', description: 'Professional page button. Leave empty to hide.' }),
          },
          { label: 'Links', description: 'Buttons on the Professional page and icons in the footer. Leave a link empty to hide it.' },
        ),
      },
    }),
  },
});
