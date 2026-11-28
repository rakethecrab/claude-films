import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ACCENT, MONO } from "../v2/Frame";

// THE VERTICAL FRAME (v3.2): 1080x1920 on pure black. The picture is the star: a TALL panel (1080x1370) fills almost
// the whole screen; a small 2-line mono hook header sits above it and the live mono counters below it.
// Scenes are authored in 1920x1080 "stage" space around a camera centred at (960, 540); the panel shows the stage
// region x 285..1635, y -316..1396 (scale 0.8), so every set must extend well above and below the old 16:9 frame.
export const VW = 1080;
export const VH = 1920;
export const PANEL_TOP = 640; // the full 16:9 picture in the middle of the phone (user prefers it)
export const PANEL_H = 608;
export const PANEL_SCALE = 0.5625;
export const VIEW_X0 = 0;
export const VIEW_Y0 = 0;
export const VIEW_W = VW / PANEL_SCALE; // 1920
export const VIEW_H = PANEL_H / PANEL_SCALE; // ~1080

/** Renders the stage (1920x1080 space, content may extend beyond it) as the tall panel. */
export const Panel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 0, top: PANEL_TOP, width: VW, height: PANEL_H, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: -VIEW_X0 * PANEL_SCALE, top: -VIEW_Y0 * PANEL_SCALE, width: 1920, height: 1080, transform: `scale(${PANEL_SCALE})`, transformOrigin: "0 0" }}>
      {children}
    </div>
  </div>
);

/** In-panel grade over the visible view: haze, vignette, soft top and floor fades into the black. */
export const PanelGrade: React.FC = () => (
  <div style={{ position: "absolute", pointerEvents: "none", left: VIEW_X0, top: VIEW_Y0, width: VIEW_W, height: VIEW_H }}>
    <AbsoluteFill style={{ background: "rgba(120,135,180,0.06)", mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 48%, rgba(0,0,0,0) 50%, rgba(4,6,16,0.55) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 8%, rgba(0,0,0,0) 84%, rgba(0,0,0,0.6) 95%, rgba(0,3,10,0.95) 100%)" }} />
  </div>
);

export type HeadLine = { text: string; color: string }[];
/** The hook: 2 static lines in mono caps, 46 px (auto-shrinks to fit 90 % width), block centred at y 200, just above the panel. */
/** The hook title: EXACTLY 2 lines (never wraps), BIG for mobile, at eye level and kept well away from the screen
 *  edges (120 px side margins, centred at y ~400): line 1 near-white ~80 px, line 2 deep red ~92 px. A line only
 *  shrinks if its text is too long, so keep each line short (line 1 <= 18 characters, line 2 <= 16). */
export const TITLE_WHITE = "#ECEFF5";
export const TITLE_Y = 400;
export const TITLE_SIDE = 120;
export const Header: React.FC<{ lines: HeadLine[] }> = ({ lines }) => {
  if (lines.length !== 2) throw new Error("the title must be exactly 2 lines");
  const W = VW - 2 * TITLE_SIDE;
  const rows = lines.map((l) => {
    const text = l.map((p) => p.text).join("");
    const color = l[0]?.color ?? TITLE_WHITE;
    const base = color === ACCENT.deepRed || color === ACCENT.amber ? 92 : 80;
    return { text, color, size: Math.min(base, W / (text.length * 0.6)) };
  });
  const gap = 12;
  const total = rows.reduce((n, r) => n + r.size * 1.12, 0) + gap;
  return (
    <div style={{ position: "absolute", left: TITLE_SIDE, right: TITLE_SIDE, top: TITLE_Y - total / 2, textAlign: "center" }}>
      {rows.map((r, i) => (
        <div key={i} style={{ fontFamily: MONO, fontWeight: 800, fontSize: r.size, lineHeight: `${r.size * 1.12}px`, marginTop: i ? gap : 0, whiteSpace: "pre",
          letterSpacing: "0.01em", color: r.color, textShadow: r.color === ACCENT.deepRed ? "0 0 20px rgba(208,32,46,0.55)" : r.color === ACCENT.amber ? "0 0 16px rgba(255,178,63,0.4)" : "0 0 12px rgba(255,255,255,0.18)" }}>{r.text}</div>
      ))}
    </div>
  );
};

export type Counter = { label: string; value: string; hot?: boolean; changedAt?: number };
/** Live counters under the panel: one per line, mono 40 px, pitch 52, from y 1690, cream values. 1-frame flash on change. */
export const Counters: React.FC<{ items: Counter[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: PANEL_TOP + PANEL_H + 44, textAlign: "center" }}>
      {items.map((c, i) => {
        const flash = c.changedAt !== undefined && frame >= c.changedAt && frame < c.changedAt + 4;
        return (
          <div key={i} style={{ fontFamily: MONO, fontWeight: 800, fontSize: 38, lineHeight: "48px", whiteSpace: "pre" }}>
            <span style={{ color: "#B4B9C4" }}>{c.label}: </span>
            <span style={{ color: c.hot ? ACCENT.red : ACCENT.cream, filter: flash ? "brightness(2.2)" : undefined, textShadow: c.hot ? "0 0 14px rgba(255,91,79,0.6)" : undefined }}>{c.value}</span>
          </div>
        );
      })}
    </div>
  );
};
