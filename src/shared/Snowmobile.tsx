import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS, FLOOR_Y, HEIGHT, WIDTH } from "./theme";
import { subdivide, wobblePath } from "./wobble";

type Pt = [number, number];
const BODY: Pt[] = [
  [0, -30], [10, -75], [60, -110], [140, -115], [200, -92], [250, -90], [262, -40], [240, -25], [20, -25],
];
const SCREEN: Pt[] = [[58, -106], [82, -152], [104, -150], [96, -110]];
const SEAT: Pt[] = [[140, -115], [232, -112], [244, -94], [152, -92]];
const SKI: Pt[] = [[-34, -22], [-20, -6], [270, -6]];

/** How much the headlight beam lights point (x, y). Used to light falling snow. */
export const beamProbe = (snowX: number, lightOn: number) => (x: number, y: number) => {
  const hx = snowX + 12;
  const hy = FLOOR_Y - 62;
  const d = hx - x;
  if (d < 0 || d > 1100 || lightOn <= 0) return 0;
  const top = hy - 8 - d * 0.2;
  const bottom = Math.min(FLOOR_Y, hy + 10 + d * 0.2);
  if (y < top || y > bottom) return 0;
  return lightOn * (1 - d / 1100);
};

/** Parked snowmobile with a headlight facing left. `x` is its front edge. */
export const Snowmobile: React.FC<{ x: number; lightOn: number }> = ({ x, lightOn }) => {
  const frame = useCurrentFrame();
  const hx = x + 12;
  const hy = FLOOR_Y - 62;
  const flicker = 0.92 + Math.sin(frame * 0.9) * 0.04 + Math.sin(frame * 2.3) * 0.03;
  const L = lightOn * flicker;
  const shape = (pts: Pt[], seed: string, closed = true) =>
    wobblePath(
      subdivide(pts.map(([px, py]) => [x + px, FLOOR_Y + py] as Pt), 24, closed),
      frame,
      seed,
      1.3,
      closed,
    );

  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", overflow: "visible" }}>
      <defs>
        <radialGradient id="hlGlow">
          <stop offset="0%" stopColor="rgba(255,235,184,0.75)" />
          <stop offset="30%" stopColor="rgba(255,210,140,0.22)" />
          <stop offset="100%" stopColor="rgba(255,200,120,0)" />
        </radialGradient>
        <linearGradient id="hlBeam" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="rgba(255,235,184,0.55)" />
          <stop offset="100%" stopColor="rgba(255,235,184,0)" />
        </linearGradient>
        <filter id="beamBlur" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      {/* light beam + big soft glow */}
      <g opacity={L}>
        <polygon
          points={`${hx},${hy - 8} ${hx - 1100},${hy - 230} ${hx - 1100},${FLOOR_Y + 30} ${hx},${hy + 10}`}
          fill="url(#hlBeam)"
          filter="url(#beamBlur)"
        />
        <circle cx={hx} cy={hy} r={interpolate(L, [0, 1], [100, 420])} fill="url(#hlGlow)" />
      </g>
      {/* warm light pool on the snow in front of it */}
      <ellipse cx={hx - 260} cy={FLOOR_Y + 2} rx={340} ry={16} fill="rgba(255,226,160,0.35)" opacity={L} filter="url(#beamBlur)" />
      <path d={shape(SKI, "ski", false)} stroke={COLORS.outline} strokeWidth={6} strokeLinecap="round" fill="none" />
      <path d={shape(BODY, "body")} fill="#2A3142" stroke={COLORS.outline} strokeWidth={2} />
      <path d={shape(SCREEN, "screen")} fill="#3B4660" stroke={COLORS.outline} strokeWidth={2} />
      <path d={shape(SEAT, "seat")} fill="#1C2130" stroke={COLORS.outline} strokeWidth={2} />
      {/* moonlight on the top edges */}
      <path d={shape([[60, -110], [140, -115], [200, -92], [250, -90]], "top", false)} stroke="#AFC0DA" strokeWidth={3} strokeOpacity={0.6} fill="none" />
      <circle cx={hx} cy={hy} r={13} fill={L > 0.1 ? COLORS.headlight : "#555b68"} stroke={COLORS.outline} strokeWidth={2} />
      {/* lens flare: hot core + horizontal streak */}
      <g opacity={L}>
        <circle cx={hx} cy={hy} r={22} fill="rgba(255,250,230,0.9)" filter="url(#beamBlur)" />
        <ellipse cx={hx} cy={hy} rx={260} ry={3} fill="rgba(255,240,200,0.55)" />
        <ellipse cx={hx} cy={hy} rx={120} ry={7} fill="rgba(255,240,200,0.25)" />
      </g>
    </svg>
  );
};
