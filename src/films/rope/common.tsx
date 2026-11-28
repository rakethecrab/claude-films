import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { PALETTES, PipPose } from "../../shared/Pip";
import { eyeOpen } from "./timeline";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.inOut(Easing.quad);

/** Base pose for a cast member at an absolute film frame (palette = jacket colour, blinks, breathing clock). */
export const cast = (who: "pip" | "simon" | "richard", absFrame: number, extra: Partial<PipPose> = {}): Partial<PipPose> => ({
  palette: PALETTES[who],
  eyeOpen: eyeOpen(who, absFrame),
  t: absFrame + (who === "simon" ? 40 : who === "richard" ? 80 : 0),
  ...extra,
});

/** Emotion change with a little overshoot, for brows and mouths. */
export const toward = (fr: number, at: number, from: number, to: number, len = 14) =>
  interpolate(fr, [at, at + len], [from, to], { ...clamp, easing: Easing.out(Easing.back(1.6)) });

export const Black: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => <AbsoluteFill style={{ background: "black", opacity }} />;
