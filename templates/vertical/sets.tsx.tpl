import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { CamLayer } from "../../shared/Camera";
import { basePose, CAST, Figure, Pose } from "../../shared/v2/Figure";
import { Layer, Pool, Sky2 } from "../../shared/v2/Set";
import { rand } from "../../shared/wobble";
import type { SetId } from "./timeline";

// __TITLE__ sets. Authored in 1920x1080 stage space, but the tall vertical panel shows stage y -316..1396 and
// x 285..1635, so draw every set from about y -800 to 1800. Copy pieces from src/films/airpocket/sets.tsx.
type Pt = [number, number];
export type SetProps = { act: string; t: number; abs: number; dur: number };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const snap = (t: number, at: number, from: number, to: number, len = 0.15) =>
  interpolate(t, [at, at + len], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
export const ease = (t: number, a: number, b: number, from: number, to: number) =>
  interpolate(t, [a, b], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const blink = (abs: number, seed: number) => {
  const period = 150 + Math.floor(rand(seed) * 120);
  const ph = (abs + seed * 37) % period;
  return ph < 8 ? [0.5, 0.15, 0.1, 0.1, 0.1, 0.15, 0.5, 0.8][ph] : 1;
};
// no breathing motion (user rule): figures hold still apart from blinks and story actions
export const fig = (who: keyof typeof CAST, abs: number, p: Partial<Pose>): Partial<Pose> => ({ ...basePose, who, t: abs, eyeOpen: blink(abs, who === "pip" ? 3 : 11), ...p });
// screen-fixed layers, oversized for the tall panel
const Fixed: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CamLayer depth={0}><div style={{ position: "absolute", left: -300, right: -300, top: -500, bottom: -500 }}>{children}</div></CamLayer>
);
const W: React.FC<{ children: React.ReactNode; depth?: number }> = ({ children, depth = 1 }) => (
  <CamLayer depth={depth}><Layer>{children}</Layer></CamLayer>
);
void ([] as Pt[]);

// placeholder set: night sky, a floor that runs far below the frame, Pip with a warm light pool
const Stage: React.FC<SetProps> = ({ abs }) => (
  <>
    <Fixed><Sky2 t={abs / 60} /></Fixed>
    <W>
      <rect x={-600} y={800} width={3200} height={1200} fill="#232B45" />
      <line x1={-600} y1={800} x2={2600} y2={800} stroke="rgba(255,255,255,0.22)" strokeWidth={3} />
      <Pool x={960} y={790} rx={420} ry={60} o={0.35} />
      <Figure pose={fig("pip", abs, { x: 960, y: 800, curve: 0.3, hipShift: 8 })} />
    </W>
    <Fixed><AbsoluteFill style={{ pointerEvents: "none" }} /></Fixed>
  </>
);

export const SETS: Record<SetId, React.FC<SetProps>> = { stage: Stage };
