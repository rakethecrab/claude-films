import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BAR_H, COLORS, FLOOR_Y, HEIGHT, WIDTH } from "./theme";
import { rand, subdivide, wobblePath } from "./wobble";

type Pt = [number, number];
const svgStyle: React.CSSProperties = { position: "absolute", overflow: "visible" };

// ---------------------------------------------------------------- sky
export const Sky: React.FC<{ scroll?: number }> = ({ scroll = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, #05070E 0%, #0A0F1C 45%, #16203A 78%, #1D2A47 100%)`,
        }}
      />
      <svg width={WIDTH} height={HEIGHT} style={svgStyle}>
        {new Array(90).fill(0).map((_, i) => {
          const x = (((rand(i + 300) * 2400 - scroll * 0.02) % 2400) + 2400) % 2400 - 240;
          const y = BAR_H + rand(i + 400) * 520;
          const tw = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(frame * (0.05 + rand(i) * 0.12) + i * 2.1));
          const big = rand(i + 500) > 0.9;
          return <circle key={i} cx={x} cy={y} r={big ? 2.2 : 1.2} fill="#DDE6FF" opacity={tw * (big ? 1 : 0.7)} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Moon: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 40) * 0.025;
  return (
    <svg width={WIDTH} height={HEIGHT} style={svgStyle}>
      <defs>
        <radialGradient id="moonGlow">
          <stop offset="0%" stopColor="rgba(244,241,230,0.42)" />
          <stop offset="18%" stopColor="rgba(205,218,255,0.20)" />
          <stop offset="50%" stopColor="rgba(160,180,255,0.07)" />
          <stop offset="100%" stopColor="rgba(160,180,255,0)" />
        </radialGradient>
        <radialGradient id="moonFace" cx="0.42" cy="0.4" r="0.7">
          <stop offset="0%" stopColor="#FFFDF4" />
          <stop offset="70%" stopColor={COLORS.moon} />
          <stop offset="100%" stopColor="#D9D4C3" />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={620 * pulse} fill="url(#moonGlow)" />
      <circle cx={x} cy={y} r={92} fill="none" stroke="rgba(230,236,255,0.10)" strokeWidth={10} />
      <circle cx={x} cy={y} r={64} fill="url(#moonFace)" />
      <circle cx={x - 20} cy={y - 14} r={12} fill="rgba(120,110,90,0.12)" />
      <circle cx={x + 22} cy={y + 18} r={8} fill="rgba(120,110,90,0.12)" />
      <circle cx={x + 8} cy={y - 28} r={5} fill="rgba(120,110,90,0.10)" />
    </svg>
  );
};

// ---------------------------------------------------------------- mountains (two-tone, snowcaps, haze)
type Ridge = { pts: Pt[]; peaks: number[] };
const makeRidge = (seed: number, minH: number, maxH: number, gap: number): Ridge => {
  const pts: Pt[] = [];
  const peaks: number[] = [];
  for (let x = -400, i = 0; x <= 6200; x += gap, i++) {
    const peak = i % 2 === 0;
    const h = peak ? minH + rand(seed + i) * (maxH - minH) : minH * 0.3 + rand(seed + i) * minH * 0.35;
    if (peak) peaks.push(pts.length);
    pts.push([x + rand(seed * 3 + i) * gap * 0.35, FLOOR_Y - h]);
  }
  return { pts, peaks };
};
const FAR = makeRidge(7, 280, 470, 170);
const NEAR = makeRidge(19, 130, 250, 135);

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const MountainLayer: React.FC<{
  ridge: Ridge;
  seed: string;
  shade: string;
  lit: string;
  capLit: string;
  capShade: string;
  outlineOpacity: number;
}> = ({ ridge, seed, shade, lit, capLit, capShade, outlineOpacity }) => {
  const frame = useCurrentFrame();
  const { pts, peaks } = ridge;
  const outline: Pt[] = [[pts[0][0], FLOOR_Y + 40], ...pts, [pts[pts.length - 1][0], FLOOR_Y + 40]];
  return (
    <>
      <rect x={-3000} y={FLOOR_Y + 20} width={12000} height={2400} fill={shade} />
      <path d={wobblePath(outline, frame, seed, 1.3)} fill={shade} />
      {peaks.map((pi) => {
        const peak = pts[pi];
        const prev = pts[pi - 1];
        const next = pts[pi + 1];
        if (!prev || !next) return null;
        const h = FLOOR_Y - peak[1];
        // moonlit face (moon is up-right)
        const litFace = subdivide([peak, next, [peak[0] + (next[0] - peak[0]) * 0.15, FLOOR_Y + 40]], 30);
        // snowcap with a jagged lower edge
        const k = 0.28;
        const L = lerp(peak, prev, k);
        const R = lerp(peak, next, k);
        const mid: Pt = [peak[0], peak[1] + h * 0.22];
        const capL: Pt[] = [peak, L, lerp(L, mid, 0.5).map((v, j) => v + (j ? 10 : 0)) as Pt, mid];
        const capR: Pt[] = [peak, mid, lerp(mid, R, 0.5).map((v, j) => v - (j ? 12 : 0)) as Pt, R];
        return (
          <g key={pi}>
            <path d={wobblePath(litFace, frame, seed + "l" + pi, 1.2)} fill={lit} />
            <path d={wobblePath(capL, frame, seed + "cl" + pi, 1.0)} fill={capShade} />
            <path d={wobblePath(capR, frame, seed + "cr" + pi, 1.0)} fill={capLit} />
          </g>
        );
      })}
      <path
        d={wobblePath(pts, frame, seed + "o", 1.3, false)}
        fill="none"
        stroke={COLORS.outline}
        strokeOpacity={outlineOpacity}
        strokeWidth={2}
      />
    </>
  );
};

/** Far + near mountains. Far range is hazy and softly blurred (depth), near is crisper. */
export const Mountains: React.FC<{ scroll: number }> = ({ scroll }) => (
  <>
    <svg width={WIDTH} height={HEIGHT} style={{ ...svgStyle, filter: "blur(2.2px)" }}>
      <g transform={`translate(${-scroll * 0.15} 0)`}>
        <MountainLayer ridge={FAR} seed="far" shade="#19213A" lit="#253150" capLit="#7D8DAE" capShade="#4A5675" outlineOpacity={0.25} />
      </g>
      {/* haze band near the horizon (aerial perspective) */}
      <rect x={0} y={FLOOR_Y - 260} width={WIDTH} height={300} fill="url(#haze)" />
      <defs>
        <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(40,55,90,0)" />
          <stop offset="100%" stopColor="rgba(40,55,90,0.55)" />
        </linearGradient>
      </defs>
    </svg>
    <svg width={WIDTH} height={HEIGHT} style={{ ...svgStyle, filter: "blur(0.8px)" }}>
      <g transform={`translate(${-scroll * 0.45} 0)`}>
        <MountainLayer ridge={NEAR} seed="near" shade="#0E1422" lit="#18233A" capLit="#A3B1C9" capShade="#56627E" outlineOpacity={0.45} />
      </g>
    </svg>
  </>
);

// ---------------------------------------------------------------- midground pine trees
const TREES = new Array(26).fill(0).map((_, i) => ({ x: i * 250 + rand(i + 70) * 160 - 200, s: 0.55 + rand(i + 90) * 0.5 }));
export const Trees: React.FC<{ scroll: number }> = ({ scroll }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ ...svgStyle, filter: "blur(0.5px)" }}>
      {TREES.map(({ x: wx, s }, i) => {
        const x = wx - scroll * 0.72;
        if (x < -200 || x > WIDTH + 200) return null;
        const sway = Math.sin(frame / 30 + i) * 1.5;
        return (
          <g key={i} transform={`translate(${x} ${FLOOR_Y + 4}) scale(${s})`}>
            {[0, 1, 2].map((tier) => {
              const w = 90 - tier * 22;
              const y0 = -40 - tier * 55;
              const tri: Pt[] = [[-w, y0], [sway * (tier + 1), y0 - 95], [w, y0]];
              const snow: Pt[] = [[-w * 0.55, y0 - 30], [sway * (tier + 1), y0 - 95], [w * 0.5, y0 - 34]];
              return (
                <g key={tier}>
                  <path d={wobblePath(subdivide(tri, 30), frame, `t${i}${tier}`, 1.1)} fill="#0E1420"
                    stroke={COLORS.outline} strokeOpacity={0.35} strokeWidth={2} />
                  <path d={wobblePath(subdivide(snow, 30), frame, `s${i}${tier}`, 1.1)} fill="#9AA9C2" opacity={0.32} />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- floor
export const SnowFloor: React.FC<{ scroll: number }> = ({ scroll }) => {
  const frame = useCurrentFrame();
  const top: Pt[] = [];
  for (let x = -40; x <= WIDTH + 40; x += 40) {
    const wx = x + scroll;
    top.push([x, FLOOR_Y - 4 + Math.sin(wx / 90) * 3 + Math.sin(wx / 37) * 2]);
  }
  const band = [...top, ...top.slice().reverse().map(([x, y]) => [x, y + 30] as Pt)];
  const shadowBand = [...top.map(([x, y]) => [x, y + 18] as Pt), ...top.slice().reverse().map(([x, y]) => [x, y + 30] as Pt)];
  return (
    <svg width={WIDTH} height={HEIGHT} style={svgStyle}>
      <defs>
        <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141B2B" />
          <stop offset="100%" stopColor="#080B12" />
        </linearGradient>
      </defs>
      <rect x={0} y={FLOOR_Y + 10} width={WIDTH} height={HEIGHT} fill="url(#groundGrad)" />
      <path d={wobblePath(band, frame, "snow", 0.8)} fill={COLORS.snow} />
      <path d={wobblePath(shadowBand, frame, "snowsh", 0.8)} fill="#AFC0DA" opacity={0.7} />
      {/* glints on the snow */}
      {new Array(24).fill(0).map((_, i) => {
        const wx = rand(i + 600) * 4000;
        const x = ((((wx - scroll) % 2400) + 2400) % 2400) - 240;
        const on = Math.max(0, Math.sin(frame * 0.11 + i * 1.7));
        return <circle key={i} cx={x} cy={FLOOR_Y + 2 + rand(i + 700) * 8} r={1.8} fill="white" opacity={on ** 6} />;
      })}
      {[400, 1350, 2050, 2700, 3500].map((wx, i) => {
        const x = wx - scroll;
        if (x < -200 || x > WIDTH + 200) return null;
        const w = 60 + rand(i + 4) * 60;
        const h = 22 + rand(i + 9) * 22;
        const rock = subdivide([[x - w / 2, FLOOR_Y + 2], [x - w / 3, FLOOR_Y - h], [x + w / 4, FLOOR_Y - h * 1.1], [x + w / 2, FLOOR_Y + 2]], 18);
        const cap = subdivide([[x - w / 3, FLOOR_Y - h], [x + w / 4, FLOOR_Y - h * 1.1], [x + w / 6, FLOOR_Y - h * 0.8], [x - w / 4, FLOOR_Y - h * 0.82]], 14);
        return (
          <g key={wx}>
            <path d={wobblePath(rock, frame, "rock" + i, 1.3)} fill="#1E2536" stroke={COLORS.outline} strokeWidth={2} />
            <path d={wobblePath(cap, frame, "rcap" + i, 1.0)} fill="#DCE4F2" />
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- foreground (near the lens: big, dark, blurred)
const FG = [
  { x: 60, w: 340, h: 150 },
  { x: 1500, w: 260, h: 110 },
  { x: 2500, w: 420, h: 170 },
  { x: 3500, w: 300, h: 130 },
];
export const Foreground: React.FC<{ scroll: number }> = ({ scroll }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ ...svgStyle, filter: "blur(7px)" }}>
      {FG.map(({ x: wx, w, h }, i) => {
        const x = wx - scroll * 1.6;
        if (x < -500 || x > WIDTH + 500) return null;
        const base = HEIGHT - BAR_H + 30;
        const drift: Pt[] = subdivide([[x - w / 2, base], [x - w / 3, base - h * 0.8], [x, base - h], [x + w / 3, base - h * 0.75], [x + w / 2, base]], 40);
        return (
          <g key={i}>
            <path d={wobblePath(drift, frame, "fg" + i, 2)} fill="#05070C" />
            <path d={wobblePath(subdivide([[x - w / 3, base - h * 0.8], [x, base - h], [x + w / 3, base - h * 0.75], [x, base - h * 0.82]], 30), frame, "fgs" + i, 2)}
              fill="#7A889F" opacity={0.85} />
          </g>
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- falling snow (lit by light sources)
export type LightProbe = (x: number, y: number) => number;
export const Snowfall: React.FC<{ scroll: number; count?: number; light?: LightProbe; wind?: number }> = ({ scroll, count = 110, light, wind = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={WIDTH} height={HEIGHT} style={svgStyle}>
      {new Array(count).fill(0).map((_, i) => {
        const depth = 0.3 + rand(i) * 0.7;
        const speed = 0.8 + depth * 1.6;
        const y = ((rand(i + 100) * 1200 + frame * speed) % 1200) - 60;
        const rawX = rand(i + 200) * 2200 + Math.sin(frame / 25 + i) * 14 - scroll * depth * 0.8 - frame * wind * (0.5 + depth);
        const x = (((rawX % 2200) + 2200) % 2200) - 140;
        const lit = light ? light(x, y) : 0;
        const r = 1.3 + depth * 2.6;
        if (wind > 3) {
          const len = wind * (1 + depth) * 2.2;
          return <line key={i} x1={x} y1={y} x2={x + len} y2={y - len * 0.25} stroke={lit > 0.05 ? "#FFF3D6" : "white"} strokeWidth={r * 0.9}
            strokeLinecap="round" opacity={Math.min(1, 0.2 + depth * 0.5 + lit * 0.7)} />;
        }
        return (
          <circle key={i} cx={x} cy={y} r={r * (1 + lit * 0.4)} fill={lit > 0.05 ? "#FFF3D6" : "white"}
            opacity={Math.min(1, 0.2 + depth * 0.5 + lit * 0.7)} style={depth > 0.9 ? { filter: "blur(1.5px)" } : undefined} />
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- frame finishing
export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.6 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(2,3,10,${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

export const Letterbox: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: BAR_H, background: "black" }} />
    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: BAR_H, background: "black" }} />
  </AbsoluteFill>
);
