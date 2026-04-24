import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { INSPECTOR_BABEL_PLUGIN, LEGACY_INSPECTOR_BABEL_PLUGIN } from '../src/babelrc-manager.js';

const loadConfig = async () => {
  // Fresh import so the `babelSetupRan` module-level flag resets.
  vi.resetModules();
  return import('../src/config.js');
};

function makeTempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), '0inspector-cfg-'));
}

describe('withDevInspector', () => {
  let origCwd: string;
  let tmp: string;
  let warnSpy: ReturnType<typeof vi.spyOn>;
  let logSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    origCwd = process.cwd();
    tmp = makeTempDir();
    process.chdir(tmp);
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    process.chdir(origCwd);
    fs.rmSync(tmp, { recursive: true, force: true });
    warnSpy.mockRestore();
    logSpy.mockRestore();
  });

  it('returns nextConfig unchanged when enabled: false', async () => {
    const { withDevInspector } = await loadConfig();
    const input = { reactStrictMode: true, experimental: { serverActions: true } };
    const out = withDevInspector(input, { enabled: false });
    expect(out).toBe(input);
  });

  it('preserves experimental and other keys', async () => {
    const { withDevInspector } = await loadConfig();
    const out = withDevInspector(
      { reactStrictMode: true, experimental: { turbo: {} } },
      { enabled: true },
    );
    expect(out.reactStrictMode).toBe(true);
    expect(out.experimental).toEqual({ turbo: {} });
  });

  it("preserves user's webpack function and calls it with args", async () => {
    const { withDevInspector } = await loadConfig();
    const userWebpack = vi.fn((cfg: unknown) => ({ modified: true, from: cfg }));
    const out = withDevInspector(
      { webpack: userWebpack as (c: unknown, o: unknown) => unknown },
      { enabled: true },
    );
    const opts = { dev: true };
    const cfg = { entry: 'x' };
    const result = (out.webpack as (c: unknown, o: unknown) => unknown)(cfg, opts);
    expect(userWebpack).toHaveBeenCalledWith(cfg, opts);
    expect(result).toEqual({ modified: true, from: cfg });
  });

  it('creates .babelrc when no babel config exists', async () => {
    const { withDevInspector } = await loadConfig();
    withDevInspector({}, { enabled: true });
    const babelrc = path.join(tmp, '.babelrc');
    expect(fs.existsSync(babelrc)).toBe(true);
    const parsed = JSON.parse(fs.readFileSync(babelrc, 'utf8'));
    expect(parsed.presets).toContain('next/babel');
    expect(parsed.plugins[0][0]).toBe(INSPECTOR_BABEL_PLUGIN);
  });

  it('updates legacy .babelrc plugin names created by older releases', async () => {
    const babelrc = path.join(tmp, '.babelrc');
    fs.writeFileSync(
      babelrc,
      JSON.stringify({
        presets: ['next/babel'],
        plugins: [[LEGACY_INSPECTOR_BABEL_PLUGIN, { projectRoot: '.' }]],
      }),
    );
    const { withDevInspector } = await loadConfig();
    withDevInspector({}, { enabled: true });
    const parsed = JSON.parse(fs.readFileSync(babelrc, 'utf8'));
    expect(parsed.plugins[0][0]).toBe(INSPECTOR_BABEL_PLUGIN);
  });

  it('warns when existing .babelrc lacks the plugin', async () => {
    fs.writeFileSync(
      path.join(tmp, '.babelrc'),
      JSON.stringify({ presets: ['next/babel'] }),
    );
    const { withDevInspector } = await loadConfig();
    withDevInspector({}, { enabled: true });
    const warned = warnSpy.mock.calls.some((c) =>
      String(c[0]).includes('does not reference 0inspector-babel-plugin'),
    );
    expect(warned).toBe(true);
  });

  it('does not warn when existing .babelrc already has the plugin', async () => {
    fs.writeFileSync(
      path.join(tmp, '.babelrc'),
      JSON.stringify({
        presets: ['next/babel'],
        plugins: [[INSPECTOR_BABEL_PLUGIN, { projectRoot: '.' }]],
      }),
    );
    const { withDevInspector } = await loadConfig();
    withDevInspector({}, { enabled: true });
    const complained = warnSpy.mock.calls.some((c) =>
      String(c[0]).includes('does not reference 0inspector-babel-plugin'),
    );
    expect(complained).toBe(false);
  });
});
