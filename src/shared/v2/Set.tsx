import React from "react";
import { AbsoluteFill } from "remotion";
import { rand, subdivide } from "../wobble";

// World kit v2: clean geometry (no wobble), mid-key indigo night, quiet low-contrast props with LIGHT edge lines,
// muted snow (~80 % L) so the glowing figures are always the brightest thing. One warm practical light per scene.
type Pt = [number, number];
export const PAL = {
  skyTop: "#1A2238", skyMid: "#2B3352", skyLow: "#3B4668", skyHor: "#445276",
  farMtn: "#33446C", nearMtn: "#2A385A", mtnLit: "#3A4C78", mtnCap: "#7E8DB0",
  ground: "#232B45", groundDeep: "#1A2238", snow: "#C9D3E6", snowEdge: "#E3E8F3", snowShade: "#9FAACB",
  iceDark: "#2E4566", iceMid: "#3E5A80", iceLit: "#5F7EA6", iceEdge: "#8FA9CC", rock: "#2F3854", rockLit: "#3E4868",
  edge: "rgba(255,255,255,0.22)", warm: "#FFD9A0", rope: "#E8574A",
};
const path = (pts: Pt[], close = true) => "M " + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + (close ? " Z" : "");
const svg: React.CSSProperties = { position: "absolute", overflow: "visible" };
export const Layer: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1920} height={1080} style={{ ...svg, ...style }}>{children}</svg>
);

/** Sky gradient + sparse dim stars (screen-fixed). `day` 0..1 lifts it to a pale white mountain day. */
export const Sky2: React.FC<{ day?: number; t?: number }> = ({ day = 0, t = 0 }) => {
  const mix = (a: string, b: string) => {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * day).toString(16).padStart(2, "0")).join("");
  };
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mix(PAL.skyTop, "#9FB3CC")} 0%, ${mix(PAL.skyMid, "#BFCDDE")} 45%, ${mix(PAL.skyLow, "#D9E2EC")} 75%, ${mix(PAL.skyHor, "#E9EFF5")} 100%)` }}>
      {day < 0.6 && (
        <svg width={1920} height={1080} style={svg}>
          {new Array(60).fill(0).map((_, i) => (
            <circle key={i} cx={rand(i + 300) * 1920} cy={rand(i + 400) * 620} r={rand(i) > 0.9 ? 1.8 : 1.1} fill="#DDE6FF"
              opacity={(0.25 + 0.3 * (0.5 + 0.5 * Math.sin(t * (1 + rand(i) * 2) + i))) * (1 - day * 1.6)} />
          ))}
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** Small moon (or white sun) with a soft halo; world coordinates. */
export const Orb: React.FC<{ x: number; y: number; r?: number; sun?: boolean }> = ({ x, y, r = 34, sun }) => (
  <g>
    <defs>
      <radialGradient id={sun ? "sunHalo" : "moonHalo"}>
        <stop offset="0%" stopColor={sun ? "rgba(255,255,255,0.8)" : "rgba(225,232,255,0.35)"} />
        <stop offset="30%" stopColor={sun ? "rgba(255,255,255,0.25)" : "rgba(200,212,255,0.1)"} />
        <stop offset="100%" stopColor="rgba(200,212,255,0)" />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r * 7} fill={`url(#${sun ? "sunHalo" : "moonHalo"})`} />
    <circle cx={x} cy={y} r={r} fill={sun ? "#FFFFFF" : "#EEEADF"} />
    {!sun && <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.2} fill="rgba(120,110,90,0.12)" />}
  </g>
);

const ridge = (seed: number, base: number, minH: number, maxH: number, gap: number) => {
  const pts: Pt[] = [];
  const peaks: number[] = [];
  for (let x = -1200, i = 0; x <= 7200; x += gap, i++) {
    const peak = i % 2 === 0;
    const h = peak ? minH + rand(seed + i) * (maxH - minH) : minH * 0.3 + rand(seed + i) * minH * 0.3;
    if (peak) peaks.push(pts.length);
    pts.push([x + rand(seed * 3 + i) * gap * 0.3, base - h]);
  }
  return { pts, peaks };
};
const FAR = ridge(7, 860, 300, 480, 180);
const NEAR = ridge(19, 860, 140, 260, 140);
const RangeLayer: React.FC<{ r: typeof FAR; body: string; lit: string; cap: string; blur: number }> = ({ r, body, lit, cap, blur }) => (
  <g style={{ filter: `blur(${blur}px)` }}>
    <path d={path([[r.pts[0][0], 3000], ...r.pts, [r.pts[r.pts.length - 1][0], 3000]])} fill={body} />
    {r.peaks.map((pi) => {
      const pk = r.pts[pi];
      const nx = r.pts[pi + 1];
      const pv = r.pts[pi - 1];
      if (!nx || !pv) return null;
      const h = 860 - pk[1];
      const k = 0.24;
      const L: Pt = [pk[0] + (pv[0] - pk[0]) * k, pk[1] + (pv[1] - pk[1]) * k];
      const R: Pt = [pk[0] + (nx[0] - pk[0]) * k, pk[1] + (nx[1] - pk[1]) * k];
      return (
        <g key={pi}>
          <path d={path([pk, nx, [pk[0] + (nx[0] - pk[0]) * 0.2, 3000]])} fill={lit} />
          <path d={path([pk, L, [pk[0] - 8, pk[1] + h * 0.17], [pk[0] + 10, pk[1] + h * 0.2], R])} fill={cap} opacity={0.75} />
        </g>
      );
    })}
  </g>
);
/** Distant ranges: low contrast, softly blurred, scrolling with parallax. dy pushes them down (we are high up). */
export const Range2: React.FC<{ scroll?: number; dy?: number; day?: number }> = ({ scroll = 0, dy = 0, day = 0 }) => (
  <svg width={1920} height={1080} style={{ ...svg, filter: day > 0 ? `brightness(${1 + day}) saturate(${1 - day * 0.4})` : undefined }}>
    <g transform={`translate(${-scroll * 0.15} ${dy})`}><RangeLayer r={FAR} body={PAL.farMtn} lit="#3D5080" cap={PAL.mtnCap} blur={3} /></g>
    <g transform={`translate(${-scroll * 0.4} ${dy})`}><RangeLayer r={NEAR} body={PAL.nearMtn} lit={PAL.mtnLit} cap="#8C9AC0" blur={1.5} /></g>
  </svg>
);

/** Snow ground: `top` surface line; muted snow band with a light top edge; dark body far below the frame. */
export const Ground2: React.FC<{ top: Pt[]; band?: number }> = ({ top, band = 22 }) => {
  const line = subdivide(top, 60, false);
  const body: Pt[] = [...line, [line[line.length - 1][0], 3200], [line[0][0], 3200]];
  const bandPoly: Pt[] = [...line, ...line.slice().reverse().map(([x, y]) => [x, y + band] as Pt)];
  return (
    <g>
      <defs>
        <linearGradient id="g2body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={PAL.ground} />
          <stop offset="40%" stopColor={PAL.groundDeep} />
        </linearGradient>
      </defs>
      <path d={path(body)} fill="url(#g2body)" />
      <path d={path(bandPoly)} fill={PAL.snow} />
      <path d={path(line.map(([x, y]) => [x, y + band * 0.7] as Pt).concat(line.slice().reverse().map(([x, y]) => [x, y + band] as Pt)))} fill={PAL.snowShade} opacity={0.6} />
      <path d={path(line, false)} stroke={PAL.snowEdge} strokeWidth={2} fill="none" />
    </g>
  );
};
export const yOn = (pts: Pt[], x: number) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    if (x >= x0 && x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return pts[x < pts[0][0] ? 0 : pts.length - 1][1];
};

const Drift: React.FC<{ x: number; y: number; w: number; h?: number }> = ({ x, y, w, h = 14 }) => (
  <path d={`M ${x - w / 2} ${y + 4} Q ${x - w / 4} ${y - h} ${x} ${y - h * 0.8} Q ${x + w / 4} ${y - h * 1.1} ${x + w / 2} ${y + 4} Z`} fill={PAL.snow} />
);

/** Ice tower with a snow cap and light edges, standing flush on (x, y). */
export const Serac2: React.FC<{ x: number; y: number; w: number; h: number; seed: number; dim?: number }> = ({ x, y, w, h, seed, dim = 1 }) => {
  const lean = (rand(seed) - 0.5) * w * 0.2;
  const top = y - h;
  const body: Pt[] = [[x - w / 2, y + 4], [x - w * 0.44 + lean * 0.5, y - h * 0.55], [x - w * 0.36 + lean, top + 14], [x + w * 0.34 + lean, top + 8], [x + w * 0.46 + lean * 0.5, y - h * 0.5], [x + w / 2, y + 4]];
  const lit: Pt[] = [[x + lean, top + 10], [x + w * 0.34 + lean, top + 8], [x + w * 0.46 + lean * 0.5, y - h * 0.5], [x + w / 2, y + 4], [x + w * 0.05, y + 4]];
  return (
    <g opacity={dim}>
      <path d={path(body)} fill={PAL.iceDark} />
      <path d={path(lit)} fill={PAL.iceMid} />
      {[0.3, 0.55].map((k, i) => (
        <path key={i} d={`M ${x - w * 0.4 + lean * k} ${y - h * k} Q ${x} ${y - h * k + 8} ${x + w * 0.42 + lean * k} ${y - h * k - 4}`} stroke={PAL.iceEdge} strokeOpacity={0.25} strokeWidth={1.5} fill="none" />
      ))}
      <path d={path([body[2], body[3]], false)} stroke={PAL.iceEdge} strokeWidth={2} />
      <path d={path([body[3], body[4], body[5]], false)} stroke={PAL.edge} strokeWidth={2} fill="none" />
      <path d={`M ${x - w * 0.4 + lean} ${top + 18} Q ${x - w * 0.2 + lean} ${top - 8} ${x + lean} ${top + 4} Q ${x + w * 0.2 + lean} ${top - 6} ${x + w * 0.38 + lean} ${top + 12} L ${x + w * 0.36 + lean} ${top + 26} Q ${x} ${top + 32} ${x - w * 0.38 + lean} ${top + 28} Z`} fill={PAL.snow} />
      <Drift x={x} y={y} w={w * 1.3} h={16} />
    </g>
  );
};
export const Block2: React.FC<{ x: number; y: number; s: number; seed: number }> = ({ x, y, s, seed }) => {
  const w = 96 * s;
  const h = 60 * s * (0.8 + rand(seed) * 0.4);
  const t = (rand(seed + 3) - 0.5) * 8 * s;
  const f: Pt[] = [[x - w / 2, y + 4], [x - w / 2 + 4, y - h + t], [x + w * 0.3, y - h - t], [x + w / 2, y - h * 0.5], [x + w / 2 - 3, y + 4]];
  return (
    <g>
      <path d={path(f)} fill={PAL.iceDark} />
      <path d={path([f[2], f[3], f[4], [x + w * 0.1, y + 4]])} fill={PAL.iceMid} />
      <path d={path([f[1], f[2], f[3]], false)} stroke={PAL.iceEdge} strokeWidth={2} fill="none" />
      <path d={`M ${f[1][0] - 3} ${f[1][1] + 2} Q ${x} ${f[1][1] - 12 * s} ${f[2][0] + 4} ${f[2][1] + 2} L ${f[2][0]} ${f[2][1] + 10} Q ${x} ${f[1][1] + 4} ${f[1][0]} ${f[1][1] + 10} Z`} fill={PAL.snow} />
      <Drift x={x} y={y} w={w * 1.25} h={12 * s} />
    </g>
  );
};
export const Rock2: React.FC<{ x: number; y: number; s: number; seed: number }> = ({ x, y, s, seed }) => {
  const w = 110 * s;
  const h = 66 * s * (0.8 + rand(seed) * 0.4);
  const p: Pt[] = [[x - w / 2, y + 4], [x - w * 0.42, y - h * 0.6], [x - w * 0.1, y - h], [x + w * 0.3, y - h * 0.85], [x + w / 2, y - h * 0.3], [x + w / 2, y + 4]];
  return (
    <g>
      <path d={path(p)} fill={PAL.rock} />
      <path d={path([p[2], p[3], p[4], p[5], [x + w * 0.05, y + 4]])} fill={PAL.rockLit} />
      <path d={path([p[1], p[2], p[3], p[4]], false)} stroke={PAL.edge} strokeWidth={2} fill="none" />
      <path d={`M ${p[1][0] + 4} ${p[1][1] + 4} Q ${p[2][0]} ${p[2][1] - 6} ${p[3][0] - 4} ${p[3][1] + 4} Q ${x} ${y - h * 0.72} ${p[1][0] + 4} ${p[1][1] + 4} Z`} fill={PAL.snow} />
      <Drift x={x} y={y} w={w * 1.2} h={10 * s} />
    </g>
  );
};
export const Cluster2: React.FC<{ x: number; y: number; s: number; seed: number }> = ({ x, y, s, seed }) => (
  <g>
    {[-1, 0, 1].map((k, i) => {
      const cx = x + k * 24 * s;
      const hh = (50 + rand(seed + i) * 40) * s * (i === 1 ? 1.4 : 1);
      const ww = 13 * s;
      return (
        <g key={i} transform={`rotate(${k * 12} ${cx} ${y})`}>
          <path d={path([[cx - ww, y + 2], [cx - ww * 0.7, y - hh * 0.7], [cx, y - hh], [cx + ww * 0.7, y - hh * 0.65], [cx + ww, y + 2]])} fill={i === 1 ? PAL.iceMid : PAL.iceDark} />
          <path d={`M ${cx} ${y - hh} L ${cx + ww * 0.7} ${y - hh * 0.65}`} stroke={PAL.iceEdge} strokeWidth={2} />
        </g>
      );
    })}
    <Drift x={x} y={y} w={100 * s} h={12 * s} />
  </g>
);
/** Icicles hanging DOWN from a solid edge at y. */
export const Icicles2: React.FC<{ x1: number; x2: number; y: number; len: number; seed: number; t?: number }> = ({ x1, x2, y, len, seed, t = 0 }) => {
  const n = Math.max(2, Math.round((x2 - x1) / 30));
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const cx = x1 + ((i + 0.5) / n) * (x2 - x1);
        const l = len * (0.3 + rand(seed * 3 + i) * 0.8);
        const w = 6 + rand(seed + i * 5) * 6;
        return (
          <g key={i}>
            <path d={path([[cx - w, y - 3], [cx, y + l], [cx + w, y - 3]])} fill={PAL.iceLit} opacity={0.9} />
            <path d={`M ${cx - w * 0.3} ${y} L ${cx - 1} ${y + l * 0.8}`} stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1.5} />
            <circle cx={cx} cy={y + l} r={2} fill="#FFFFFF" opacity={Math.max(0, Math.sin(t * 2 + i * 1.9 + seed)) ** 8} />
          </g>
        );
      })}
    </g>
  );
};
/** Icicles growing SIDEWAYS out of a wall face (edge top->bottom). side "left" = wall on the left. */
export const WallIcicles2: React.FC<{ edge: Pt[]; side: "left" | "right"; seed: number; len?: number }> = ({ edge, side, seed, len = 60 }) => {
  const e = subdivide(edge, 52, false);
  const dir = side === "left" ? 1 : -1;
  return (
    <g>
      {e.slice(1, -1).map(([x, y], i) => {
        if (rand(seed + i) < 0.4) return null;
        const l = len * (0.4 + rand(seed * 7 + i) * 0.7);
        const w = 7 + rand(seed + i * 3) * 5;
        return <path key={i} d={path([[x - dir * 4, y - w], [x + dir * l, y + l * 0.3], [x - dir * 4, y + w]])} fill={PAL.iceLit} opacity={0.9} />;
      })}
    </g>
  );
};
/** A wall of glacier ice; `edge` is the face (top->bottom), filled toward `side`. */
export const IceWall2: React.FC<{ edge: Pt[]; side: "left" | "right"; glow?: number }> = ({ edge, side, glow = 0.5 }) => {
  const e = subdivide(edge, 60, false);
  const far = side === "left" ? -3000 : 4900;
  const id = `iw${side}${Math.round(edge[0][0])}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1={side === "left" ? 1 : 0} y1="0" x2={side === "left" ? 0 : 1} y2="0">
          <stop offset="0%" stopColor={PAL.iceLit} stopOpacity={0.6 + glow * 0.3} />
          <stop offset="8%" stopColor={PAL.iceMid} />
          <stop offset="60%" stopColor={PAL.iceDark} />
        </linearGradient>
      </defs>
      <path d={path([...e, [far, e[e.length - 1][1]], [far, e[0][1]]])} fill={`url(#${id})`} />
      <path d={path(e, false)} stroke={PAL.iceEdge} strokeWidth={3} fill="none" />
    </g>
  );
};
/** Ice roof filling everything above `edge`, icicles hanging from it. */
export const Ceiling2: React.FC<{ edge: Pt[]; seed: number; len?: number; t?: number }> = ({ edge, seed, len = 70, t = 0 }) => {
  const e = subdivide(edge, 50, false);
  return (
    <g>
      <path d={path([[e[0][0], -2000], ...e, [e[e.length - 1][0], -2000]])} fill={PAL.iceDark} />
      {e.slice(0, -1).map((a, i) => <Icicles2 key={i} x1={a[0]} x2={e[i + 1][0]} y={(a[1] + e[i + 1][1]) / 2} len={len} seed={seed * 31 + i} t={t} />)}
      <path d={path(e, false)} stroke={PAL.iceEdge} strokeWidth={3} fill="none" />
    </g>
  );
};
/** A soft pool of light on surfaces near a source. */
export const Pool: React.FC<{ x: number; y: number; rx: number; ry: number; color?: string; o?: number }> = ({ x, y, rx, ry, color = "255,217,160", o = 0.35 }) => (
  <g>
    <defs>
      <radialGradient id={`pool${Math.round(x)}${Math.round(y)}`}>
        <stop offset="0%" stopColor={`rgba(${color},${o})`} />
        <stop offset="100%" stopColor={`rgba(${color},0)`} />
      </radialGradient>
    </defs>
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#pool${Math.round(x)}${Math.round(y)})`} />
  </g>
);
export const Rope2: React.FC<{ pts: Pt[]; sag?: number; w?: number }> = ({ pts, sag = 20, w = 6 }) => {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    d += ` Q ${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag} ${x1} ${y1}`;
  }
  return (
    <g>
      <path d={d} stroke={PAL.rope} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#FF8C7F" strokeWidth={Math.max(1, w * 0.25)} fill="none" strokeLinecap="round" opacity={0.5} transform="translate(-1 -1)" />
    </g>
  );
};
export const Tent2: React.FC<{ x: number; y: number; glow?: number }> = ({ x, y, glow = 0.6 }) => (
  <g>
    <path d={path([[x - 170, y + 2], [x - 10, y - 190], [x + 170, y + 2]])} fill="#A9583A" />
    <path d={path([[x - 10, y - 190], [x + 170, y + 2], [x + 60, y + 2]])} fill="#7E3F2A" />
    <path d={path([[x - 50, y + 2], [x - 10, y - 120], [x + 30, y + 2]])} fill={`rgba(255,205,140,${0.3 + glow * 0.6})`} />
    <path d={path([[x - 170, y + 2], [x - 10, y - 190], [x + 170, y + 2]], false)} stroke={PAL.edge} strokeWidth={2} fill="none" />
  </g>
);
export const Lantern2: React.FC<{ x: number; y: number; on?: number }> = ({ x, y, on = 1 }) => (
  <g>
    <Pool x={x} y={y - 40} rx={520 * on} ry={420 * on} o={0.28} />
    <Pool x={x} y={y + 4} rx={300} ry={26} o={0.45 * on} />
    <rect x={x - 13} y={y - 42} width={26} height={38} rx={6} fill="#FFE7A8" />
    <path d={`M ${x - 11} ${y - 42} Q ${x} ${y - 62} ${x + 11} ${y - 42}`} stroke="#8A8F9C" strokeWidth={2.5} fill="none" />
    <rect x={x - 17} y={y - 6} width={34} height={8} rx={3} fill="#3A3F4D" />
  </g>
);
/** Sparse slow snow, only where it means something. */
export const Snow2: React.FC<{ t: number; count?: number; wind?: number; day?: number }> = ({ t, count = 40, wind = 0.3, day = 0 }) => (
  <svg width={1920} height={1080} style={svg}>
    {new Array(count).fill(0).map((_, i) => {
      const depth = 0.3 + rand(i) * 0.7;
      const y = ((rand(i + 100) * 1200 + t * 40 * (0.6 + depth)) % 1200) - 60;
      const x = ((((rand(i + 200) * 2200 + Math.sin(t + i) * 12 - t * 60 * wind * depth) % 2200) + 2200) % 2200) - 140;
      return <circle key={i} cx={x} cy={y} r={1.2 + depth * 2.2} fill={day > 0.5 ? "#FFFFFF" : "#E8EEFF"} opacity={(0.25 + depth * 0.45) * (1 - day * 0.5)} />;
    })}
  </svg>
);
