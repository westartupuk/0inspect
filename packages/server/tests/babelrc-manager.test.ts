import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  INSPECTOR_BABEL_PLUGIN,
  LEGACY_INSPECTOR_BABEL_PLUGIN,
  detectBabelConfig,
  createDefaultBabelrc,
  updateLegacyBabelrcPluginSpecifier,
} from '../src/babelrc-manager.js';

function mkTmp(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), '0inspector-babel-'));
}

describe('babelrc-manager', () => {
  let tmp: string;

  beforeEach(() => {
    tmp = mkTmp();
  });

  afterEach(() => {
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('detects .babelrc', () => {
    fs.writeFileSync(path.join(tmp, '.babelrc'), '{"presets":["next/babel"]}');
    const r = detectBabelConfig(tmp);
    expect(r.filename).toBe('.babelrc');
    expect(r.includesPlugin).toBe(false);
  });

  it('detects babel.config.js', () => {
    fs.writeFileSync(
      path.join(tmp, 'babel.config.js'),
      'module.exports = { presets: ["next/babel"] };',
    );
    const r = detectBabelConfig(tmp);
    expect(r.filename).toBe('babel.config.js');
  });

  it('detects presence of 0inspector-babel-plugin', () => {
    fs.writeFileSync(
      path.join(tmp, '.babelrc'),
      JSON.stringify({ plugins: [[INSPECTOR_BABEL_PLUGIN, {}]] }),
    );
    const r = detectBabelConfig(tmp);
    expect(r.includesPlugin).toBe(true);
    expect(r.usesLegacyPluginName).toBe(false);
  });

  it('detects legacy plugin specifier that Next may resolve incorrectly', () => {
    fs.writeFileSync(
      path.join(tmp, '.babelrc'),
      JSON.stringify({ plugins: [[LEGACY_INSPECTOR_BABEL_PLUGIN, {}]] }),
    );
    const r = detectBabelConfig(tmp);
    expect(r.includesPlugin).toBe(true);
    expect(r.usesLegacyPluginName).toBe(true);
  });

  it('returns null path when no config present', () => {
    const r = detectBabelConfig(tmp);
    expect(r.path).toBeNull();
    expect(r.filename).toBeNull();
  });

  it('creates a .babelrc with plugin and preset', () => {
    createDefaultBabelrc(tmp);
    const content = fs.readFileSync(path.join(tmp, '.babelrc'), 'utf8');
    const parsed = JSON.parse(content);
    expect(parsed.presets).toEqual(['next/babel']);
    expect(parsed.plugins[0][0]).toBe(INSPECTOR_BABEL_PLUGIN);
  });

  it('updates legacy JSON babel configs to the module-prefixed specifier', () => {
    const babelrc = path.join(tmp, '.babelrc');
    fs.writeFileSync(
      babelrc,
      JSON.stringify({
        presets: ['next/babel'],
        plugins: [[LEGACY_INSPECTOR_BABEL_PLUGIN, { projectRoot: '.' }]],
      }),
    );

    expect(updateLegacyBabelrcPluginSpecifier(babelrc)).toBe(true);
    const parsed = JSON.parse(fs.readFileSync(babelrc, 'utf8'));
    expect(parsed.plugins[0][0]).toBe(INSPECTOR_BABEL_PLUGIN);
  });

  it('leaves module-prefixed JSON babel configs unchanged', () => {
    const babelrc = path.join(tmp, '.babelrc');
    fs.writeFileSync(
      babelrc,
      JSON.stringify({
        presets: ['next/babel'],
        plugins: [[INSPECTOR_BABEL_PLUGIN, { projectRoot: '.' }]],
      }),
    );

    expect(updateLegacyBabelrcPluginSpecifier(babelrc)).toBe(false);
  });
});
