import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BAR_H, COLORS, fontFamily } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Small game-style DAY counter, top left. Bounces in at `from`. */
export const DayCounter: React.FC<{ day: number; from: number }> = ({ day, from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - from, fps, config: { damping: 9, stiffness: 180 } });
  return (
    <div
      style={{
        position: "absolute",
        top: BAR_H + 28,
        left: 44,
        fontFamily,
        fontWeight: 700,
        fontSize: 34,
        letterSpacing: 3,
        color: COLORS.text,
        padding: "6px 18px",
        border: `2px solid rgba(255,255,255,0.5)`,
        borderRadius: 14,
        background: "rgba(0,0,0,0.35)",
        scale: String(s),
        transformOrigin: "left center",
      }}
    >
      DAY {day}
    </div>
  );
};

/** A step label that pops on with overshoot (squash & stretch). */
export const StepLabel: React.FC<{ text: string; from: number; top?: number }> = ({ text, from, top = BAR_H + 96 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from) return null;
  const s = spring({ frame: frame - from, fps, config: { damping: 7, stiffness: 220 } });
  const stretch = interpolate(frame - from, [0, 3, 7], [1.35, 0.85, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 44,
        fontFamily,
        fontWeight: 700,
        fontSize: 26,
        color: COLORS.ink,
        background: COLORS.accent,
        padding: "6px 16px",
        borderRadius: 999,
        transformOrigin: "left center",
        scale: `${s * stretch} ${s / stretch}`,
        boxShadow: "0 0 30px rgba(255,178,63,0.45)",
      }}
    >
      {text}
    </div>
  );
};

/** Narrator line: small, white, top centre, fades in and out. Max 8 words. */
export const Narrator: React.FC<{ text: string; from: number; to: number }> = ({ text, from, to }) => {
  const frame = useCurrentFrame();
  if (text.split(/\s+/).length > 8) throw new Error(`Narrator line over 8 words: "${text}"`);
  if (frame < from || frame > to) return null;
  const opacity = interpolate(frame, [from, from + 10, to - 10, to], [0, 1, 1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const rise = interpolate(frame, [from, from + 12], [8, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: BAR_H + 34,
        left: 0,
        right: 0,
        textAlign: "center",
        fontFamily,
        fontWeight: 700,
        fontSize: 40,
        color: COLORS.text,
        opacity,
        translate: `0px ${rise}px`,
        textShadow: "0 2px 12px rgba(0,0,0,0.8)",
      }}
    >
      {text}
    </div>
  );
};
