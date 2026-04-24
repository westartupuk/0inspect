import React, { useState } from "react";
import { Crosshair, Copy, Gear, X } from "@phosphor-icons/react";
import type { CapturedElement, Hotkey, OutputFormatName, Settings } from "./types";

const Z = 2147483646;

interface PanelProps {
  lastCapture: CapturedElement | null;
  settings: Settings;
  onSettingsChange: (next: Settings) => void;
  onCopyAgain: () => void;
  onClear: () => void;
  toast: string | null;
}

export function Panel({
  lastCapture,
  settings,
  onSettingsChange,
  onCopyAgain,
  onClear,
  toast,
}: PanelProps): React.ReactElement {
  const [expanded, setExpanded] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const label = lastCapture
    ? `${lastCapture.componentName ?? lastCapture.name} • ${lastCapture.file}:${lastCapture.line}`
    : `Inspect (hold ${settings.hotkey})`;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 16,
        right: 16,
        zIndex: Z,
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        fontSize: 13,
        color: "#111",
      }}
      data-0inspector-panel=""
    >
      {toast ? (
        <div
          role="status"
          style={{
            marginBottom: 8,
            backgroundColor: "#111",
            color: "#fff",
            padding: "8px 12px",
            borderRadius: 8,
            boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
            maxWidth: 320,
          }}
        >
          {toast}
        </div>
      ) : null}

      {settingsOpen ? (
        <SettingsPopover
          settings={settings}
          onChange={onSettingsChange}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}

      {expanded ? (
        <div
          style={{
            backgroundColor: "#fff",
            borderRadius: 10,
            padding: 12,
            boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
            minWidth: 260,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                minWidth: 0,
              }}
            >
              <Crosshair size={18} weight="regular" color="#3b82f6" />
              <span
                style={{
                  fontWeight: 500,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                0inspector
              </span>
            </div>
            <button
              type="button"
              aria-label="Collapse panel"
              onClick={() => setExpanded(false)}
              style={iconButtonStyle}
            >
              <X size={16} weight="regular" />
            </button>
          </div>

          <div
            style={{
              fontSize: 12,
              color: "#555",
              lineHeight: 1.5,
              wordBreak: "break-all",
            }}
          >
            {lastCapture ? (
              <>
                <div style={{ color: "#111", fontWeight: 500 }}>
                  {lastCapture.componentName ?? lastCapture.name}
                </div>
                <div>
                  {lastCapture.file}:{lastCapture.line}:{lastCapture.column}
                </div>
              </>
            ) : (
              <span>
                Hold <Kbd>{settings.hotkey}</Kbd> and click an element to
                capture.
              </span>
            )}
          </div>

          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              aria-label="Copy again"
              onClick={onCopyAgain}
              disabled={!lastCapture}
              style={{
                ...iconButtonStyle,
                opacity: lastCapture ? 1 : 0.4,
                cursor: lastCapture ? "pointer" : "not-allowed",
              }}
            >
              <Copy size={18} weight="regular" />
            </button>
            <button
              type="button"
              aria-label="Settings"
              onClick={() => setSettingsOpen((v) => !v)}
              style={iconButtonStyle}
            >
              <Gear size={18} weight="regular" />
            </button>
            <button
              type="button"
              aria-label="Clear last capture"
              onClick={onClear}
              disabled={!lastCapture}
              style={{
                ...iconButtonStyle,
                opacity: lastCapture ? 1 : 0.4,
                cursor: lastCapture ? "pointer" : "not-allowed",
                marginLeft: "auto",
              }}
            >
              <X size={18} weight="regular" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          style={{
            height: 36,
            padding: "0 14px",
            borderRadius: 10,
            border: "1px solid #e5e7eb",
            backgroundColor: "#fff",
            color: "#111",
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
            fontSize: 13,
            maxWidth: 320,
          }}
          aria-label="Open 0inspector panel"
        >
          <Crosshair size={18} weight="regular" color="#3b82f6" />
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </span>
        </button>
      )}
    </div>
  );
}

const iconButtonStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: 32,
  height: 32,
  borderRadius: 8,
  border: "1px solid #e5e7eb",
  backgroundColor: "#fff",
  color: "#111",
  cursor: "pointer",
  padding: 0,
};

function Kbd({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "1px 6px",
        borderRadius: 4,
        backgroundColor: "#f3f4f6",
        border: "1px solid #e5e7eb",
        fontFamily: "ui-monospace, Menlo, monospace",
        fontSize: 11,
        color: "#111",
      }}
    >
      {children}
    </span>
  );
}

interface SettingsPopoverProps {
  settings: Settings;
  onChange: (next: Settings) => void;
  onClose: () => void;
}

const HOTKEYS: Hotkey[] = ["Alt", "Control", "Meta", "Shift"];
const FORMATS: OutputFormatName[] = ["claude", "raw"];

function SettingsPopover({
  settings,
  onChange,
  onClose,
}: SettingsPopoverProps): React.ReactElement {
  return (
    <div
      style={{
        marginBottom: 8,
        backgroundColor: "#fff",
        borderRadius: 10,
        padding: 14,
        boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
        width: 260,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
      role="dialog"
      aria-label="0inspector settings"
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span style={{ fontWeight: 500 }}>Settings</span>
        <button
          type="button"
          aria-label="Close settings"
          onClick={onClose}
          style={iconButtonStyle}
        >
          <X size={16} weight="regular" />
        </button>
      </div>

      <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
        <legend style={{ fontSize: 12, color: "#555", marginBottom: 6 }}>
          Hotkey
        </legend>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {HOTKEYS.map((hk) => (
            <label
              key={hk}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              <input
                type="radio"
                name="0inspector-hotkey"
                value={hk}
                checked={settings.hotkey === hk}
                onChange={() => onChange({ ...settings, hotkey: hk })}
              />
              {hk}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
        <legend style={{ fontSize: 12, color: "#555", marginBottom: 6 }}>
          Output format
        </legend>
        <div style={{ display: "flex", gap: 10 }}>
          {FORMATS.map((fmt) => (
            <label
              key={fmt}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              <input
                type="radio"
                name="0inspector-format"
                value={fmt}
                checked={settings.outputFormat === fmt}
                onChange={() => onChange({ ...settings, outputFormat: fmt })}
              />
              {fmt}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
