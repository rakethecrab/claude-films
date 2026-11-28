import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { HEIGHT, WIDTH } from "./theme";

// A real (2D) camera. A shot is a list of keys: at frame f the camera looks at world point (x, y) with zoom z and
// roll r. Between keys it glides with a smootherstep ease; set `cut: true` on a key to jump there instantly.
// Wrap each depth layer in <CamLayer depth={...}>: depth 1 = the action plane, < 1 = far background (moves and
// zooms less = parallax), > 1 = foreground near the lens (moves and zooms more).
export type CamKey = { f: number; x: number; y: number; z: number; r?: number; cut?: boolean; ease?: (u: number) => number };
export type CamState = { x: number; y: number; z: number; r: number };

const smoother = Easing.bezier(0.45, 0, 0.25, 1);

export const camAt = (keys: CamKey[], frame: number, creep = 0.0006): CamState => {
  let k0 = keys[0];
  let k1 = keys[0];
  for (let i = 0; i < keys.length; i++) {
    if (frame >= keys[i].f) {
      k0 = keys[i];
      k1 = keys[i + 1] ?? keys[i];
    }
  }
  let s: CamState;
  if (k1 === k0 || k1.cut) {
    s = { x: k0.x, y: k0.y, z: k0.z, r: k0.r ?? 0 };
  } else {
    const u = interpolate(frame, [k0.f, k1.f], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: k1.ease ?? smoother });
    s = { x: k0.x + (k1.x - k0.x) * u, y: k0.y + (k1.y - k0.y) * u, z: k0.z + (k1.z - k0.z) * u, r: (k0.r ?? 0) + ((k1.r ?? 0) - (k0.r ?? 0)) * u };
  }
  // a hold is never frozen: always a gentle creep in
  const holdStart = k1 === k0 || k1.cut || frame >= k1.f ? k0.f : -1;
  if (holdStart >= 0) s.z *= 1 + (frame - holdStart) * creep;
  return s;
};

const CamCtx = React.createContext<{ s: CamState; shake: { x: number; y: number; r: number } }>({ s: { x: WIDTH / 2, y: HEIGHT / 2, z: 1, r: 0 }, shake: { x: 0, y: 0, r: 0 } });

/** Impact kick: flips sign every frame, decays over 7 frames. */
export const kickAt = (frame: number, hits: number[], amp = 18) => {
  let x = 0;
  let y = 0;
  let r = 0;
  for (const at of hits) {
    const t = frame - at;
    if (t < 0 || t >= 7) continue;
    const s = (t % 2 === 0 ? 1 : -1) * (1 - t / 7);
    x += s * amp;
    y -= s * amp * 0.45;
    r += s * amp * 0.03;
  }
  return { x, y, r };
};

export const Camera: React.FC<{
  keys: CamKey[]; hits?: number[]; hitAmp?: number; children: React.ReactNode;
  /** zoom creep per frame while holding (0 = locked off) */
  creep?: number;
  /** v2 "landing": at each of these frames the shot starts `settleAmp` zoomed in and eases out over `settleFrames` */
  settleAt?: number[]; settleAmp?: number; settleFrames?: number;
}> = ({ keys, hits = [], hitAmp = 18, children, creep = 0.0006, settleAt = [], settleAmp = 0.04, settleFrames = 25 }) => {
  const frame = useCurrentFrame();
  const s = camAt(keys, frame, creep);
  const last = settleAt.filter((f) => f <= frame).pop();
  if (last !== undefined) {
    const u = Math.min(1, (frame - last) / settleFrames);
    s.z *= 1 + settleAmp * (1 - Easing.out(Easing.cubic)(u));
  }
  const shake = kickAt(frame, hits, hitAmp);
  return <CamCtx.Provider value={{ s, shake }}>{children}</CamCtx.Provider>;
};

export const CamLayer: React.FC<{ depth?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ depth = 1, children, style }) => {
  const { s, shake } = React.useContext(CamCtx);
  const z = 1 + (s.z - 1) * depth;
  const fx = WIDTH / 2 + (s.x - WIDTH / 2) * depth;
  const fy = HEIGHT / 2 + (s.y - HEIGHT / 2) * depth;
  const r = (s.r + shake.r) * Math.min(1, depth);
  return (
    <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${WIDTH / 2 + shake.x * depth}px, ${HEIGHT / 2 + shake.y * depth}px) rotate(${r}deg) scale(${z}) translate(${-fx}px, ${-fy}px)`, ...style }}>
      {children}
    </AbsoluteFill>
  );
};
