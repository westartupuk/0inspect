import { describe, expect, it, vi } from "vitest";

// Validates importing the entry module does not access window/document at import time.
describe("SSR safety", () => {
  it("can be imported in a window-less environment without throwing", async () => {
    const originalWindow = globalThis.window;
    const originalDocument = globalThis.document;
    // @ts-expect-error deliberate deletion
    delete (globalThis as Record<string, unknown>).window;
    // @ts-expect-error deliberate deletion
    delete (globalThis as Record<string, unknown>).document;

    let mod: typeof import("../src/index") | null = null;
    try {
      vi.resetModules();
      mod = await import("../src/index");
      expect(typeof mod.DevInspector).toBe("function");
    } finally {
      // @ts-expect-error restore
      globalThis.window = originalWindow;
      // @ts-expect-error restore
      globalThis.document = originalDocument;
    }
  });
});
