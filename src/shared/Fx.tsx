import React from "react";
import { useCurrentFrame } from "remotion";
import { HEIGHT, WIDTH } from "./theme";
import { rand } from "./wobble";

/** A little burst of snow kicked up at (x, y) starting at frame `at`. */
export const SnowPuff: React.FC<{ x: number; y: number; at: number; size?: number; dir?: number; seed?: number }> = ({
  x, y, at, size = 1, dir = -1, seed = 0,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  const life = 14 + size * 8;
  if (t < 0 || t > life) return null;
  const p = t / life;
  const n = Math.round(6 + size * 10);
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const ang = -Math.PI / 2 + (rand(seed * 31 + i) - 0.5) * 2.2 + dir * 0.35;
        const sp = (2 + rand(seed * 17 + i) * 5) * size;
        const px = x + Math.cos(ang) * sp * t;
        const py = y + Math.sin(ang) * sp * t + 0.35 * t * t;
        const r = (3 + rand(seed + i * 7) * 5) * size * (1 - p * 0.5);
        return <circle key={i} cx={px} cy={Math.min(py, y + 4)} r={r} fill="#EEF3FB" opacity={(1 - p) * 0.9} />;
      })}
    </g>
  );
};

/** Little stars circling a dazed head. */
export const DizzyStars: React.FC<{ x: number; y: number; from: number; to: number }> = ({ x, y, from, to }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame > to) return null;
  const t = frame - from;
  const fade = Math.min(1, t / 4, (to - frame) / 5);
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", overflow: "visible" }}>
      {[0, 1, 2].map((i) => {
        const a = t * 0.22 + (i * Math.PI * 2) / 3;
        const sx = x + Math.cos(a) * 70;
        const sy = y + Math.sin(a) * 18;
        const s = 10 + Math.sin(t * 0.5 + i) * 2;
        const pts = new Array(10).fill(0).map((_, k) => {
          const rr = k % 2 === 0 ? s : s * 0.45;
          const aa = (k * Math.PI) / 5 - Math.PI / 2;
          return `${sx + Math.cos(aa) * rr},${sy + Math.sin(aa) * rr}`;
        });
        return <polygon key={i} points={pts.join(" ")} fill="#FFD66B" opacity={fade * (Math.sin(a) > -0.2 ? 1 : 0.5)}
          style={{ filter: "drop-shadow(0 0 8px rgba(255,214,107,0.8))" }} />;
      })}
    </svg>
  );
};
