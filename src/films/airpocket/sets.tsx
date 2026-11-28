import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { CamLayer } from "../../shared/Camera";
import { basePose, BODY, CAST, Figure, handAt, Pose, worldPoint } from "../../shared/v2/Figure";
import { Layer, Orb, Pool, Sky2 } from "../../shared/v2/Set";
import { rand } from "../../shared/wobble";
import type { SetId } from "./timeline";

// AIR POCKET sets. Authored in 1920x1080 space (the vertical frame shows them as a 16:9 panel).
// Same rules as every v2 film: mid-key indigo, the figures are the brightest thing, one warm practical light,
// clean geometry with light edge lines. Underwater is the same indigo shifted a touch toward teal.
type Pt = [number, number];
export type SetProps = { act: string; t: number; abs: number; dur: number };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const snap = (t: number, at: number, from: number, to: number, len = 0.15) =>
  interpolate(t, [at, at + len], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
const ease = (t: number, a: number, b: number, from: number, to: number) =>
  interpolate(t, [a, b], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });

const blink = (abs: number, seed: number) => {
  const period = 150 + Math.floor(rand(seed) * 120);
  const ph = (abs + seed * 37) % period;
  return ph < 8 ? [0.5, 0.15, 0.1, 0.1, 0.1, 0.15, 0.5, 0.8][ph] : 1;
};
const fig = (who: keyof typeof CAST, abs: number, p: Partial<Pose>): Partial<Pose> => ({ ...basePose, who, t: abs, eyeOpen: blink(abs, who === "pip" ? 3 : 11),
  ...p });
// screen-fixed layers: the tall vertical panel shows stage y -316..1396, so they extend well beyond 1920x1080
const Fixed: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CamLayer depth={0}><div style={{ position: "absolute", left: -300, right: -300, top: -500, bottom: -500 }}>{children}</div></CamLayer>
);
const W: React.FC<{ children: React.ReactNode; depth?: number; blur?: number }> = ({ children, depth = 1, blur }) => (
  <CamLayer depth={depth}><Layer style={blur ? { filter: `blur(${blur}px)` } : undefined}>{children}</Layer></CamLayer>
);

export const UW = {
  top: "#2A4D74", mid: "#203B5E", deep: "#1A2C47", floor: "#2B3552", floorLit: "#3B4769", sand: "#4A5779",
  steel: "#2C3756", steelLit: "#38466B", steelDark: "#222B45", edge: "rgba(255,255,255,0.18)",
  hull: "#6B3A48", hullLit: "#87505C", house: "#A9B4CB", houseShade: "#8693B0", line: "#E2B356",
};
const path = (pts: Pt[], close = true) => "M " + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + (close ? " Z" : "");

// ================================================================ shared pieces
/** Underwater backdrop: gradient, soft god-rays, drifting particles (screen-fixed). */
const Underwater: React.FC<{ t: number; dark?: number }> = ({ t, dark = 0 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${UW.top} 0%, ${UW.mid} 45%, ${UW.deep} 100%)` }}>
    <svg width={2520} height={2080} style={{ position: "absolute" }}>
      {[600, 1060, 1480, 1900].map((x, i) => {
        const sw = Math.sin(t * 0.6 + i) * 40;
        return <path key={i} d={`M ${x - 60 + sw} -20 L ${x + 60 + sw} -20 L ${x + 420} 2100 L ${x - 200} 2100 Z`} fill="rgba(170,210,255,0.05)" />;
      })}
      {new Array(70).fill(0).map((_, i) => {
        const y = ((rand(i + 50) * 2100 - t * 14 * (0.5 + rand(i))) % 2100 + 2100) % 2100 - 60;
        const x = rand(i + 90) * 2520 + Math.sin(t * 0.8 + i) * 10;
        return <circle key={i} cx={x} cy={y} r={1 + rand(i + 7) * 2} fill="#CFE2FF" opacity={0.18 + rand(i + 3) * 0.2} />;
      })}
    </svg>
    {dark > 0 && <AbsoluteFill style={{ background: `rgba(6,10,22,${dark})` }} />}
  </AbsoluteFill>
);

/** Rising air bubbles from a point. */
const Bubbles: React.FC<{ x: number; y: number; t: number; n?: number; spread?: number; rise?: number; seed?: number }> = ({ x, y, t, n = 10, spread = 40, rise = 300, seed = 1 }) => (
  <g>
    {new Array(n).fill(0).map((_, i) => {
      const u = ((t * (0.6 + rand(i + seed) * 0.6) + rand(i + seed * 3)) % 1);
      const r = 3 + rand(i + seed * 5) * 7;
      return <circle key={i} cx={x + (rand(i + seed * 7) - 0.5) * spread + Math.sin(u * 9 + i) * 8} cy={y - u * rise} r={r * (0.6 + u * 0.6)}
        fill="rgba(220,236,255,0.08)" stroke="rgba(220,236,255,0.55)" strokeWidth={2} opacity={1 - u} />;
    })}
  </g>
);

/** A wavy sea surface; everything below y is water. */
const waveY = (x: number, t: number, amp: number) => amp * (Math.sin(x / 210 + t * 1.6) * 0.6 + Math.sin(x / 97 - t * 2.3) * 0.25 + Math.sin(x / 470 + t * 0.7) * 0.4);
const Sea: React.FC<{ y: number; t: number; amp: number; front?: boolean; day?: number }> = ({ y, t, amp, front, day = 0 }) => {
  const pts: Pt[] = [];
  for (let x = -600; x <= 2600; x += 30) pts.push([x, y + waveY(x, t + (front ? 1.3 : 0), amp)]);
  const d = path([...pts, [2600, y + 2000], [-600, y + 2000]]);
  const col = day > 0 ? ["#3E5D86", "#2A4366"] : front ? ["#22395C", "#192A45"] : ["#2C4670", "#1F3354"];
  return (
    <g>
      <defs>
        <linearGradient id={`sea${front ? 1 : 0}${day}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={col[0]} />
          <stop offset="40%" stopColor={col[1]} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#sea${front ? 1 : 0}${day})`} />
      <path d={"M " + pts.map((p) => p.join(" ")).join(" L ")} stroke={day > 0 ? "rgba(255,240,220,0.55)" : "rgba(210,225,255,0.45)"} strokeWidth={3} fill="none" />
      {amp > 30 && pts.filter((_, i) => i % 7 === 3).map((p, i) => (
        <path key={i} d={`M ${p[0] - 30} ${p[1] + 4} Q ${p[0]} ${p[1] - 10} ${p[0] + 34} ${p[1] + 6}`} stroke="rgba(225,235,255,0.5)" strokeWidth={4} fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
};

const Rain: React.FC<{ t: number; n?: number; o?: number }> = ({ t, n = 120, o = 0.35 }) => (
  <svg width={2520} height={2080} style={{ position: "absolute" }}>
    {new Array(n).fill(0).map((_, i) => {
      const y = ((rand(i + 11) * 2200 + t * 1500 * (0.7 + rand(i) * 0.5)) % 2200) - 60;
      const x = (rand(i + 31) * 2800 - (t * 500) % 2800 + 2800) % 2800 - 140;
      return <line key={i} x1={x} y1={y} x2={x - 14} y2={y + 46} stroke="#C9D7F2" strokeWidth={2} opacity={o * (0.5 + rand(i + 2) * 0.5)} />;
    })}
  </svg>
);

/** Storm clouds: soft dark lumps across the top of the sky. */
const Clouds: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {new Array(9).fill(0).map((_, i) => {
      const x = ((i * 260 + t * 18) % 2400) - 240;
      const y = 60 + rand(i + 5) * 140;
      const w = 260 + rand(i) * 200;
      return <ellipse key={i} cx={x} cy={y} rx={w} ry={70 + rand(i + 9) * 40} fill={i % 2 ? "#232C47" : "#28324F"} opacity={0.85} />;
    })}
  </g>
);

/**
 * The tugboat, side view. Origin = middle of the deck line; bow to the right. `rot` 180 = upside down.
 * `lit` = warm windows, `pocket` = the glowing air pocket (lower deckhouse, right side), `cut` = cutaway compartments.
 */
export const Tug: React.FC<{ x: number; y: number; s?: number; rot?: number; sy?: number; lit?: number; pocket?: number; cut?: boolean; mast?: boolean }> = ({ x, y, s = 1, rot = 0, sy = 1, lit = 1, pocket = 0, cut, mast = true }) => {
  const win = (on: number) => (on > 0.05 ? `rgba(255,214,150,${0.35 + 0.6 * on})` : "#1C2338");
  const hull = path([[-440, -14], [380, -14], [470, -64], [450, 30], [380, 110], [250, 132], [-360, 132], [-420, 110], [-446, 50]]);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s} ${s * sy})`}>
      {mast && <g stroke={UW.house} strokeWidth={10} strokeLinecap="round"><line x1={70} y1={-250} x2={70} y2={-420} /><line x1={30} y1={-385} x2={110} y2={-385} /></g>}
      {/* stack */}
      <path d={path([[-150, -170], [-140, -262], [-86, -262], [-80, -170]])} fill={UW.hull} stroke={UW.edge} strokeWidth={2} />
      <rect x={-146} y={-250} width={62} height={14} fill={UW.house} opacity={0.8} />
      {/* deckhouse */}
      <rect x={-200} y={-174} width={420} height={176} rx={10} fill={UW.house} />
      <rect x={-60} y={-262} width={230} height={96} rx={8} fill={UW.houseShade} />
      <rect x={-200} y={-174} width={420} height={176} rx={10} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-44 + i * 52} y={-246} width={38} height={34} rx={4} fill={win(lit)} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-160 + i * 62} cy={-110} r={16} fill={win(i === 5 ? Math.max(lit, pocket) : lit)} />)}
      {[0, 1].map((i) => <circle key={i} cx={-130 + i * 280} cy={-46} r={14} fill={win(lit * 0.7)} />)}
      {/* rudder + propeller under the stern (on top once she's capsized: it sells "upside down") */}
      <path d="M -430 70 L -396 70 L -392 176 L -436 176 Z" fill="#4A2A35" stroke={UW.edge} strokeWidth={2} />
      <line x1={-360} y1={110} x2={-360} y2={150} stroke="#4A2A35" strokeWidth={10} />
      <ellipse cx={-360} cy={128} rx={10} ry={44} fill="#B88A3E" />
      <ellipse cx={-360} cy={128} rx={30} ry={9} fill="#9C7433" />
      {/* hull */}
      <path d={hull} fill={UW.hull} />
      <path d="M -440 -14 L 380 -14 L 470 -64" stroke="rgba(255,255,255,0.35)" strokeWidth={3} fill="none" />
      <path d="M -430 30 L 440 30" stroke={UW.hullLit} strokeWidth={8} />
      {[-380, -250, -120, 10, 140, 270].map((fx) => <circle key={fx} cx={fx} cy={64} r={20} fill="#1E2438" stroke="rgba(255,255,255,0.12)" strokeWidth={2} />)}
      {cut && (
        <g>
          {[[-190, -164, 120, 156], [-62, -164, 120, 156], [66, -164, 140, 156], [-340, 0, 260, 120], [-70, 0, 300, 120]].map(([cx, cy, w, h], i) => (
            <rect key={i} x={cx} y={cy} width={w} height={h} fill={UW.steelDark} stroke="rgba(255,255,255,0.22)" strokeWidth={3} />
          ))}
        </g>
      )}
      {pocket > 0 && (
        <g>
          <Pool x={150} y={-110} rx={150} ry={120} color="210,230,255" o={0.45 * pocket} />
          <circle cx={150} cy={-110} r={18} fill={`rgba(235,244,255,${0.9 * pocket})`} />
        </g>
      )}
    </g>
  );
};

/** Steel wall plates with seams and rivets, filling a rect. */
const Plates: React.FC<{ x: number; y: number; w: number; h: number; step?: number; fill?: string }> = ({ x, y, w, h, step = 240, fill = UW.steel }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={fill} />
    {new Array(Math.ceil(w / step)).fill(0).map((_, i) => (
      <g key={i}>
        <line x1={x + i * step} y1={y} x2={x + i * step} y2={y + h} stroke="rgba(255,255,255,0.08)" strokeWidth={3} />
        {new Array(Math.ceil(h / 90)).fill(0).map((__, j) => <circle key={j} cx={x + i * step + 14} cy={y + 30 + j * 90} r={4} fill="rgba(255,255,255,0.1)" />)}
      </g>
    ))}
  </g>
);

/** Water body from y down (drawn OVER figures so submerged parts are tinted), with a moving surface line. */
const WaterOver: React.FC<{ y: number; t: number; x0?: number; x1?: number; o?: number; ripple?: number }> = ({ y, t, x0 = -200, x1 = 2120, o = 0.78, ripple = 6 }) => {
  const pts: Pt[] = [];
  for (let x = x0; x <= x1; x += 24) pts.push([x, y + Math.sin(x / 60 + t * 3) * ripple * 0.5 + Math.sin(x / 23 - t * 4) * ripple * 0.2]);
  return (
    <g>
      <defs>
        <linearGradient id="wover" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={`rgba(40,80,120,${o * 0.8})`} />
          <stop offset="100%" stopColor={`rgba(14,26,46,${Math.min(1, o + 0.15)})`} />
        </linearGradient>
      </defs>
      <path d={path([...pts, [x1, y + 1400], [x0, y + 1400]])} fill="url(#wover)" />
      <path d={"M " + pts.map((p) => p.join(" ")).join(" L ")} stroke="rgba(190,220,255,0.7)" strokeWidth={4} fill="none" />
    </g>
  );
};

// ================================================================ MAP (Nigeria, the platform offshore)
const MapSet: React.FC<SetProps> = ({ t }) => {
  const coast: Pt[] = [];
  for (let x = -100; x <= 2020; x += 40) {
    const delta = Math.exp(-(((x - 900) / 280) ** 2)) * 150; // the Niger delta bulge
    coast.push([x, 380 + delta + Math.sin(x / 70) * 8 + (x > 1300 ? (x - 1300) * 0.08 : 0)]);
  }
  const pulse = 0.5 + 0.5 * Math.sin(t * 5);
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: `linear-gradient(180deg, #2A4570 0%, #1F3455 100%)` }} /></Fixed>
      <W>
        {[0, 1, 2, 3].map((i) => <path key={i} d={"M " + coast.map(([x, y]) => `${x} ${y + 40 + i * 50}`).join(" L ")} stroke="rgba(200,220,255,0.06)" strokeWidth={3} fill="none" />)}
        <path d={path([[-100, -900], [2020, -900], ...coast.slice().reverse()])} fill="#4C5F8A" />
        <path d={"M " + coast.map((p) => p.join(" ")).join(" L ")} stroke="rgba(255,255,255,0.35)" strokeWidth={4} fill="none" />
        {[[760, 320, 870, 470], [930, 310, 920, 520], [1100, 320, 1000, 470]].map(([a, b, c, d], i) => (
          <path key={i} d={`M ${a} ${b} Q ${(a + c) / 2 + 40} ${(b + d) / 2} ${c} ${d}`} stroke="rgba(150,180,230,0.25)" strokeWidth={5} fill="none" />
        ))}
        <text x={900} y={250} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={80} letterSpacing="0.2em" fill="rgba(240,244,252,0.9)">NIGERIA</text>
        <path d="M 1010 560 L 1180 790" stroke="rgba(255,255,255,0.4)" strokeWidth={3} strokeDasharray="10 12" />
        <text x={1210} y={680} fontFamily="JetBrains Mono" fontWeight={800} fontSize={50} fill="rgba(240,244,252,0.85)">~30 KM</text>
        <circle cx={1190} cy={800} r={40 + pulse * 30} fill="none" stroke="rgba(255,214,150,0.5)" strokeWidth={3} opacity={1 - pulse * 0.6} />
        <Tug x={1190} y={800} s={0.09} lit={1} />
        <circle cx={1190} cy={800} r={9} fill="#FFD9A0" />
      </W>
    </>
  );
};

// ================================================================ SEA (the tug at night in the swell)
const SeaSet: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const amp = act === "huge" || act.startsWith("lean") || act === "flip" ? 70 : 36;
  let rot = Math.sin(T * 1.4) * 4;
  let sy = 1;
  if (act === "lean") rot = ease(t, 0.1, 0.9, 2, 30);
  if (act === "flip") rot = ease(t, 0.0, 0.6, 30, 178);
  const x = 960;
  const flipSink = act === "flip" ? ease(t, 0.3, 1.2, 0, 40) : 0;
  const y = 700 + waveY(x, T, amp) * 0.8 + flipSink;
  const lit = act === "flip" ? interpolate(t, [0.2, 0.5], [1, 0], clamp) : 1;
  return (
    <>
      <Fixed><Sky2 t={T} /></Fixed>
      <W depth={0.15}><Orb x={1650} y={150} r={22} /><Clouds t={T} /></W>
      <W depth={0.6}><Sea y={640} t={T * 0.8} amp={amp * 0.6} /></W>
      <W>
        <Pool x={x} y={y - 120} rx={500} ry={260} o={0.18 * lit} />
        <Tug x={x} y={y} rot={rot} sy={sy} lit={lit} />
        <Sea y={720} t={T} amp={amp} front />
        {act === "flip" && t > 0.4 && (
          <g opacity={interpolate(t, [0.4, 1.4], [1, 0], clamp)}>
            {new Array(14).fill(0).map((_, i) => {
              const a = (i / 13) * Math.PI;
              const u = interpolate(t, [0.4, 1.2], [0, 1], clamp);
              return <circle key={i} cx={x + Math.cos(a) * (200 + u * 320) * (i % 2 ? 1 : -1)} cy={700 - Math.sin(a) * 160 * u + u * u * 80} r={10 + rand(i) * 12} fill="rgba(225,235,255,0.7)" />;
            })}
          </g>
        )}
      </W>
      <Fixed><Rain t={T} o={act === "wide" ? 0.25 : 0.4} /></Fixed>
    </>
  );
};

// ================================================================ GALLEY (you, the cook)
const Galley: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const sway = Math.sin(T * 1.4) * 1.2;
  const stir = Math.sin(T * 6) * 10;
  const pip = fig("pip", abs, { x: 900, y: 860, facing: 1, curve: 0.45, hipShift: 10, mouth: act === "age" ? 0.7 : 0.4, brow: -2, browArch: 1.3, look: act === "age" ? -0.6 : 0,
    hands: [[86 + stir * 0.3, -150], [96 + stir, -168]], headTilt: act === "age" ? -6 : 0, warm: 0.6 });
  const hand = handAt(pip, 1);
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: UW.steelDark }} /></Fixed>
      <W>
        <g transform={`rotate(${sway} 960 540)`}>
          <Plates x={-200} y={-800} w={2400} h={1700} fill="#323E60" />
          {/* porthole with the storm outside */}
          <circle cx={1500} cy={360} r={110} fill="#1B2B47" stroke="#8693B0" strokeWidth={18} />
          <clipPath id="porthole"><circle cx={1500} cy={360} r={100} /></clipPath>
          <g clipPath="url(#porthole)">
            <path d={`M 1380 ${380 + Math.sin(T * 1.6) * 30} Q 1500 ${330 + Math.sin(T * 1.6 + 1) * 30} 1620 ${380 + Math.sin(T * 1.6 + 2) * 30} L 1620 480 L 1380 480 Z`} fill="#2C4670" />
          </g>
          {/* pan rail with hanging utensils */}
          <line x1={300} y1={250} x2={760} y2={250} stroke="#8693B0" strokeWidth={8} strokeLinecap="round" />
          {[360, 460, 560, 680].map((ux, i) => (
            <g key={i} transform={`rotate(${Math.sin(T * 1.4 + i) * 6 - sway * 2} ${ux} 250)`}>
              <line x1={ux} y1={250} x2={ux} y2={330 + i * 12} stroke="#9AA6C0" strokeWidth={5} />
              {i % 2 ? <circle cx={ux} cy={360 + i * 12} r={30} fill="#6A7694" /> : <ellipse cx={ux} cy={350 + i * 12} rx={16} ry={26} fill="#7A86A3" />}
            </g>
          ))}
          {/* warm lamp */}
          <line x1={960} y1={-800} x2={960} y2={120} stroke="#3A4256" strokeWidth={4} />
          <path d="M 920 120 L 1000 120 L 1020 160 L 900 160 Z" fill="#59627C" />
          <ellipse cx={960} cy={164} rx={40} ry={10} fill="#FFE7A8" />
          <Pool x={960} y={520} rx={700} ry={520} o={0.16} />
          {/* stove + counter, flush on the floor */}
          <rect x={-200} y={860} width={2400} height={900} fill="#1E2640" />
          <rect x={980} y={640} width={420} height={220} rx={6} fill="#4A5679" />
          <rect x={980} y={640} width={420} height={18} fill="#6B7898" />
          {[1060, 1180, 1300].map((kx) => <circle key={kx} cx={kx} cy={780} r={18} fill="#2B3352" stroke="#8693B0" strokeWidth={3} />)}
          <rect x={1060} y={572} width={140} height={68} rx={8} fill="#7E8AA6" />
          <rect x={1052} y={566} width={156} height={12} rx={4} fill="#9AA6C0" />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${1100 + i * 30} 556 q ${10 + Math.sin(T * 2 + i) * 8} -40 0 -80`} stroke="rgba(230,236,250,0.22)" strokeWidth={6} fill="none" strokeLinecap="round" />)}
          <rect x={300} y={700} width={360} height={160} rx={6} fill="#3B4769" />
          <rect x={300} y={700} width={360} height={14} fill="#56638A" />
          <Figure pose={pip} />
          {/* ladle in your hand, into the pot */}
          <line x1={hand[0]} y1={hand[1]} x2={1130 + stir * 0.5} y2={600} stroke="#B9C3D8" strokeWidth={7} strokeLinecap="round" />
        </g>
      </W>
    </>
  );
};

// ================================================================ BUNK (5 a.m.)
const Bunk: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const sway = Math.sin(T * 1.4) * 2;
  const walk = act === "walk";
  const px = walk ? interpolate(t, [0, 1.6], [820, 1240], clamp) : 760;
  const pip = walk
    ? fig("pip", abs, { x: px, y: 880, facing: 1, stride: 1, phase: T * 6, armSwing: 0.7, curve: 0.4, mouth: -0.2, brow: 2, eyeOpen: 0.7 })
    : fig("pip", abs, { x: 700, y: 760, facing: 1, mode: "sit", curve: 0.6, lean: 6, brow: 4, browArch: 0.7, mouth: -0.3, eyeOpen: 0.55 * blink(abs, 3), headTilt: 6,
      hands: snap(t, 0.4, 0, 1) > 0.5 ? [[50, -140], [-46, -300]] : undefined });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: UW.steelDark }} /></Fixed>
      <W>
        <g transform={`rotate(${sway} 960 540)`}>
          <Plates x={-200} y={-800} w={2400} h={1700} fill="#2E3A5B" />
          {/* bunk beds, flush */}
          <rect x={380} y={420} width={640} height={34} rx={8} fill="#56638A" />
          <rect x={390} y={380} width={620} height={44} rx={14} fill="#6E7EA6" />
          <rect x={380} y={760} width={640} height={30} rx={8} fill="#56638A" />
          <rect x={390} y={724} width={620} height={40} rx={14} fill="#6E7EA6" />
          <rect x={360} y={360} width={22} height={520} fill="#47536F" />
          <rect x={1018} y={360} width={22} height={520} fill="#47536F" />
          <path d="M 540 724 Q 640 700 760 724" stroke="rgba(255,255,255,0.15)" strokeWidth={4} fill="none" />
          {/* the clock: the scene's warm practical */}
          <rect x={1160} y={300} width={220} height={100} rx={12} fill="#141A2C" stroke="#56638A" strokeWidth={4} />
          <text x={1270} y={372} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={60} fill="#FFB86B">05:00</text>
          <Pool x={1270} y={350} rx={300} ry={180} o={0.22} />
          {/* door to the toilet */}
          <rect x={1460} y={420} width={260} height={460} rx={10} fill="#3E4A6E" stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
          <circle cx={1500} cy={660} r={12} fill="#9AA6C0" />
          <rect x={1540} y={470} width={100} height={52} rx={6} fill="#56638A" />
          <text x={1590} y={508} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={32} fill="#DDE4F2">WC</text>
          <rect x={-200} y={880} width={2400} height={900} fill="#1E2640" />
          <Figure pose={pip} />
        </g>
      </W>
    </>
  );
};

// ================================================================ FLOOD (the corridor, now upside down, filling)
const Flood: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const swept = act === "swept";
  const wl = swept ? -200 : interpolate(t, [0, 1.1], [1040, 300], { ...clamp, easing: Easing.out(Easing.quad) });
  const pip = swept
    ? fig("pip", abs, { x: interpolate(t, [0, 1.5], [420, 1500], clamp), y: 640 + Math.sin(t * 4) * 40, rotate: 25 + Math.sin(t * 5) * 18, facing: 1, mouthOpen: 0.4, brow: 6, browArch: 0.6,
      hands: [[-80, -280], [90, -240]], eyeOpen: 0.9 })
    : fig("pip", abs, { x: 900, y: 900, facing: -1, curve: -0.2, lean: -6, mouthOpen: 0.6, brow: 8, browArch: 0.5, hands: snap(t, 0.15, 0, 1) > 0.5 ? [[-60, -190], [70, -200]] : undefined });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: UW.steelDark }} /></Fixed>
      <W>
        <Plates x={-300} y={-800} w={2600} h={2600} fill="#2C3858" />
        {/* the old floor is now the ceiling: grating up top; the ceiling lights are now down at your feet */}
        <rect x={-300} y={-800} width={2600} height={930} fill="#232C47" />
        {new Array(30).fill(0).map((_, i) => <line key={i} x1={-300 + i * 90} y1={90} x2={-300 + i * 90} y2={130} stroke="rgba(255,255,255,0.12)" strokeWidth={4} />)}
        <line x1={-300} y1={130} x2={2300} y2={130} stroke="rgba(255,255,255,0.22)" strokeWidth={3} />
        {[300, 900, 1500].map((dx) => (
          <g key={dx}>
            <rect x={dx - 120} y={180} width={240} height={720} rx={8} fill="#36436A" stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
            <circle cx={dx + 80} cy={360} r={11} fill="#8693B0" />
          </g>
        ))}
        <rect x={-300} y={900} width={2600} height={900} fill="#1E2640" />
        {[500, 1300].map((lx) => (
          <g key={lx}>
            <rect x={lx - 90} y={900} width={180} height={30} rx={6} fill="#56638A" />
            <rect x={lx - 70} y={928} width={140} height={14} rx={4} fill="#FFE7A8" opacity={swept ? 0.3 : 0.9} />
            <Pool x={lx} y={860} rx={300} ry={160} o={swept ? 0.06 : 0.22} />
          </g>
        ))}
        {!swept && <Figure pose={pip} />}
        <WaterOver y={wl} t={T} o={swept ? 0.7 : 0.75} ripple={swept ? 0 : 18} />
        {swept && (
          <g>
            <Figure pose={pip} />
            <rect x={-300} y={-800} width={2600} height={2600} fill="rgba(40,80,120,0.18)" />
            <Bubbles x={pip.x! - 40} y={pip.y! - 100} t={t} n={16} spread={120} rise={420} seed={4} />
          </g>
        )}
        {!swept && <Bubbles x={700} y={1000} t={t} n={14} spread={900} rise={500} seed={2} />}
      </W>
    </>
  );
};

// ================================================================ POCKET (the air bubble in the upside-down toilet)
// The old floor is overhead (y 0..170) with the toilet and sink hanging from it; water fills everything from WL down.
// The two mattresses are wedged against the wall (they don't float up), so during the wait you SEE the water climb
// over them, hour by hour.
const MATTRESS = ["mattress", "h10", "h24", "rising", "h48", "breath", "h60", "light", "emptyPocket"];
const pocketWL = (act: string, t: number) => {
  switch (act) {
    case "mattress": return 640;
    case "h10": return 612;
    case "h24": return 592;
    case "rising": return interpolate(t, [0, 1.4], [592, 566], clamp);
    case "h48": return 558;
    case "breath": return 549;
    case "h60": case "light": return 540;
    case "emptyPocket": return 534;
    default: return 600;
  }
};
const DARK: Record<string, number> = {
  hook: 0.55, breathe: 0.45, dark: 0.85, dark2: 0.75, cold: 0.4, barely: 0.35, mattress: 0.3, h10: 0.35, h24: 0.42, rising: 0.48,
  h48: 0.55, breath: 0.62, h60: 0.7, light: 0.55, emptyPocket: 0.62, wait: 0.3,
};
/** The meme key: a gold key whose bow is a laughing face. Drawn by us, semi-transparent, bobbing in the water. */
const LaughKey: React.FC<{ x: number; y: number; t: number; o?: number }> = ({ x, y, t, o = 0.72 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2.1) * 6}) rotate(${-18 + Math.sin(t * 1.3) * 6}) scale(0.62)`} opacity={o}>
    <defs>
      <radialGradient id="gold" cx="40%" cy="35%">
        <stop offset="0%" stopColor="#FFE9A6" />
        <stop offset="55%" stopColor="#E9B43C" />
        <stop offset="100%" stopColor="#B57E22" />
      </radialGradient>
    </defs>
    {/* shaft + bit */}
    <rect x={70} y={-18} width={250} height={36} rx={12} fill="url(#gold)" stroke="#A8731C" strokeWidth={4} />
    <rect x={250} y={14} width={26} height={44} rx={5} fill="url(#gold)" stroke="#A8731C" strokeWidth={4} />
    <rect x={292} y={14} width={26} height={30} rx={5} fill="url(#gold)" stroke="#A8731C" strokeWidth={4} />
    {/* the bow: a laughing face */}
    <circle cx={0} cy={0} r={96} fill="url(#gold)" stroke="#A8731C" strokeWidth={5} />
    <path d="M -54 -40 Q -36 -62 -14 -44" stroke="#5A3A10" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M 14 -44 Q 36 -62 54 -40" stroke="#5A3A10" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M -50 -14 Q -34 -32 -18 -14" stroke="#3A2408" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M 18 -14 Q 34 -32 50 -14" stroke="#3A2408" strokeWidth={9} fill="none" strokeLinecap="round" />
    <path d="M -54 8 Q 0 2 54 8 Q 50 74 0 78 Q -50 74 -54 8 Z" fill="#3A1A0A" />
    <path d="M -48 10 Q 0 4 48 10 L 44 24 Q 0 18 -44 24 Z" fill="#FFF6E0" />
    <ellipse cx={0} cy={60} rx={26} ry={12} fill="#E0606A" />
    <ellipse cx={-68} cy={20} rx={14} ry={9} fill="rgba(230,110,80,0.35)" />
    <ellipse cx={68} cy={20} rx={14} ry={9} fill="rgba(230,110,80,0.35)" />
  </g>
);
const Pocket: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const wl = pocketWL(act, t);
  const onMattress = MATTRESS.includes(act);
  const empty = act === "emptyPocket";
  const arrive = act === "arrive";
  const emerge = arrive ? interpolate(t, [0.1, 0.5], [180, 0], { ...clamp, easing: Easing.out(Easing.back(1.4)) }) : 0;
  const lightOn = act === "light" ? interpolate(t, [0.15, 0.5], [0, 1], clamp) : 0;
  const shiver = act === "cold" ? Math.sin(T * 45) * 2.5 : 0;
  const sink = act === "barely" ? 34 : 0; // water right at your chin
  const MTOP = 520; // top of the upper mattress (fixed)
  // a different pose every hour: on your back, curled on your side, hand on chest, gasping, fading
  const lie: Record<string, Partial<Pose>> = {
    mattress: { brow: 4, eyeOpen: 0.9, headTilt: 0 },
    h10: { brow: 3, browArch: 0.8, eyeOpen: 0.85, headTilt: -10, look: -0.4 },
    h24: { brow: 6, browArch: 0.6, eyeOpen: 0.7, headTilt: 8, mouth: -0.4 },
    rising: { brow: 8, browArch: 0.5, eyeOpen: 1, headTilt: -14, look: 0.6, mouthOpen: 0.25 },
    h48: { brow: 9, browArch: 0.5, eyeOpen: 0.55, headTilt: 12, mouth: -0.5 },
    breath: { brow: 10, browArch: 0.4, eyeOpen: 0.6, mouthOpen: 0.3 },
    h60: { brow: 7, browArch: 0.5, eyeOpen: 0.3, headTilt: 16, mouth: -0.3 },
    light: { brow: 2, browArch: 1.4, eyeOpen: 1, look: 0.8, headTilt: 14 * lightOn, mouthOpen: 0.3 * lightOn },
  };
  const pip: Partial<Pose> = onMattress
    ? fig("pip", abs, { x: 780, y: MTOP + 4, mode: "lie", facing: 1, mouth: -0.3, ...lie[act], eyeOpen: (lie[act]?.eyeOpen ?? 0.9) * blink(abs, 3) })
    : fig("pip", abs, { x: 760 + shiver, y: wl + 206 + emerge + sink + Math.sin(T * 2.2) * 4, facing: 1, curve: 0.3, hipShift: 4,
      brow: act === "dark" || act === "dark2" ? 9 : act === "small" || act === "barely" ? 8 : act === "cold" ? 7 : 4, browArch: 0.6, mouth: -0.2,
      mouthOpen: arrive ? 0.6 : act === "callout" ? 0.7 : act === "hook" || act === "breathe" || act === "barely" ? 0.25 : 0,
      look: act === "upside" ? -0.4 : act === "nobody" ? 0.8 : act === "callout" ? 0.5 : 0, headTilt: act === "upside" ? -10 : act === "callout" ? -8 : 0,
      hands: act === "callout" ? [[46, -232], [80, -205]] : [[-70 + Math.sin(T * 3) * 10, -200], [80 - Math.sin(T * 3) * 10, -205]] });
  const dark = DARK[act] ?? 0.15;
  const face: Pt = empty ? [820, 470] : onMattress ? [pip.x! + 100, pip.y! - 40] : [pip.x!, pip.y! - 236];
  const showKey = false; // the meme key was removed at the user's request
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: UW.steelDark }} /></Fixed>
      <W>
        <Plates x={-200} y={-800} w={2400} h={2600} fill={UW.steel} />
        <rect x={-200} y={-800} width={420} height={2600} fill="#263150" />
        <line x1={220} y1={-800} x2={220} y2={1800} stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
        {/* overhead: the old floor, tiled, with the deck beams above it */}
        <rect x={-200} y={-800} width={2400} height={970} fill="#2F3B5E" />
        {new Array(24).fill(0).map((_, i) => <line key={i} x1={-200 + i * 110} y1={-60} x2={-200 + i * 110} y2={170} stroke="rgba(255,255,255,0.07)" strokeWidth={3} />)}
        {[-520, -300, -80].map((by) => <rect key={by} x={-200} y={by} width={2400} height={46} fill="#263150" stroke="rgba(255,255,255,0.1)" strokeWidth={2} />)}
        {[200, 700, 1200, 1700].map((bx) => <rect key={bx} x={bx} y={-800} width={40} height={760} fill="#28345A" />)}
        <line x1={-200} y1={170} x2={2200} y2={170} stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
        {/* the toilet, upside down: flange, pedestal, bowl, seat, tank with flush lever */}
        <g transform="translate(1120 170)">
          <rect x={110} y={0} width={110} height={140} rx={10} fill="#B6C0D4" stroke="rgba(255,255,255,0.5)" strokeWidth={3} />
          <rect x={196} y={112} width={30} height={10} rx={4} fill="#7E8AA6" />
          <rect x={-58} y={0} width={116} height={16} rx={5} fill="#A9B4CB" />
          <path d="M -40 16 L 40 16 L 32 84 L -32 84 Z" fill="#C3CCDD" />
          <path d="M -100 84 Q -104 168 0 176 Q 104 168 100 84 Z" fill="#D2D9E6" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
          <ellipse cx={0} cy={176} rx={104} ry={24} fill="#E4E9F2" />
          <ellipse cx={0} cy={176} rx={72} ry={13} fill="#2B3352" />
        </g>
        {/* the sink, upside down, and the mirror */}
        <g transform="translate(1500 170)">
          <rect x={-14} y={0} width={28} height={120} fill="#A9B4CB" />
          <path d="M -90 120 L 90 120 L 74 170 Q 0 186 -74 170 Z" fill="#D2D9E6" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
          <path d="M 40 120 L 40 98 L 64 98" stroke="#9AA6C0" strokeWidth={10} fill="none" strokeLinecap="round" />
          <rect x={-70} y={230} width={140} height={110} rx={8} fill="#5E7AA6" stroke="#9AA6C0" strokeWidth={6} />
          <path d="M -40 250 L -10 320" stroke="rgba(255,255,255,0.35)" strokeWidth={8} />
        </g>
        <rect x={1700} y={170} width={240} height={700} fill="#36436A" stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
        <circle cx={1740} cy={420} r={11} fill="#8693B0" />
        <Pool x={face[0]} y={face[1]} rx={520} ry={360} color="215,230,255" o={empty ? 0.08 : 0.3} />
        {lightOn > 0 && <Pool x={1450} y={wl + 260} rx={700} ry={380} color="255,214,150" o={0.6 * lightOn} />}
        {onMattress && (
          <g>
            <rect x={540} y={MTOP + 52} width={580} height={60} rx={22} fill="#5D6E96" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
            <rect x={590} y={MTOP} width={540} height={56} rx={20} fill="#6E80AA" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
            {[680, 800, 920, 1040].map((sx) => <circle key={sx} cx={sx} cy={MTOP + 28} r={4} fill="rgba(255,255,255,0.3)" />)}
          </g>
        )}
        {!empty && <Figure pose={pip} />}
        {showKey && <LaughKey x={1300} y={wl - 6} t={T} />}
        <WaterOver y={wl} t={T} o={0.8} ripple={arrive ? 22 * (1 - Math.min(1, t)) + 6 : 6} />
        {showKey && <LaughKey x={1300} y={wl - 6} t={T} o={0.25} />}
        {lightOn > 0 && (
          <g opacity={lightOn}>
            <path d={`M 1700 1100 L 1520 ${wl + 30} L 1380 ${wl + 30} L 1300 1100 Z`} fill="rgba(255,214,150,0.2)" />
            <circle cx={1520} cy={wl + 330} r={26} fill="#FFE3B0" opacity={0.9} />
          </g>
        )}
        {!onMattress && (
          <g>
            {[0, 1].map((k) => {
              const u = (t * 0.7 + k * 0.5) % 1;
              return <ellipse key={k} cx={pip.x!} cy={wl + 4} rx={80 + u * 160} ry={8 + u * 14} fill="none" stroke="rgba(210,230,255,0.5)" strokeWidth={3} opacity={1 - u} />;
            })}
          </g>
        )}
      </W>
      <W>
        <defs>
          <radialGradient id="pocketDark" gradientUnits="userSpaceOnUse" cx={face[0]} cy={face[1]} r={640}>
            <stop offset="0%" stopColor="rgba(4,6,16,0)" />
            <stop offset="100%" stopColor={`rgba(4,6,16,${dark})`} />
          </radialGradient>
        </defs>
        <rect x={-3000} y={-3000} width={8000} height={8000} fill="url(#pocketDark)" />
      </W>
    </>
  );
};

// ================================================================ SEABED (the tug, upside down, 30 m down)
// World: the surface is at y = -1500, the seabed at y = 900. The pocket glows in the lower deckhouse.
const SEABED = 900;
const Seabed: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const sinking = act === "sink";
  const sinkY = sinking ? interpolate(t, [0, 0.9], [-700, 0], { ...clamp, easing: Easing.in(Easing.quad) }) : 0;
  const deckY = SEABED - 262 + sinkY;
  const pocket = act === "empty" || sinking ? 0 : 1;
  const cut = act === "crew" || act === "pocketglow";
  const pw: Pt = [960 - 150, deckY + 110]; // the air-pocket cabin (lower deckhouse, now upside down)
  const puff = sinking ? interpolate(t, [0.9, 2], [0, 1], clamp) : 0;
  const ruler = act === "up" || act === "up2";
  const diverDown = act === "divers";
  const diverY = diverDown ? interpolate(t, [0, 1.6], [200, 520], clamp) : 0;
  return (
    <>
      <Fixed><Underwater t={T} dark={act === "empty" ? 0.25 : 0} /></Fixed>
      <W>
        {/* surface + storm, far above */}
        <rect x={-3000} y={-4000} width={8000} height={2500} fill="#1A2238" />
        <g transform="translate(0 -1720)"><Clouds t={T + 30} /></g>
        <path d={"M -3000 -1500 " + new Array(80).fill(0).map((_, i) => `L ${-3000 + i * 100} ${-1500 + Math.sin(i * 0.9 + T * 2) * 26}`).join(" ") + " L 5000 -1500"} stroke="rgba(200,225,255,0.7)" strokeWidth={6} fill="none" />
        {new Array(50).fill(0).map((_, i) => {
          const y = -2200 + ((rand(i) * 700 + T * 1400) % 700);
          const x = -400 + rand(i + 9) * 2800;
          return <line key={i} x1={x} y1={y} x2={x - 12} y2={y + 40} stroke="#C9D7F2" strokeWidth={3} opacity={0.35} />;
        })}
        <rect x={-3000} y={-1500} width={8000} height={2400} fill="url(#depthGrad)" />
        <defs>
          <linearGradient id="depthGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(60,110,160,0.55)" />
            <stop offset="100%" stopColor="rgba(20,34,58,0.0)" />
          </linearGradient>
        </defs>
        {/* seabed: sand, rocks, a few sea fans */}
        <path d={`M -3000 ${SEABED} ` + new Array(40).fill(0).map((_, i) => `L ${-3000 + i * 200} ${SEABED + Math.sin(i * 1.7) * 14}`).join(" ") + ` L 5000 ${SEABED} L 5000 2400 L -3000 2400 Z`} fill={UW.sand} />
        <path d={`M -3000 ${SEABED} ` + new Array(40).fill(0).map((_, i) => `L ${-3000 + i * 200} ${SEABED + Math.sin(i * 1.7) * 14}`).join(" ")} stroke="rgba(255,255,255,0.22)" strokeWidth={3} fill="none" />
        <rect x={-3000} y={SEABED + 60} width={8000} height={2400} fill="#3A4668" />
        {[[200, 1.2], [520, 0.7], [1560, 1.0], [1820, 0.6], [-300, 1.3], [2300, 1.1]].map(([rx, s], i) => (
          <path key={i} d={`M ${rx - 90 * s} ${SEABED + 6} Q ${rx - 70 * s} ${SEABED - 70 * s} ${rx} ${SEABED - 80 * s} Q ${rx + 80 * s} ${SEABED - 60 * s} ${rx + 100 * s} ${SEABED + 6} Z`} fill="#344064" stroke="rgba(255,255,255,0.16)" strokeWidth={2} />
        ))}
        {[[360, 1], [1700, 0.8], [-100, 0.9]].map(([fx, s], i) => (
          <g key={i} transform={`translate(${fx} ${SEABED}) scale(${s}) rotate(${Math.sin(T + i) * 4})`}>
            {[-30, -10, 10, 30].map((a) => <path key={a} d={`M 0 0 Q ${a} -60 ${a * 2.2} -130`} stroke="#5A4B78" strokeWidth={8} fill="none" strokeLinecap="round" />)}
          </g>
        ))}
        {/* the down-line the divers follow */}
        {(diverDown || ruler || act === "empty") && <line x1={1420} y1={-1500} x2={1420} y2={SEABED} stroke={UW.line} strokeWidth={5} opacity={0.7} />}
        <Tug x={960} y={deckY} rot={180} lit={0} pocket={cut ? 0 : pocket} cut={cut} mast={false} />
        {act === "ocean" && <Pool x={pw[0]} y={pw[1]} rx={420} ry={420} color="215,230,255" o={0.55} />}
        {cut && (
          <g>
            {/* cutaway of the air-pocket cabin: water below, a dome of air on top, your glowing head at the surface */}
            <rect x={pw[0] - 70} y={pw[1] - 75} width={140} height={150} fill="#16203A" stroke="rgba(255,255,255,0.4)" strokeWidth={4} />
            <path d={`M ${pw[0] - 66} ${pw[1] - 20} Q ${pw[0]} ${pw[1] - 92} ${pw[0] + 66} ${pw[1] - 20} Z`} fill="rgba(200,220,255,0.25)" />
            <rect x={pw[0] - 66} y={pw[1] - 20} width={132} height={91} fill="rgba(60,110,170,0.7)" />
            <line x1={pw[0] - 66} y1={pw[1] - 20} x2={pw[0] + 66} y2={pw[1] - 20} stroke="rgba(210,230,255,0.8)" strokeWidth={3} />
            <Pool x={pw[0]} y={pw[1] - 30} rx={160} ry={140} color="215,230,255" o={0.55} />
            <circle cx={pw[0]} cy={pw[1] - 34} r={15} fill="#F2F3F7" />
            <path d={`M ${pw[0] - 16} ${pw[1] - 38} Q ${pw[0]} ${pw[1] - 62} ${pw[0] + 16} ${pw[1] - 38} Z`} fill={CAST.pip.color} />
            {act === "crew" && [[-190, -80], [-62, -80], [66, -80], [-340, 60], [-70, 60]].map(([dx, dy], i) => (
              <text key={i} x={960 - dx - 50} y={deckY - dy + 20} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={44} fill="rgba(255,91,79,0.55)">?</text>
            ))}
          </g>
        )}
        {sinking && t < 0.9 && <Bubbles x={960} y={deckY + 200} t={t} n={20} spread={700} rise={600} seed={9} />}
        {act !== "sink" && pocket > 0 && <Bubbles x={850} y={SEABED - 520} t={T} n={4} spread={20} rise={500} seed={3} />}
        {puff > 0 && (
          <g opacity={1 - puff}>
            {new Array(12).fill(0).map((_, i) => (
              <ellipse key={i} cx={960 + (i - 5.5) * 90 * (1 + puff)} cy={SEABED - 20 - puff * 60 * rand(i)} rx={90 + puff * 80} ry={40 + puff * 30} fill="rgba(140,155,190,0.45)" />
            ))}
          </g>
        )}
        {diverDown && (
          <g>
            <Figure pose={fig("diver", abs, { x: 1420 - 50, y: diverY, rotate: 10, facing: -1, scale: 0.55, stride: 0.6, phase: T * 4, hands: [[30, -300], [-40, -200]], eyeOpen: 1 })} />
            <path d={`M 1400 ${diverY - 130} L 1260 ${diverY + 60} L 1160 ${diverY + 20} Z`} fill="rgba(255,232,190,0.25)" />
          </g>
        )}
        {ruler && (
          <g>
            {[0, 10, 20, 30].map((m) => {
              const y = -1500 + (m / 30) * (SEABED - 520 + 1500);
              return (
                <g key={m}>
                  <line x1={1030} y1={y} x2={1140} y2={y} stroke="rgba(255,255,255,0.7)" strokeWidth={9} />
                  <text x={1170} y={y + (m === 0 ? 110 : 30)} fontFamily="JetBrains Mono" fontWeight={800} fontSize={100} fill="rgba(235,240,250,0.85)">{m} M</text>
                </g>
              );
            })}
            <line x1={1085} y1={-1500} x2={1085} y2={SEABED - 520} stroke={act === "up2" ? "#FF5B4F" : "rgba(255,255,255,0.45)"} strokeWidth={act === "up2" ? 16 : 10} strokeDasharray="40 30" />
            {act === "up2" && (
              <g>
                <path d="M 1085 -1560 L 1040 -1470 L 1130 -1470 Z" fill="#FF5B4F" />
                <g stroke="#FF5B4F" strokeWidth={34} strokeLinecap="round" opacity={snap(t, 0.5, 0, 1)}>
                  <line x1={960} y1={-560} x2={1210} y2={-310} /><line x1={1210} y1={-560} x2={960} y2={-310} />
                </g>
                <Pool x={pw[0]} y={pw[1]} rx={320} ry={320} color="215,230,255" o={0.6} />
                <circle cx={pw[0]} cy={pw[1]} r={30} fill="#F2F3F7" />
              </g>
            )}
          </g>
        )}
      </W>
    </>
  );
};

// ================================================================ CORRIDOR (the diver searching the flooded boat)
const Corridor: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const close = act === "close";
  const dx = act === "arrive" ? interpolate(t, [0, 1.2], [260, 760], { ...clamp, easing: Easing.out(Easing.cubic) }) : act === "search" ? 760 + t * 60 : 860;
  const dy = 600 + Math.sin(T * 1.5) * 12;
  const sweep = act === "search" ? Math.sin(t * 2.2) * 16 : 0;
  const diver = fig("diver", abs, { x: dx, y: dy, rotate: 90, facing: 1, stride: 0.5, phase: T * 3, hands: [[-30, -250], [60, -330]], brow: close ? 6 : 2, browArch: close ? 0.6 : 1, mouth: -0.4, look: 0.3 });
  const hand = handAt(diver, 1);
  const tank = worldPoint(diver, [-30, -150]);
  const ang = (sweep * Math.PI) / 180;
  const beam = (len: number, w: number) => {
    const ex = hand[0] + 40 + Math.cos(ang) * len;
    const ey = hand[1] + Math.sin(ang) * len;
    return `M ${hand[0] + 40} ${hand[1] - 12} L ${ex} ${ey - w} L ${ex} ${ey + w} L ${hand[0] + 40} ${hand[1] + 12} Z`;
  };
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#141C30" }} /></Fixed>
      <W>
        <Plates x={-400} y={-800} w={3000} h={2600} fill="#243050" />
        <rect x={-400} y={-800} width={3000} height={930} fill="#1D2640" />
        {[-560, -340].map((py) => <line key={py} x1={-400} y1={py} x2={2600} y2={py} stroke="#2C3858" strokeWidth={26} />)}
        <line x1={-400} y1={130} x2={2600} y2={130} stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
        {/* pipes with brackets along the (old) floor overhead */}
        {[170, 205].map((py, i) => <line key={py} x1={-400} y1={py} x2={2600} y2={py} stroke={i ? "#4A5679" : "#56638A"} strokeWidth={i ? 14 : 20} />)}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={-200 + i * 420} y={150} width={16} height={70} fill="#3E4A6E" />)}
        <rect x={-400} y={930} width={3000} height={900} fill="#19213A" />
        <line x1={-400} y1={930} x2={2600} y2={930} stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
        {[100, 700, 1300, 1900].map((lx) => <rect key={lx} x={lx - 80} y={930} width={160} height={26} rx={6} fill="#3E4A6E" />)}
        {/* watertight doors with hatch wheels */}
        {[400, 1100, 1800].map((x) => (
          <g key={x}>
            <rect x={x - 110} y={260} width={220} height={640} rx={30} fill="#2C3858" stroke="rgba(255,255,255,0.14)" strokeWidth={4} />
            <circle cx={x} cy={580} r={46} fill="none" stroke="#6B7898" strokeWidth={8} />
            <line x1={x - 46} y1={580} x2={x + 46} y2={580} stroke="#6B7898" strokeWidth={6} /><line x1={x} y1={534} x2={x} y2={626} stroke="#6B7898" strokeWidth={6} />
          </g>
        ))}
        {/* drifting debris: a chair, a boot, a loose cable */}
        <g transform={`translate(${1450 + Math.sin(T * 0.5) * 20} ${780 + Math.sin(T * 0.8) * 10}) rotate(${150 + Math.sin(T * 0.4) * 8})`} opacity={0.75}>
          <rect x={-50} y={-10} width={100} height={16} fill="#4A5679" /><rect x={-50} y={-90} width={14} height={90} fill="#4A5679" />
          <rect x={-44} y={6} width={10} height={60} fill="#4A5679" /><rect x={34} y={6} width={10} height={60} fill="#4A5679" />
        </g>
        <path d={`M 250 ${840 + Math.sin(T) * 8} q 30 -10 60 0 l 0 -50 l -24 0 l 0 30 z`} fill="#3E4A6E" opacity={0.8} />
        <path d={`M 1700 130 q ${30 + Math.sin(T) * 20} 200 ${-20 + Math.sin(T * 0.7) * 30} 380`} stroke="#3E4A6E" strokeWidth={8} fill="none" />
        <path d={beam(1500, 260)} fill="rgba(255,214,150,0.16)" />
        <path d={beam(1500, 110)} fill="rgba(255,214,150,0.16)" />
        {/* the diver's air line runs from his tank back toward the surface */}
        <path d={`M ${tank[0]} ${tank[1]} Q ${tank[0] - 220} ${tank[1] - 240} -400 ${dy - 160}`} stroke={UW.line} strokeWidth={7} fill="none" opacity={0.85} />
        <Figure pose={diver} />
        <rect x={hand[0] - 6} y={hand[1] - 12} width={52} height={24} rx={8} fill="#59627C" stroke="#FFE3B0" strokeWidth={3} />
        <circle cx={hand[0] + 46} cy={hand[1]} r={12} fill="#FFE3B0" />
        <Bubbles x={worldPoint(diver, [0, -270])[0]} y={worldPoint(diver, [0, -270])[1] - 30} t={T} n={7} spread={20} rise={360} seed={6} />
        <WaterOver y={-900} t={T} o={0.3} ripple={0} />
      </W>
    </>
  );
};

// ================================================================ HANDS (the reach and the grab)
// Two mitten hands with thumbs: yours (pale) hangs into the water from the air pocket above; the diver's amber glove
// rises from the torchlight. On "back" your hand closes round his wrist.
const Mitten: React.FC<{ x: number; y: number; rot: number; col: string; edge: string; curl?: number; s?: number }> = ({ x, y, rot, col, edge, curl = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d={`M -34 -10 Q -40 ${60 - curl * 30} 0 ${78 - curl * 34} Q 40 ${60 - curl * 30} 34 -10 Z`} fill={col} stroke={edge} strokeWidth={4} />
    <path d={`M 30 6 Q ${62 - curl * 30} ${20 + curl * 10} ${52 - curl * 34} ${48 + curl * 6}`} stroke={col} strokeWidth={22} strokeLinecap="round" fill="none" />
  </g>
);
const HandsSet: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const grab = act === "grab";
  const wl = 360;
  // the reach is slow (the narration leaves a long silence here); the glove stops just short, then the grab
  const reach = grab ? 1 : ease(t, 0.2, 3.4, 0, 0.88);
  const wrist: Pt = [1010 + (1 - reach) * 420, 700 + (1 - reach) * 280];
  const close = grab ? snap(t, 0.18, 0, 1) : 0;
  const pipHand: Pt = [930 + close * 40, 560 + Math.sin(T * 1.3) * 5 + close * 90];
  const arm = (a: Pt, c: Pt, col: string, w: number, bend: number) => (
    <path d={`M ${a[0]} ${a[1]} Q ${(a[0] + c[0]) / 2 + bend} ${(a[1] + c[1]) / 2} ${c[0]} ${c[1]}`} stroke={col} strokeWidth={w} strokeLinecap="round" fill="none" />
  );
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#16203A" }} /></Fixed>
      <W>
        <defs>
          <filter id="handglow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={9} result="g" />
            <feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <Plates x={-200} y={-800} w={2400} h={wl + 800} fill="#283352" />
        <Pool x={wrist[0] + 200} y={wrist[1] + 120} rx={900} ry={600} color="255,214,150" o={0.45} />
        {/* the torch in his other hand, lower right */}
        <path d={`M 1560 1000 L ${wrist[0] - 160} ${wrist[1] - 420} L ${wrist[0] + 260} ${wrist[1] - 380} Z`} fill="rgba(255,214,150,0.14)" />
        <rect x={1530} y={990} width={90} height={40} rx={12} fill="#59627C" stroke="#FFE3B0" strokeWidth={3} transform="rotate(-40 1560 1000)" />
        <g filter="url(#handglow)">
          {arm([660, -120], [pipHand[0], pipHand[1] - 20], BODY, 52, -50)}
          {arm([1950, 1250], [wrist[0] + 40, wrist[1] + 40], "#CFCFD8", 60, 90)}
          <rect x={wrist[0] + 10} y={wrist[1] + 10} width={70} height={46} rx={14} fill={CAST.diver.light} transform={`rotate(-40 ${wrist[0] + 40} ${wrist[1] + 30})`} />
          <Mitten x={wrist[0]} y={wrist[1]} rot={140} col={CAST.diver.color} edge={CAST.diver.light} s={1.9} curl={grab ? 0.4 : 0} />
          <Mitten x={pipHand[0]} y={pipHand[1]} rot={grab ? -10 : 8} col={BODY} edge="#FFFFFF" curl={close} s={1.7} />
        </g>
        <WaterOver y={wl} t={T} o={0.42} ripple={8} />
        {grab && (
          <g opacity={interpolate(t, [0.18, 1.2], [1, 0], clamp)}>
            {[0, 1, 2].map((k) => <circle key={k} cx={(pipHand[0] + wrist[0]) / 2} cy={(pipHand[1] + wrist[1]) / 2} r={90 + interpolate(t, [0.18, 1.2], [0, 260], clamp) + k * 50} fill="none" stroke="rgba(220,236,255,0.5)" strokeWidth={5} />)}
          </g>
        )}
        <Bubbles x={wrist[0] + 60} y={wrist[1] - 40} t={T} n={6} spread={40} rise={220} seed={8} />
      </W>
    </>
  );
};

// ================================================================ CHAMBER (decompression)
const Chamber: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const gauge = act === "gauge";
  const needle = gauge ? interpolate(t, [0, 1.6], [70, -110], clamp) : 120;
  const pip = fig("pip", abs, { x: 820, y: 780, mode: "sit", facing: 1, curve: 0.6, lean: 4, brow: 3, browArch: 1.2, mouth: 0.3, look: gauge ? 0.6 : 0, warm: 0.8, hands: [[50, -90], [70, -96]] });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#161D31" }} /></Fixed>
      <W>
        <ellipse cx={960} cy={540} rx={1250} ry={980} fill="#3A4466" />
        <ellipse cx={960} cy={540} rx={1100} ry={860} fill="#3E4A6E" />
        {[-2, -1, 0, 1, 2].map((k) => (
          <g key={k}>
            <path d={`M ${960 + k * 330} -300 Q ${960 + k * 390} 540 ${960 + k * 330} 1380`} stroke="rgba(255,255,255,0.1)" strokeWidth={10} fill="none" />
            {[120, 260, 400, 540, 680, 820].map((by) => <circle key={by} cx={960 + k * 330 + (k * 50 * Math.sin((by / 1080) * Math.PI))} cy={by} r={5} fill="rgba(255,255,255,0.16)" />)}
          </g>
        ))}
        {/* hatch with bolts, and a small window to the outside */}
        <circle cx={1560} cy={470} r={170} fill="#353F62" stroke="#8693B0" strokeWidth={20} />
        {new Array(10).fill(0).map((_, i) => <circle key={i} cx={1560 + Math.cos((i / 10) * Math.PI * 2) * 150} cy={470 + Math.sin((i / 10) * Math.PI * 2) * 150} r={8} fill="#9AA6C0" />)}
        <circle cx={1560} cy={470} r={60} fill="#22304E" stroke="#6B7898" strokeWidth={6} />
        <Pool x={1560} y={470} rx={90} ry={90} color="160,200,255" o={0.3} />
        {/* two lamps: the warm practical */}
        {[1180, 520].map((lx, i) => (
          <g key={lx}>
            <rect x={lx - 70} y={60} width={140} height={34} rx={14} fill={i ? "#C9B98E" : "#FFE7A8"} />
            <Pool x={lx} y={400} rx={i ? 420 : 700} ry={i ? 320 : 500} o={i ? 0.14 : 0.3} />
          </g>
        ))}
        {/* oxygen mask hanging on its hose */}
        <path d={`M 1130 94 Q ${1110 + Math.sin(T) * 6} 220 ${1100 + Math.sin(T) * 8} 330`} stroke="#6B7898" strokeWidth={8} fill="none" />
        <ellipse cx={1100 + Math.sin(T) * 8} cy={350} rx={26} ry={32} fill="#9AA6C0" stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
        {/* gauge */}
        <g transform="translate(470 360)">
          <circle r={90} fill="#E9ECF3" stroke="#6B7898" strokeWidth={10} />
          {new Array(7).fill(0).map((_, i) => {
            const a = ((-120 + i * 40 - 90) * Math.PI) / 180;
            return <line key={i} x1={Math.cos(a) * 62} y1={Math.sin(a) * 62} x2={Math.cos(a) * 78} y2={Math.sin(a) * 78} stroke="#2B3352" strokeWidth={5} />;
          })}
          <line x1={0} y1={0} x2={Math.cos(((needle - 90) * Math.PI) / 180) * 66} y2={Math.sin(((needle - 90) * Math.PI) / 180) * 66} stroke="#FF5B4F" strokeWidth={7} strokeLinecap="round" />
          <circle r={10} fill="#2B3352" />
        </g>
        <rect x={420} y={780} width={980} height={36} rx={10} fill="#56638A" />
        <rect x={460} y={814} width={30} height={160} fill="#47536F" />
        <rect x={1330} y={814} width={30} height={160} fill="#47536F" />
        <rect x={-200} y={960} width={2400} height={900} fill="#262F4C" />
        <Figure pose={pip} />
        {new Array(14).fill(0).map((_, i) => (
          <circle key={i} cx={300 + rand(i + 40) * 1300 + Math.sin(T * 0.3 + i) * 30} cy={150 + ((rand(i + 60) * 700 + T * 8) % 700)} r={2} fill="#FFE7C0" opacity={0.3} />
        ))}
      </W>
    </>
  );
};

// ================================================================ DAWN (back on the surface)
const Dawn: React.FC<SetProps> = ({ act, abs }) => {
  const T = abs / 60;
  const pip = fig("pip", abs, { x: 900, y: 800, facing: 1, curve: 0.35, hipShift: 10, brow: -3, browArch: 1.5, mouth: 0.6, look: 0.4, warm: 0.7,
    hands: [[60, -150 + Math.sin(T * 0.8) * 3], [90, -150]], headTilt: Math.sin(T * 0.6) * 3 });
  return (
    <>
      <Fixed><Sky2 day={0.3} t={T} /></Fixed>
      <Fixed><AbsoluteFill style={{ background: "radial-gradient(ellipse 50% 32% at 78% 62%, rgba(255,190,120,0.42), rgba(255,190,120,0))" }} /></Fixed>
      <W depth={0.15}>
        <circle cx={1560} cy={652} r={30} fill="#FFD9A0" />
        <Pool x={1560} y={652} rx={200} ry={200} o={0.35} />
      </W>
      <W depth={0.5}><Sea y={660} t={T * 0.5} amp={10} day={1} /></W>
      <W>
        <Tug x={620} y={712} s={0.28} lit={0} />
        <rect x={-300} y={800} width={2600} height={900} fill="#33406A" />
        {[1000, 1160, 1320].map((py) => <line key={py} x1={-300} y1={py} x2={2300} y2={py} stroke="rgba(255,255,255,0.08)" strokeWidth={4} />)}
        <line x1={-300} y1={800} x2={2300} y2={800} stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
        <Pool x={pip.x!} y={pip.y! - 200} rx={act === "close" ? 320 : 220} ry={act === "close" ? 260 : 200} color="235,240,255" o={0.3} />
        <Figure pose={pip} />
        <line x1={-300} y1={640} x2={2300} y2={640} stroke="#8693B0" strokeWidth={10} />
        {new Array(16).fill(0).map((_, i) => <line key={i} x1={-260 + i * 160} y1={640} x2={-260 + i * 160} y2={800} stroke="#8693B0" strokeWidth={8} />)}
        <line x1={-300} y1={720} x2={2300} y2={720} stroke="#8693B0" strokeWidth={5} />
      </W>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = {
  map: MapSet, sea: SeaSet, galley: Galley, bunk: Bunk, flood: Flood, pocket: Pocket, seabed: Seabed,
  corridor: Corridor, hands: HandsSet, chamber: Chamber, dawn: Dawn,
};
