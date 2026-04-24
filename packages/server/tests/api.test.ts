import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

async function loadApp() {
  vi.resetModules();
  return import('../src/api/app.js');
}

function tempCwd(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), '0inspector-api-'));
}

describe('App Router POST handler', () => {
  let origCwd: string;
  let tmp: string;
  let origEnv: string | undefined;

  beforeEach(() => {
    origCwd = process.cwd();
    tmp = tempCwd();
    process.chdir(tmp);
    origEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
  });

  afterEach(() => {
    process.chdir(origCwd);
    fs.rmSync(tmp, { recursive: true, force: true });
    if (origEnv === undefined) {
      delete (process.env as Record<string, string | undefined>).NODE_ENV;
    } else {
      process.env.NODE_ENV = origEnv;
    }
  });

  it('returns 404 in production', async () => {
    process.env.NODE_ENV = 'production';
    const { POST } = await loadApp();
    const req = new Request('http://localhost/api/__inspector/source', {
      method: 'POST',
      body: JSON.stringify({ file: 'a.tsx', line: 1, column: 0 }),
      headers: { 'content-type': 'application/json' },
    });
    const res = await POST(req);
    expect(res.status).toBe(404);
  });

  it('returns 400 on invalid JSON', async () => {
    const { POST } = await loadApp();
    const req = new Request('http://localhost/api/__inspector/source', {
      method: 'POST',
      body: 'not-json',
      headers: { 'content-type': 'application/json' },
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('returns 400 on missing body fields', async () => {
    const { POST } = await loadApp();
    const req = new Request('http://localhost/api/__inspector/source', {
      method: 'POST',
      body: JSON.stringify({ file: 'a.tsx' }),
      headers: { 'content-type': 'application/json' },
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('returns 400 on path traversal', async () => {
    const { POST } = await loadApp();
    const req = new Request('http://localhost/api/__inspector/source', {
      method: 'POST',
      body: JSON.stringify({ file: '../../etc/passwd', line: 1, column: 0 }),
      headers: { 'content-type': 'application/json' },
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('returns 200 with source block for a valid file', async () => {
    const dir = path.join(tmp, 'app');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, 'page.tsx');
    fs.writeFileSync(
      file,
      [
        'export default function HomePage() {',
        '  return (',
        '    <main>',
        '      <h1>Hi</h1>',
        '    </main>',
        '  );',
        '}',
      ].join('\n'),
    );

    const { POST } = await loadApp();
    const req = new Request('http://localhost/api/__inspector/source', {
      method: 'POST',
      body: JSON.stringify({ file: 'app/page.tsx', line: 3, column: 4 }),
      headers: { 'content-type': 'application/json' },
    });
    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      source: string;
      startLine: number;
      endLine: number;
      componentName: string | null;
      routePath: string | null;
    };
    expect(json.source).toContain('<main>');
    expect(json.source).toContain('</main>');
    expect(json.componentName).toBe('HomePage');
    expect(json.routePath).toBe('/');
    expect(json.startLine).toBe(3);
    expect(json.endLine).toBe(5);
  });

  it('returns 500 when file is missing', async () => {
    const { POST } = await loadApp();
    const req = new Request('http://localhost/api/__inspector/source', {
      method: 'POST',
      body: JSON.stringify({ file: 'does/not/exist.tsx', line: 1, column: 0 }),
      headers: { 'content-type': 'application/json' },
    });
    const res = await POST(req);
    expect(res.status).toBe(500);
  });
});
