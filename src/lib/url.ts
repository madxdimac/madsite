// Prefix an internal path with the site's base path (GitHub Pages project
// sites live under /<repo>/). Use this for every internal link and asset URL.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function url(path = '/'): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith('#') || path.startsWith('//')) {
    return path; // external, mailto:, or in-page anchor
  }
  return `${BASE}${path.startsWith('/') ? path : `/${path}`}`;
}
