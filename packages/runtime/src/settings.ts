import type { Settings } from "./types";

const STORAGE_KEY = "0inspector:settings";

export const defaultSettings: Settings = {
  hotkey: "Alt",
  outputFormat: "claude",
};

export function loadSettings(): Settings {
  if (typeof window === "undefined") return { ...defaultSettings };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultSettings };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      hotkey: isHotkey(parsed.hotkey) ? parsed.hotkey : defaultSettings.hotkey,
      outputFormat:
        parsed.outputFormat === "raw" || parsed.outputFormat === "claude"
          ? parsed.outputFormat
          : defaultSettings.outputFormat,
    };
  } catch {
    return { ...defaultSettings };
  }
}

export function saveSettings(settings: Settings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // localStorage may be disabled (private mode, quota) — fail silently.
  }
}

function isHotkey(v: unknown): v is Settings["hotkey"] {
  return v === "Alt" || v === "Control" || v === "Meta" || v === "Shift";
}
