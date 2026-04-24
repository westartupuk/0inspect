import fs from 'node:fs/promises';
import path from 'node:path';
import { validateBody, validateFile } from './validate.js';
import { extractJsxBlock } from './extract.js';
import { detectComponentName } from './component-detect.js';
import { detectRoutePath } from './route-detect.js';

const MAX_FILE_BYTES = 1024 * 1024; // 1 MB

export interface SourceResponse {
  source: string;
  startLine: number;
  endLine: number;
  componentName: string | null;
  routePath: string | null;
}

export type HandlerResult =
  | { status: 200; body: SourceResponse }
  | { status: 400 | 404 | 500; body: { error: string } | null };

export async function handleSourceRequest(rawBody: unknown): Promise<HandlerResult> {
  if (process.env.NODE_ENV === 'production') {
    return { status: 404, body: null };
  }

  const parsed = validateBody(rawBody);
  if (!parsed.ok) {
    return { status: 400, body: { error: parsed.error } };
  }

  const { file, line } = parsed.value;
  const cwd = process.cwd();

  const checked = validateFile(file, cwd);
  if (!checked.ok) {
    return { status: 400, body: { error: checked.error } };
  }
  const absolute = checked.value;

  try {
    const stat = await fs.stat(absolute);
    if (!stat.isFile()) {
      return { status: 400, body: { error: 'Path is not a file' } };
    }
    if (stat.size > MAX_FILE_BYTES) {
      return { status: 400, body: { error: 'File too large' } };
    }

    const contents = await fs.readFile(absolute, 'utf8');
    const lines = contents.split(/\r?\n/);
    const block = extractJsxBlock(lines, line);
    const componentName = detectComponentName(lines, line);

    const relative = path.relative(cwd, absolute).split(path.sep).join('/');
    const routePath = detectRoutePath(relative);

    return {
      status: 200,
      body: {
        source: block.source,
        startLine: block.startLine,
        endLine: block.endLine,
        componentName,
        routePath,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return { status: 500, body: { error: message } };
  }
}

export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
