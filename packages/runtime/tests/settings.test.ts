import { beforeEach, describe, expect, it } from "vitest";
import { defaultSettings, loadSettings, saveSettings } from "../src/settings";

describe("settings", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns defaults when nothing stored", () => {
    expect(loadSettings()).toEqual(defaultSettings);
  });

  it("round-trips a saved value", () => {
    saveSettings({ hotkey: "Meta", outputFormat: "raw" });
    expect(loadSettings()).toEqual({ hotkey: "Meta", outputFormat: "raw" });
  });

  it("ignores invalid hotkey and format values", () => {
    window.localStorage.setItem(
      "0inspector:settings",
      JSON.stringify({ hotkey: "NotAKey", outputFormat: "xml" }),
    );
    expect(loadSettings()).toEqual(defaultSettings);
  });

  it("recovers from malformed JSON", () => {
    window.localStorage.setItem("0inspector:settings", "{not json");
    expect(loadSettings()).toEqual(defaultSettings);
  });
});
