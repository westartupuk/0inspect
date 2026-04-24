// Maps a relative file path (forward-slashed) to a Next.js route path, or null.
export function detectRoutePath(relativePath: string): string | null {
  const normalized = relativePath.replace(/\\/g, '/').replace(/^\.\//, '');
  const strippedSrc = normalized.replace(/^src\//, '');

  const appMatch = strippedSrc.match(/^app\/(.*)\/(page|layout)\.(tsx|jsx|ts|js)$/);
  if (appMatch) {
    const inner = appMatch[1] ?? '';
    return buildAppRoute(inner);
  }
  const appRootMatch = strippedSrc.match(/^app\/(page|layout)\.(tsx|jsx|ts|js)$/);
  if (appRootMatch) {
    return '/';
  }

  const pagesMatch = strippedSrc.match(/^pages\/(.+)\.(tsx|jsx|ts|js)$/);
  if (pagesMatch) {
    return buildPagesRoute(pagesMatch[1] ?? '');
  }

  return null;
}

function buildAppRoute(inner: string): string {
  const segments = inner
    .split('/')
    .filter((seg) => seg.length > 0)
    // Route groups `(marketing)` don't contribute to the URL.
    .filter((seg) => !/^\([^)]+\)$/.test(seg));
  if (segments.length === 0) return '/';
  return '/' + segments.join('/');
}

function buildPagesRoute(inner: string): string | null {
  const segments = inner.split('/').filter((s) => s.length > 0);
  if (segments.length === 0) return null;

  const first = segments[0];
  if (first === 'api') return null;

  const last = segments[segments.length - 1];
  if (last && (last === '_app' || last === '_document' || last === '_error')) {
    return null;
  }

  // `index` at the end resolves to the parent directory.
  const trimmed = last === 'index' ? segments.slice(0, -1) : segments;
  if (trimmed.length === 0) return '/';
  return '/' + trimmed.join('/');
}
