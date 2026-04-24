import { describe, it, expect } from 'vitest';
import os from 'node:os';
import path from 'node:path';
import { validateBody, validateFile } from '../src/api/validate.js';

describe('validateBody', () => {
  it('accepts valid payload', () => {
    const r = validateBody({ file: 'a.tsx', line: 10, column: 5 });
    expect(r.ok).toBe(true);
  });

  it('rejects missing fields', () => {
    expect(validateBody({}).ok).toBe(false);
    expect(validateBody({ file: 'a.tsx' }).ok).toBe(false);
    expect(validateBody({ file: 'a.tsx', line: 1 }).ok).toBe(false);
  });

  it('rejects wrong types', () => {
    expect(validateBody({ file: 1, line: 1, column: 0 }).ok).toBe(false);
    expect(validateBody({ file: 'x', line: 'y', column: 0 }).ok).toBe(false);
    expect(validateBody({ file: 'x', line: 1, column: 'z' }).ok).toBe(false);
  });

  it('rejects non-object', () => {
    expect(validateBody(null).ok).toBe(false);
    expect(validateBody('x').ok).toBe(false);
  });

  it('rejects negative line', () => {
    expect(validateBody({ file: 'a', line: 0, column: 0 }).ok).toBe(false);
  });
});

describe('validateFile', () => {
  const cwd = process.cwd();

  it('accepts relative file inside cwd', () => {
    const r = validateFile('src/foo.tsx', cwd);
    expect(r.ok).toBe(true);
    if (r.ok) expect(path.isAbsolute(r.value)).toBe(true);
  });

  it('rejects absolute path', () => {
    const r = validateFile(os.tmpdir() + '/foo.tsx', cwd);
    expect(r.ok).toBe(false);
  });

  it('rejects path traversal', () => {
    const r = validateFile('../../etc/passwd', cwd);
    expect(r.ok).toBe(false);
  });

  it('rejects null-byte injection', () => {
    const r = validateFile('src/foo.tsx\0.png', cwd);
    expect(r.ok).toBe(false);
  });

  it('rejects empty string', () => {
    const r = validateFile('', cwd);
    expect(r.ok).toBe(false);
  });

  it('rejects path that resolves outside cwd', () => {
    const r = validateFile('foo/../../bar', cwd);
    expect(r.ok).toBe(false);
  });
});
