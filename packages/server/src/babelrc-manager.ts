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

export const INSPECTOR_BABEL_PLUGIN = 'module:0inspector-babel-plugin';
export const LEGACY_INSPECTOR_BABEL_PLUGIN = '0inspector-babel-plugin';

export interface BabelConfigDetection {
  path: string | null;
  filename: string | null;
  includesPlugin: boolean;
  usesLegacyPluginName: boolean;
}

export function detectBabelConfig(cwd: string): BabelConfigDetection {
  for (const name of BABEL_CONFIG_FILES) {
    const full = path.join(cwd, name);
    if (!fs.existsSync(full)) continue;
    const plugin = detectPluginReference(full);
    return { path: full, filename: name, ...plugin };
  }
  return { path: null, filename: null, includesPlugin: false, usesLegacyPluginName: false };
}

function detectPluginReference(file: string): Pick<BabelConfigDetection, 'includesPlugin' | 'usesLegacyPluginName'> {
  try {
    const content = fs.readFileSync(file, 'utf8');
    if (content.includes(INSPECTOR_BABEL_PLUGIN)) {
      return { includesPlugin: true, usesLegacyPluginName: false };
    }
    if (content.includes(LEGACY_INSPECTOR_BABEL_PLUGIN)) {
      return { includesPlugin: true, usesLegacyPluginName: true };
    }
  } catch {
    // Fall through to the default below.
  }
  return { includesPlugin: false, usesLegacyPluginName: false };
}

export function createDefaultBabelrc(cwd: string): string {
  const full = path.join(cwd, '.babelrc');
  const body = {
    presets: ['next/babel'],
    plugins: [[INSPECTOR_BABEL_PLUGIN, { projectRoot: '.' }]],
  };
  fs.writeFileSync(full, JSON.stringify(body, null, 2) + '\n', 'utf8');
  return full;
}

export function updateLegacyBabelrcPluginSpecifier(file: string): boolean {
  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return false;
  }

  const updated = replaceLegacyPluginSpecifier(parsed);
  if (!updated.changed) return false;

  fs.writeFileSync(file, JSON.stringify(updated.value, null, 2) + '\n', 'utf8');
  return true;
}

function replaceLegacyPluginSpecifier(value: unknown): { value: unknown; changed: boolean } {
  if (value === LEGACY_INSPECTOR_BABEL_PLUGIN) {
    return { value: INSPECTOR_BABEL_PLUGIN, changed: true };
  }

  if (Array.isArray(value)) {
    let changed = false;
    const next = value.map((item) => {
      const updated = replaceLegacyPluginSpecifier(item);
      changed ||= updated.changed;
      return updated.value;
    });
    return { value: next, changed };
  }

  if (value && typeof value === 'object') {
    let changed = false;
    const entries = Object.entries(value).map(([key, item]) => {
      const updated = replaceLegacyPluginSpecifier(item);
      changed ||= updated.changed;
      return [key, updated.value] as const;
    });
    return { value: Object.fromEntries(entries), changed };
  }

  return { value, changed: false };
}
