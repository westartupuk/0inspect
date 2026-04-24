import path from 'node:path';

export interface SourceRequestBody {
  file: string;
  line: number;
  column: number;
}

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export function validateBody(raw: unknown): ValidationResult<SourceRequestBody> {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object' };
  }
  const body = raw as Record<string, unknown>;
  if (typeof body.file !== 'string' || body.file.length === 0) {
    return { ok: false, error: 'Invalid or missing "file"' };
  }
  if (typeof body.line !== 'number' || !Number.isFinite(body.line) || body.line < 1) {
    return { ok: false, error: 'Invalid or missing "line"' };
  }
  if (typeof body.column !== 'number' || !Number.isFinite(body.column) || body.column < 0) {
    return { ok: false, error: 'Invalid or missing "column"' };
  }
  return {
    ok: true,
    value: { file: body.file, line: body.line, column: body.column },
  };
}

// Resolves `file` against cwd and ensures the result stays inside the project root.
// Rejects absolute paths, null-byte injections, and `..` traversal.
export function validateFile(
  file: string,
  cwd: string = process.cwd(),
): ValidationResult<string> {
  if (typeof file !== 'string' || file.length === 0) {
    return { ok: false, error: 'Invalid file path' };
  }
  if (file.includes('\0')) {
    return { ok: false, error: 'File path contains invalid characters' };
  }
  if (path.isAbsolute(file)) {
    return { ok: false, error: 'Absolute file paths are not allowed' };
  }

  const absolute = path.resolve(cwd, file);
  const rel = path.relative(cwd, absolute);

  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return { ok: false, error: 'File path escapes project root' };
  }

  return { ok: true, value: absolute };
}
