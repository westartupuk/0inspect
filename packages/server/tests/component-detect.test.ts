import { describe, it, expect } from 'vitest';
import { detectComponentName } from '../src/api/component-detect.js';

function lines(src: string): string[] {
  return src.split('\n');
}

describe('detectComponentName', () => {
  it('detects `function Foo(`', () => {
    const src = lines(['function Foo() {', '  return <div/>;', '}'].join('\n'));
    expect(detectComponentName(src, 2)).toBe('Foo');
  });

  it('detects `const Foo =`', () => {
    const src = lines(['const Foo = () => {', '  return <div/>;', '}'].join('\n'));
    expect(detectComponentName(src, 2)).toBe('Foo');
  });

  it('detects `export default function Foo(`', () => {
    const src = lines(
      ['export default function Foo() {', '  return <div/>;', '}'].join('\n'),
    );
    expect(detectComponentName(src, 2)).toBe('Foo');
  });

  it('detects `export const Foo =`', () => {
    const src = lines(
      ['export const Foo = () => {', '  return <div/>;', '}'].join('\n'),
    );
    expect(detectComponentName(src, 2)).toBe('Foo');
  });

  it('detects `export function Foo(`', () => {
    const src = lines(['export function Foo() {', '  return <div/>;', '}'].join('\n'));
    expect(detectComponentName(src, 2)).toBe('Foo');
  });

  it('detects `class Foo extends`', () => {
    const src = lines(
      ['class Foo extends Component {', '  render() { return <div/>; }', '}'].join('\n'),
    );
    expect(detectComponentName(src, 2)).toBe('Foo');
  });

  it('ignores lowercase names', () => {
    const src = lines(['function foo() {', '  return 1;', '}'].join('\n'));
    expect(detectComponentName(src, 2)).toBeNull();
  });

  it('returns null when no declaration found', () => {
    const src = lines(['// nothing here', '42'].join('\n'));
    expect(detectComponentName(src, 2)).toBeNull();
  });

  it('picks the nearest enclosing declaration walking backward', () => {
    const src = lines(
      [
        'function Outer() {',
        '  function Inner() {',
        '    return <span/>;',
        '  }',
        '  return <Inner/>;',
        '}',
      ].join('\n'),
    );
    expect(detectComponentName(src, 3)).toBe('Inner');
  });
});
