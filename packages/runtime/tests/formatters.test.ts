import { describe, expect, it } from "vitest";
import { formatClaude, formatRaw, runFormat } from "../src/formatters";
import type { CapturedElement } from "../src/types";

const sample: CapturedElement = {
  file: "app/pricing/page.tsx",
  line: 12,
  column: 5,
  name: "SubscriptionCard",
  pagePath: "/pricing",
  domPath: "main > section.hero > div#card1 > button.cta",
  source: "<SubscriptionCard plan=\"pro\" />",
  componentName: "SubscriptionCard",
  routePath: "/pricing",
};

describe("formatClaude", () => {
  it("produces the expected multi-line prompt", () => {
    const out = formatClaude(sample);
    expect(out).toBe(
      [
        "[Element captured from localhost]",
        "Page: /pricing",
        "Component: SubscriptionCard",
        "File: app/pricing/page.tsx:12:5",
        "Source:",
        '<SubscriptionCard plan="pro" />',
        "",
        "DOM path: main > section.hero > div#card1 > button.cta",
      ].join("\n"),
    );
  });

  it("falls back to '(source unavailable)' and element name when source/component missing", () => {
    const out = formatClaude({ ...sample, source: null, componentName: null });
    expect(out).toContain("Component: SubscriptionCard");
    expect(out).toContain("(source unavailable)");
  });
});

describe("formatRaw", () => {
  it("returns JSON that round-trips", () => {
    const out = formatRaw(sample);
    expect(JSON.parse(out)).toEqual(sample);
  });
});

describe("runFormat", () => {
  it("routes to claude by default", () => {
    expect(runFormat("claude", sample)).toContain("[Element captured from localhost]");
  });

  it("routes to raw", () => {
    expect(JSON.parse(runFormat("raw", sample))).toEqual(sample);
  });

  it("supports a custom function", () => {
    const out = runFormat((d) => `X:${d.name}`, sample);
    expect(out).toBe("X:SubscriptionCard");
  });
});
