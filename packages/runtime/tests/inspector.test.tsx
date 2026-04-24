import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import React from "react";
import { DevInspector } from "../src/index";

function installClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
    writable: true,
  });
  return writeText;
}

function makeStamped(): HTMLElement {
  const host = document.createElement("div");
  host.id = "stamped";
  host.setAttribute("data-inspector-file", "app/page.tsx");
  host.setAttribute("data-inspector-line", "42");
  host.setAttribute("data-inspector-column", "7");
  host.setAttribute("data-inspector-name", "SubscriptionCard");
  host.textContent = "hello";
  document.body.appendChild(host);
  return host;
}

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  window.localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("DevInspector — no-op modes", () => {
  it("renders null when enabled={false}", () => {
    const { container } = render(<DevInspector enabled={false} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders panel when enabled (default dev)", () => {
    const { container } = render(<DevInspector enabled={true} />);
    expect(container.querySelector("[data-0inspector-panel]")).not.toBeNull();
  });

  it("only the first mounted instance renders", () => {
    const { container: a } = render(<DevInspector enabled={true} />);
    const { container: b } = render(<DevInspector enabled={true} />);
    expect(a.querySelector("[data-0inspector-panel]")).not.toBeNull();
    expect(b.querySelector("[data-0inspector-panel]")).toBeNull();
  });
});

describe("DevInspector — capture flow", () => {
  beforeEach(() => {
    makeStamped();
  });

  it("captures, posts to api, formats, and writes to clipboard", async () => {
    const writeText = installClipboard();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        source: "<SubscriptionCard />",
        startLine: 42,
        endLine: 42,
        componentName: "SubscriptionCard",
        routePath: "/pricing",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<DevInspector enabled={true} hotkey="Alt" />);

    await act(async () => {
      fireEvent.keyDown(window, { key: "Alt", altKey: true });
    });

    const stamped = document.getElementById("stamped")!;
    await act(async () => {
      fireEvent.click(stamped, { bubbles: true });
    });

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/0inspector/source",
      expect.objectContaining({ method: "POST" }),
    );
    expect(writeText).toHaveBeenCalledTimes(1);
    const copied = writeText.mock.calls[0]?.[0] as string;
    expect(copied).toContain("Component: SubscriptionCard");
    expect(copied).toContain("File: app/page.tsx:42:7");
    expect(copied).toContain("<SubscriptionCard />");
  });

  it("falls back gracefully when fetch rejects", async () => {
    const writeText = installClipboard();
    const fetchMock = vi.fn().mockRejectedValue(new Error("network down"));
    vi.stubGlobal("fetch", fetchMock);

    render(<DevInspector enabled={true} hotkey="Alt" />);

    await act(async () => {
      fireEvent.keyDown(window, { key: "Alt", altKey: true });
    });
    const stamped = document.getElementById("stamped")!;
    await act(async () => {
      fireEvent.click(stamped, { bubbles: true });
    });
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(writeText).toHaveBeenCalledTimes(1);
    const copied = writeText.mock.calls[0]?.[0] as string;
    expect(copied).toContain("(source unavailable)");
  });
});
