import { noise2D } from "@remotion/noise";

type Pt = [number, number];

// Adds extra points along each edge so straight lines can wobble too.
export const subdivide = (pts: Pt[], step = 40, closed = true): Pt[] => {
  const out: Pt[] = [];
  const n = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const parts = Math.max(1, Math.round(len / step));
    for (let k = 0; k < parts; k++) {
      out.push([x1 + ((x2 - x1) * k) / parts, y1 + ((y2 - y1) * k) / parts]);
    }
  }
  if (!closed) out.push(pts[pts.length - 1]);
  return out;
};

// A hand-drawn style path: points drift slowly with noise so outlines feel alive.
export const wobblePath = (
  pts: Pt[],
  frame: number,
  seed: string,
  amp = 1.6,
  closed = true,
): string => {
  const p = pts.map(([x, y], i) => [
    x + noise2D(seed + "x", i * 0.83, frame * 0.035) * amp,
    y + noise2D(seed + "y", i * 0.83, frame * 0.035) * amp,
  ]);
  return (
    "M " +
    p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ") +
    (closed ? " Z" : "")
  );
};

// Deterministic pseudo-random number from a seed.
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
