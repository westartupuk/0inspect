import type { CapturedElement, OutputFormatName } from "./types";

export function formatClaude(data: CapturedElement): string {
  const component = data.componentName ?? data.name;
  const source = data.source ?? "(source unavailable)";
  return (
    `[Element captured from localhost]\n` +
    `Page: ${data.pagePath}\n` +
    `Component: ${component}\n` +
    `File: ${data.file}:${data.line}:${data.column}\n` +
    `Source:\n` +
    `${source}\n` +
    `\n` +
    `DOM path: ${data.domPath}`
  );
}

export function formatRaw(data: CapturedElement): string {
  return JSON.stringify(data, null, 2);
}

export function runFormat(
  format: OutputFormatName | ((data: CapturedElement) => string),
  data: CapturedElement,
): string {
  if (typeof format === "function") return format(data);
  if (format === "raw") return formatRaw(data);
  return formatClaude(data);
}
