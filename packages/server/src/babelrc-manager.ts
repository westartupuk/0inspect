import fs from 'node:fs';
import path from 'node:path';

export const BABEL_CONFIG_FILES = [
  '.babelrc',
  '.babelrc.json',
  'babel.config.js',
  'babel.config.json',
  '.babelrc.js',
  'babel.config.cjs',
  '.babelrc.cjs',
] as const;

export interface BabelConfigDetection {
  path: string | null;
  filename: string | null;
  includesPlugin: boolean;
}

export function detectBabelConfig(cwd: string): BabelConfigDetection {
  for (const name of BABEL_CONFIG_FILES) {
    const full = path.join(cwd, name);
    if (!fs.existsSync(full)) continue;
    const includesPlugin = fileMentionsPlugin(full);
    return { path: full, filename: name, includesPlugin };
  }
  return { path: null, filename: null, includesPlugin: false };
}

function fileMentionsPlugin(file: string): boolean {
  try {
    const content = fs.readFileSync(file, 'utf8');
    return content.includes('0inspector-babel-plugin');
  } catch {
    return false;
  }
}

export function createDefaultBabelrc(cwd: string): string {
  const full = path.join(cwd, '.babelrc');
  const body = {
    presets: ['next/babel'],
    plugins: [['0inspector-babel-plugin', { projectRoot: '.' }]],
  };
  fs.writeFileSync(full, JSON.stringify(body, null, 2) + '\n', 'utf8');
  return full;
}
