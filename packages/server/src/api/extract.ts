export interface ExtractResult {
  source: string;
  startLine: number;
  endLine: number;
}

const MAX_LINES = 200;

// Extracts a JSX block starting at the given (1-indexed) line.
// Strategy:
//   1. Parse the opening tag on the start line to get its tag name and determine if
//      it's self-closing (`/>`). Self-closing returns immediately on the same line.
//   2. Otherwise walk forward, maintaining a stack of open JSX tag names. Inside
//      string literals (", ', `) and balanced {...} expressions we ignore `<` and `>`.
//      JSX comments `{/* ... */}` are swallowed by the `{` balancing branch.
//   3. When the stack returns to 0 after popping the initial tag, we stop.
//   4. If we exceed MAX_LINES without closing, we truncate and return what we have.
export function extractJsxBlock(lines: string[], line: number): ExtractResult {
  const startIdx = Math.max(0, Math.min(line - 1, lines.length - 1));
  const startLine = startIdx + 1;
  const endCap = Math.min(lines.length - 1, startIdx + MAX_LINES - 1);

  const openingLine = lines[startIdx] ?? '';
  const openInfo = findOpeningTag(openingLine);

  if (!openInfo) {
    // No opening tag on the start line — return the single line as-is.
    return {
      source: openingLine,
      startLine,
      endLine: startLine,
    };
  }

  // Walk from the `<` of the opening tag.
  const stack: string[] = [];
  let i = startIdx;
  let col = openInfo.start;
  let initialized = false;

  while (i <= endCap) {
    const text = lines[i] ?? '';
    const result = scanLine(text, col, stack, initialized);
    initialized = true;

    if (result.closedAll) {
      return {
        source: lines.slice(startIdx, i + 1).join('\n'),
        startLine,
        endLine: i + 1,
      };
    }

    // Prepare for next line.
    i += 1;
    col = 0;

    // If stack emptied mid-line but scanLine didn't flag closedAll (shouldn't happen),
    // still stop defensively.
    if (stack.length === 0 && initialized && !result.closedAll) {
      return {
        source: lines.slice(startIdx, i).join('\n'),
        startLine,
        endLine: i,
      };
    }
  }

  // Hit the cap without closing — return what we have.
  const cappedEnd = Math.min(startIdx + MAX_LINES - 1, lines.length - 1);
  return {
    source: lines.slice(startIdx, cappedEnd + 1).join('\n'),
    startLine,
    endLine: cappedEnd + 1,
  };
}

interface OpeningTag {
  start: number;
  name: string;
}

// Finds the first JSX-like opening tag on a line and returns its column.
// Skips `</` (closing) and `<=`, `< ` (non-JSX comparisons heuristically).
function findOpeningTag(text: string): OpeningTag | null {
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] !== '<') continue;
    const next = text[i + 1];
    if (!next) continue;
    if (next === '/') continue;
    if (next === '!') continue; // HTML comment / doctype — not JSX we care about
    // Accept tag names starting with letter or `>` (fragment).
    if (next === '>') {
      return { start: i, name: '' };
    }
    if (/[A-Za-z_]/.test(next)) {
      const name = readTagName(text, i + 1);
      return { start: i, name };
    }
  }
  return null;
}

function readTagName(text: string, from: number): string {
  let end = from;
  while (end < text.length && /[A-Za-z0-9_.\-]/.test(text[end] ?? '')) {
    end += 1;
  }
  return text.slice(from, end);
}

interface ScanResult {
  closedAll: boolean;
}

// Scans forward through a line starting at `col`, updating the tag stack.
// Returns closedAll=true as soon as the stack empties after the initial push.
function scanLine(
  text: string,
  col: number,
  stack: string[],
  alreadyInitialized: boolean,
): ScanResult {
  let i = col;
  const len = text.length;
  let initialized = alreadyInitialized;

  while (i < len) {
    const ch = text[i];

    // String literals.
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(text, i, ch);
      continue;
    }

    // Balanced `{...}` — expression container or JSX comment.
    if (ch === '{') {
      i = skipBraces(text, i);
      continue;
    }

    // Line comments inside code (rare in JSX but defensive).
    if (ch === '/' && text[i + 1] === '/') {
      i = len;
      continue;
    }
    if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      if (end === -1) {
        i = len;
      } else {
        i = end + 2;
      }
      continue;
    }

    if (ch === '<') {
      const next = text[i + 1];
      if (next === '/') {
        // Closing tag: </Name> or </> fragment.
        const nameStart = i + 2;
        const gt = text.indexOf('>', nameStart);
        if (gt === -1) {
          // Unterminated on this line — bail out to next line.
          i = len;
          continue;
        }
        const rawName = text.slice(nameStart, gt).trim();
        // Pop matching tag. We don't strictly require exact match (JSX may have
        // closing fragments `</>`); we pop the top.
        if (stack.length > 0) {
          stack.pop();
        }
        i = gt + 1;
        if (initialized && stack.length === 0) {
          return { closedAll: true };
        }
        void rawName;
        continue;
      }

      // Opening tag: push name, then scan forward to matching `>` or `/>`.
      const nameStart = i + 1;
      const name = readTagName(text, nameStart);
      // Fragment `<>` still counts as a push.
      stack.push(name);
      initialized = true;

      // Find the tag terminator while skipping strings and `{...}` attr expressions.
      let j = nameStart + name.length;
      let selfClosed = false;
      while (j < len) {
        const c = text[j];
        if (c === '"' || c === "'" || c === '`') {
          j = skipString(text, j, c);
          continue;
        }
        if (c === '{') {
          j = skipBraces(text, j);
          continue;
        }
        if (c === '/' && text[j + 1] === '>') {
          selfClosed = true;
          j += 2;
          break;
        }
        if (c === '>') {
          j += 1;
          break;
        }
        j += 1;
      }

      if (selfClosed) {
        stack.pop();
        if (initialized && stack.length === 0) {
          return { closedAll: true };
        }
      } else if (j >= len) {
        // Tag spans to next line; resume scanning next line normally.
        i = len;
        continue;
      }

      i = j;
      continue;
    }

    i += 1;
  }

  return { closedAll: false };
}

function skipString(text: string, start: number, quote: string): number {
  const len = text.length;
  let i = start + 1;
  while (i < len) {
    const ch = text[i];
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === quote) {
      return i + 1;
    }
    // Template literal `${...}` expressions.
    if (quote === '`' && ch === '$' && text[i + 1] === '{') {
      i = skipBraces(text, i + 1);
      continue;
    }
    i += 1;
  }
  return len;
}

function skipBraces(text: string, start: number): number {
  const len = text.length;
  let depth = 0;
  let i = start;
  while (i < len) {
    const ch = text[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(text, i, ch);
      continue;
    }
    if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end === -1 ? len : end + 2;
      continue;
    }
    if (ch === '{') {
      depth += 1;
      i += 1;
      continue;
    }
    if (ch === '}') {
      depth -= 1;
      i += 1;
      if (depth === 0) return i;
      continue;
    }
    i += 1;
  }
  return len;
}
