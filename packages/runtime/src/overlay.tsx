import React from "react";

export interface OverlayRect {
  top: number;
  left: number;
  width: number;
  height: number;
  label: string;
}

interface OverlayProps {
  rect: OverlayRect | null;
}

const Z = 2147483647;
const BLUE = "#3b82f6";

export function Overlay({ rect }: OverlayProps): React.ReactElement | null {
  if (!rect) return null;

  const labelTop = rect.top > 24 ? rect.top - 24 : rect.top + rect.height + 4;

  return (
    <>
      <div
        aria-hidden
        style={{
          position: "fixed",
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
          outline: `2px solid ${BLUE}`,
          backgroundColor: "rgba(59, 130, 246, 0.10)",
          pointerEvents: "none",
          zIndex: Z,
          boxSizing: "border-box",
        }}
      />
      <div
        aria-hidden
        style={{
          position: "fixed",
          top: labelTop,
          left: rect.left,
          backgroundColor: BLUE,
          color: "#fff",
          padding: "2px 6px",
          fontSize: 12,
          fontFamily:
            "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
          lineHeight: 1.5,
          borderRadius: 4,
          pointerEvents: "none",
          zIndex: Z,
          whiteSpace: "nowrap",
        }}
      >
        {rect.label}
      </div>
    </>
  );
}
