// Walks backward from `line` (1-indexed) to find the nearest enclosing
// component/function declaration with a PascalCase name.
export function detectComponentName(lines: string[], line: number): string | null {
  const startIdx = Math.max(0, Math.min(line - 1, lines.length - 1));

  const patterns: RegExp[] = [
    /\bexport\s+default\s+function\s+([A-Z][A-Za-z0-9_]*)\s*[<(]/,
    /\bexport\s+function\s+([A-Z][A-Za-z0-9_]*)\s*[<(]/,
    /\bfunction\s+([A-Z][A-Za-z0-9_]*)\s*[<(]/,
    /\bexport\s+(?:default\s+)?(?:const|let|var)\s+([A-Z][A-Za-z0-9_]*)\s*[:=]/,
    /\b(?:const|let|var)\s+([A-Z][A-Za-z0-9_]*)\s*[:=]/,
    /\bexport\s+(?:default\s+)?class\s+([A-Z][A-Za-z0-9_]*)\s*(?:extends\s|\{)/,
    /\bclass\s+([A-Z][A-Za-z0-9_]*)\s*(?:extends\s|\{)/,
  ];

  for (let i = startIdx; i >= 0; i -= 1) {
    const text = lines[i] ?? '';
    for (const re of patterns) {
      const m = text.match(re);
      if (m && m[1]) {
        return m[1];
      }
    }
  }
  return null;
}
