import { describe, it, expect } from 'vitest';
import { detectRoutePath } from '../src/api/route-detect.js';

describe('detectRoutePath', () => {
  it('app/page.tsx → /', () => {
    expect(detectRoutePath('app/page.tsx')).toBe('/');
  });

  it('src/app/page.tsx → /', () => {
    expect(detectRoutePath('src/app/page.tsx')).toBe('/');
  });

  it('app/dashboard/page.tsx → /dashboard', () => {
    expect(detectRoutePath('app/dashboard/page.tsx')).toBe('/dashboard');
  });

  it('src/app/dashboard/page.tsx → /dashboard', () => {
    expect(detectRoutePath('src/app/dashboard/page.tsx')).toBe('/dashboard');
  });

  it('app/(marketing)/about/page.tsx → /about', () => {
    expect(detectRoutePath('app/(marketing)/about/page.tsx')).toBe('/about');
  });

  it('src/app/(marketing)/about/page.tsx → /about', () => {
    expect(detectRoutePath('src/app/(marketing)/about/page.tsx')).toBe('/about');
  });

  it('app/[id]/page.tsx → /[id]', () => {
    expect(detectRoutePath('app/[id]/page.tsx')).toBe('/[id]');
  });

  it('app/blog/[...slug]/page.tsx → /blog/[...slug]', () => {
    expect(detectRoutePath('app/blog/[...slug]/page.tsx')).toBe('/blog/[...slug]');
  });

  it('app/dashboard/layout.tsx → /dashboard', () => {
    expect(detectRoutePath('app/dashboard/layout.tsx')).toBe('/dashboard');
  });

  it('pages/index.tsx → /', () => {
    expect(detectRoutePath('pages/index.tsx')).toBe('/');
  });

  it('src/pages/index.tsx → /', () => {
    expect(detectRoutePath('src/pages/index.tsx')).toBe('/');
  });

  it('pages/about.tsx → /about', () => {
    expect(detectRoutePath('pages/about.tsx')).toBe('/about');
  });

  it('src/pages/about.tsx → /about', () => {
    expect(detectRoutePath('src/pages/about.tsx')).toBe('/about');
  });

  it('skips pages/api/*', () => {
    expect(detectRoutePath('pages/api/hello.ts')).toBeNull();
  });

  it('skips src/pages/api/*', () => {
    expect(detectRoutePath('src/pages/api/hello.ts')).toBeNull();
  });

  it('skips _app, _document, _error', () => {
    expect(detectRoutePath('pages/_app.tsx')).toBeNull();
    expect(detectRoutePath('pages/_document.tsx')).toBeNull();
    expect(detectRoutePath('pages/_error.tsx')).toBeNull();
  });

  it('returns null for unrelated files', () => {
    expect(detectRoutePath('src/components/Button.tsx')).toBeNull();
    expect(detectRoutePath('lib/utils.ts')).toBeNull();
  });

  it('handles backslashes (windows-style paths)', () => {
    expect(detectRoutePath('app\\dashboard\\page.tsx')).toBe('/dashboard');
  });

  it('handles src-prefixed backslashes (windows-style paths)', () => {
    expect(detectRoutePath('src\\app\\dashboard\\page.tsx')).toBe('/dashboard');
  });
});
