import { describe, it, expect } from 'vitest';
import { extractJsxBlock } from '../src/api/extract.js';

function asLines(src: string): string[] {
  return src.split('\n');
}

describe('extractJsxBlock', () => {
  it('returns a single self-closing element on one line', () => {
    const lines = asLines(`const x = <Foo bar="baz" />;`);
    const r = extractJsxBlock(lines, 1);
    expect(r.startLine).toBe(1);
    expect(r.endLine).toBe(1);
    expect(r.source).toContain('<Foo');
  });

  it('returns a multi-line JSX block until matching close', () => {
    const lines = asLines(
      [
        'function X() {',
        '  return (',
        '    <div className="a">',
        '      <span>hi</span>',
        '      <span>there</span>',
        '    </div>',
        '  );',
        '}',
      ].join('\n'),
    );
    const r = extractJsxBlock(lines, 3);
    expect(r.startLine).toBe(3);
    expect(r.endLine).toBe(6);
    expect(r.source).toContain('<div');
    expect(r.source).toContain('</div>');
  });

  it('handles self-closing nested inside parent', () => {
    const lines = asLines(
      ['<Card>', '  <Icon name="x" />', '  <span>hi</span>', '</Card>'].join('\n'),
    );
    const r = extractJsxBlock(lines, 1);
    expect(r.startLine).toBe(1);
    expect(r.endLine).toBe(4);
  });

  it('skips angle brackets inside string attributes', () => {
    const lines = asLines(`<Foo title="a > b" other='c < d'>hi</Foo>`);
    const r = extractJsxBlock(lines, 1);
    expect(r.endLine).toBe(1);
    expect(r.source).toContain('</Foo>');
  });

  it('skips balanced expressions inside {}', () => {
    const lines = asLines(
      ['<Foo>', '  {value > 0 && <span>positive</span>}', '</Foo>'].join('\n'),
    );
    const r = extractJsxBlock(lines, 1);
    expect(r.endLine).toBe(3);
  });

  it('caps at 200 lines when block is unclosed', () => {
    const lines: string[] = ['<Big>'];
    for (let i = 0; i < 500; i += 1) lines.push(`  line ${i}`);
    const r = extractJsxBlock(lines, 1);
    expect(r.endLine - r.startLine + 1).toBeLessThanOrEqual(200);
  });

  it('handles fragment <>...</>', () => {
    const lines = asLines(['<>', '  <a/>', '  <b/>', '</>'].join('\n'));
    const r = extractJsxBlock(lines, 1);
    expect(r.endLine).toBe(4);
  });

  it('handles attribute expression containing JSX', () => {
    const lines = asLines(
      ['<List', '  items={[<Item/>, <Item/>]}', '  className="x"', '/>'].join('\n'),
    );
    const r = extractJsxBlock(lines, 1);
    expect(r.endLine).toBe(4);
  });

  it('returns single line when no opening tag detected', () => {
    const lines = asLines(`const foo = 42;`);
    const r = extractJsxBlock(lines, 1);
    expect(r.endLine).toBe(1);
  });
});
