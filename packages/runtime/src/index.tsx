"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Overlay, type OverlayRect } from "./overlay";
import { Panel } from "./panel";
import { runFormat } from "./formatters";
import {
  domPath,
  getStampedAncestor,
  readStamp,
  type StampedInfo,
} from "./dom-utils";
import { defaultSettings, loadSettings, saveSettings } from "./settings";
import type {
  CapturedElement,
  DevInspectorProps,
  Settings,
  SourceResponse,
} from "./types";

export type {
  CapturedElement,
  DevInspectorProps,
  Hotkey,
  OutputFormatName,
  Settings,
} from "./types";

// Module-level guard so only the first mounted <DevInspector /> instance renders.
let instanceMounted = false;

const DEFAULT_API_PATH = "/api/0inspector/source";

function resolveEnabled(enabled: boolean | undefined): boolean {
  if (typeof enabled === "boolean") return enabled;
  if (typeof process !== "undefined" && process.env?.NODE_ENV === "production") {
    return false;
  }
  return true;
}

export function DevInspector(props: DevInspectorProps): React.ReactElement | null {
  const {
    hotkey: hotkeyProp,
    enabled: enabledProp,
    apiPath = DEFAULT_API_PATH,
    outputFormat: outputFormatProp,
  } = props;

  const enabled = resolveEnabled(enabledProp);

  const [isPrimary, setIsPrimary] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    if (instanceMounted) return;
    instanceMounted = true;
    setIsPrimary(true);
    return () => {
      instanceMounted = false;
    };
  }, [enabled]);

  if (!enabled || !isPrimary) return null;

  return (
    <InspectorImpl
      hotkeyProp={hotkeyProp}
      apiPath={apiPath}
      outputFormatProp={outputFormatProp}
    />
  );
}

interface ImplProps {
  hotkeyProp: DevInspectorProps["hotkey"];
  apiPath: string;
  outputFormatProp: DevInspectorProps["outputFormat"];
}

function InspectorImpl({
  hotkeyProp,
  apiPath,
  outputFormatProp,
}: ImplProps): React.ReactElement {
  const [settings, setSettings] = useState<Settings>(() =>
    typeof window === "undefined" ? { ...defaultSettings } : loadSettings(),
  );

  // Prop hotkey overrides settings if provided.
  const effectiveHotkey = hotkeyProp ?? settings.hotkey;
  const effectiveFormat = outputFormatProp ?? settings.outputFormat;

  const [inspecting, setInspecting] = useState(false);
  const [overlayRect, setOverlayRect] = useState<OverlayRect | null>(null);
  const [lastCapture, setLastCapture] = useState<CapturedElement | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Track the element currently under the cursor while inspecting.
  const hoveredElementRef = useRef<HTMLElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const exitInspect = useCallback(() => {
    setInspecting(false);
    setOverlayRect(null);
    hoveredElementRef.current = null;
    if (typeof document !== "undefined") {
      document.body.style.cursor = "";
    }
  }, []);

  const enterInspect = useCallback(() => {
    setInspecting(true);
    if (typeof document !== "undefined") {
      document.body.style.cursor = "crosshair";
    }
  }, []);

  const handleSettingsChange = useCallback((next: Settings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const buildCapture = useCallback(
    (el: HTMLElement, stamp: StampedInfo): CapturedElement => {
      return {
        file: stamp.file,
        line: stamp.line,
        column: stamp.column,
        name: stamp.name,
        pagePath:
          typeof window !== "undefined" ? window.location.pathname : "",
        domPath: domPath(el),
        source: null,
        componentName: null,
        routePath: null,
      };
    },
    [],
  );

  const writeToClipboard = useCallback(async (text: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard write failed — most likely missing permission. Swallow.
    }
  }, []);

  const performCapture = useCallback(
    async (el: HTMLElement) => {
      const stamp = readStamp(el);
      if (!stamp) return;

      const base = buildCapture(el, stamp);
      let finalCapture: CapturedElement = base;
      let fetchFailed = false;

      try {
        const res = await fetch(apiPath, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            file: stamp.file,
            line: stamp.line,
            column: stamp.column,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as SourceResponse;
        finalCapture = {
          ...base,
          source: data.source,
          componentName: data.componentName,
          routePath: data.routePath,
        };
      } catch {
        fetchFailed = true;
      }

      setLastCapture(finalCapture);
      const output = runFormat(effectiveFormat, finalCapture);
      await writeToClipboard(output);

      const displayName = finalCapture.componentName ?? finalCapture.name;
      if (fetchFailed) {
        showToast(`Copied ${displayName} (without source)`);
      } else {
        showToast(`Copied ${displayName}`);
      }
    },
    [apiPath, buildCapture, effectiveFormat, showToast, writeToClipboard],
  );

  // Hotkey / focus / escape listeners.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const matchesHotkey = (e: KeyboardEvent): boolean => {
      switch (effectiveHotkey) {
        case "Alt":
          return e.altKey || e.key === "Alt";
        case "Control":
          return e.ctrlKey || e.key === "Control";
        case "Meta":
          return e.metaKey || e.key === "Meta";
        case "Shift":
          return e.shiftKey || e.key === "Shift";
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (inspecting) exitInspect();
        return;
      }
      if (matchesHotkey(e) && !inspecting) {
        enterInspect();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === effectiveHotkey && inspecting) {
        exitInspect();
      }
    };

    const onBlur = () => {
      if (inspecting) exitInspect();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [effectiveHotkey, enterInspect, exitInspect, inspecting]);

  // Inspect-mode mouse + click listeners, registered only while active.
  useEffect(() => {
    if (!inspecting) return;
    if (typeof window === "undefined") return;

    const isInsidePanel = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return !!target.closest("[data-0inspector-panel]");
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isInsidePanel(e.target)) {
        hoveredElementRef.current = null;
        setOverlayRect(null);
        return;
      }
      const target = e.target instanceof Element ? e.target : null;
      const stamped = getStampedAncestor(target);
      if (!stamped) {
        hoveredElementRef.current = null;
        setOverlayRect(null);
        return;
      }
      hoveredElementRef.current = stamped;
      const stamp = readStamp(stamped);
      const rect = stamped.getBoundingClientRect();
      setOverlayRect({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
        label: stamp ? `${stamp.name} • ${stamp.file}:${stamp.line}` : stamped.tagName.toLowerCase(),
      });
    };

    const onClickCapture = (e: MouseEvent) => {
      if (isInsidePanel(e.target)) return;
      const target = e.target instanceof Element ? e.target : null;
      const stamped = getStampedAncestor(target);
      if (!stamped) return;
      e.preventDefault();
      e.stopPropagation();
      // Prevent synthetic React onClick handlers on the captured element from firing.
      if (typeof (e as Event).stopImmediatePropagation === "function") {
        (e as Event).stopImmediatePropagation();
      }
      void performCapture(stamped);
      exitInspect();
    };

    window.addEventListener("mousemove", onMouseMove, true);
    window.addEventListener("click", onClickCapture, true);
    return () => {
      window.removeEventListener("mousemove", onMouseMove, true);
      window.removeEventListener("click", onClickCapture, true);
    };
  }, [inspecting, performCapture, exitInspect]);

  // Reset cursor + clear pending toast on unmount.
  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.cursor = "";
      }
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const copyAgain = useCallback(async () => {
    if (!lastCapture) return;
    const output = runFormat(effectiveFormat, lastCapture);
    await writeToClipboard(output);
    showToast(`Copied ${lastCapture.componentName ?? lastCapture.name}`);
  }, [effectiveFormat, lastCapture, showToast, writeToClipboard]);

  const clearCapture = useCallback(() => {
    setLastCapture(null);
  }, []);

  return (
    <>
      {inspecting ? <Overlay rect={overlayRect} /> : null}
      <Panel
        lastCapture={lastCapture}
        settings={{ ...settings, hotkey: effectiveHotkey as Settings["hotkey"] }}
        onSettingsChange={handleSettingsChange}
        onCopyAgain={copyAgain}
        onClear={clearCapture}
        toast={toast}
      />
    </>
  );
}

export default DevInspector;
