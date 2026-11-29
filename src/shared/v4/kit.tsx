import React from "react";
import { Easing, interpolate } from "remotion";
import { CamLayer } from "../Camera";
import { basePose, CAST, Pose } from "../v2/Figure";
import { Layer } from "../v2/Set";
import { rand } from "../wobble";

// v4 set-building kit (shared by the full-screen films): camera layers, eases, idle-life poses, particles.
export type Pt = [number, number];
export type SetProps = { act: string; t: number; abs: number; dur: number };
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = (t: number, a: number, b: number, from: number, to: number) =>
  interpolate(t, [a, b], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });
export const snap = (t: number, at: number, from: number, to: number, len = 0.15) =>
  interpolate(t, [at, at + len], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
export const path = (pts: Pt[], close = true) => "M " + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + (close ? " Z" : "");

const blink = (abs: number, seed: number) => {
  const period = 150 + Math.floor(rand(seed) * 120);
  const ph = (abs + seed * 37) % period;
  return ph < 8 ? [0.5, 0.15, 0.1, 0.1, 0.1, 0.15, 0.5, 0.8][ph] : 1;
};
/** A pose with idle life: blinks, a look that darts every ~1 s, a 1-3 px sway that MOVES (never pulses).
 *  `still: true` (unconscious, asleep) switches the idle life off. */
export const fig = (who: keyof typeof CAST, abs: number, p: Partial<Pose> & { still?: boolean; seed?: number }): Partial<Pose> => {
  const { still, seed, ...pose } = p;
  const sd = seed ?? (String(who).split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 41) + 3;
  if (still) return { ...basePose, who, t: abs, ...pose };
  const step = Math.floor((abs + sd * 13) / (55 + (sd % 4) * 12));
  const dart = (rand(step * 7 + sd) - 0.5) * 0.5;
  const sway = Math.sin((abs / 60) * 0.9 + sd) * 2.2;
  return { ...basePose, who, t: abs, ...pose, x: (pose.x ?? 0) + sway, look: (pose.look ?? 0) + dart,
    headTilt: (pose.headTilt ?? 0) + Math.sin((abs / 60) * 0.7 + sd * 2) * 1.5, eyeOpen: (pose.eyeOpen ?? 1) * blink(abs, sd) };
};
/** Screen-fixed backdrop (oversized for the tall full-screen view). */
export const Fixed: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CamLayer depth={0}><div style={{ position: "absolute", left: -400, right: -400, top: -600, bottom: -600 }}>{children}</div></CamLayer>
);
/** A world layer at a parallax depth (1 = the action plane, < 1 far, > 1 near the lens), optionally blurred. */
export const W: React.FC<{ children: React.ReactNode; depth?: number; blur?: number }> = ({ children, depth = 1, blur }) => (
  <CamLayer depth={depth}><Layer style={blur ? { filter: `blur(${blur}px)` } : undefined}>{children}</Layer></CamLayer>
);
/** Always-on particles in world space, big enough to read on a phone. */
export const Particles: React.FC<{ t: number; n: number; x0: number; x1: number; y0: number; y1: number; kind: "snow" | "silt" | "dust" | "streak" | "ash" | "ember"; size?: number; seed?: number; o?: number; wind?: number }> =
  ({ t, n, x0, x1, y0, y1, kind, size = 6, seed = 1, o = 0.7, wind = 0 }) => {
    const H = y1 - y0, Wd = x1 - x0;
    return (
      <g opacity={o}>
        {new Array(n).fill(0).map((_, i) => {
          const sp = 0.5 + rand(i + seed * 31);
          const r = size * (0.5 + rand(i + seed * 17));
          if (kind === "streak") {
            const x = x0 + (((rand(i + seed) * Wd - t * 900 * sp) % Wd) + Wd) % Wd;
            const y = y0 + rand(i + seed * 3) * H;
            return <line key={i} x1={x} y1={y} x2={x + 60 * sp} y2={y - 8} stroke="#E8EEF8" strokeWidth={r * 0.5} strokeLinecap="round" opacity={0.5} />;
          }
          const fall = kind === "snow" ? 70 : kind === "ash" ? 28 : kind === "ember" ? -40 : kind === "silt" ? -14 : 8;
          const y = y0 + (((rand(i + seed * 3) * H + t * fall * sp) % H) + H) % H;
          const x = x0 + (((rand(i + seed) * Wd + t * wind * sp + Math.sin(t * (0.6 + sp) + i) * 14) % Wd) + Wd) % Wd;
          const col = { snow: "#F2F5FA", silt: "#BFD6F0", dust: "#FFE3B0", ash: "#A9A4A8", ember: "#FF9A4A" }[kind];
          return <circle key={i} cx={x} cy={y} r={r} fill={col} opacity={kind === "dust" ? 0.35 + 0.3 * Math.sin(t * 2 + i) : kind === "ember" ? 0.5 + 0.4 * Math.sin(t * 5 + i) : 0.85} />;
        })}
      </g>
    );
  };
