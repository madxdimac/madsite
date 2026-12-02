// The active theme. Pages import layouts from here, never from a theme folder
// directly, so switching or adding themes (PLAN.md §6.4) only touches this file.
export { default as BaseLayout } from './themes/minimal/BaseLayout.astro';
export { default as PageHeader } from './themes/minimal/PageHeader.astro';
export { default as Stub } from './themes/minimal/Stub.astro';
