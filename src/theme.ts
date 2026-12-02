// The active theme. Pages import layouts from here, never from a theme folder
// directly, so switching or adding themes (PLAN.md §6.4) only touches this file.
export { default as BaseLayout } from './themes/minimal/BaseLayout.astro';
export { default as PageHeader } from './themes/minimal/PageHeader.astro';
export { default as HomePage } from './themes/minimal/HomePage.astro';
export { default as ProPage } from './themes/minimal/ProPage.astro';
export { default as PersonalPage } from './themes/minimal/PersonalPage.astro';
export { default as GamesPage } from './themes/minimal/GamesPage.astro';
export { default as ArticleLayout } from './themes/minimal/ArticleLayout.astro';
export { default as GameLayout } from './themes/minimal/GameLayout.astro';
