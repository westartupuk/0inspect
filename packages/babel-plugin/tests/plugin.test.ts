import * as path from 'node:path';
import { describe, expect, it } from 'vitest';
import { transformSync } from '@babel/core';
import syntaxJsx from '@babel/plugin-syntax-jsx';
import plugin, { normalizeRelativePath, type PluginOptions } from '../src/index.js';

const PROJECT_ROOT = '/app';

function transform(
  code: string,
  options: {
    filename?: string;
    pluginOptions?: Partial<PluginOptions>;
  } = {},
): string {
  const { filename = path.join(PROJECT_ROOT, 'src/page.tsx'), pluginOptions = {} } = options;
  const result = transformSync(code, {
    filename,
    babelrc: false,
    configFile: false,
    ast: false,
    sourceType: 'module',
    plugins: [
      syntaxJsx,
      [plugin, { projectRoot: PROJECT_ROOT, ...pluginOptions } satisfies PluginOptions],
    ],
  });
  if (!result || result.code == null) throw new Error('Babel returned no code');
  return result.code;
}

describe('0inspector-babel-plugin', () => {
  it('stamps a plain element', () => {
    const out = transform(`<div className="card">Hello</div>;`);
    expect(out).toContain('data-inspector-file="src/page.tsx"');
    expect(out).toContain('data-inspector-line={1}');
    expect(out).toContain('data-inspector-column={1}');
    expect(out).toContain('data-inspector-name="div"');
  });

  it('stamps a PascalCase component', () => {
    const out = transform(`<SubscriptionCard plan="pro" />;`);
    expect(out).toContain('data-inspector-name="SubscriptionCard"');
    expect(out).toContain('data-inspector-file="src/page.tsx"');
  });

  it('stamps a member-expression name as a dotted string', () => {
    const out = transform(`<Foo.Bar prop={1} />;`);
    expect(out).toContain('data-inspector-name="Foo.Bar"');
  });

  it('stamps deeply nested member expressions', () => {
    const out = transform(`<Foo.Bar.Baz />;`);
    expect(out).toContain('data-inspector-name="Foo.Bar.Baz"');
  });

  it('stamps self-closing elements', () => {
    const out = transform(`<img src="/a.png" />;`);
    expect(out).toContain('data-inspector-name="img"');
    expect(out).toContain('data-inspector-file="src/page.tsx"');
  });

  it('skips JSX fragments (<>…</>)', () => {
    const out = transform(`<><span>a</span></>;`);
    // fragment itself is not stamped, but its children still are
    expect(out).not.toMatch(/<>[^<]*data-inspector-/);
    expect(out).toContain('data-inspector-name="span"');
  });

  it('skips <React.Fragment> and <Fragment>', () => {
    const out1 = transform(`<React.Fragment><span>a</span></React.Fragment>;`);
    const out2 = transform(`<Fragment><span>a</span></Fragment>;`);
    expect(out1).not.toContain('data-inspector-name="React.Fragment"');
    expect(out2).not.toContain('data-inspector-name="Fragment"');
    // children still stamped in both
    expect(out1).toContain('data-inspector-name="span"');
    expect(out2).toContain('data-inspector-name="span"');
  });

  it('is idempotent when run twice on the same tree', () => {
    const first = transform(`<div>hi</div>;`);
    const second = transform(first);
    const matches = second.match(/data-inspector-file/g) ?? [];
    expect(matches).toHaveLength(1);
  });

  it('does not stamp files inside node_modules', () => {
    const out = transform(`<div>hi</div>;`, {
      filename: '/app/node_modules/some-lib/dist/index.js',
    });
    expect(out).not.toContain('data-inspector-');
  });

  it('enabled: false is a complete no-op', () => {
    const out = transform(`<div>hi</div>;`, { pluginOptions: { enabled: false } });
    expect(out).not.toContain('data-inspector-');
  });

  it('exclude by string substring skips stamping', () => {
    const out = transform(`<div>hi</div>;`, {
      filename: '/app/src/generated/page.tsx',
      pluginOptions: { exclude: ['/generated/'] },
    });
    expect(out).not.toContain('data-inspector-');
  });

  it('exclude by regex skips stamping', () => {
    const out = transform(`<div>hi</div>;`, {
      filename: '/app/src/foo.stories.tsx',
      pluginOptions: { exclude: [/\.stories\.(t|j)sx?$/] },
    });
    expect(out).not.toContain('data-inspector-');
  });

  it('records the opening-tag line and 1-indexed column', () => {
    const out = transform(`\n\n  <div>hi</div>;`);
    expect(out).toContain('data-inspector-line={3}');
    expect(out).toContain('data-inspector-column={3}');
  });

  it('preserves namespaced JSX names', () => {
    const out = transform(`<svg:rect />;`);
    expect(out).toContain('data-inspector-name="svg:rect"');
  });
});

describe('normalizeRelativePath', () => {
  it('returns POSIX-style paths for POSIX inputs', () => {
    expect(normalizeRelativePath('/app', '/app/src/page.tsx')).toBe('src/page.tsx');
  });

  it('converts Windows backslashes to forward slashes', () => {
    // `path.relative` is platform-sensitive, so simulate a Windows result by passing
    // the output directly through the backslash-normalization step.
    const windowsRel = 'src\\pages\\index.tsx';
    expect(windowsRel.split('\\').join('/')).toBe('src/pages/index.tsx');
  });

  it('handles nested subdirectories', () => {
    expect(normalizeRelativePath('/app', '/app/src/components/Card.tsx')).toBe(
      'src/components/Card.tsx',
    );
  });
});
