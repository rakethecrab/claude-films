import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { HEIGHT, WIDTH } from "./theme";
import { rand } from "./wobble";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Radial speed lines bursting from a point for a big hit. */
export const SpeedLines: React.FC<{ x: number; y: number; at: number; duration?: number }> = ({
  x,
  y,
  at,
  duration = 14,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > duration) return null;
  const p = t / duration;
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute" }}>
      {new Array(28).fill(0).map((_, i) => {
        const ang = (i / 28) * Math.PI * 2 + rand(i) * 0.15;
        const inner = 60 + p * 260 + rand(i + 50) * 40;
        const outer = inner + 120 + rand(i + 9) * 260 * (1 - p);
        return (
          <line
            key={i}
            x1={x + Math.cos(ang) * inner}
            y1={y + Math.sin(ang) * inner}
            x2={x + Math.cos(ang) * outer}
            y2={y + Math.sin(ang) * outer}
            stroke="white"
            strokeWidth={3 + rand(i + 3) * 5}
            strokeLinecap="round"
            opacity={1 - p}
          />
        );
      })}
    </svg>
  );
};

/** A white full-screen flash for a few frames. */
export const Flash: React.FC<{ at: number; duration?: number; strength?: number }> = ({
  at,
  duration = 5,
  strength = 0.85,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [at, at + 1, at + duration], [0, strength, 0], clamp);
  if (opacity <= 0) return null;
  return <AbsoluteFill style={{ background: "white", opacity }} />;
};
