import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { CamLayer } from "../../shared/Camera";
import { basePose, CAST, Figure, Pose } from "../../shared/v2/Figure";
import { Ground2, Layer, Pool, Rock2, Snow2 } from "../../shared/v2/Set";
import { rand } from "../../shared/wobble";
import {
  FOUND, FOUND_HANDS, FOUND_HIP, gy, GLOVES_AT, HALL_X, HALL_Y, HAT_AT, PHONE, RIDGE, SLUMP, TINY, toLocal, headOf, handOf, shoulderOf,
} from "./layout";
import type { SetId } from "./timeline";
import { sentLen } from "./timeline";

// LEFT FOR DEAD sets (Lincoln Hall, Everest, May 2006). 1920x1080 stage, the full 16:9 picture is shown.
// Look: the channel's indigo night at dusk/night, a white cold day, a dawn that warms only at the horizon.
// Hall = Pip (teal beanie). Guides = orange/yellow hoods, the rescue team = red/blue/green/violet hoods + headlamps.
type Pt = [number, number];
export type SetProps = { act: string; t: number; abs: number; dur: number };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const snap = (t: number, at: number, from: number, to: number, len = 0.15) =>
  interpolate(t, [at, at + len], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
export const ease = (t: number, a: number, b: number, from: number, to: number) =>
  interpolate(t, [a, b], [from, to], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const blink = (abs: number, seed: number) => {
  const period = 150 + Math.floor(rand(seed) * 120);
  const ph = (abs + seed * 37) % period;
  return ph < 8 ? [0.5, 0.15, 0.1, 0.1, 0.1, 0.15, 0.5, 0.8][ph] : 1;
};
const SEED: Record<string, number> = { pip: 3, g1: 7, g2: 13, r1: 17, r2: 19, r3: 23, r4: 29 };
// no breathing motion (user rule): figures hold still apart from blinks and story actions
export const fig = (who: keyof typeof CAST, abs: number, p: Partial<Pose>): Partial<Pose> => {
  const q = { ...basePose, who, t: abs, ...p };
  return { ...q, eyeOpen: (p.eyeOpen ?? 1) * blink(abs, SEED[who] ?? 5) };
};
const Fixed: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CamLayer depth={0}><div style={{ position: "absolute", left: -300, right: -300, top: -500, bottom: -500 }}>{children}</div></CamLayer>
);
const W: React.FC<{ children: React.ReactNode; depth?: number }> = ({ children, depth = 1 }) => (
  <CamLayer depth={depth}><Layer>{children}</Layer></CamLayer>
);
const path = (pts: Pt[], close = true) => "M " + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + (close ? " Z" : "");
const EDGE = "rgba(255,255,255,0.22)";

// ================================================================ sky, far world
type Tod = "day" | "low" | "dusk" | "night" | "dawn";
const SKY: Record<Tod, string[]> = {
  day: ["#9FB3CC", "#BFCDDE", "#D9E2EC", "#E9EFF5"],
  low: ["#5B6B92", "#8692B4", "#BAC0D2", "#DCD6D6"],
  dusk: ["#1E2742", "#2F3B5C", "#4A5681", "#6C73A0"],
  night: ["#141B30", "#1A2238", "#28304E", "#363F62"],
  dawn: ["#232C4A", "#3F4A70", "#8C84A2", "#E2B48E"],
};
const CLOUD: Record<Tod, [string, string]> = {
  day: ["#DCE4EE", "#B9C6D8"], low: ["#C9C7D2", "#9AA3BC"], dusk: ["#4E5880", "#3A4468"], night: ["#2E3758", "#252D4A"], dawn: ["#C7A7AC", "#7D7896"],
};
const Sky: React.FC<{ tod: Tod; t: number }> = ({ tod, t }) => {
  const c = SKY[tod];
  const stars = tod === "night" ? 1 : tod === "dusk" ? 0.6 : tod === "dawn" ? 0.35 : 0;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${c[0]} 0%, ${c[1]} 30%, ${c[2]} 52%, ${c[3]} 66%, ${c[3]} 100%)` }}>
      {stars > 0 && (
        <svg width={2520} height={2080} style={{ position: "absolute" }}>
          {new Array(170).fill(0).map((_, i) => (
            <circle key={i} cx={rand(i + 300) * 2520} cy={rand(i + 400) * 1100} r={rand(i) > 0.92 ? 2.2 : 1.2} fill="#E3E9FF"
              opacity={stars * (0.3 + 0.4 * (0.5 + 0.5 * Math.sin(t * (0.8 + rand(i) * 2) + i)))} />
          ))}
        </svg>
      )}
    </AbsoluteFill>
  );
};
/** far peaks poking out of the cloud sea far below (we are above almost everything) */
const Far: React.FC<{ tod: Tod; horizon?: number; sun?: { x: number; y: number } }> = ({ tod, horizon = 690, sun }) => {
  const [top, low] = CLOUD[tod];
  const lit = tod === "day" ? "#E9EEF5" : tod === "dawn" ? "#F0C9A8" : tod === "low" ? "#E3DCDA" : "#6E7AA2";
  const body = tod === "day" ? "#8E9DB8" : tod === "dawn" ? "#5A5878" : tod === "low" ? "#7C86A6" : "#2E3A5E";
  const peaks: [number, number, number][] = [[-500, 90, 220], [-120, 50, 150], [260, 120, 260], [620, 40, 130], [1180, 70, 190], [1560, 130, 280], [1980, 60, 170], [2400, 100, 230]];
  const cloudTop: Pt[] = [];
  for (let x = -1400; x <= 3400; x += 90) cloudTop.push([x, horizon + 34 + Math.sin(x * 0.011) * 14 + rand(x + 7) * 16]);
  return (
    <W depth={0.3}>
      {sun && (
        <g>
          <Pool x={sun.x} y={sun.y} rx={560} ry={300} color={tod === "dawn" ? "255,200,150" : "255,236,210"} o={0.55} />
          <circle cx={sun.x} cy={sun.y} r={46} fill={tod === "dawn" ? "#FFE2B8" : "#FFFFFF"} />
        </g>
      )}
      {peaks.map(([x, h, w], i) => (
        <g key={i}>
          <path d={path([[x - w, horizon + 60], [x, horizon - h], [x + w, horizon + 60]])} fill={body} />
          <path d={path([[x, horizon - h], [x + w, horizon + 60], [x + w * 0.2, horizon + 60]])} fill={lit} opacity={0.35} />
          <path d={path([[x, horizon - h], [x - w * 0.22, horizon - h * 0.72], [x - w * 0.05, horizon - h * 0.78], [x + w * 0.24, horizon - h * 0.7]])} fill={lit} opacity={0.75} />
        </g>
      ))}
      <path d={path([...cloudTop, [3400, 2400], [-1400, 2400]])} fill={low} />
      <path d={path([...cloudTop, ...cloudTop.slice().reverse().map(([x, y]) => [x, y + 26] as Pt)])} fill={top} opacity={0.9} />
      {[0, 1, 2].map((k) => (
        <path key={k} d={path(cloudTop.map(([x, y]) => [x, y + 120 + k * 150 + Math.sin(x * 0.02 + k) * 10] as Pt).concat(cloudTop.slice().reverse().map(([x, y]) => [x, y + 150 + k * 150] as Pt)))}
          fill={top} opacity={0.25} />
      ))}
    </W>
  );
};

// ================================================================ the ridge
const MushroomRock: React.FC<{ x: number }> = ({ x }) => {
  const y = gy(x);
  return (
    <g>
      <path d={`M ${x - 60} ${y + 6} L ${x - 44} ${y - 90} L ${x + 36} ${y - 96} L ${x + 64} ${y + 6} Z`} fill="#2F3854" stroke={EDGE} strokeWidth={2} />
      <path d={`M ${x - 120} ${y - 96} Q ${x - 110} ${y - 176} ${x} ${y - 180} Q ${x + 116} ${y - 172} ${x + 124} ${y - 98} Q ${x} ${y - 82} ${x - 120} ${y - 96} Z`} fill="#3E4868" stroke={EDGE} strokeWidth={2} />
      <path d={`M ${x - 104} ${y - 128} Q ${x} ${y - 196} ${x + 110} ${y - 126} Q ${x} ${y - 160} ${x - 104} ${y - 128} Z`} fill="#C9D3E6" opacity={0.9} />
    </g>
  );
};
/** old fixed ropes along the crest (story: the route; helps read the slope) */
const FixedRopes: React.FC = () => {
  const pegs = [-900, -300, 300, 760, 1500, 2100, 2800];
  return (
    <g>
      {pegs.slice(0, -1).map((x, i) => {
        const x2 = pegs[i + 1];
        const y1 = gy(x) - 34, y2 = gy(x2) - 34;
        return (
          <g key={i}>
            <path d={`M ${x} ${y1} Q ${(x + x2) / 2} ${(y1 + y2) / 2 + 26} ${x2} ${y2}`} stroke="#B65A52" strokeWidth={4} fill="none" opacity={0.85} />
            <path d={`M ${x} ${y1 + 6} Q ${(x + x2) / 2} ${(y1 + y2) / 2 + 36} ${x2} ${y2 + 6}`} stroke="#5D7FB8" strokeWidth={3} fill="none" opacity={0.6} />
          </g>
        );
      })}
      {pegs.map((x) => <line key={x} x1={x} y1={gy(x) + 4} x2={x + 6} y2={gy(x) - 40} stroke="#8F9AB5" strokeWidth={6} strokeLinecap="round" />)}
    </g>
  );
};
const RidgeGround: React.FC = () => (
  <g>
    <Ground2 top={RIDGE} band={26} />
    {/* the face falling away below the crest: a few strata so the drop reads */}
    {[90, 210, 360].map((d, i) => <path key={i} d={path(RIDGE.map(([x, y]) => [x, y + d + Math.sin(x * 0.01 + i) * 18] as Pt), false)} stroke="rgba(255,255,255,0.06)" strokeWidth={3} fill="none" />)}
    <FixedRopes />
    <MushroomRock x={1460} />
    {[[-420, 34, 2], [180, 26, 5], [420, 40, 8], [640, 22, 11], [1240, 30, 13], [1780, 46, 17], [2050, 28, 21]].map(([x, s, sd]) => <Rock2 key={x} x={x} y={gy(x)} s={s / 50} seed={sd} />)}
  </g>
);

// ================================================================ props
export const Radio: React.FC<{ x: number; y: number; s?: number; rot?: number; t: number; live?: number }> = ({ x, y, s = 1, rot = 0, t, live = 1 }) => {
  const led = live > 0 && Math.sin(t * 18) > -0.2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <line x1={10} y1={-34} x2={16} y2={-96} stroke="#2A2F40" strokeWidth={7} strokeLinecap="round" />
      <rect x={-20} y={-40} width={44} height={78} rx={9} fill="#2C3346" stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
      <rect x={-13} y={-30} width={30} height={16} rx={3} fill={live ? "#9FD3B0" : "#4A5468"} opacity={0.9} />
      {[0, 1, 2, 3].map((k) => <line key={k} x1={-12} y1={-4 + k * 8} x2={16} y2={-4 + k * 8} stroke="#566078" strokeWidth={3} strokeLinecap="round" />)}
      <circle cx={-10} cy={-48} r={5} fill={led ? "#FF5B4F" : "#5A2A2A"} />
      {led && <circle cx={-10} cy={-48} r={14} fill="rgba(255,91,79,0.35)" />}
    </g>
  );
};
/** crackle: jagged white-blue arcs flickering around the speaker */
export const Static: React.FC<{ x: number; y: number; t: number; amp?: number; s?: number }> = ({ x, y, t, amp = 1, s = 1 }) => {
  const k = Math.floor(t * 20);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={amp}>
      {[0, 1, 2].map((i) => {
        const r = 46 + i * 24;
        const pts: string[] = [];
        for (let a = -60; a <= 60; a += 12) {
          const j = (rand(k * 31 + i * 7 + a) - 0.5) * 16;
          const rad = ((a - 90) * Math.PI) / 180;
          pts.push(`${((r + j) * Math.cos(rad)).toFixed(1)},${((r + j) * Math.sin(rad)).toFixed(1)}`);
        }
        return rand(k * 13 + i) > 0.25 ? <polyline key={i} points={pts.join(" ")} stroke="#D8E6FF" strokeWidth={4 - i} fill="none" opacity={0.85 - i * 0.2} strokeLinejoin="round" /> : null;
      })}
    </g>
  );
};
const Beanie: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = -14, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -36 -4 Q -34 -48 0 -46 Q 34 -48 36 -4 Z" fill={CAST.pip.color} stroke={CAST.pip.light} strokeWidth={3} />
    <path d="M -37 -6 L 37 -6" stroke={CAST.pip.light} strokeWidth={8} strokeLinecap="round" />
    <circle cx={-4} cy={-52} r={9} fill={CAST.pip.light} />
    <path d="M -30 -40 Q 0 -58 30 -40" stroke="#E3E8F3" strokeWidth={6} fill="none" opacity={0.6} />
  </g>
);
const Gloves: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    {[[-26, -8, 12], [24, -6, -18]].map(([dx, dy, r], i) => (
      <g key={i} transform={`translate(${x + dx} ${y + dy}) rotate(${r})`}>
        <rect x={-22} y={-14} width={40} height={26} rx={12} fill="#3A4256" stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
        <rect x={-30} y={-10} width={14} height={18} rx={6} fill="#2C3346" />
        <path d="M -16 -12 Q 0 -20 16 -12" stroke="#E3E8F3" strokeWidth={5} fill="none" opacity={0.7} />
      </g>
    ))}
  </g>
);
/** his down suit, unzipped to the waist, arms out of the sleeves: a puffy band at the hips, empty sleeves hanging */
const OpenSuit: React.FC<{ hip: Pt }> = ({ hip }) => {
  const [x, y] = hip;
  return (
    <g>
      <path d={`M ${x - 62} ${y + 4} Q ${x - 110} ${y + 40} ${x - 128} ${y + 62} Q ${x - 104} ${y + 70} ${x - 88} ${y + 46} Q ${x - 70} ${y + 26} ${x - 50} ${y + 18} Z`} fill="#B8473C" />
      <path d={`M ${x + 50} ${y + 6} Q ${x + 106} ${y + 34} ${x + 132} ${y + 58} Q ${x + 112} ${y + 70} ${x + 92} ${y + 50} Q ${x + 74} ${y + 32} ${x + 44} ${y + 22} Z`} fill="#A63E35" />
      <path d={`M ${x - 64} ${y - 10} Q ${x} ${y - 34} ${x + 60} ${y - 8} L ${x + 58} ${y + 22} Q ${x} ${y + 30} ${x - 62} ${y + 22} Z`} fill="#C8553D" stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
      {[-30, 0, 30].map((d) => <path key={d} d={`M ${x + d} ${y - 20} Q ${x + d + 4} ${y + 4} ${x + d} ${y + 24}`} stroke="rgba(0,0,0,0.18)" strokeWidth={3} fill="none" />)}
      <path d={`M ${x - 6} ${y - 24} L ${x - 4} ${y + 26}`} stroke="#E3C9B0" strokeWidth={3} strokeDasharray="5 4" />
    </g>
  );
};
/** frostbitten fingertips: waxy yellow, held up "like candlesticks" */
const WaxFingers: React.FC<{ at: Pt; side: number }> = ({ at, side }) => (
  <g>
    {[-12, -3, 6, 14].map((dx, i) => (
      <rect key={i} x={at[0] + dx * side - 4} y={at[1] - 36 - (i === 1 || i === 2 ? 6 : 0)} width={9} height={28} rx={4.5} fill="#E9DDA0" stroke="#B9A962" strokeWidth={1.5} />
    ))}
  </g>
);
/** snow building up on a sitting figure (night): caps on the head and shoulders + a drift against the back */
const SnowOn: React.FC<{ pose: Partial<Pose>; k: number }> = ({ pose, k }) => {
  if (k <= 0.01) return null;
  const h = headOf(pose), sh = shoulderOf(pose);
  return (
    <g opacity={Math.min(1, k * 1.6)}>
      <ellipse cx={h[0]} cy={h[1] - 44} rx={20 + 18 * k} ry={5 + 8 * k} fill="#E3E8F3" />
      <ellipse cx={sh[0] + 6} cy={sh[1] - 18} rx={18 + 22 * k} ry={4 + 7 * k} fill="#E3E8F3" />
      <path d={`M ${HALL_X + 30} ${HALL_Y + 4} Q ${HALL_X + 70} ${HALL_Y - 30 * k} ${HALL_X + 120} ${HALL_Y + 4} Z`} fill="#C9D3E6" />
    </g>
  );
};
const Streaks: React.FC<{ t: number; n?: number; o?: number }> = ({ t, n = 26, o = 0.5 }) => (
  <g>
    {new Array(n).fill(0).map((_, i) => {
      const y = -200 + rand(i + 5) * 1500;
      const x = ((rand(i + 9) * 3000 - t * (1400 + rand(i) * 900)) % 3000 + 3000) % 3000 - 600;
      return <line key={i} x1={x} y1={y} x2={x + 160 + rand(i + 2) * 200} y2={y - 14} stroke="#E3E9FF" strokeWidth={2 + rand(i + 3) * 2} opacity={o * (0.3 + rand(i + 4) * 0.5)} strokeLinecap="round" />;
    })}
  </g>
);

// ================================================================ RIDGE (most of the film)
const crew = (who: keyof typeof CAST, abs: number, x: number, p: Partial<Pose> = {}) => fig(who, abs, { x, y: gy(x), curve: 0.3, ...p });
const Ridge: React.FC<SetProps> = ({ act, t, abs }) => {
  const tod: Tod = ({ brain: "day", drag: "low", night: "night", wind: "night", nobody: "night", sunrise: "dawn", four: "dawn", nohat: "dawn", nogloves: "dawn", open: "dawn", sitting: "dawn", quote: "dawn", turn: "dawn", portrait: "dawn" } as Record<string, Tod>)[act] ?? "dusk";
  const sun = tod === "low" ? { x: 1500, y: 500 + t * 22 } : tod === "dawn" ? { x: 1700, y: 640 - Math.min(t, 3) * 6 } : undefined;
  const nightK = act === "night" ? 0.15 + t * 0.12 : act === "wind" ? 0.35 + t * 0.14 : act === "nobody" ? 0.55 + t * 0.15 : ["sunrise", "four"].includes(act) ? 1 : 0;
  const found = ["nohat", "nogloves", "open", "sitting", "quote"].includes(act);
  const back: React.ReactNode[] = []; // behind Hall
  let hall: Partial<Pose> | null = fig("pip", abs, SLUMP);
  let radio: { x: number; y: number; rot: number; live: number } | null = null;
  const fg: React.ReactNode[] = []; // in front of everything (depth 1.25)

  if (act === "hook") {
    const pose = fig("pip", abs, SLUMP);
    hall = pose;
    const h = handOf(pose, 1);
    radio = { x: h[0] - 4, y: h[1] - 22, rot: -12, live: 1 };
  } else if (act === "team") {
    // two guides below him on the ridge; one radios down and glances back up at him
    const look = t > 0.5 ? 1 : -1;
    const g1 = crew("g1", abs, 560, { facing: look as 1 | -1, hands: [[-8, -150], [18, -226]], brow: 0.3, mouth: -0.2 });
    const r = handOf(g1, 1);
    back.push(<Figure key="g2" pose={crew("g2", abs, 400, { facing: -1, lean: 4 })} />, <Figure key="g1" pose={g1} />, <Radio key="rd" x={r[0]} y={r[1] - 10} s={0.8} rot={look * 8} t={t} />,
      <Static key="st" x={r[0]} y={r[1] - 40} t={t} amp={0.8} s={0.6} />);
    radio = null;
  } else if (act === "how") {
    const h = handOf(hall!, 1);
    radio = { x: h[0] - 4, y: h[1] - 22, rot: -12, live: 0.6 };
  } else if (act === "brain") {
    // day, near the top: staggering, holding his head
    const sway = Math.sin(t * 3.4) * 9 + snap(t, 0.2, 0, 6);
    const x = 1060 + Math.sin(t * 2.1) * 18;
    hall = fig("pip", abs, { x, y: gy(x), facing: -1, lean: sway, curve: 0.6, hipShift: 12, hands: [[-6, -232], [30, -238]], brow: -0.8, browArch: 1.4, mouthOpen: 0.15, eyeOpen: 0.5, headTilt: sway * 0.6 });
  } else if (act === "drag") {
    // late afternoon, side-on: two guides haul him down the ridge, the sun lowering
    const x = 1180 - t * 46;
    const ph = t * 5.5;
    const H = fig("pip", abs, { x, y: gy(x), facing: -1, lean: 14, curve: 0.6, phase: ph, stride: 14, lift: 6, eyeOpen: 0.35, headTilt: 18, hands: [[-60, -196], [58, -198]] });
    hall = H;
    back.push(<Figure key="g2" pose={crew("g2", abs, x + 96, { facing: -1, lean: 10, phase: ph + 1.4, stride: 22, lift: 8, hands: [[-60, -150], [-40, -168]] })} />);
    fg.push(<Figure key="g1" pose={crew("g1", abs, x - 92, { facing: -1, lean: 12, phase: ph + 3, stride: 22, lift: 8, hands: [[60, -168], [40, -150]] })} />);
    fg.push(<path key="rope" d={`M ${x - 92} ${gy(x - 92) - 112} Q ${x} ${gy(x) - 70} ${x + 96} ${gy(x + 96) - 112}`} stroke="#E8574A" strokeWidth={5} fill="none" />);
  } else if (act === "stop" || act === "answer") {
    // a guide kneels and shakes his shoulder; he doesn't answer (his head drops)
    const shake = act === "stop" ? Math.sin(t * 26) * 5 * (t < 1.4 ? 1 : 0.3) : Math.sin(t * 26) * 3 * (t < 0.6 ? 1 : 0);
    const drop = act === "answer" ? snap(t, 0.55, 0, 1, 0.3) : 0;
    const H = fig("pip", abs, { ...SLUMP, x: HALL_X + shake, lean: 10 + drop * 14, headTilt: 6 + drop * 26, eyeOpen: act === "stop" ? 0.5 : 0.45 - drop * 0.4, brow: -0.3 });
    hall = H;
    const sh = shoulderOf(H);
    const gp = { x: 880, y: gy(880), facing: 1 as const, mode: "kneel" as const, lean: 8 };
    const g1 = crew("g1", abs, 880, { ...gp, hands: [toLocal(gp, [sh[0] - 10, sh[1] + 6]), toLocal(gp, [sh[0] - 4, sh[1] + 30])], brow: 0.6, mouthOpen: act === "stop" ? 0.4 : 0.2 });
    fg.push(<Figure key="g1" pose={g1} />);
  } else if (act === "leave") {
    // the guide listens to the radio, then lowers it
    const down = snap(t, 1.05, 0, 1, 0.35);
    const g1 = crew("g1", abs, 830, { facing: 1, hands: [[-6, -140], [16 + down * 20, -226 + down * 110]], brow: down > 0.5 ? -0.6 : 0.4, mouth: -0.4, headTilt: down * 10 });
    const r = handOf(g1, 1);
    fg.push(<Figure key="g1" pose={g1} />, <Radio key="rd" x={r[0]} y={r[1] - 10} s={0.85} rot={8 - down * 30} t={t} live={down < 1 ? 1 : 0} />);
    if (down < 0.5) fg.push(<Static key="st" x={r[0]} y={r[1] - 40} t={t} amp={0.7} s={0.6} />);
  } else if (act === "fade") {
    // low wide: Hall in the foreground, the guides walk away down the ridge
    const x1 = 640 - t * 120, x2 = 500 - t * 120;
    const o = ease(t, 0.4, 1.9, 1, 0.15);
    back.push(
      <g key="w" opacity={o}>
        <Figure pose={crew("g1", abs, x1, { facing: -1, phase: t * 6, stride: 26, lift: 8, scale: 0.8, y: gy(x1) })} />
        <Figure pose={crew("g2", abs, x2, { facing: -1, phase: t * 6 + 2, stride: 26, lift: 8, scale: 0.8, y: gy(x2) })} />
      </g>,
    );
  } else if (act === "night" || act === "wind" || act === "nobody") {
    hall = fig("pip", abs, { ...SLUMP, eyeOpen: 0.05 });
  } else if (act === "sunrise") {
    hall = fig("pip", abs, { ...SLUMP, eyeOpen: 0.05 });
  } else if (act === "four") {
    // four headlamps coming up the ridge at first light; the leader points at the shape
    const pts: [keyof typeof CAST, number][] = [["r4", 120], ["r3", 260], ["r2", 400], ["r1", 540]];
    const stop = t > 0.9;
    pts.forEach(([who, x0], i) => {
      const x = x0 + (stop ? 0.9 : t) * 40;
      const lead = who === "r1" && stop;
      back.push(<Figure key={who} pose={crew(who, abs, x, { facing: 1, headlamp: 1, lean: 6, phase: stop ? 0 : t * 5 + i, stride: stop ? 0 : 20, lift: 6,
        hands: lead ? [[-10, -140], [snap(t, 0.95, 20, 120), snap(t, 0.95, -150, -250)]] : undefined, brow: lead ? 0.8 : 0.2, mouthOpen: lead ? 0.3 : 0 })} />);
    });
    hall = fig("pip", abs, { ...SLUMP, eyeOpen: 0.05 });
  } else if (found) {
    const calm = act === "quote";
    hall = fig("pip", abs, { ...FOUND, eyeOpen: 1, brow: calm ? 0.2 : 0, mouth: calm ? 0.5 : 0.3, look: calm ? 0 : -0.5 });
    if (act === "quote") {
      // over the shoulder: two of the rescuers' backs big in the foreground, Hall calm in the middle
      fg.push(<Figure key="r1" pose={fig("r1", abs, { x: 650, y: gy(650) + 150, scale: 1.45, facing: 1, headlamp: 0.6, lean: 4, brow: 0.9, mouthOpen: 0.3 })} />);
      fg.push(<Figure key="r2" pose={fig("r2", abs, { x: 430, y: gy(430) + 190, scale: 1.6, facing: 1, headlamp: 0.5, lean: 2, brow: 0.9 })} />);
    }
  } else if (act === "turn") {
    // they turn back: the whole team heads down with him, roped together; his hat is back on
    const xs: [keyof typeof CAST, number][] = [["r1", 330], ["pip", 500], ["r2", 640], ["r3", 790], ["r4", 940]];
    const dx = -t * 40;
    xs.forEach(([who, x0], i) => {
      const x = x0 + dx;
      back.push(<Figure key={who} pose={crew(who, abs, x, { facing: -1, headlamp: who === "pip" ? 0 : 0.4, phase: t * 5 + i * 1.3, stride: 20, lift: 6, lean: 6, eyeOpen: who === "pip" ? 0.6 : 1 })} />);
    });
    const ropePts = xs.map(([, x0]) => x0 + dx);
    back.push(<path key="rope" d={ropePts.map((x, i) => `${i ? "L" : "M"} ${x} ${gy(x) - 118}`).join(" ")} stroke="#E8574A" strokeWidth={4} fill="none" />);
    hall = null;
  } else if (act === "portrait") {
    hall = fig("pip", abs, { x: HALL_X, y: HALL_Y, facing: -1, lean: -2, curve: 0.3, mouth: 0.55, brow: 0.2, warm: 1 });
  }
  if (act === "loop") {
    const h = handOf(hall!, 1);
    radio = { x: h[0] - 4, y: h[1] - 22, rot: -12, live: 1 };
  }

  const warmPool = tod === "dawn" ? "255,200,150" : "255,217,160";
  return (
    <>
      <Fixed><Sky tod={tod} t={abs / 60} /></Fixed>
      <Far tod={tod} sun={sun} />
      {(tod === "night" || act === "fade") && <Fixed><Snow2 t={abs / 60} count={act === "wind" ? 80 : 46} wind={act === "wind" ? 1.4 : 0.5} /></Fixed>}
      <W>
        <RidgeGround />
        {found && <><Beanie x={HAT_AT[0]} y={HAT_AT[1] + 4} /><Gloves x={GLOVES_AT[0]} y={GLOVES_AT[1] + 2} /></>}
        {(found || tod === "dawn") && <Pool x={HALL_X} y={HALL_Y - 90} rx={360} ry={200} color={warmPool} o={0.18} />}
        {back}
        {hall && <Figure pose={hall} />}
        {found && <OpenSuit hip={FOUND_HIP} />}
        {found && FOUND_HANDS.map((h, i) => <WaxFingers key={i} at={h} side={i ? 1 : -1} />)}
        {hall && nightK > 0 && <SnowOn pose={hall} k={Math.min(1, nightK)} />}
        {radio && <Radio x={radio.x} y={radio.y} t={t} live={radio.live} rot={radio.rot} s={0.8} />}
        {radio && radio.live > 0.5 && <Static x={radio.x} y={radio.y - 30} t={t} s={0.55} />}
        {fg}
      </W>
      {act === "wind" && <W depth={1.2}><Streaks t={t} n={40} o={0.55} /></W>}
      {(act === "night" || act === "nobody") && <W depth={1.2}><Streaks t={t} n={14} o={0.3} /></W>}
    </>
  );
};

// ================================================================ BIG MOUNTAIN (wides)
const Mountain: React.FC<SetProps> = ({ act, t, abs }) => {
  const tod: Tod = act === "life" ? "dawn" : "dusk";
  const S: Pt = [1060, 120];
  const lit = tod === "dawn" ? "#E7CDB8" : "#7F8CB4";
  const shade = tod === "dawn" ? "#59597A" : "#2E3A5E";
  return (
    <>
      <Fixed><Sky tod={tod} t={abs / 60} /></Fixed>
      <Far tod={tod} horizon={820} sun={tod === "dawn" ? { x: 1760, y: 800 - t * 10 } : undefined} />
      <W>
        {/* the pyramid: north face in shade, east face lit, snow streaks, the NE ridge on the left */}
        <path d={path([[-700, 1300], [S[0] - 300, 520], S, [S[0] + 240, 470], [2700, 1300]])} fill={shade} />
        <path d={path([S, [S[0] + 240, 470], [2700, 1300], [1300, 1300]])} fill={lit} opacity={0.55} />
        {[[-0.12, 0.4], [0.1, 0.55], [0.3, 0.35], [-0.3, 0.6]].map(([k, l], i) => (
          <path key={i} d={`M ${S[0] + k * 200} ${S[1] + 60} q ${k * 120} ${l * 300} ${k * 260} ${l * 700}`} stroke="#C9D3E6" strokeWidth={10} opacity={0.35} fill="none" strokeLinecap="round" />
        ))}
        <path d={path([S, [S[0] - 40, S[1] + 40], [S[0] + 30, S[1] + 36]])} fill="#E3E8F3" />
        <path d={path([[-700, 1300], [S[0] - 300, 520], S], false)} stroke="#C9D3E6" strokeWidth={6} fill="none" opacity={0.7} />
        {/* the tiny figure on the ridge (him) + the band of cloud far below */}
        <Pool x={TINY[0]} y={TINY[1]} rx={50} ry={30} o={0.5} />
        <g transform={`translate(${TINY[0]} ${TINY[1] + 8}) scale(0.11)`}>
          {act === "life"
            ? [-260, 0, 260, 520].map((dx, i) => <Figure key={i} pose={fig(i === 1 ? "pip" : (["r1", "r2", "r3"][i % 3] as keyof typeof CAST), abs, { x: dx - t * 200, y: 0, facing: -1, phase: t * 5 + i, stride: 20 })} />)
            : <Figure pose={fig("pip", abs, { ...SLUMP, x: 0, y: 0 })} />}
        </g>
      </W>
      <W depth={1.3}>
        <path d={path([[-900, 1180], [-200, 1060], [600, 1100], [1500, 1040], [2600, 1120], [2600, 1600], [-900, 1600]])} fill={CLOUD[tod][0]} opacity={0.85} />
      </W>
    </>
  );
};

// ================================================================ SUMMIT (the 1-second flash)
const Summit: React.FC<SetProps> = ({ t, abs }) => {
  const top: Pt[] = [[-900, 1200], [300, 900], [760, 760], [960, 730], [1160, 760], [1600, 900], [2800, 1200]];
  const flagStr = (x1: number, y1: number, x2: number, y2: number, k: number) => {
    const cols = ["#4F86E0", "#F2F3F7", "#D9534F", "#4FB06A", "#E9C43B"];
    const n = 12;
    return new Array(n).fill(0).map((_, i) => {
      const u = i / n;
      const x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * 50;
      const w = Math.sin(t * 9 + i + k) * 5;
      return <path key={i} d={`M ${x} ${y} l 26 ${4 + w} l -4 30 l -24 -2 Z`} fill={cols[i % 5]} opacity={0.9} />;
    });
  };
  return (
    <>
      <Fixed><Sky tod="day" t={0} /></Fixed>
      <Far tod="day" horizon={760} sun={{ x: 1600, y: 200 }} />
      <W>
        <Ground2 top={top} band={30} />
        <line x1={1010} y1={738} x2={1010} y2={560} stroke="#8F9AB5" strokeWidth={6} />
        <path d={`M 1010 560 Q 1200 640 1500 820`} stroke="rgba(80,80,90,0.6)" strokeWidth={2} fill="none" />
        <path d={`M 1010 560 Q 820 640 520 830`} stroke="rgba(80,80,90,0.6)" strokeWidth={2} fill="none" />
        {flagStr(1010, 560, 1500, 820, 0)}
        {flagStr(520, 830, 1010, 560, 3)}
        <Figure pose={fig("pip", abs, { x: 920, y: 738, facing: 1, lean: -6, curve: 0.2, hands: [[-56, -300], [52, -306]], mouth: 0.8, mouthOpen: 0.35, brow: 0.6 })} />
      </W>
    </>
  );
};

// ================================================================ KITCHEN (back home, the phone)
const Kitchen: React.FC<SetProps> = ({ t, abs }) => {
  const stopAt = sentLen("family") - 0.25;
  const ringing = t < stopAt;
  const jig = ringing && Math.floor(t * 8) % 3 !== 2 ? Math.sin(t * 90) * 3 : 0;
  const [px, py] = PHONE;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #2B2433 0%, #3A2F3A 60%, #2A2230 100%)" }} /></Fixed>
      <W>
        {/* wall, window with the night outside, a shelf, the lamp */}
        <rect x={-600} y={-400} width={3200} height={1100} fill="#3B3140" />
        <rect x={300} y={140} width={420} height={330} rx={8} fill="#1F2742" stroke="#6E5A62" strokeWidth={10} />
        <line x1={510} y1={140} x2={510} y2={470} stroke="#6E5A62" strokeWidth={8} />
        <line x1={300} y1={305} x2={720} y2={305} stroke="#6E5A62" strokeWidth={8} />
        {new Array(10).fill(0).map((_, i) => <circle key={i} cx={320 + rand(i + 3) * 380} cy={160 + rand(i + 9) * 290} r={1.6} fill="#E3E9FF" opacity={0.6} />)}
        <rect x={1180} y={260} width={520} height={14} fill="#5A4650" />
        {[[1220, 70, "#7F93BF"], [1300, 90, "#B23A48"], [1390, 60, "#D9B23A"]].map(([x, h, c]) => <rect key={x as number} x={x as number} y={260 - (h as number)} width={58} height={h as number} rx={6} fill={c as string} opacity={0.6} />)}
        {/* photo frame on the shelf: him, teal beanie */}
        <rect x={1520} y={150} width={120} height={110} rx={6} fill="#E8DCC8" stroke="#8A6E5A" strokeWidth={6} />
        <circle cx={1580} cy={216} r={22} fill="#F2F3F7" />
        <path d="M 1556 206 Q 1558 180 1580 180 Q 1602 180 1604 206 Z" fill={CAST.pip.color} />
        <line x1={1000} y1={-400} x2={1000} y2={210} stroke="#1E1820" strokeWidth={4} />
        <path d="M 930 250 L 1070 250 L 1040 210 L 960 210 Z" fill="#C79B5A" />
        <Pool x={1000} y={560} rx={700} ry={360} o={0.4} />
        {/* the table */}
        <rect x={-200} y={700} width={2400} height={500} fill="#5C3F33" />
        <rect x={-200} y={690} width={2400} height={22} fill="#7A5644" />
        {/* mug, bowl, keys */}
        <rect x={640} y={612} width={64} height={80} rx={8} fill="#D9DCE6" />
        <path d="M 704 630 q 30 6 0 40" stroke="#D9DCE6" strokeWidth={10} fill="none" />
        <path d="M 1250 690 Q 1250 610 1360 610 Q 1470 610 1470 690 Z" fill="#9A7B5E" />
        {[[1300, 612, "#E9A93B"], [1350, 598, "#C7503F"], [1400, 612, "#E9A93B"]].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={26} fill={c as string} />)}
        {/* the phone (2006 landline) */}
        <g transform={`translate(${px + jig} ${py}) rotate(${jig * 0.6})`}>
          <path d="M -110 40 L -90 -30 L 90 -30 L 110 40 Z" fill="#E7E2D8" stroke="rgba(0,0,0,0.25)" strokeWidth={2} />
          <rect x={-120} y={-60} width={240} height={44} rx={22} fill="#F2EEE6" stroke="rgba(0,0,0,0.25)" strokeWidth={2} />
          {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-40 + c * 28} y={-12 + r * 16} width={20} height={11} rx={3} fill="#B9B2A6" />))}
          <circle cx={70} cy={0} r={8} fill={ringing && Math.sin(t * 20) > 0 ? "#FF5B4F" : "#6E4A44"} />
          <path d="M 110 30 q 40 10 30 40 q -10 30 30 50" stroke="#E7E2D8" strokeWidth={6} fill="none" />
        </g>
        {ringing && [0, 1].map((k) => (
          <g key={k} opacity={0.5 + 0.5 * Math.sin(t * 30 + k)}>
            <path d={`M ${px - 150 - k * 30} ${py - 90 - k * 20} q -30 40 0 80`} stroke="#FFE0B0" strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d={`M ${px + 150 + k * 30} ${py - 90 - k * 20} q 30 40 0 80`} stroke="#FFE0B0" strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
        ))}
      </W>
    </>
  );
};

// ================================================================ CAMP (bandaged hands)
const Camp: React.FC<SetProps> = ({ t, abs }) => {
  const look = snap(t, 0.3, 0, 1, 0.3);
  const pose = fig("pip", abs, { mode: "sit", facing: 1, x: 900, y: 860, lean: 8, curve: 0.5, hands: [[60, -120], [92, -132]], headTilt: 10 + look * 8, brow: -0.5, mouth: -0.2, warm: 1 });
  const hs = [handOf(pose, 0), handOf(pose, 1)];
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #4A3A3A 0%, #5E4A3E 60%, #3A2E30 100%)" }} /></Fixed>
      <W>
        {/* tent walls (yellow-orange fabric in lantern light), seams, a ridge pole */}
        <path d="M -400 1100 L 960 -60 L 2300 1100 Z" fill="#8A6A3E" />
        <path d="M 960 -60 L 2300 1100 L 1500 1100 Z" fill="#76583A" />
        {[300, 620, 1300, 1620].map((x) => <line key={x} x1={960} y1={-60} x2={x} y2={1100} stroke="rgba(0,0,0,0.15)" strokeWidth={4} />)}
        <Pool x={1250} y={520} rx={600} ry={420} o={0.5} />
        <line x1={1250} y1={150} x2={1250} y2={380} stroke="#3A2E30" strokeWidth={4} />
        <rect x={1222} y={380} width={56} height={70} rx={10} fill="#FFD9A0" />
        <circle cx={1250} cy={415} r={40} fill="rgba(255,217,160,0.45)" />
        <rect x={-400} y={860} width={2800} height={400} fill="#4A3830" />
        <rect x={560} y={850} width={760} height={40} rx={16} fill="#3F6FA0" />
        <rect x={1340} y={790} width={140} height={70} rx={12} fill="#8E4A3E" />
        <Figure pose={pose} />
        {hs.map((h, i) => (
          <g key={i}>
            <ellipse cx={h[0] + 4} cy={h[1] - 10} rx={30} ry={38} fill="#F6F4EE" stroke="#D5D0C4" strokeWidth={3} />
            {[0, 1, 2].map((k) => <path key={k} d={`M ${h[0] - 26} ${h[1] - 30 + k * 16} q 30 -8 60 4`} stroke="#D5D0C4" strokeWidth={2} fill="none" />)}
          </g>
        ))}
      </W>
    </>
  );
};

// ================================================================ FIRST PERSON (his eyes)
const Vignette: React.FC<{ k?: number; color?: string }> = ({ k = 0.75, color = "6,8,18" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(${color},0) 42%, rgba(${color},${k}) 100%)` }} />
);
const Pov: React.FC<SetProps> = ({ act, t, abs }) => {
  if (act === "radio") {
    // his own bare hand holding the crackling radio, the dusk ridge blurred behind
    const tremble = Math.sin(t * 23) * 2 + Math.sin(t * 37) * 1.5;
    return (
      <>
        <Fixed><Sky tod="dusk" t={abs / 60} /></Fixed>
        <CamLayer depth={0.5}>
          <div style={{ position: "absolute", inset: 0, filter: "blur(7px)" }}>
            <Layer>
              <path d={path([[-600, 900], [400, 760], [900, 700], [1500, 660], [2600, 560], [2600, 1500], [-600, 1500]])} fill="#C9D3E6" />
              <path d={path([[-600, 940], [400, 800], [900, 740], [1500, 700], [2600, 600], [2600, 1500], [-600, 1500]])} fill="#232B45" />
              <path d={`M 300 780 Q 800 700 1700 640`} stroke="#B65A52" strokeWidth={8} fill="none" />
            </Layer>
          </div>
        </CamLayer>
        <W depth={1.1}>
          {/* the arm comes in from the bottom right (his right hand), glowing pale like every figure */}
          <g transform={`translate(${tremble} ${tremble * 0.6})`}>
            <path d="M 1700 1300 Q 1380 1060 1110 790" stroke="#E6E8EF" strokeWidth={120} strokeLinecap="round" fill="none" />
            <path d="M 1700 1300 Q 1380 1060 1110 790" stroke="#F2F3F7" strokeWidth={96} strokeLinecap="round" fill="none" />
            <Radio x={1010} y={640} s={4.2} rot={-14} t={t} />
            <ellipse cx={1090} cy={760} rx={78} ry={64} fill="#F2F3F7" />
            <ellipse cx={1040} cy={712} rx={30} ry={52} fill="#EDEEF3" transform="rotate(-30 1040 712)" />
            <Static x={900} y={420} t={t} s={2.4} />
          </g>
        </W>
        <Fixed><Vignette k={0.8} /></Fixed>
      </>
    );
  }
  if (act === "see") {
    // hallucination: the ridge doubles and warps, dark shapes flicker, a figure stands there and dissolves
    const seed = Math.floor(t * 12);
    const ghostO = ease(t, 0.5, 1.6, 0.85, 0);
    const scene = (
      <Layer>
        <path d={path([[-600, 1500], [700, 640], [960, 560], [1220, 640], [2600, 1500]])} fill="#C9D3E6" />
        <path d={path([[-600, 1500], [700, 690], [960, 600], [1220, 690], [2600, 1500]])} fill="#9FAACB" opacity={0.5} />
        <path d="M 960 1500 Q 950 900 960 570" stroke="#B65A52" strokeWidth={10} fill="none" />
        <path d="M 1010 1500 Q 990 900 965 570" stroke="#5D7FB8" strokeWidth={6} fill="none" opacity={0.7} />
      </Layer>
    );
    return (
      <>
        <Fixed><Sky tod="day" t={0} /></Fixed>
        <Far tod="day" horizon={560} />
        <CamLayer depth={1}>
          <svg width={0} height={0} style={{ position: "absolute" }}>
            <filter id="warp" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves={2} seed={seed % 7} />
              <feDisplacementMap in="SourceGraphic" scale={46} />
            </filter>
          </svg>
          <div style={{ position: "absolute", inset: 0, filter: "url(#warp)" }}>
            {scene}
            <div style={{ position: "absolute", inset: 0, opacity: 0.4, transform: `translate(${24 + Math.sin(t * 5) * 10}px, ${-6}px)` }}>{scene}</div>
            <Layer>
              {/* the figure that isn't there */}
              <g opacity={ghostO} transform={`translate(${Math.sin(t * 7) * 6} 0)`}>
                <Figure pose={fig("r2", abs, { x: 1090, y: 700, scale: 0.7, facing: -1, eyeOpen: 0.1 })} />
              </g>
              {new Array(8).fill(0).map((_, i) => {
                const u = ease(t, 0.6, 1.8, 0, 1);
                return <circle key={i} cx={1090 + (rand(i) - 0.5) * 200 * u} cy={620 - rand(i + 3) * 260 * u} r={10 - 6 * u} fill="#E6EDFF" opacity={ghostO * 0.8 + 0.2 * (1 - u)} />;
              })}
              {/* flickering dark shapes at the edge of vision */}
              {new Array(5).fill(0).map((_, i) => rand(seed * 7 + i) > 0.55 ? (
                <ellipse key={i} cx={rand(seed + i * 3) * 1920} cy={200 + rand(seed + i * 5) * 700} rx={60 + rand(i + seed) * 140} ry={90 + rand(i + 2) * 160} fill="#1A2238" opacity={0.55} />
              ) : null)}
            </Layer>
          </div>
        </CamLayer>
        <Fixed><Vignette k={0.85} color="20,10,30" /></Fixed>
      </>
    );
  }
  // "look": the four climbers, stunned, staring at him (his point of view)
  const who: (keyof typeof CAST)[] = ["r4", "r2", "r1", "r3"];
  const ground: Pt[] = [[-600, 900], [400, 850], [960, 830], [1500, 850], [2600, 900]];
  return (
    <>
      <Fixed><Sky tod="dawn" t={abs / 60} /></Fixed>
      <Far tod="dawn" horizon={560} sun={{ x: 1600, y: 580 }} />
      <W>
        <Ground2 top={ground} band={26} />
        {who.map((w, i) => {
          const x = 560 + i * 260;
          return <Figure key={w} pose={fig(w, abs, { x, y: 846, scale: 1.12, facing: i < 2 ? 1 : -1, headlamp: 0.5, brow: 1.1, browArch: 1.4, mouthOpen: i % 2 ? 0.45 : 0.25, eyeOpen: 1.15, lean: i < 2 ? 3 : -3 })} />;
        })}
      </W>
      <Fixed><Vignette k={0.6} /></Fixed>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = { ridge: Ridge, mountain: Mountain, summit: Summit, kitchen: Kitchen, camp: Camp, pov: Pov };
void ([] as Pt[]);
