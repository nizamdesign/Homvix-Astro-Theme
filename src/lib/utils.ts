/** Normalise a path for comparison: no trailing slash, no .html, "/" for the root. */
export function normalizePath(path: string): string {
  const clean = path.split(/[?#]/)[0].replace(/\.html$/, '').replace(/\/+$/, '');
  return clean === '' ? '/' : clean;
}

/**
 * Every link that points at the current page gets `w--current`
 * and aria-current="page", computed at build time.
 */
export function isCurrentPath(pathname: string, href: string): boolean {
  if (!href.startsWith('/')) return false;
  return normalizePath(pathname) === normalizePath(href);
}
