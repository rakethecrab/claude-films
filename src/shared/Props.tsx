import React from "react";
import { useCurrentFrame } from "remotion";
import { ROPE_RED } from "./Pip";
import { COLORS, HEIGHT, WIDTH } from "./theme";
import { rand, subdivide, wobblePath } from "./wobble";

type Pt = [number, number];
const svgStyle: React.CSSProperties = { position: "absolute", overflow: "visible" };
export const Layer: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={WIDTH} height={HEIGHT} style={{ ...svgStyle, ...style }}>{children}</svg>
);

/** Snow terrain: `top` is the surface line (left to right); filled down to `bottom`. White snow band on top. */
export const Terrain: React.FC<{ top: Pt[]; bottom?: number; seed: string; body?: string; band?: number }> = ({
  top, bottom = HEIGHT + 1600, seed, body = "#121A2B", band = 26,
}) => {
  const frame = useCurrentFrame();
  const line = subdivide(top, 40, false);
  const poly: Pt[] = [...line, [line[line.length - 1][0], bottom], [line[0][0], bottom]];
  const bandPoly: Pt[] = [...line, ...line.slice().reverse().map(([x, y]) => [x, y + band] as Pt)];
  const shade: Pt[] = [...line.map(([x, y]) => [x, y + band * 0.62] as Pt), ...line.slice().reverse().map(([x, y]) => [x, y + band] as Pt)];
  return (
    <g>
      <defs>
        <linearGradient id={`tb${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={body} />
          <stop offset="100%" stopColor="#06080E" />
        </linearGradient>
      </defs>
      <path d={wobblePath(poly, frame, seed, 1.2)} fill={`url(#tb${seed})`} />
      <path d={wobblePath(bandPoly, frame, seed + "b", 0.9)} fill={COLORS.snow} />
      <path d={wobblePath(shade, frame, seed + "s", 0.9)} fill="#AFC0DA" opacity={0.7} />
      <path d={wobblePath(line, frame, seed + "o", 1.2, false)} fill="none" stroke={COLORS.outline} strokeWidth={2} strokeOpacity={0.5} />
    </g>
  );
};

/** A climbing rope between points, sagging under gravity, with a twisted-strand texture. */
export const ClimbRope: React.FC<{ pts: Pt[]; sag?: number; width?: number; flow?: number }> = ({ pts, sag = 40, width = 6, flow = 0 }) => {
  const frame = useCurrentFrame();
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2 + sag + Math.sin(frame / 20 + i) * sag * 0.06;
    d += ` Q ${mx} ${my} ${x1} ${y1}`;
  }
  return (
    <g>
      <path d={d} stroke="rgba(0,0,0,0.35)" strokeWidth={width + 3} fill="none" strokeLinecap="round" />
      <path d={d} stroke={ROPE_RED} strokeWidth={width} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#9E2E26" strokeWidth={width} fill="none" strokeDasharray={`${width * 0.5} ${width * 1.3}`}
        strokeDashoffset={-flow} opacity={0.6} />
    </g>
  );
};

/** Vertical wall of glacier ice. `edge` is the face line top to bottom; the ice fills toward `side`. */
export const IceWall: React.FC<{ edge: Pt[]; side: "left" | "right"; seed: string; glow?: number }> = ({ edge, side, seed, glow = 0.5 }) => {
  const frame = useCurrentFrame();
  const e = subdivide(edge, 50, false);
  const xFar = side === "left" ? -60 : WIDTH + 60;
  const poly: Pt[] = [...e, [xFar, e[e.length - 1][1]], [xFar, e[0][1]]];
  const id = `ice${seed}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1={side === "left" ? 1 : 0} y1="0" x2={side === "left" ? 0 : 1} y2="0">
          <stop offset="0%" stopColor={`rgba(150,200,235,${0.55 + glow * 0.3})`} />
          <stop offset="35%" stopColor="#3C6C93" />
          <stop offset="100%" stopColor="#0F2236" />
        </linearGradient>
      </defs>
      <path d={wobblePath(poly, frame, seed, 1.6)} fill={`url(#${id})`} />
      {new Array(7).fill(0).map((_, i) => {
        const y0 = e[0][1] + (e[e.length - 1][1] - e[0][1]) * (0.1 + i * 0.13);
        const x0 = e[Math.min(e.length - 1, Math.floor((i / 7) * e.length))][0] + (side === "left" ? -30 : 30);
        const dx = (side === "left" ? -1 : 1) * (60 + rand(i + 3) * 120);
        const crack: Pt[] = [[x0, y0], [x0 + dx * 0.4, y0 + 20 + rand(i) * 30], [x0 + dx, y0 + 10 + rand(i + 1) * 50]];
        return <path key={i} d={wobblePath(crack, frame, seed + "c" + i, 1, false)} stroke="#BFE3FA" strokeOpacity={0.35} strokeWidth={2} fill="none" />;
      })}
      <path d={wobblePath(e, frame, seed + "o", 1.6, false)} stroke="#CFEAFB" strokeOpacity={0.7} strokeWidth={3} fill="none" />
    </g>
  );
};

/** Warm lantern: the light source of base camp. */
export const Lantern: React.FC<{ x: number; y: number; on?: number }> = ({ x, y, on = 1 }) => {
  const frame = useCurrentFrame();
  const fl = on * (0.9 + Math.sin(frame * 0.7) * 0.04 + Math.sin(frame * 1.9) * 0.04);
  return (
    <g>
      <defs>
        <radialGradient id="lanternGlow">
          <stop offset="0%" stopColor="rgba(255,214,140,0.75)" />
          <stop offset="30%" stopColor="rgba(255,180,90,0.25)" />
          <stop offset="100%" stopColor="rgba(255,170,80,0)" />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y - 26} r={460 * fl} fill="url(#lanternGlow)" />
      <ellipse cx={x} cy={y + 4} rx={260} ry={14} fill="rgba(255,200,120,0.3)" opacity={fl} />
      <rect x={x - 14} y={y - 44} width={28} height={40} rx={6} fill="#FFE7A8" opacity={0.5 + fl * 0.5} stroke={COLORS.outline} strokeWidth={2} />
      <path d={`M ${x - 12} ${y - 44} Q ${x} ${y - 66} ${x + 12} ${y - 44}`} stroke={COLORS.outline} strokeWidth={2.5} fill="none" />
      <rect x={x - 18} y={y - 6} width={36} height={8} rx={3} fill="#3A3F4D" />
    </g>
  );
};

/** A-frame tent, glowing warm from inside when `inner` > 0. */
export const Tent: React.FC<{ x: number; y: number; inner?: number; seed?: string }> = ({ x, y, inner = 0.6, seed = "tent" }) => {
  const frame = useCurrentFrame();
  const body: Pt[] = [[x - 170, y], [x - 10, y - 190], [x + 170, y]];
  const door: Pt[] = [[x - 50, y], [x - 10, y - 120], [x + 30, y]];
  return (
    <g>
      <path d={wobblePath(subdivide(body, 30), frame, seed, 1.3)} fill="#B4572F" stroke={COLORS.outline} strokeWidth={2} />
      <path d={wobblePath(subdivide([[x - 10, y - 190], [x + 170, y], [x + 60, y]], 30), frame, seed + "s", 1.3)} fill="#7C3A22" opacity={0.8} />
      <path d={wobblePath(subdivide(door, 25), frame, seed + "d", 1.2)} fill={`rgba(255,200,120,${0.25 + inner * 0.6})`} />
      <line x1={x - 10} y1={y - 190} x2={x - 10} y2={y - 215} stroke={COLORS.outline} strokeWidth={3} />
    </g>
  );
};

/** Dark storm clouds drifting across, lit on their edges by the moon behind. `cover` 0..1 slides them in. */
export const StormClouds: React.FC<{ cover: number; y?: number }> = ({ cover, y = 200 }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {new Array(6).fill(0).map((_, i) => {
        const cx = 2300 - cover * 1500 + i * 260 - frame * 0.4;
        const cy = y + (i % 2) * 70 + rand(i) * 40;
        const r = 140 + rand(i + 5) * 90;
        const blob: Pt[] = new Array(14).fill(0).map((__, k) => {
          const a = (k / 14) * Math.PI * 2;
          const rr = r * (0.75 + 0.25 * rand(i * 20 + k));
          return [cx + Math.cos(a) * rr * 1.5, cy + Math.sin(a) * rr * 0.55] as Pt;
        });
        return (
          <path key={i} d={wobblePath(blob, frame, "cl" + i, 4)} fill="#141A28" stroke="#5D6B86" strokeOpacity={0.5} strokeWidth={3} />
        );
      })}
    </g>
  );
};

/** Climbing knife: blade with a moving glint. */
export const Knife: React.FC<{ x: number; y: number; angle: number; scale?: number; glint?: number }> = ({ x, y, angle, scale = 1, glint = 0 }) => {
  const frame = useCurrentFrame();
  const blade: Pt[] = [[0, -18], [260, -10], [330, 6], [250, 18], [0, 18]];
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <defs>
        <linearGradient id="bladeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E8EDF5" />
          <stop offset="55%" stopColor="#9AA4B5" />
          <stop offset="100%" stopColor="#5B6476" />
        </linearGradient>
      </defs>
      <path d={wobblePath(subdivide(blade, 40), frame, "blade", 0.8)} fill="url(#bladeGrad)" stroke={COLORS.outline} strokeWidth={2} />
      <rect x={-200} y={-26} width={200} height={52} rx={18} fill="#232838" stroke={COLORS.outline} strokeWidth={2} />
      <rect x={-12} y={-34} width={20} height={68} rx={6} fill="#3A4152" />
      {glint > 0 && (
        <rect x={glint * 300 - 20} y={-18} width={18} height={36} fill="white" opacity={0.7 * Math.sin(glint * Math.PI)} transform="skewX(-25)" />
      )}
    </g>
  );
};
