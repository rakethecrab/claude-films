import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { CamLayer } from "../../shared/Camera";
import { basePose, CAST, Figure, Pose, skeleton, worldPoint } from "../../shared/v2/Figure";
import { Layer, PAL, Rock2, Block2, Sky2 } from "../../shared/v2/Set";
import { rand } from "../../shared/wobble";
import type { SetId } from "./timeline";
import { tempAt } from "./timeline";

// UNDER THE ICE v4 (full-screen). The phone shows the world 1:1 around the camera point: at zoom 1 a shot sees
// world x cam±540, y cam±960, so every set is drawn TALL (y about -1000..2000). Reference study 2 rules used here:
// big readable faces (close-ups), expression presets, idle life (look darts, small sway), every narrated action
// happens on screen, chapter colour keys (warm backstory, cold ordeal, red arrest, night rescue, clinic, gold
// payoff; the overlay lives in FullFilm, the sets carry matching light), always-on particles in 2 depths, and a
// blurred foreground layer for depth.
type Pt = [number, number];
export type SetProps = { act: string; t: number; abs: number; dur: number };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = (t: number, a: number, b: number, from: number, to: number) =>
  interpolate(t, [a, b], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });
export const snap = (t: number, at: number, from: number, to: number, len = 0.15) =>
  interpolate(t, [at, at + len], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
const blink = (abs: number, seed: number) => {
  const period = 150 + Math.floor(rand(seed) * 120);
  const ph = (abs + seed * 37) % period;
  return ph < 8 ? [0.5, 0.15, 0.1, 0.1, 0.1, 0.15, 0.5, 0.8][ph] : 1;
};
const SEED: Record<string, number> = { pip: 3, ski1: 11, ski2: 17, rescuer: 23, doc: 29 };
/** A character pose with idle life: blinks, a look that darts every ~1 s, a 1-3 px sway (moves, never pulses).
 *  `still: true` (unconscious) switches the idle life off. */
export const fig = (who: keyof typeof CAST, abs: number, p: Partial<Pose> & { still?: boolean }): Partial<Pose> => {
  const sd = SEED[who] ?? 5;
  const { still, ...pose } = p;
  if (still) return { ...basePose, who, t: abs, ...pose };
  const step = Math.floor((abs + sd * 13) / (55 + (sd % 4) * 12));
  const dart = (rand(step * 7 + sd) - 0.5) * 0.5;
  const sway = Math.sin(abs / 60 * 0.9 + sd) * 2.2;
  return { ...basePose, who, t: abs, ...pose, x: (pose.x ?? 0) + sway, look: (pose.look ?? 0) + dart, headTilt: (pose.headTilt ?? 0) + Math.sin(abs / 60 * 0.7 + sd * 2) * 1.5,
    eyeOpen: (pose.eyeOpen ?? 1) * blink(abs, sd) };
};
const Fixed: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CamLayer depth={0}><div style={{ position: "absolute", left: -400, right: -400, top: -600, bottom: -600 }}>{children}</div></CamLayer>
);
const W: React.FC<{ children: React.ReactNode; depth?: number; blur?: number }> = ({ children, depth = 1, blur }) => (
  <CamLayer depth={depth}><Layer style={blur ? { filter: `blur(${blur}px)` } : undefined}>{children}</Layer></CamLayer>
);
const path = (pts: Pt[], close = true) => "M " + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + (close ? " Z" : "");

/** Always-on particles (snow, silt, dust, streaks) in world space; big enough to read on a phone. */
const Particles: React.FC<{ t: number; n: number; x0: number; x1: number; y0: number; y1: number; kind: "snow" | "silt" | "dust" | "streak"; size?: number; seed?: number; o?: number; wind?: number }> =
  ({ t, n, x0, x1, y0, y1, kind, size = 6, seed = 1, o = 0.7, wind = 0 }) => {
    const H = y1 - y0, Wd = x1 - x0;
    return (
      <g opacity={o}>
        {new Array(n).fill(0).map((_, i) => {
          const sp = 0.5 + rand(i + seed * 31);
          const r = size * (0.5 + rand(i + seed * 17));
          if (kind === "streak") {
            const x = x0 + (((rand(i + seed) * Wd - t * 900 * sp) % Wd) + Wd) % Wd;
            const y = y0 + rand(i + seed * 3) * H;
            return <line key={i} x1={x} y1={y} x2={x + 60 * sp} y2={y - 8} stroke="#E8EEF8" strokeWidth={r * 0.5} strokeLinecap="round" opacity={0.5} />;
          }
          const fall = kind === "snow" ? 70 : kind === "silt" ? -14 : 8;
          const y = y0 + (((rand(i + seed * 3) * H + t * fall * sp) % H) + H) % H;
          const x = x0 + (((rand(i + seed) * Wd + t * wind * sp + Math.sin(t * (0.6 + sp) + i) * 14) % Wd) + Wd) % Wd;
          const col = kind === "snow" ? "#F2F5FA" : kind === "silt" ? "#BFD6F0" : "#FFE3B0";
          return <circle key={i} cx={x} cy={y} r={r} fill={col} opacity={kind === "dust" ? 0.35 + 0.3 * Math.sin(t * 2 + i) : 0.85} />;
        })}
      </g>
    );
  };

// ================================================================ shared props
const Skis: React.FC<{ x: number; y: number; rot?: number; len?: number }> = ({ x, y, rot = 0, len = 250 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {[0, 8].map((o, i) => (
      <path key={i} d={`M ${-len * 0.45} ${-2 + o * 0.3} L ${len * 0.48} ${-2 + o * 0.3} Q ${len * 0.56} ${-4} ${len * 0.58} ${-20}`} stroke={i ? "#B8482F" : "#D9573A"} strokeWidth={9}
        fill="none" strokeLinecap="round" />
    ))}
  </g>
);
const SkiPlanks: React.FC<{ a: Pt; b: Pt }> = ({ a, b }) => (
  <g>
    {[0, 14].map((o, i) => (
      <path key={i} d={`M ${a[0] + o * 0.4} ${a[1] + o * 0.2} L ${b[0] + o} ${b[1] + o * 0.15}`} stroke={i ? "#B8482F" : "#D9573A"} strokeWidth={11} strokeLinecap="round" />
    ))}
  </g>
);
const Pole: React.FC<{ from: Pt; to: Pt }> = ({ from, to }) => (
  <g>
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="#8693B0" strokeWidth={5} strokeLinecap="round" />
    <ellipse cx={to[0] - 2} cy={to[1] - 8} rx={11} ry={4} fill="none" stroke="#8693B0" strokeWidth={3} />
  </g>
);
const Spruce: React.FC<{ x: number; y: number; s: number; o?: number; snow?: string }> = ({ x, y, s, o = 1, snow = PAL.snow }) => (
  <g opacity={o}>
    <rect x={x - 5 * s} y={y - 30 * s} width={10 * s} height={34 * s} fill="#2A3352" />
    {[0, 1, 2].map((k) => (
      <g key={k}>
        <path d={path([[x - (56 - k * 14) * s, y - (26 + k * 46) * s], [x, y - (110 + k * 46) * s], [x + (56 - k * 14) * s, y - (26 + k * 46) * s]])} fill={k % 2 ? "#2C3A5C" : "#28365A"} />
        <path d={`M ${x - (40 - k * 12) * s} ${y - (40 + k * 46) * s} Q ${x} ${y - (58 + k * 46) * s} ${x + (40 - k * 12) * s} ${y - (40 + k * 46) * s}`} stroke={snow} strokeWidth={7 * s} fill="none" strokeLinecap="round" />
      </g>
    ))}
  </g>
);
const Bubbles: React.FC<{ x: number; y: number; t: number; n?: number; spread?: number; rise?: number; seed?: number; o?: number }> = ({ x, y, t, n = 10, spread = 40, rise = 200, seed = 1, o = 1 }) => (
  <g opacity={o}>
    {new Array(n).fill(0).map((_, i) => {
      const u = ((t * (0.6 + rand(i + seed) * 0.6) + rand(i + seed * 3)) % 1);
      const r = 4 + rand(i + seed * 5) * 7;
      return <circle key={i} cx={x + (rand(i + seed * 7) - 0.5) * spread + Math.sin(u * 9 + i) * 6} cy={y - u * rise} r={r * (0.6 + u * 0.6)}
        fill="rgba(220,236,255,0.1)" stroke="rgba(220,236,255,0.7)" strokeWidth={2.5} opacity={1 - u} />;
    })}
  </g>
);
/** Mountain ridges; `warm` lights the snow caps with the low evening sun. */
const Mountains: React.FC<{ scroll?: number; base?: number; warm?: number; night?: number }> = ({ scroll = 0, base = 120, warm = 0, night = 0 }) => {
  const ridge = (seed: number, h: number, step: number, y0: number): Pt[] => {
    const pts: Pt[] = [];
    for (let x = -1600; x <= 3600; x += step) pts.push([x, y0 - h * (0.35 + rand(seed + x * 0.013) * 0.65)]);
    return pts;
  };
  const far = ridge(5, 420, 260, base);
  const near = ridge(9, 280, 200, base + 70);
  const caps = (pts: Pt[]) => pts.slice(1, -1).map((p, i) => pts[i + 1][1] < pts[i][1] && pts[i + 1][1] < pts[i + 2][1] ? p : null).filter(Boolean) as Pt[];
  const capFar = warm ? "#F2B98A" : night ? "#6A7AA6" : "#8D9CC0";
  const capNear = warm ? "#E8A274" : night ? "#5A6A96" : "#7E8DB0";
  return (
    <g transform={`translate(${-scroll} 0)`}>
      <path d={path([...far, [3600, 2400], [-1600, 2400]])} fill={night ? "#262E52" : warm ? "#5A5482" : "#4A5A82"} />
      {caps(far).map((p, i) => <path key={i} d={path([[p[0] - 80, p[1] + 70], p, [p[0] + 80, p[1] + 70], [p[0] + 20, p[1] + 50], [p[0] - 24, p[1] + 60]])} fill={capFar} opacity={0.85} />)}
      <path d={path([...near, [3600, 2400], [-1600, 2400]])} fill={night ? "#1E2544" : warm ? "#463F6A" : "#3A486E"} />
      {caps(near).map((p, i) => <path key={i} d={path([[p[0] - 60, p[1] + 50], p, [p[0] + 60, p[1] + 50], [p[0] + 10, p[1] + 38]])} fill={capNear} opacity={0.8} />)}
    </g>
  );
};
/** Sky backdrops per colour key. */
const SkyWarm: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #2B2F5E 0%, #6A4C7E 38%, #D9816A 68%, #F4B57A 86%, #FFD9A0 100%)" }}>
    <div style={{ position: "absolute", left: 1300, top: 980, width: 220, height: 220, borderRadius: 110, background: "radial-gradient(circle, #FFF3D0 0%, #FFD58A 40%, rgba(255,200,120,0) 72%)" }} />
  </AbsoluteFill>
);
const SkyNight: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #0B1026 0%, #18204A 55%, #2B3566 100%)" }}>
    <svg width={2720} height={2280} style={{ position: "absolute" }}>
      {new Array(90).fill(0).map((_, i) => <circle key={i} cx={rand(i + 300) * 2720} cy={rand(i + 400) * 1300} r={rand(i) > 0.9 ? 2.6 : 1.5} fill="#DDE6FF" opacity={0.35 + 0.35 * Math.sin(t * (1 + rand(i)) + i)} />)}
    </svg>
    <div style={{ position: "absolute", left: 1500, top: 420, width: 90, height: 90, borderRadius: 45, background: "#EEF2FF", boxShadow: "0 0 60px 20px rgba(220,230,255,0.35)" }} />
  </AbsoluteFill>
);

/** A patient monitor: dark screen, ECG trace (flat or beating), heart rate and core temperature. */
const Monitor: React.FC<{ x: number; y: number; w: number; h: number; t: number; abs: number; beat?: number; temp?: boolean; big?: boolean; flatRed?: boolean }> = ({ x, y, w, h, t, abs, beat = 0, temp = true, big, flatRed }) => {
  const pts: Pt[] = [];
  const x0 = x + 20, x1 = x + w - 20, mid = y + h * (big ? 0.66 : 0.45);
  const speed = w * 0.55;
  for (let px = x0; px <= x1; px += 3) {
    const tt = t - (x1 - px) / speed;
    let v = Math.sin(px * 0.21 + abs * 0.3) * 1.2;
    if (beat > 0 && tt > beat) {
      const ph = (tt - beat) % 0.95;
      v += ph < 0.04 ? -ph * 1800 : ph < 0.08 ? -(0.08 - ph) * 1800 + 18 : ph > 0.3 && ph < 0.42 ? -Math.sin(((ph - 0.3) / 0.12) * Math.PI) * 12 : 0;
    }
    pts.push([px, mid + v * (h / 300)]);
  }
  const beating = beat > 0 && t > beat;
  const line = beating ? "#6CF0A0" : flatRed ? "#FF5B4F" : "#6CF0A0";
  return (
    <g>
      <rect x={x - 16} y={y - 16} width={w + 32} height={h + 32} rx={20} fill="#3A4566" stroke="rgba(255,255,255,0.3)" strokeWidth={4} />
      <rect x={x} y={y} width={w} height={h} rx={10} fill="#0B1220" />
      {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={x + 10} y1={y + h * k} x2={x + w - 10} y2={y + h * k} stroke="rgba(120,170,140,0.12)" strokeWidth={2} />)}
      <path d={"M " + pts.map((p) => p.join(" ")).join(" L ")} stroke={line} strokeWidth={Math.max(4, h / 60)} fill="none" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${line})` }} />
      <g fontFamily="JetBrains Mono" fontWeight={800}>
        <text x={x + 26} y={y + h * 0.2} fontSize={h * 0.12} fill={beating ? "#6CF0A0" : "#FF5B4F"}>HR {beating ? "38" : "0"}</text>
        {temp && !big && <text x={x + w - 26} y={y + h * 0.2} fontSize={h * 0.12} fill="#7FC8FF" textAnchor="end">{tempAt(abs).toFixed(1)}°C</text>}
        {big && <text x={x + w / 2} y={y + h * 0.46} fontSize={h * 0.26} fill="#7FC8FF" textAnchor="middle" style={{ filter: "drop-shadow(0 0 10px rgba(127,200,255,0.7))" }}>{tempAt(abs).toFixed(1)}°C</text>}
      </g>
    </g>
  );
};
/** Frost on a face (hypothermia): pale crystals around a point. */
const Frost: React.FC<{ x: number; y: number; r: number; o: number }> = ({ x, y, r, o }) => (
  <g opacity={o}>
    {new Array(14).fill(0).map((_, i) => {
      const a = rand(i + 5) * Math.PI * 2, d = r * (0.7 + rand(i + 9) * 0.5);
      const cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d * 0.9;
      return <path key={i} d={`M ${cx - 6} ${cy} L ${cx + 6} ${cy} M ${cx} ${cy - 6} L ${cx} ${cy + 6}`} stroke="#DDF0FF" strokeWidth={2.5} strokeLinecap="round" />;
    })}
  </g>
);

// ================================================================ THE STREAM (snow above, the frozen stream in cross-section below)
const SURF = 360;
const ICE0 = 372, ICE1 = 432;
const HOLE = 610;
const CUT = 1320;
// Anna wedged under the ice. The figure is flipped (mirrored + 180°) so the head can turn its face UP to the ice.
const LIE: Pt = [830, ICE1 + 36];
const FEET: Pt = [LIE[0] - 116, LIE[1] + 11];
const ROCK = LIE[1] + 58;
const TIPS: [Pt, Pt] = [[548, 300], [574, 292]];
const UNDER = ["hook", "trapped", "skisUnder", "pocket", "cold", "forty", "flat", "fail"];
const WARM_ACTS = ["wide", "anna", "friends", "fall"];
const NIGHT_ACTS = ["fail", "cut", "out", "cpr"];

const Stream: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const warm = WARM_ACTS.includes(act);
  const night = NIGHT_ACTS.includes(act);
  // the rescuers' hole downstream: opens during "cut" (t 1.55..2.35), stays open after
  const cutOpen = act === "cut" ? ease(t, 1.95, 2.6, 0, 1) : act === "out" || act === "cpr" ? 1 : 0;
  let under = UNDER.includes(act);
  // ---- Anna
  let pip: Partial<Pose> | null = null;
  let skisOnFeet = false;
  const shiver = act === "cold" || act === "pocket" ? Math.sin(T * 50) * 2.5 : 0;
  if (act === "wide" || act === "anna" || act === "friends") {
    pip = fig("pip", abs, { x: 520, y: SURF, curve: 0.3, hipShift: 8, lean: 6, expr: act === "anna" ? "joy" : undefined, mouth: 0.6, look: act === "friends" ? 0.5 : 0.1,
      hands: act === "anna" ? [[-44, -150], [70, -250]] : [[-44, -150], [56, -140]] });
    skisOnFeet = true;
  } else if (act === "fall") {
    const u = ease(t, 1.3, 1.9, 0, 1); // the ice cracks first, then she drops
    const crack = t > 1.0;
    pip = fig("pip", abs, { x: 560 + u * 60, y: SURF - 4 + u * 40, rotate: u * 168, curve: 0.3 + u * 0.3, expr: crack ? "shock" : undefined, mouth: 0.5, brow: crack ? -4 : 0, browArch: 1.5,
      hands: u > 0 ? [[-60 - u * 40, -200 - u * 60], [60 + u * 30, -210 - u * 60]] : crack ? [[-80, -210], [80, -220]] : [[-44, -150], [56, -140]] });
    under = u > 0.6;
  } else if (act === "cut" && t > 2.85) {
    // pulled out through the new hole downstream
    const ux = ease(t, 2.85, 3.3, 0, 1), uy = ease(t, 3.2, 3.55, 0, 1);
    under = uy < 0.5;
    pip = under
      ? fig("pip", abs, { x: LIE[0] + ux * 380, y: LIE[1] - uy * 60, mode: "lie", facing: -1, rotate: 180, headTilt: 80, eyeOpen: 0.06, still: true, hands: [[40, -40], [90, -46]] })
      : fig("pip", abs, { x: LIE[0] + 380 + uy * 60, y: SURF, mode: "lie", rotate: -(1 - uy) * 30, headTilt: -20, eyeOpen: 0.06, still: true, hands: [[40, -11], [100, -11]] });
  } else if (act === "out" || act === "cpr") {
    pip = fig("pip", abs, { x: 1330, y: SURF, mode: "lie", headTilt: -20, eyeOpen: 0.06, still: true, hands: [[40, -11], [100, -11]] });
  } else if (under || act === "cut" || act === "skisAbove") {
    // under the ice: fighting (hook, trapped, skis, pocket, cold), fading (forty), gone (flat, rescue)
    under = true;
    const fade = act === "forty" ? ease(t, 0.5, 1.6, 0, 1) : act === "flat" || act === "fail" || act === "cut" ? 1 : 0;
    const fighting = fade < 0.5;
    const push = fighting ? Math.sin(T * 5) * 8 : 0;
    const expr: Pose["expr"] = act === "pocket" ? "panic" : act === "hook" || act === "trapped" || act === "skisUnder" || act === "skisAbove" ? "shock" : act === "cold" ? "pain" : undefined;
    pip = fig("pip", abs, { x: LIE[0] + shiver, y: LIE[1], mode: "lie", facing: -1, rotate: 180, headTilt: 86, still: !fighting, expr: fade > 0.2 ? undefined : expr,
      brow: fade > 0.5 ? 2 : 8, browArch: fade > 0.5 ? 1 : 0.5, mouth: 0, mouthOpen: act === "pocket" ? 0.5 + 0.3 * Math.max(0, Math.sin(T * 6)) : 0,
      eyeOpen: fade > 0 ? 1 - fade * 0.94 : 1,
      hands: fighting ? [[56 + push, -11], [104 - push, -11]] : [[40, -40], [90, -46]] });
  }
  const pipFace: Pt = pip ? worldPoint(pip, skeleton(pip).head) : [LIE[0] + 118, LIE[1] + 34];
  const showPlanks = under && !(act === "fall") || act === "skisAbove" || act === "cut" && t <= 2.85 || act === "fail";
  // ---- friends at the hole, holding the skis (from the fall until she is pulled out)
  const holding = ["hook", "trapped", "skisAbove", "skisUnder", "pocket", "cold", "forty", "flat", "fail", "cut"].includes(act) && !(act === "cut" && t > 2.85);
  const strain = Math.sin(T * 7) * 6;
  const ski1: Partial<Pose> = holding
    ? fig("ski1", abs, { x: 452, y: SURF, mode: "kneel", lean: 18 + strain * 0.6, expr: "grimace", brow: 9, browArch: 0.5, look: 0.4, headTilt: 14,
      hands: [[TIPS[0][0] - 452 + strain * 0.4, TIPS[0][1] - SURF], [TIPS[0][0] - 452 - 6, TIPS[0][1] - SURF + 28]] })
    : act === "cpr"
      ? fig("ski1", abs, { x: 1290, y: SURF, mode: "kneel", lean: 30, expr: "panic", brow: 9, browArch: 0.5, look: 0.6, headTilt: 20,
        hands: (() => { const c = Math.max(0, Math.sin(T * Math.PI * 2 * 1.8)) * 16; return [[92, -40 + c], [96, -44 + c]] as [number, number][]; })() })
      : act === "out" || act === "cut"
        ? fig("ski1", abs, { x: 1290, y: SURF, mode: "kneel", lean: 16, expr: "shock", brow: -2, look: 0.5, headTilt: 16, hands: [[70, -60], [90, -50]] })
        : fig("ski1", abs, { x: 760, y: SURF, curve: 0.25, hipShift: -6, lean: act === "fall" && t > 1.05 ? 12 : 4, expr: act === "fall" && t > 1.2 ? "shock" : act === "friends" ? "joy" : undefined,
          brow: act === "fall" ? -3 : 0, mouth: 0.5, facing: act === "fall" && t > 1.2 ? -1 : 1, scale: 1.04,
          hands: act === "friends" ? [[-40, -150], [60, -250]] : act === "fall" && t > 1.2 ? [[-90, -200], [-60, -210]] : [[-40, -150], [60, -150]] });
  const ski2: Partial<Pose> = holding
    ? fig("ski2", abs, { x: 668, y: SURF, mode: "kneel", facing: -1, lean: 18 - strain * 0.6, expr: "grimace", brow: 9, browArch: 0.5, look: 0.4, headTilt: 14,
      hands: [[668 - TIPS[1][0] - strain * 0.4, TIPS[1][1] - SURF], [668 - TIPS[1][0] + 6, TIPS[1][1] - SURF + 30]] })
    : act === "cpr" || act === "out" || act === "cut"
      ? fig("ski2", abs, { x: 1590, y: SURF, mode: "kneel", facing: -1, lean: 10, expr: act === "cpr" ? "cry" : "shock", brow: 9, browArch: 0.5, look: 0.5, headTilt: 10, hands: [[50, -90], [70, -80]] })
      : fig("ski2", abs, { x: 960, y: SURF, curve: 0.2, hipShift: 6, lean: 2, expr: act === "fall" && t > 1.2 ? "shock" : act === "friends" ? "joy" : undefined, mouth: 0.4,
        facing: act === "fall" && t > 1.2 ? -1 : 1, scale: 0.95, hands: act === "friends" ? [[-30, -150], [50, -260]] : act === "fall" && t > 1.2 ? [[-90, -210], [-60, -200]] : [[-30, -150], [50, -150]] });
  // ---- rescuers (night): the first team's snow shovel bounces off; the second team cuts downstream and pulls
  const rescuers = ["fail", "cut", "out", "cpr"].includes(act);
  const chop = Math.max(0, Math.sin(T * 9));
  const res1: Partial<Pose> = act === "fail"
    ? fig("rescuer", abs, { x: 1000, y: SURF, lean: 10 + chop * 16, curve: 0.5, expr: "grimace", brow: 8, look: 0.6, headTilt: 16, facing: -1, hands: [[60, -120 + chop * 40], [86, -80 + chop * 40]] })
    : act === "cut"
      ? (t < 2.85
        ? fig("rescuer", abs, { x: 1190, y: SURF, lean: 14 + chop * 14, curve: 0.5, expr: "grimace", brow: 8, look: 0.6, headTilt: 16, hands: [[70, -120 + chop * 40], [96, -70 + chop * 40]] })
        : fig("rescuer", abs, { x: 1210, y: SURF, mode: "kneel", lean: 22, expr: "grimace", brow: 9, look: 0.6, headTilt: 20, hands: [[110, -20 - ease(t, 3.2, 3.55, 0, 60)], [120, -30 - ease(t, 3.2, 3.55, 0, 60)]] }))
      : fig("rescuer", abs, { x: 1700, y: SURF, facing: -1, curve: 0.3, brow: 6, browArch: 0.6, mouth: -0.3, expr: undefined });
  const res2: Partial<Pose> = act === "cut" && t > 2.85
    ? fig("rescuer", abs + 70, { x: 1460, y: SURF, mode: "kneel", facing: -1, lean: 22, expr: "grimace", brow: 9, look: 0.6, headTilt: 20, hands: [[100, -22 - ease(t, 3.2, 3.55, 0, 60)], [116, -30 - ease(t, 3.2, 3.55, 0, 60)]] })
    : fig("rescuer", abs + 70, { x: act === "fail" ? 1150 : 1470, y: SURF, facing: -1, curve: 0.3, hipShift: -6, brow: 7, browArch: 0.6, mouth: -0.3, scale: 0.94,
      hands: act === "fail" ? [[40, -150], [70, -170]] : undefined });
  // chips that fly off the ice when the shovel strikes
  const chips = (cx: number, on: boolean, seed: number) => on ? new Array(6).fill(0).map((_, i) => {
    const u = ((T * 1.6 + rand(i + seed)) % 1);
    return <rect key={i} x={cx + (rand(i + seed * 3) - 0.5) * 80 + u * (rand(i) - 0.5) * 160} y={SURF - Math.sin(u * Math.PI) * 90 * rand(i + 9)} width={10} height={7} fill={PAL.iceLit} opacity={1 - u} />;
  }) : null;
  const holeW = act === "wide" || act === "anna" || act === "friends" ? 0 : act === "fall" ? snap(t, 1.13, 0, 120, 0.12) : 120;
  const crack = act === "fall" ? interpolate(t, [0.7, 1.13], [0, 1], clamp) : 0;
  const cutW = 150 * cutOpen;
  const flow = (k: number) => ((T * 60 + k * 330) % 2600) - 500;
  // frost creeping over the ice underside while she cools
  const frost = act === "cold" ? ease(t, 0, 2.5, 0.2, 1) : ["forty", "flat", "fail", "cut"].includes(act) ? 1 : act === "pocket" ? 0.25 : 0;
  return (
    <>
      <Fixed>{warm ? <SkyWarm /> : night ? <SkyNight t={T} /> : <Sky2 day={0.3} t={T} />}</Fixed>
      <W depth={0.35}><Mountains base={160} warm={warm ? 1 : 0} night={night ? 1 : 0} /></W>
      <W>
        <path d={path([[-1000, SURF - 80], [2900, SURF - 80], [2900, SURF + 40], [-1000, SURF + 40]])} fill={warm ? "#C7A9B8" : night ? "#4A5680" : "#8E9BBB"} />
        {[[1500, 0.7], [1720, 0.55], [1880, 0.8], [240, 0.6], [80, 0.9], [-120, 0.7]].map(([x, s], i) => <Spruce key={i} x={x} y={SURF - 80} s={s} o={0.65} snow={warm ? "#F4D2B8" : PAL.snow} />)}
        <defs>
          <linearGradient id="uti_w" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={night ? "#1E3656" : "#2F5580"} />
            <stop offset="35%" stopColor={night ? "#152A45" : "#223F63"} />
            <stop offset="100%" stopColor="#101C33" />
          </linearGradient>
        </defs>
        <rect x={-1000} y={ICE1 - 10} width={3900} height={2200} fill="url(#uti_w)" />
        {new Array(14).fill(0).map((_, i) => (
          <line key={i} x1={flow(i)} y1={470 + rand(i + 5) * 260} x2={flow(i) + 90 + rand(i) * 60} y2={470 + rand(i + 5) * 260} stroke="rgba(190,220,255,0.18)" strokeWidth={4} strokeLinecap="round" />
        ))}
        {/* stream bed, rocks */}
        <path d={path([[-1000, 760], [200, 720], [420, 700], [640, 620], [700, ROCK], [1080, ROCK + 4], [1160, 660], [1500, 700], [2000, 730], [2900, 760], [2900, 2300], [-1000, 2300]])} fill="#2B3456" />
        <path d={path([[640, 620], [700, ROCK], [1080, ROCK + 4], [1160, 660]], false)} stroke="rgba(255,255,255,0.22)" strokeWidth={3} fill="none" />
        {[[260, 712, 1.2], [1260, 660, 0.9], [1620, 704, 1.4], [-60, 742, 1.6], [1900, 725, 1.1], [500, 980, 2.0], [1100, 1100, 2.4], [300, 1400, 2.2], [1400, 1500, 2.6]].map(([x, y, s], i) => (
          <path key={i} d={`M ${x - 60 * s} ${y + 8} Q ${x - 50 * s} ${y - 40 * s} ${x} ${y - 46 * s} Q ${x + 56 * s} ${y - 40 * s} ${x + 64 * s} ${y + 8} Z`} fill={i > 4 ? "#252D4C" : "#344068"} stroke="rgba(255,255,255,0.12)" strokeWidth={2} />
        ))}
        {/* Anna under the ice */}
        {showPlanks && <SkiPlanks a={FEET} b={TIPS[0]} />}
        {pip && under && <circle cx={pipFace[0]} cy={pipFace[1]} r={260} fill="rgba(200,225,255,0.10)" />}
        {pip && under && <Figure pose={pip} />}
        {pip && under && <Frost x={pipFace[0]} y={pipFace[1]} r={44} o={act === "cold" ? frost : ["forty", "flat", "fail", "cut"].includes(act) ? 1 : 0} />}
        {pip && under && ["hook", "trapped", "pocket", "skisUnder"].includes(act) && <Bubbles x={pipFace[0] + 8} y={pipFace[1] - 6} t={T} n={act === "hook" ? 12 : 7} spread={34} rise={70} seed={4} />}
        {act === "fall" && <Bubbles x={640} y={560} t={T} n={18} spread={140} rise={180} seed={8} o={ease(t, 1.7, 1.9, 0, 1)} />}
        {/* the ice sheet with its holes */}
        {(() => {
          const holes: [number, number][] = [];
          if (holeW > 1) holes.push([HOLE - holeW / 2, HOLE + holeW / 2]);
          if (cutW > 1) holes.push([CUT - cutW / 2, CUT + cutW / 2]);
          const segs: [number, number][] = [];
          let a = -1000;
          for (const [h0, h1] of holes) { segs.push([a, h0]); a = h1; }
          segs.push([a, 2900]);
          return segs.map(([s0, s1], i) => (
            <g key={i}>
              <rect x={s0} y={ICE0} width={s1 - s0} height={ICE1 - ICE0} fill={PAL.iceMid} opacity={0.93} />
              <rect x={s0} y={ICE1 - 14} width={s1 - s0} height={14} fill={PAL.iceDark} opacity={0.9} />
              <line x1={s0} y1={ICE1} x2={s1} y2={ICE1} stroke={PAL.iceEdge} strokeWidth={3} />
              <rect x={s0} y={SURF} width={s1 - s0} height={ICE0 - SURF + 2} fill={warm ? "#EAD3CF" : night ? "#8C97BC" : PAL.snow} />
              <line x1={s0} y1={SURF} x2={s1} y2={SURF} stroke={PAL.snowEdge} strokeWidth={2} />
              {[0.3, 0.7].map((k) => <line key={k} x1={s0 + (s1 - s0) * k - 30} y1={ICE0 + 18} x2={s0 + (s1 - s0) * k + 40} y2={ICE1 - 18} stroke="rgba(255,255,255,0.12)" strokeWidth={2} />)}
            </g>
          ));
        })()}
        {/* frost on the underside of the ice */}
        {frost > 0 && new Array(30).fill(0).map((_, i) => {
          const x = 560 + rand(i + 70) * 800;
          const L = (14 + rand(i + 71) * 34) * frost;
          return <path key={i} d={`M ${x} ${ICE1} L ${x - L * 0.3} ${ICE1 + L} M ${x} ${ICE1} L ${x + L * 0.4} ${ICE1 + L * 0.8}`} stroke="#DDF0FF" strokeWidth={3} opacity={0.7} strokeLinecap="round" />;
        })}
        {/* the air pocket at her face */}
        {under && !["fall"].includes(act) && (
          <g>
            <path d={`M ${LIE[0] + 40} ${ICE1} Q ${LIE[0] + 118} ${ICE1 - 54} ${LIE[0] + 200} ${ICE1} Z`} fill="#8FA5CC" />
            <path d={`M ${LIE[0] + 40} ${ICE1} Q ${LIE[0] + 118} ${ICE1 - 54} ${LIE[0] + 200} ${ICE1}`} stroke={PAL.iceEdge} strokeWidth={3} fill="none" />
            <path d={`M ${LIE[0] + 52} ${ICE1 - 2} Q ${LIE[0] + 118} ${ICE1 + 4 + Math.sin(T * 3) * 2} ${LIE[0] + 188} ${ICE1 - 2}`} stroke="rgba(210,230,255,0.85)" strokeWidth={3} fill="none" />
          </g>
        )}
        {holeW > 1 && <rect x={HOLE - holeW / 2} y={SURF + 8} width={holeW} height={ICE1 - SURF - 6} fill="#1E3658" />}
        {cutW > 1 && <rect x={CUT - cutW / 2} y={SURF + 8} width={cutW} height={ICE1 - SURF - 6} fill="#1E3658" />}
        {crack > 0 && holeW < 100 && new Array(10).fill(0).map((_, i) => {
          const a = (i / 10) * Math.PI * 2 + rand(i + 60);
          const L = (60 + rand(i + 61) * 150) * crack;
          const mid: Pt = [HOLE + Math.cos(a) * L * 0.5 + (rand(i) - 0.5) * 14, SURF + 4 + Math.sin(a) * L * 0.12];
          return <path key={i} d={`M ${HOLE} ${SURF + 4} L ${mid[0]} ${mid[1]} L ${HOLE + Math.cos(a) * L} ${SURF + 4 + Math.sin(a) * L * 0.2}`} stroke="#16294A" strokeWidth={7} fill="none" strokeLinecap="round" />;
        })}
        {/* the cliff and frozen waterfall upstream */}
        <path d={path([[-1000, 40], [180, 40], [230, 120], [250, SURF + 10], [-1000, SURF + 10]])} fill={warm ? "#4A3F66" : "#2F3858"} />
        <path d={path([[-1000, 40], [180, 40]], false)} stroke={warm ? "#F4D2B8" : PAL.snow} strokeWidth={14} strokeLinecap="round" />
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={`M ${196 + k * 16} 50 Q ${226 + k * 18} 200 ${254 + k * 20} ${SURF + 4}`} stroke={k % 2 ? "#A9BCD9" : "#C9D6EA"} strokeWidth={11} fill="none" opacity={0.8}
            strokeDasharray="40 22" strokeDashoffset={-T * 260 - k * 30} strokeLinecap="round" />
        ))}
        <ellipse cx={300} cy={SURF + 2} rx={70} ry={10} fill="rgba(220,236,255,0.45)" />
        <Rock2 x={1590} y={SURF} s={0.8} seed={4} />
        <Block2 x={1780} y={SURF} s={0.7} seed={7} />
        <Rock2 x={360} y={SURF} s={0.5} seed={9} />
        {/* skis above the hole + people on the surface */}
        {showPlanks && <SkiPlanks a={[HOLE - 20, SURF + 30]} b={TIPS[0]} />}
        {!holding && !["out", "cpr", "cut"].includes(act) && <><Skis x={ski1.x!} y={SURF - 2} /><Skis x={ski2.x!} y={SURF - 2} /></>}
        {warm && <circle cx={pipFace[0]} cy={pipFace[1] + 120} r={360} fill="rgba(255,214,160,0.10)" />}
        <Figure pose={ski1} />
        <Figure pose={ski2} />
        {!holding && !["out", "cpr", "cut"].includes(act) && <>
          <Pole from={worldPoint(ski1, skeleton(ski1).arms[1].hand)} to={[ski1.x! + 60 * (ski1.facing ?? 1), SURF]} />
          <Pole from={worldPoint(ski2, skeleton(ski2).arms[1].hand)} to={[ski2.x! + 50 * (ski2.facing ?? 1), SURF]} />
        </>}
        {rescuers && <><Figure pose={res1} /><Figure pose={res2} /></>}
        {act === "fail" && (
          <g transform={`translate(${res1.x! - 90} ${SURF - 70 + chop * 50}) rotate(-24)`}>
            <line x1={0} y1={-90} x2={0} y2={40} stroke="#8A6A4A" strokeWidth={9} strokeLinecap="round" />
            <rect x={-26} y={40} width={52} height={44} rx={6} fill="#A9B4CB" stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
          </g>
        )}
        {act === "fail" && chips(res1.x! - 120, true, 3)}
        {act === "cut" && t < 2.85 && (
          <g transform={`translate(${res1.x! + 96} ${SURF - 70 + chop * 40}) rotate(28)`}>
            <line x1={0} y1={-90} x2={0} y2={40} stroke="#8A6A4A" strokeWidth={9} strokeLinecap="round" />
            <path d="M -22 40 L 22 40 L 0 96 Z" fill="#C9D3E6" stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
          </g>
        )}
        {act === "cut" && chips(CUT, t > 1.9 && t < 2.7, 7)}
        {pip && !under && <Figure pose={pip} />}
        {act === "fall" && pip && <Skis x={pip.x!} y={pip.y! - 2} rot={pip.rotate} />}
        {skisOnFeet && pip && <Skis x={pip.x!} y={SURF - 2} />}
        {skisOnFeet && pip && <Pole from={worldPoint(pip, skeleton(pip).arms[1].hand)} to={[pip.x! + 64, SURF]} />}
        {/* night: the rescuers' headlamp pool (the one practical light) */}
        {night && <ellipse cx={1250} cy={SURF + 10} rx={420} ry={120} fill="rgba(255,214,150,0.16)" />}
        {/* particles: snow in the air, silt in the water */}
        <Particles t={T} n={50} x0={-200} x1={2100} y0={-1100} y1={SURF} kind="snow" size={5} seed={2} o={warm ? 0.5 : 0.8} wind={night ? 40 : 10} />
        <Particles t={T} n={40} x0={-200} x1={2100} y0={ICE1 + 20} y1={1700} kind="silt" size={4} seed={5} o={0.55} />
      </W>
      {/* blurred foreground for depth */}
      <W depth={1.35} blur={6}>
        <Particles t={T} n={18} x0={-400} x1={2300} y0={-1200} y1={1800} kind={under ? "silt" : "snow"} size={14} seed={9} o={0.55} />
      </W>
    </>
  );
};

// ================================================================ THE HELICOPTER (night, over the mountains, CPR inside)
const Heli: React.FC<SetProps> = ({ t, abs }) => {
  const T = abs / 60;
  const bob = Math.sin(T * 2.2) * 6;
  const c = Math.max(0, Math.sin(T * Math.PI * 2 * 1.8)) * 12;
  const pip = fig("pip", abs, { x: 0, y: 0, mode: "lie", scale: 0.62, headTilt: -10, eyeOpen: 0.06, still: true, hands: [[40, -11], [100, -11]] });
  const crew = fig("rescuer", abs, { x: 110, y: 0, mode: "kneel", facing: -1, scale: 0.62, lean: 30, expr: "grimace", brow: 8, look: 0.5, headTilt: 20, hands: [[90, -40 + c], [94, -44 + c]] });
  return (
    <>
      <Fixed><SkyNight t={T} /></Fixed>
      <W depth={0.3}><Mountains base={1150} scroll={T * 120} night={1} /></W>
      <W depth={0.6}>
        <g transform={`translate(${-((T * 420) % 1400)} 0)`}>
          {[0, 1400, 2800].map((o) => (
            <path key={o} d={path([[-300 + o, 2400], [-300 + o, 1200], [100 + o, 960], [380 + o, 1060], [640 + o, 900], [980 + o, 1080], [1300 + o, 980], [1600 + o, 1200], [1600 + o, 2400]])} fill="#1A2244" />
          ))}
        </g>
      </W>
      <W>
        <g transform={`translate(960 ${470 + bob}) rotate(-3)`}>
          <line x1={0} y1={-170} x2={0} y2={-140} stroke="#3A4566" strokeWidth={16} />
          <ellipse cx={0} cy={-172} rx={520} ry={10} fill="rgba(200,210,235,0.3)" />
          <line x1={-520 * Math.cos(T * 40)} y1={-172} x2={520 * Math.cos(T * 40)} y2={-172} stroke="rgba(230,235,250,0.5)" strokeWidth={8} />
          <path d="M 200 -60 L 640 -100 L 660 -70 L 230 10 Z" fill="#C9A646" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
          <path d="M 620 -100 L 680 -190 L 710 -180 L 670 -80 Z" fill="#B8963C" />
          <circle cx={690} cy={-120} r={46} fill="rgba(200,210,235,0.22)" />
          <path d="M -360 40 Q -380 -60 -280 -120 L 180 -140 Q 280 -130 300 -40 L 300 60 Q 280 110 180 110 L -260 110 Q -340 100 -360 40 Z" fill="#D2B04E" stroke="rgba(255,255,255,0.35)" strokeWidth={4} />
          <path d="M -360 40 Q -372 -10 -330 -70 L -250 -70 L -250 30 Z" fill="#5E7AA6" stroke="rgba(255,255,255,0.4)" strokeWidth={3} />
          <line x1={-220} y1={140} x2={160} y2={140} stroke="#3A4566" strokeWidth={8} strokeLinecap="round" />
          {[-160, 100].map((x) => <line key={x} x1={x} y1={110} x2={x - 10} y2={140} stroke="#3A4566" strokeWidth={6} />)}
          <rect x={-200} y={-100} width={360} height={180} rx={14} fill="#2A1E1A" />
          <ellipse cx={-20} cy={0} rx={240} ry={120} fill="rgba(255,180,110,0.32)" />
          <rect x={-170} y={36} width={300} height={16} rx={6} fill="#8693B0" />
          <g transform="translate(-60 36)"><Figure pose={pip} /><Figure pose={crew} /></g>
          <circle cx={240} cy={-50} r={14} fill="#FFF3D9" />
          <circle cx={-330} cy={70} r={8} fill={Math.floor(T * 2) % 2 ? "#FF4A4A" : "#5A1A1A"} />
          {/* the searchlight */}
          <path d="M -300 100 L -620 1100 L -80 1100 Z" fill="rgba(255,240,200,0.08)" />
        </g>
        <Particles t={T} n={40} x0={300} x1={1700} y0={-600} y1={1600} kind="streak" size={8} seed={4} o={0.6} />
        {void t}
      </W>
    </>
  );
};

// ================================================================ THE HOSPITAL (ER, operating theatre)
const FLOOR = 840;
const TABLE: Pt = [880, 640];
const Clock: React.FC<{ x: number; y: number; r: number; hours: number }> = ({ x, y, r, hours }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#E9EFF8" stroke="#55658E" strokeWidth={8} />
    {new Array(12).fill(0).map((_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={x + Math.sin(a) * r * 0.8} y1={y - Math.cos(a) * r * 0.8} x2={x + Math.sin(a) * r * 0.92} y2={y - Math.cos(a) * r * 0.92} stroke="#2A3352" strokeWidth={4} />; })}
    <line x1={x} y1={y} x2={x + Math.sin((hours / 12) * Math.PI * 2) * r * 0.5} y2={y - Math.cos((hours / 12) * Math.PI * 2) * r * 0.5} stroke="#10131F" strokeWidth={8} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + Math.sin(hours * Math.PI * 2) * r * 0.75} y2={y - Math.cos(hours * Math.PI * 2) * r * 0.75} stroke="#10131F" strokeWidth={5} strokeLinecap="round" />
  </g>
);
const Hospital: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const beat = act === "beat" || act === "beatFace" ? 2.05 : 0;
  const relief = act === "beat" || act === "beatFace" ? snap(t, 2.15, 0, 1, 0.2) : 0;
  const er = act === "gilbert" || act === "dead" || act === "temp" || act === "saying";
  const pip = fig("pip", abs, { x: TABLE[0] - 20, y: TABLE[1], mode: "lie", headTilt: -26, eyeOpen: 0.06, still: true, brow: 2, hands: [[40, -11], [100, -11]] });
  const face = worldPoint(pip, skeleton(pip).head);
  // Gilbert (glasses) stands BEHIND the table, his hand on her arm, his face above hers
  const gilbert = fig("doc", abs, { x: 820, y: FLOOR - 40, curve: 0.35, lean: act === "gilbert" ? 14 : 4, scale: 1.08,
    expr: act === "gilbert" ? undefined : undefined, brow: act === "saying" ? 9 : act === "gilbert" ? 6 : 4, browArch: act === "saying" ? 0.35 : 0.7, mouth: act === "saying" ? -0.4 : -0.2,
    mouthOpen: act === "gilbert" ? 0.25 + 0.2 * Math.max(0, Math.sin(T * 9)) : 0, look: act === "saying" ? 0.8 : 0.5, headTilt: act === "gilbert" ? 18 : 4,
    hands: act === "gilbert" || act === "dead" ? [[60, -205], [40, -160]] : [[30, -170], [50, -160]] });
  const watching = act === "watch" || act === "beat" || act === "beatFace";
  const docs: Partial<Pose>[] = (act === "staff" || watching || act === "machine" || act === "saying") ? [
    fig("doc", abs + 20, { x: 640, y: FLOOR, facing: watching ? -1 : 1, scale: 0.98, expr: relief > 0.5 ? "joy" : undefined, brow: watching ? 8 - relief * 10 : 5, browArch: 0.6 + relief, look: watching ? -0.9 : 0.4, headTilt: watching ? -14 : 4, hands: relief > 0.5 ? [[30, -260], [50, -250]] : [[30, -170], [50, -160]] }),
    fig("doc", abs + 50, { x: 1180, y: FLOOR, facing: -1, scale: 1.02, expr: relief > 0.5 ? "joy" : undefined, brow: watching ? 8 - relief * 10 : 4, browArch: 0.5 + relief, look: watching ? -0.9 : 0.5, headTilt: watching ? -18 : 4, hands: relief > 0.5 ? [[40, -270], [70, -150]] : [[36, -150], [60, -160]] }),
    fig("doc", abs + 90, { x: 1400, y: FLOOR, facing: -1, scale: 0.92, expr: relief > 0.5 ? "cry" : undefined, brow: 7 - relief * 8, look: watching ? -0.9 : 0.3, headTilt: watching ? -12 : 0 }),
  ] : [];
  // shift change: staff walking in and out while the clock spins (hours passing)
  const walkers = act === "staff" ? [0, 1].map((k) => {
    const u = ((t * 0.35 + k * 0.5) % 1);
    return fig("doc", abs + 130 * (k + 1), { x: k ? 1700 - u * 1500 : 200 + u * 1500, y: FLOOR + 40, facing: k ? -1 : 1, scale: 0.9, stride: 34, phase: abs / 7 + k, armSwing: 18, brow: 6 });
  }) : [];
  const hours = act === "staff" ? 7.5 + t * 1.2 : 9.9;
  const flowDash = -T * 140;
  const showMachine = !er;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: er ? "#22324A" : "#26304D" }} /></Fixed>
      <W>
        <rect x={-1000} y={-1100} width={3900} height={FLOOR + 1100} fill={er ? "#2E4A5C" : "#2E3A5C"} />
        {new Array(34).fill(0).map((_, i) => <line key={`v${i}`} x1={-1000 + i * 130} y1={-1100} x2={-1000 + i * 130} y2={FLOOR} stroke="rgba(255,255,255,0.05)" strokeWidth={2} />)}
        {new Array(16).fill(0).map((_, i) => <line key={`h${i}`} x1={-1000} y1={-1100 + i * 130} x2={2900} y2={-1100 + i * 130} stroke="rgba(255,255,255,0.05)" strokeWidth={2} />)}
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#232B45" />
        <line x1={-1000} y1={FLOOR} x2={2900} y2={FLOOR} stroke="rgba(255,255,255,0.22)" strokeWidth={3} />
        {[[-300, 500, 420, 340], [1560, 460, 300, 380]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} fill="#34416A" stroke="rgba(255,255,255,0.18)" strokeWidth={3} />)}
        <rect x={1180} y={-160} width={300} height={90} rx={10} fill="#3F7E6A" />
        <text x={1330} y={-102} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={44} fill="#E9EFF8">{er ? "AKUTT" : "OPERASJON"}</text>
        {act === "staff" && <Clock x={1180} y={60} r={80} hours={hours} />}
        {/* the surgical lamp: the warm practical light */}
        <line x1={TABLE[0] + 100} y1={-1100} x2={TABLE[0] + 100} y2={120} stroke="#4A5A82" strokeWidth={12} />
        <ellipse cx={TABLE[0] + 100} cy={150} rx={150} ry={42} fill="#8693B0" stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
        <ellipse cx={TABLE[0] + 100} cy={168} rx={110} ry={16} fill="#FFF0D2" />
        <path d={`M ${TABLE[0] - 10} 170 L ${TABLE[0] - 260} ${FLOOR} L ${TABLE[0] + 460} ${FLOOR} L ${TABLE[0] + 210} 170 Z`} fill="rgba(255,236,200,0.07)" />
        <ellipse cx={face[0]} cy={TABLE[1]} rx={520} ry={260} fill={`rgba(255,217,160,${act === "beat" ? 0.18 + relief * 0.1 : 0.13})`} />
        {/* the screen on its arm */}
        <line x1={540} y1={-1100} x2={540} y2={200} stroke="#4A5A82" strokeWidth={12} />
        {!(act === "gilbert" || act === "dead" || act === "saying") && <Monitor x={300} y={210} w={480} h={270} t={t} abs={abs} beat={beat} big={act === "temp"} flatRed={act === "watch" || (act === "beat" && t < 2.05)} />}
        {/* the table */}
        {er && <Figure pose={gilbert} />}
        <rect x={TABLE[0] - 200} y={TABLE[1]} width={400} height={30} rx={8} fill="#A9B4CB" stroke="rgba(255,255,255,0.4)" strokeWidth={3} />
        <rect x={TABLE[0] - 20} y={TABLE[1] + 30} width={40} height={FLOOR - TABLE[1] - 50} fill="#6B7898" />
        <rect x={TABLE[0] - 120} y={FLOOR - 24} width={240} height={24} rx={8} fill="#6B7898" />
        {showMachine && (
          <g>
            <rect x={1290} y={560} width={250} height={FLOOR - 560} rx={14} fill="#55658E" stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
            {[[1350, 630], [1480, 630]].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={42} fill="#3A4566" stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
                <line x1={x} y1={y} x2={x + 34 * Math.cos(T * 4 + i)} y2={y + 34 * Math.sin(T * 4 + i)} stroke="#C9D3E6" strokeWidth={7} strokeLinecap="round" />
              </g>
            ))}
            <rect x={1320} y={710} width={190} height={60} rx={10} fill="#3A4566" />
            <text x={1415} y={752} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={32} fill="#FFB23F">{tempAt(abs).toFixed(1)}°</text>
            <path d={`M 1300 640 C 1200 640 1180 ${TABLE[1] - 40} ${TABLE[0] + 40} ${TABLE[1] - 20}`} stroke="#B3263A" strokeWidth={13} fill="none" strokeLinecap="round" />
            <path d={`M 1300 680 C 1180 700 1140 ${TABLE[1] - 10} ${TABLE[0] - 40} ${TABLE[1] - 10}`} stroke="#D93A48" strokeWidth={13} fill="none" strokeLinecap="round" />
            <path d={`M 1300 640 C 1200 640 1180 ${TABLE[1] - 40} ${TABLE[0] + 40} ${TABLE[1] - 20}`} stroke="rgba(255,190,190,0.75)" strokeWidth={5} fill="none" strokeDasharray="10 28" strokeDashoffset={flowDash} />
            <path d={`M 1300 680 C 1180 700 1140 ${TABLE[1] - 10} ${TABLE[0] - 40} ${TABLE[1] - 10}`} stroke="rgba(255,200,200,0.75)" strokeWidth={5} fill="none" strokeDasharray="10 28" strokeDashoffset={-flowDash} />
          </g>
        )}
        {act === "beatFace" && t > 2.05 && <circle cx={face[0]} cy={face[1] + 20} r={120 + 30 * Math.max(0, Math.sin((t - 2.05) / 0.95 * Math.PI * 2))} fill="rgba(255,200,130,0.28)" />}
        <Figure pose={pip} />
        <Frost x={face[0]} y={face[1]} r={46} o={er ? 1 : act === "machine" ? 0.6 : act === "beatFace" ? 1 - ease(t, 2.05, 2.5, 0, 0.7) : 0} />
        <rect x={TABLE[0] - 160} y={TABLE[1] - 26} width={200} height={26} rx={10} fill="#5E7AA6" opacity={0.9} />
        {docs.map((d, i) => <Figure key={i} pose={d} />)}
        {walkers.map((d, i) => <Figure key={`w${i}`} pose={d} />)}
        {act === "saying" && <>
          {[fig("doc", abs + 33, { x: 1080, y: FLOOR, facing: -1, scale: 0.97, brow: 9, browArch: 0.35, mouth: -0.4, look: -0.4 }), fig("doc", abs + 66, { x: 560, y: FLOOR, scale: 0.94, brow: 9, browArch: 0.35, mouth: -0.4, look: 0.5 })].map((d, i) => <Figure key={i} pose={d} />)}
        </>}
        <Particles t={T} n={36} x0={200} x1={1700} y0={-500} y1={FLOOR} kind="dust" size={5} seed={3} o={0.8} />
      </W>
      <W depth={1.4} blur={7}>
        {/* foreground IV pole */}
        <line x1={1640} y1={-1200} x2={1640} y2={1800} stroke="#6B7898" strokeWidth={22} />
        <rect x={1600} y={-60} width={80} height={130} rx={18} fill="rgba(190,220,240,0.5)" />
      </W>
    </>
  );
};

// ================================================================ WHY SHE LIVED (a flat infographic, like the reference "study" beat)
const Explain: React.FC<SetProps> = ({ t, abs }) => {
  const T = abs / 60;
  const cold = ease(t, 0.1, 1.0, 0, 1);        // "The cold had slowed her brain"
  const heartOff = ease(t, 1.1, 1.5, 0, 1);    // "first" (before her heart gave out)
  const o2 = ease(t, 1.6, 2.6, 1, 0.12);        // "so it barely needed oxygen"
  const brain = `rgb(${Math.round(240 - 120 * cold)},${Math.round(150 + 40 * cold)},${Math.round(170 + 80 * cold)})`;
  const label = (x: number, y: number, txt: string, on: number, col = "#F0EAD5") => (
    <text x={x} y={y} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={64} fill={col} opacity={on} letterSpacing="-1">{txt}</text>
  );
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #101833 0%, #1A2550 100%)" }} /></Fixed>
      <W>
        {new Array(30).fill(0).map((_, i) => <line key={`g${i}`} x1={-200 + i * 90} y1={-1200} x2={-200 + i * 90} y2={2200} stroke="rgba(140,170,255,0.07)" strokeWidth={2} />)}
        {new Array(40).fill(0).map((_, i) => <line key={`h${i}`} x1={-400} y1={-1200 + i * 90} x2={2400} y2={-1200 + i * 90} stroke="rgba(140,170,255,0.07)" strokeWidth={2} />)}
        {/* head in profile with the brain */}
        <g transform="translate(960 40) scale(0.88)">
          <path d="M -170 230 Q -230 40 -150 -110 Q -60 -240 90 -200 Q 230 -150 230 0 Q 240 60 280 110 Q 250 130 235 150 Q 250 200 215 215 Q 220 260 150 265 Q 120 330 130 400 L -110 400 Q -100 320 -170 230 Z"
            fill="#2A3664" stroke="#9FB4E8" strokeWidth={6} />
          <path d="M -150 -40 Q -150 -170 -20 -175 Q 130 -180 150 -40 Q 160 60 40 70 Q -40 90 -110 60 Q -160 30 -150 -40 Z" fill={brain} stroke="#FFFFFF" strokeWidth={4}
            style={{ filter: `drop-shadow(0 0 ${20 + 20 * cold}px ${cold > 0.5 ? "rgba(120,200,255,0.8)" : "rgba(255,150,170,0.6)"})` }} />
          {[[-90, -110, 60, -60], [-30, -140, 20, -20], [40, -120, 100, -60], [-110, -20, -40, 20]].map(([a, b, c, d], i) => (
            <path key={i} d={`M ${a} ${b} Q ${(a + c) / 2 + 20} ${(b + d) / 2 - 20} ${c} ${d}`} stroke="rgba(255,255,255,0.55)" strokeWidth={5} fill="none" strokeLinecap="round" />
          ))}
          {/* snowflakes flowing into the head */}
          {new Array(10).fill(0).map((_, i) => {
            const u = ((T * 0.7 + rand(i + 3)) % 1);
            const x = -420 + u * 330, y = -150 + rand(i + 8) * 260;
            return <text key={i} x={x} y={y} fontSize={44} fill="#BFE3FF" opacity={(1 - u) * cold}>❄</text>;
          })}
          {label(40, -280, "BRAIN SLOWS", cold)}
        </g>
        {/* the heart, stopping */}
        <g transform={`translate(700 430) scale(${1 + (1 - heartOff) * 0.08 * Math.max(0, Math.sin(T * 7))})`}>
          <path d="M 0 40 C -90 -30 -60 -110 0 -60 C 60 -110 90 -30 0 40 Z" fill={heartOff > 0.5 ? "#5A2A36" : "#FF5B4F"} stroke="#FFFFFF" strokeWidth={4} />
          {heartOff > 0.5 && <path d="M -70 -5 L 70 -5" stroke="#FF5B4F" strokeWidth={8} strokeLinecap="round" />}
        </g>
        {label(700, 560, "HEART STOPS", heartOff, "#FF8A80")}
        {/* oxygen need */}
        <g transform="translate(1060 250)">
          <rect x={0} y={0} width={90} height={300} rx={20} fill="#1E2A55" stroke="#9FB4E8" strokeWidth={5} />
          <rect x={10} y={10 + 280 * (1 - o2)} width={70} height={280 * o2} rx={14} fill="#6CF0A0" />
          <text x={45} y={-24} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={52} fill="#6CF0A0">O₂</text>
        </g>
        {label(1080, 620, "BARELY NEEDED", ease(t, 1.9, 2.2, 0, 1), "#6CF0A0")}
        <Particles t={T} n={30} x0={300} x1={1700} y0={-600} y1={1500} kind="snow" size={4} seed={6} o={0.35} />
      </W>
    </>
  );
};

// ================================================================ THE WARD (ten days later) and THE READING ROOM (today)
const Ward: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const open = act === "wake" ? ease(t, 0.5, 1.1, 0.06, 1) : 1;
  const para = act === "para" || (act === "wake" && t > 1.6); // "paralysed" (one shot that pushes in, no quick cut)
  const pip = fig("pip", abs, { x: 900, y: 600, mode: "lie", rotate: -8, headTilt: para ? -6 : -10 + open * 10, eyeOpen: open, expr: para ? "cry" : undefined,
    brow: para ? 9 : 2 - open * 2, browArch: para ? 0.45 : 1 + open * 0.6, mouth: para ? -0.5 : open * 0.3, look: para ? -0.5 : open * 0.4, hands: [[40, -11], [100, -11]] });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#2B3352" }} /></Fixed>
      <W>
        <rect x={-1000} y={-1100} width={3900} height={1940} fill="#3A3F66" />
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#262B48" />
        <line x1={-1000} y1={FLOOR} x2={2900} y2={FLOOR} stroke="rgba(255,255,255,0.22)" strokeWidth={3} />
        <rect x={1180} y={20} width={460} height={480} fill="#BFD0E6" stroke="#8693B0" strokeWidth={14} />
        <path d="M 1180 380 Q 1300 300 1420 350 Q 1540 290 1640 340 L 1640 500 L 1180 500 Z" fill="#E3EAF5" />
        <line x1={1410} y1={20} x2={1410} y2={500} stroke="#8693B0" strokeWidth={10} />
        <path d="M 1180 500 L 600 1300 L 1700 1300 L 1640 500 Z" fill="rgba(235,245,255,0.08)" />
        <rect x={640} y={600} width={560} height={40} rx={12} fill="#C9D3E6" />
        <rect x={640} y={640} width={560} height={30} fill="#6B7898" />
        {[660, 1170].map((x) => <rect key={x} x={x} y={670} width={14} height={FLOOR - 670} fill="#6B7898" />)}
        <path d="M 1050 582 Q 1120 556 1190 566 L 1196 600 L 1056 600 Z" fill="#E3E8F3" />
        <Figure pose={pip} />
        <path d="M 640 600 Q 760 560 900 590 L 1010 600 L 640 610 Z" fill="#7F93BF" />
        <Monitor x={260} y={300} w={320} h={180} t={t + 10} abs={abs} beat={0.01} temp={false} />
        <line x1={420} y1={480} x2={420} y2={FLOOR} stroke="#4A5A82" strokeWidth={10} />
        <rect x={1300} y={720} width={150} height={120} fill="#34416A" stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
        <rect x={1356} y={680} width={34} height={42} rx={8} fill="#5E7AA6" />
        {[-14, 0, 16].map((d, i) => <g key={i}><line x1={1373} y1={684} x2={1373 + d} y2={640} stroke="#6E8C6A" strokeWidth={4} /><circle cx={1373 + d} cy={636} r={10} fill={["#E5533D", "#FFB23F", "#E5533D"][i]} /></g>)}
        <Particles t={T} n={30} x0={400} x1={1700} y0={0} y1={1300} kind="dust" size={5} seed={8} o={0.8} />
      </W>
    </>
  );
};
const Reading: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const turn = act === "end" ? 1 : ease(t, 1.7, 2.0, 0, 1);
  const pip = fig("pip", abs, { x: 900, y: FLOOR, curve: 0.3, hipShift: 8, lean: 2, expr: turn > 0.5 ? "joy" : undefined, brow: turn > 0.5 ? 0 : 3, browArch: 1.2, mouth: 0.6,
    look: turn > 0.5 ? 0.7 : -0.7, headTilt: turn > 0.5 ? 6 : -4, hands: turn > 0.5 ? [[-30, -150], [60, -180]] : [[-60, -230], [-36, -150]], facing: 1 });
  const sk = skeleton(pip);
  const nk = worldPoint(pip, sk.neck);
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#2E2A44" }} /></Fixed>
      <W>
        <rect x={-1000} y={-1100} width={3900} height={1940} fill="#3E3758" />
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#2A2640" />
        <line x1={-1000} y1={FLOOR} x2={2900} y2={FLOOR} stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
        {/* the X-ray lightbox: a chest film */}
        <rect x={470} y={160} width={380} height={460} rx={14} fill="#B8C6DA" style={{ filter: "drop-shadow(0 0 24px rgba(200,230,255,0.35))" }} />
        <rect x={490} y={180} width={340} height={420} rx={8} fill="#1A2440" />
        <path d="M 660 210 L 660 560" stroke="#C9D9F0" strokeWidth={16} strokeLinecap="round" />
        {new Array(6).fill(0).map((_, i) => (
          <g key={i}>
            <path d={`M 650 ${250 + i * 48} Q 570 ${240 + i * 48} 530 ${290 + i * 48}`} stroke="#B8CCE8" strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d={`M 670 ${250 + i * 48} Q 750 ${240 + i * 48} 790 ${290 + i * 48}`} stroke="#B8CCE8" strokeWidth={9} fill="none" strokeLinecap="round" />
          </g>
        ))}
        {/* desk, the warm lamp, a mug, papers */}
        <rect x={980} y={600} width={600} height={30} rx={8} fill="#6A5A7A" />
        <rect x={1000} y={630} width={24} height={FLOOR - 630} fill="#55486A" />
        <rect x={1536} y={630} width={24} height={FLOOR - 630} fill="#55486A" />
        <path d="M 1440 600 L 1460 420 L 1380 380" stroke="#8A7AA0" strokeWidth={10} fill="none" />
        <path d="M 1330 360 L 1420 360 L 1400 400 L 1350 400 Z" fill="#FFD58A" />
        <path d="M 1350 400 L 1180 600 L 1560 600 L 1400 400 Z" fill="rgba(255,214,140,0.16)" />
        <rect x={1100} y={560} width={50} height={40} rx={8} fill="#C96A4A" />
        <rect x={1200} y={584} width={120} height={16} fill="#E9EFF8" transform="rotate(-4 1260 592)" />
        <rect x={1180} y={180} width={300} height={200} rx={8} fill="#4A4266" stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
        <text x={1330} y={300} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={40} fill="#E9EFF8">RADIOLOGI</text>
        <ellipse cx={pip.x!} cy={FLOOR - 160} rx={460} ry={320} fill="rgba(255,214,150,0.12)" />
        <Figure pose={pip} />
        {/* stethoscope + ID badge: she is a doctor again */}
        <path d={`M ${nk[0] - 18} ${nk[1] + 4} Q ${nk[0] - 22} ${nk[1] + 60} ${nk[0] + 4} ${nk[1] + 74} Q ${nk[0] + 26} ${nk[1] + 60} ${nk[0] + 18} ${nk[1] + 4}`} stroke="#4A5A82" strokeWidth={6} fill="none" />
        <circle cx={nk[0] + 4} cy={nk[1] + 80} r={10} fill="#A9B4CB" stroke="#4A5A82" strokeWidth={4} />
        <rect x={nk[0] + 22} y={nk[1] + 30} width={26} height={34} rx={4} fill="#5E7AA6" stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
        <Particles t={T} n={34} x0={200} x1={1700} y0={-400} y1={1300} kind="dust" size={5} seed={11} o={0.9} />
      </W>
      <W depth={1.4} blur={8}>
        <rect x={1650} y={-1200} width={260} height={3000} fill="#2A2640" />
      </W>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = { stream: Stream, heli: Heli, hospital: Hospital, explain: Explain, ward: Ward, reading: Reading };
