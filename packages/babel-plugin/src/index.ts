import * as path from 'node:path';
import type { PluginObj, PluginPass } from '@babel/core';
import type {
  JSXAttribute,
  JSXIdentifier,
  JSXMemberExpression,
  JSXNamespacedName,
  JSXOpeningElement,
} from '@babel/types';
import type { PluginOptions } from './types.js';

export type { PluginOptions } from './types.js';

const ATTR_FILE = 'data-inspector-file';
const ATTR_LINE = 'data-inspector-line';
const ATTR_COLUMN = 'data-inspector-column';
const ATTR_NAME = 'data-inspector-name';

// Exported for unit testing on non-POSIX paths without needing to construct a full babel run.
export function normalizeRelativePath(projectRoot: string, filename: string): string {
  const rel = path.relative(projectRoot, filename);
  return rel.split('\\').join('/');
}

function isFragmentName(
  node: JSXIdentifier | JSXMemberExpression | JSXNamespacedName,
): boolean {
  if (node.type === 'JSXIdentifier') {
    return node.name === 'Fragment';
  }
  if (node.type === 'JSXMemberExpression') {
    const { object, property } = node;
    if (
      object.type === 'JSXIdentifier' &&
      object.name === 'React' &&
      property.type === 'JSXIdentifier' &&
      property.name === 'Fragment'
    ) {
      return true;
    }
  }
  return false;
}

function getElementName(
  node: JSXIdentifier | JSXMemberExpression | JSXNamespacedName,
): string {
  if (node.type === 'JSXIdentifier') return node.name;
  if (node.type === 'JSXNamespacedName')
    return `${node.namespace.name}:${node.name.name}`;
  return `${getElementName(node.object)}.${node.property.name}`;
}

function isAlreadyStamped(opening: JSXOpeningElement): boolean {
  for (const attr of opening.attributes) {
    if (
      attr.type === 'JSXAttribute' &&
      attr.name.type === 'JSXIdentifier' &&
      attr.name.name === ATTR_FILE
    ) {
      return true;
    }
  }
  return false;
}

function matchesExclude(filename: string, patterns: (string | RegExp)[]): boolean {
  for (const pattern of patterns) {
    if (typeof pattern === 'string') {
      if (filename.includes(pattern)) return true;
    } else if (pattern.test(filename)) {
      return true;
    }
  }
  return false;
}

export default function plugin(
  { types: t }: typeof import('@babel/core'),
): PluginObj<PluginPass & { opts: PluginOptions }> {
  return {
    name: '0inspector-babel-plugin',
    visitor: {
      JSXOpeningElement(path$, state) {
        const opts = state.opts as PluginOptions;
        if (opts.enabled === false) return;

        const filename = state.file.opts.filename;
        if (!filename) return;

        // node_modules sources are third-party; stamping them pollutes rendered markup
        // and wastes transform budget.
        if (filename.includes('node_modules')) return;

        if (opts.exclude && opts.exclude.length > 0 && matchesExclude(filename, opts.exclude)) {
          return;
        }

        const node = path$.node;
        if (!node.loc) return;
        if (isFragmentName(node.name)) return;
        if (isAlreadyStamped(node)) return;

        if (!opts.projectRoot) return;

        const relPath = normalizeRelativePath(opts.projectRoot, filename);
        const line = node.loc.start.line;
        // Babel columns are 0-indexed internally; developer tooling and editors are 1-indexed.
        const column = node.loc.start.column + 1;
        const name = getElementName(node.name);

        const newAttrs: JSXAttribute[] = [
          t.jsxAttribute(t.jsxIdentifier(ATTR_FILE), t.stringLiteral(relPath)),
          t.jsxAttribute(
            t.jsxIdentifier(ATTR_LINE),
            t.jsxExpressionContainer(t.numericLiteral(line)),
          ),
          t.jsxAttribute(
            t.jsxIdentifier(ATTR_COLUMN),
            t.jsxExpressionContainer(t.numericLiteral(column)),
          ),
          t.jsxAttribute(t.jsxIdentifier(ATTR_NAME), t.stringLiteral(name)),
        ];

        node.attributes.push(...newAttrs);
      },
    },
  };
}
