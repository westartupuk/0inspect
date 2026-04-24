export interface StampedInfo {
  file: string;
  line: number;
  column: number;
  name: string;
}

export function getStampedAncestor(start: Element | null): HTMLElement | null {
  let node: Element | null = start;
  while (node && node !== document.body) {
    if (node instanceof HTMLElement && node.hasAttribute("data-inspector-file")) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

export function readStamp(el: HTMLElement): StampedInfo | null {
  const file = el.getAttribute("data-inspector-file");
  const lineAttr = el.getAttribute("data-inspector-line");
  const colAttr = el.getAttribute("data-inspector-column");
  const name = el.getAttribute("data-inspector-name") ?? el.tagName.toLowerCase();
  if (!file || !lineAttr || !colAttr) return null;
  const line = Number.parseInt(lineAttr, 10);
  const column = Number.parseInt(colAttr, 10);
  if (Number.isNaN(line) || Number.isNaN(column)) return null;
  return { file, line, column, name };
}

export function domPath(el: Element, maxDepth = 5): string {
  const segments: string[] = [];
  let node: Element | null = el;
  let depth = 0;
  while (node && depth < maxDepth && node.nodeType === 1) {
    if (node.tagName.toLowerCase() === "body") break;
    const tag = node.tagName.toLowerCase();
    let seg = tag;
    if (node.id) {
      seg += `#${node.id}`;
    }
    const firstClass =
      node.classList && node.classList.length > 0 ? node.classList.item(0) : null;
    if (firstClass) {
      seg += `.${firstClass}`;
    }
    segments.unshift(seg);
    node = node.parentElement;
    depth++;
  }
  return segments.join(" > ");
}
