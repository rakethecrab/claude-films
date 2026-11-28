import React from "react";
import { useCurrentFrame } from "remotion";
import { COLORS } from "./theme";
import { rand, subdivide, wobblePath } from "./wobble";

// Ice set dressing. Every standing sprite sits FLUSH on the floor line `y`: its base is buried in a soft snow drift
// (SnowSkirt), so nothing ever looks like it floats. Two-tone (moonlit face + shade face), thin wobbly outline,
// snow caps. Icicles always grow from something solid: hanging from a ceiling/lip, or sideways out of a wall.
type Pt = [number, number];
const ICE_LIT = "#C7E6F7";
const ICE_MID = "#7FB0D3";
const ICE_DARK = "#3A6589";
const ICE_DEEP = "#18334D";
const SNOW = COLORS.snow;
const SNOW_SHADE = "#B8C7DE";

/** A soft drift of snow at the foot of an object, sitting on the floor line. */
export const SnowSkirt: React.FC<{ x: number; y: number; w: number; h?: number; seed: number }> = ({ x, y, w, h = 18, seed }) => {
  const frame = useCurrentFrame();
  const pts: Pt[] = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const bump = Math.sin(u * Math.PI) * h * (0.75 + rand(seed + i) * 0.4);
    pts.push([x - w / 2 + u * w, y + 3 - bump]);
  }
  pts.push([x + w / 2, y + 8], [x - w / 2, y + 8]);
  return (
    <g>
      <path d={wobblePath(pts, frame, "sk" + seed, 0.8)} fill={SNOW} />
      <path d={wobblePath(pts.slice(0, 11).map(([px, py]) => [px, py + h * 0.45] as Pt).concat([[x + w / 2, y + 8], [x - w / 2, y + 8]]), frame, "sks" + seed, 0.8)} fill={SNOW_SHADE} opacity={0.5} />
    </g>
  );
};

/** Snow-capped ice tower (serac) standing on the floor at (x, y). Layered bands, lit right face. */
export const Serac: React.FC<{ x: number; y: number; w: number; h: number; seed: number; dim?: number }> = ({ x, y, w, h, seed, dim = 1 }) => {
  const frame = useCurrentFrame();
  const lean = (rand(seed) - 0.5) * w * 0.25;
  const topY = y - h;
  const L: Pt[] = [[x - w / 2, y + 6], [x - w * 0.46 + lean * 0.4, y - h * 0.5], [x - w * 0.38 + lean, topY + h * 0.08]];
  const R: Pt[] = [[x + w * 0.36 + lean, topY + h * 0.12], [x + w * 0.47 + lean * 0.4, y - h * 0.45], [x + w / 2, y + 6]];
  const body: Pt[] = [...L, [x + lean * 0.9 - w * 0.05, topY], ...R];
  const lit: Pt[] = [[x + lean * 0.9 - w * 0.05, topY], ...R, [x + w * 0.05, y + 6]];
  const cap: Pt[] = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    cap.push([x - w * 0.46 + lean + u * w * 0.92, topY + h * 0.06 - Math.sin(u * Math.PI) * h * 0.1]);
  }
  const capUnder: Pt[] = cap.slice().reverse().map(([px, py], i) => [px, py + 12 + (i % 2) * 10 + rand(seed + i) * 8] as Pt);
  return (
    <g style={{ filter: `brightness(${dim})` }}>
      <path d={wobblePath(subdivide(body, 30), frame, "sb" + seed, 1.1)} fill={ICE_DARK} stroke={COLORS.outline} strokeWidth={2} />
      <path d={wobblePath(subdivide(lit, 30), frame, "sl" + seed, 1.1)} fill={ICE_MID} opacity={0.9} />
      {[0.3, 0.52, 0.72].map((k, i) => {
        const yy = y - h * k;
        return <path key={i} d={wobblePath([[x - w * 0.44 + lean * k, yy], [x, yy + 6], [x + w * 0.44 + lean * k, yy - 4]], frame, `st${seed}${i}`, 0.8, false)} stroke={ICE_LIT} strokeOpacity={0.4} strokeWidth={3} fill="none" />;
      })}
      <path d={wobblePath([...cap, ...capUnder], frame, "sc" + seed, 0.8)} fill={SNOW} stroke={COLORS.outline} strokeOpacity={0.4} strokeWidth={1.5} />
      <SnowSkirt x={x} y={y} w={w * 1.35} h={22} seed={seed + 500} />
    </g>
  );
};

/** Rounded hump of ice with a snow blanket. */
export const IceMound: React.FC<{ x: number; y: number; w: number; h: number; seed: number }> = ({ x, y, w, h, seed }) => {
  const frame = useCurrentFrame();
  const pts: Pt[] = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    pts.push([x - w / 2 + u * w, y + 4 - Math.sin(u * Math.PI) ** 0.8 * h * (0.9 + rand(seed + i) * 0.15)]);
  }
  const blanket = pts.slice(2, 11).map(([px, py]) => [px, py] as Pt).concat(pts.slice(2, 11).reverse().map(([px, py], i) => [px, py + 14 + (i % 3) * 5] as Pt));
  return (
    <g>
      <path d={wobblePath(pts, frame, "im" + seed, 1)} fill={ICE_DARK} stroke={COLORS.outline} strokeWidth={2} />
      <path d={wobblePath(pts.slice(6).concat([[x + w * 0.05, y + 4]]), frame, "iml" + seed, 1)} fill={ICE_MID} opacity={0.8} />
      <path d={wobblePath(blanket, frame, "imb" + seed, 0.8)} fill={SNOW} />
      <SnowSkirt x={x} y={y} w={w * 1.15} h={14} seed={seed + 600} />
    </g>
  );
};

/** A little cluster of ice crystals poking out of a snow drift. */
export const IceCluster: React.FC<{ x: number; y: number; s: number; seed: number }> = ({ x, y, s, seed }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {[-1, 0, 1, 0.5].map((k, i) => {
        const cx = x + k * 26 * s;
        const hh = (50 + rand(seed + i) * 50) * s * (i === 1 ? 1.4 : 1);
        const ww = (12 + rand(seed + i * 3) * 8) * s;
        const tilt = k * 10;
        const crystal: Pt[] = [[cx - ww, y + 2], [cx - ww * 0.8, y - hh * 0.75], [cx, y - hh], [cx + ww * 0.8, y - hh * 0.7], [cx + ww, y + 2]];
        return (
          <g key={i} transform={`rotate(${tilt} ${cx} ${y})`}>
            <path d={wobblePath(crystal, frame, `ck${seed}${i}`, 0.6)} fill={i % 2 ? ICE_MID : ICE_DARK} stroke={ICE_LIT} strokeOpacity={0.6} strokeWidth={1.5} />
            <path d={`M ${cx} ${y - hh} L ${cx + ww * 0.3} ${y - 4}`} stroke={ICE_LIT} strokeOpacity={0.5} strokeWidth={2} />
          </g>
        );
      })}
      <SnowSkirt x={x} y={y} w={110 * s} h={16 * s} seed={seed + 700} />
    </g>
  );
};

/** Chunky ice block with a snow slab on top, bedded into the snow. */
export const IceBlock: React.FC<{ x: number; y: number; s: number; seed: number }> = ({ x, y, s, seed }) => {
  const frame = useCurrentFrame();
  const w = 96 * s;
  const h = 64 * s * (0.8 + rand(seed) * 0.4);
  const t = (rand(seed + 3) - 0.5) * 10 * s;
  const front: Pt[] = [[x - w / 2, y + 4], [x - w / 2 + 4, y - h + t], [x + w * 0.32, y - h - t], [x + w / 2, y - h * 0.55], [x + w / 2 - 3, y + 4]];
  const lit: Pt[] = [front[2], front[3], front[4], [x + w * 0.12, y + 4]];
  const slab: Pt[] = [[front[1][0] - 4, front[1][1] + 2], [front[1][0] + w * 0.2, front[1][1] - 12 * s], [front[2][0] + 6, front[2][1] - 4], [front[2][0], front[2][1] + 12], [front[1][0], front[1][1] + 12]];
  return (
    <g>
      <path d={wobblePath(subdivide(front, 22), frame, "ib" + seed, 1)} fill={ICE_DARK} stroke={COLORS.outline} strokeWidth={2} />
      <path d={wobblePath(subdivide(lit, 22), frame, "ibl" + seed, 1)} fill={ICE_MID} opacity={0.85} />
      <path d={wobblePath(slab, frame, "ibs" + seed, 0.7)} fill={SNOW} />
      <SnowSkirt x={x} y={y} w={w * 1.3} h={16 * s} seed={seed + 800} />
    </g>
  );
};

/** Grey rock with a snow cap, bedded into the snow. */
export const Rock: React.FC<{ x: number; y: number; s: number; seed: number }> = ({ x, y, s, seed }) => {
  const frame = useCurrentFrame();
  const w = 110 * s;
  const h = 70 * s * (0.8 + rand(seed) * 0.4);
  const pts: Pt[] = [[x - w / 2, y + 4], [x - w * 0.42, y - h * 0.6], [x - w * 0.1, y - h], [x + w * 0.3, y - h * 0.85], [x + w / 2, y - h * 0.3], [x + w / 2, y + 4]];
  const cap: Pt[] = [pts[1], pts[2], pts[3], [pts[3][0] - 10, pts[3][1] + 14], [x - w * 0.1, y - h * 0.78], [pts[1][0] + 8, pts[1][1] + 10]];
  return (
    <g>
      <path d={wobblePath(subdivide(pts, 22), frame, "rk" + seed, 1.1)} fill="#2C3343" stroke={COLORS.outline} strokeWidth={2} />
      <path d={wobblePath(subdivide([pts[2], pts[3], pts[4], pts[5], [x + w * 0.05, y + 4]], 22), frame, "rkl" + seed, 1.1)} fill="#434C60" />
      <path d={wobblePath(cap, frame, "rkc" + seed, 0.7)} fill={SNOW} />
      <SnowSkirt x={x} y={y} w={w * 1.25} h={14 * s} seed={seed + 900} />
    </g>
  );
};

/** Icicles hanging DOWN from a solid edge at height y (a ceiling, ledge underside or overhang lip). */
export const Icicles: React.FC<{ x1: number; x2: number; y: number; len: number; seed: number; density?: number }> = ({ x1, x2, y, len, seed, density = 1 }) => {
  const frame = useCurrentFrame();
  const n = Math.max(2, Math.round(((x2 - x1) / 30) * density));
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const cx = x1 + ((i + 0.5) / n) * (x2 - x1) + (rand(seed + i) - 0.5) * 10;
        const l = len * (0.3 + rand(seed * 3 + i) * 0.8);
        const w = 6 + rand(seed + i * 5) * 7;
        const tri: Pt[] = [[cx - w, y - 4], [cx - w * 0.4, y + l * 0.5], [cx, y + l], [cx + w * 0.4, y + l * 0.5], [cx + w, y - 4]];
        const glint = Math.max(0, Math.sin(frame * 0.07 + i * 1.9 + seed)) ** 8;
        return (
          <g key={i}>
            <path d={wobblePath(tri, frame, `ic${seed}-${i}`, 0.4)} fill={ICE_MID} opacity={0.92} />
            <path d={`M ${cx - w * 0.35} ${y} L ${cx - 1} ${y + l * 0.85}`} stroke="white" strokeOpacity={0.45} strokeWidth={2} />
            <circle cx={cx} cy={y + l} r={2.2} fill="white" opacity={glint} />
          </g>
        );
      })}
    </g>
  );
};

/** Icicles growing SIDEWAYS out of a vertical wall. `edge` is the wall face (top to bottom); `side` = which side the
 *  wall is on ("left" wall -> icicles point right). They droop slightly, like real wall ice. */
export const WallIcicles: React.FC<{ edge: Pt[]; side: "left" | "right"; seed: number; len?: number; every?: number }> = ({ edge, side, seed, len = 60, every = 46 }) => {
  const frame = useCurrentFrame();
  const e = subdivide(edge, every, false);
  const dir = side === "left" ? 1 : -1;
  return (
    <g>
      {e.slice(1, -1).map(([x, y], i) => {
        if (rand(seed + i) < 0.35) return null;
        const l = len * (0.4 + rand(seed * 7 + i) * 0.8);
        const w = 7 + rand(seed + i * 3) * 6;
        const tip: Pt = [x + dir * l, y + l * 0.35];
        const tri: Pt[] = [[x - dir * 4, y - w], [tip[0] - dir * l * 0.4, y + l * 0.1], tip, [x - dir * 4, y + w]];
        return (
          <g key={i}>
            <path d={wobblePath(tri, frame, `wi${seed}-${i}`, 0.4)} fill={ICE_MID} opacity={0.95} />
            <path d={`M ${x} ${y - w * 0.3} L ${tip[0] - dir * 4} ${tip[1] - 2}`} stroke="white" strokeOpacity={0.4} strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};

/** An ice ceiling (roof) filling everything above `edge` (left to right), with icicles hanging from it. */
export const IceCeiling: React.FC<{ edge: Pt[]; seed: number; icicles?: number }> = ({ edge, seed, icicles = 60 }) => {
  const frame = useCurrentFrame();
  const e = subdivide(edge, 40, false);
  const poly: Pt[] = [[e[0][0], -900], ...e, [e[e.length - 1][0], -900]];
  return (
    <g>
      <defs>
        <linearGradient id={`ceil${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ICE_DEEP} />
          <stop offset="100%" stopColor={ICE_DARK} />
        </linearGradient>
      </defs>
      <path d={wobblePath(poly, frame, "ce" + seed, 1.4)} fill={`url(#ceil${seed})`} />
      {e.slice(0, -1).map((a, i) => {
        const b = e[i + 1];
        return <Icicles key={i} x1={a[0]} x2={b[0]} y={(a[1] + b[1]) / 2} len={icicles} seed={seed * 31 + i} density={1.1} />;
      })}
      <path d={wobblePath(e, frame, "ceo" + seed, 1.4, false)} stroke={ICE_LIT} strokeOpacity={0.7} strokeWidth={5} fill="none" />
    </g>
  );
};

/** Little shards of ice half-buried in the snow along a floor line. */
export const IceShards: React.FC<{ x1: number; x2: number; y: number; seed: number; count?: number }> = ({ x1, x2, y, seed, count = 10 }) => (
  <g>
    {new Array(count).fill(0).map((_, i) => {
      const cx = x1 + rand(seed + i) * (x2 - x1);
      const s = 5 + rand(seed + i * 3) * 9;
      return <polygon key={i} points={`${cx - s},${y + 3} ${cx - s * 0.2},${y - s * 1.1} ${cx + s * 0.6},${y - s * 0.4} ${cx + s},${y + 3}`} fill={i % 2 ? ICE_MID : ICE_LIT} opacity={0.85} />;
    })}
  </g>
);

/** Thin blue cracks in a snow/ice surface. */
export const Cracks: React.FC<{ x: number; y: number; len: number; seed: number }> = ({ x, y, len, seed }) => {
  const frame = useCurrentFrame();
  const pts: Pt[] = [];
  for (let i = 0; i <= 5; i++) pts.push([x + (i / 5) * len, y + 6 + (rand(seed + i) - 0.5) * 8]);
  return <path d={wobblePath(pts, frame, "cr" + seed, 0.8, false)} stroke={ICE_DARK} strokeWidth={3} fill="none" strokeLinecap="round" />;
};

export const ICE = { lit: ICE_LIT, mid: ICE_MID, dark: ICE_DARK, deep: ICE_DEEP };
