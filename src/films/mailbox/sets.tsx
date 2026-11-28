import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { CamLayer } from "../../shared/Camera";
import { basePose, CAST, Figure, Pose } from "../../shared/v2/Figure";
import { Layer, Pool, Sky2 } from "../../shared/v2/Set";
import { rand } from "../../shared/wobble";
import type { SetId } from "./timeline";

// THE MAILBOX sets (Apollo 13). Authored in 1920x1080 stage space; the tall vertical panel shows stage
// x 285..1635, y -316..1396, so every set is drawn from about y -800 to 1800.
// Look: deep space is the channel's indigo night (never pure black); the figures are the brightest thing;
// one warm practical per scene (cabin lamp, console glow, the red CO2 warning lamp, re-entry fire).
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
// no breathing motion (channel rule): figures hold still apart from blinks and story actions
const fig = (who: keyof typeof CAST, abs: number, p: Partial<Pose>): Partial<Pose> => ({ ...basePose, who, t: abs, eyeOpen: blink(abs, who === "pip" ? 3 : who === "jack" ? 7 : 13), ...p });
const Fixed: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <CamLayer depth={0}><div style={{ position: "absolute", left: -300, right: -300, top: -500, bottom: -500 }}>{children}</div></CamLayer>
);
const W: React.FC<{ children: React.ReactNode; depth?: number }> = ({ children, depth = 1 }) => (
  <CamLayer depth={depth}><Layer>{children}</Layer></CamLayer>
);
const path = (pts: Pt[], close = true) => "M " + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + (close ? " Z" : "");
const EDGE = "rgba(255,255,255,0.22)";
const SILVER = "#B9C3D7";
const GOLD = "#C9A04A";

// ================================================================ shared pieces
/** Deep space: indigo gradient + stars over the whole (oversized) fixed box. */
export const Space: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #0F1528 0%, #161E36 55%, #1C2540 100%)" }}>
    <svg width={2520} height={2080} style={{ position: "absolute" }}>
      {new Array(220).fill(0).map((_, i) => (
        <circle key={i} cx={rand(i + 11) * 2520} cy={rand(i + 77) * 2080} r={rand(i) > 0.93 ? 2.4 : 1.2}
          fill="#E3E9FF" opacity={0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * (0.6 + rand(i + 5)) + i))} />
      ))}
    </svg>
  </AbsoluteFill>
);

export const Earth: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    <Pool x={x} y={y} rx={r * 1.6} ry={r * 1.6} color="140,190,255" o={0.25} />
    <circle cx={x} cy={y} r={r} fill="#2F6FB8" />
    <path d={`M ${x - r * 0.6} ${y - r * 0.3} q ${r * 0.3} ${-r * 0.3} ${r * 0.6} ${-r * 0.1} q ${r * 0.2} ${r * 0.3} ${-r * 0.1} ${r * 0.5} q ${-r * 0.4} ${r * 0.1} ${-r * 0.5} ${-r * 0.4} Z`} fill="#4E8F5A" />
    <path d={`M ${x + r * 0.1} ${y + r * 0.2} q ${r * 0.35} ${-r * 0.1} ${r * 0.5} ${r * 0.25} q ${-r * 0.1} ${r * 0.3} ${-r * 0.45} ${r * 0.2} Z`} fill="#4E8F5A" />
    {[0.2, 0.5, 0.75].map((k, i) => <path key={i} d={`M ${x - r * 0.9} ${y - r + k * r * 1.8} q ${r * 0.9} ${-r * 0.15} ${r * 1.7} 0`} stroke="rgba(255,255,255,0.55)" strokeWidth={Math.max(2, r * 0.06)} fill="none" strokeLinecap="round" />)}
    {/* night side */}
    <path d={`M ${x} ${y - r} A ${r} ${r} 0 0 0 ${x} ${y + r} A ${r * 0.55} ${r} 0 0 1 ${x} ${y - r} Z`} fill="rgba(8,12,30,0.55)" />
    <circle cx={x} cy={y} r={r} fill="none" stroke="rgba(170,210,255,0.6)" strokeWidth={Math.max(2, r * 0.04)} />
  </g>
);
export const Moon: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#B9B8B0" />
    {[[-0.3, -0.2, 0.18], [0.25, 0.1, 0.12], [-0.05, 0.4, 0.1], [0.35, -0.35, 0.08]].map(([dx, dy, rr], i) => (
      <circle key={i} cx={x + dx * r} cy={y + dy * r} r={rr * r} fill="#9E9D96" />
    ))}
    <circle cx={x} cy={y} r={r} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
  </g>
);

/**
 * The Apollo 13 stack, side view, nose to the right: service module (rear, engine bell) -> command module (cone)
 * -> lunar module (docked to the nose: grey ascent stage, gold descent stage). Origin = centre of the SM.
 * `panel` = the SM side panel (blown off in the explosion), `lmGlow` = highlight the lifeboat.
 */
export const Stack: React.FC<{ x: number; y: number; s?: number; rot?: number; panel?: number; lmGlow?: number }> = ({ x, y, s = 1, rot = 0, panel = 0, lmGlow = 0 }) => {
  const px = -60 + panel * 160;
  const py = -92 - panel * 240;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {/* engine bell */}
      <path d={path([[-260, -40], [-360, -86], [-360, 86], [-260, 40]])} fill="#7E8AA6" stroke={EDGE} strokeWidth={3} />
      {/* service module */}
      <rect x={-260} y={-92} width={400} height={184} rx={6} fill={SILVER} />
      {[-200, -120, -40, 40].map((sx) => <rect key={sx} x={sx} y={-92} width={26} height={184} fill="rgba(255,255,255,0.18)" />)}
      <rect x={-260} y={-92} width={400} height={184} rx={6} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={3} />
      {/* the bay where the oxygen tank sat (open once the panel is gone) */}
      {panel > 0 && <rect x={-60} y={-90} width={150} height={120} fill="#2A3150" stroke="#5A6380" strokeWidth={3} />}
      <g transform={`translate(${px - -60} ${py - -92}) rotate(${panel * 70} ${15} ${-30})`} opacity={1 - panel * 0.2}>
        <rect x={-60} y={-90} width={150} height={120} fill="#C7D0E2" stroke="rgba(255,255,255,0.5)" strokeWidth={3} />
      </g>
      {/* command module (cone) */}
      <path d={path([[140, -92], [300, -30], [300, 30], [140, 92]])} fill="#D3DAE8" stroke="rgba(255,255,255,0.55)" strokeWidth={3} />
      <rect x={196} y={-34} width={26} height={20} rx={4} fill="#3A4466" />
      {/* lunar module, docked nose-to-nose with the CM: angular grey ascent stage, octagonal gold-foil descent stage,
          four splayed legs with round footpads */}
      <g>
        {lmGlow > 0 && <Pool x={500} y={0} rx={340} ry={300} color="255,214,150" o={0.5 * lmGlow} />}
        <rect x={296} y={-14} width={20} height={28} fill="#8E95A8" />
        <path d={path([[316, -40], [350, -96], [420, -110], [450, -70], [450, 70], [420, 104], [350, 92], [316, 40]])} fill="#A9B1C4" stroke="rgba(255,255,255,0.5)" strokeWidth={3} />
        <path d={path([[348, -70], [380, -92], [400, -60], [372, -44]])} fill="#2C3556" />
        <path d={path([[350, 30], [400, 30], [400, 60], [350, 60]])} fill="#8E95A8" />
        {/* legs first (behind the descent stage) */}
        {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([lx, ly], i) => (
          <g key={i}>
            <line x1={540 + lx * 60} y1={ly * 90} x2={540 + lx * 150} y2={ly * 230} stroke="#B9B4A2" strokeWidth={9} strokeLinecap="round" />
            <ellipse cx={540 + lx * 150} cy={ly * 236} rx={26} ry={10} fill="#C9C3AE" stroke="rgba(255,255,255,0.4)" strokeWidth={2} />
          </g>
        ))}
        <path d={path([[468, -70], [500, -112], [580, -112], [612, -70], [612, 70], [580, 112], [500, 112], [468, 70]])} fill={GOLD} stroke="rgba(255,240,200,0.65)" strokeWidth={3} />
        {[0, 1, 2].map((k) => <path key={k} d={`M ${486 + k * 44} -100 l 18 50 l -14 44 l 20 60 l -12 52`} stroke="rgba(255,235,170,0.5)" strokeWidth={3} fill="none" />)}
      </g>
    </g>
  );
};

/** Venting oxygen: a widening plume of white particles from (x, y) drifting along `dir` (degrees). */
const Vent: React.FC<{ x: number; y: number; t: number; dir?: number; n?: number; power?: number }> = ({ x, y, t, dir = -70, n = 60, power = 1 }) => (
  <g>
    {new Array(n).fill(0).map((_, i) => {
      const u = (t * (0.35 + rand(i) * 0.35) + rand(i + 9)) % 1;
      const a = ((dir + (rand(i + 3) - 0.5) * 50) * Math.PI) / 180;
      const d = u * (380 + rand(i + 4) * 300) * power;
      return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d} r={4 + u * 22} fill="rgba(230,238,255,0.55)" opacity={(1 - u) * 0.8} />;
    })}
  </g>
);

// ================================================================ SPACE
const SpaceSet: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const bang = act === "bang";
  const vent = act === "vent";
  const crisis = act === "crisis";
  const panel = bang ? ease(t, 0.22, 1.2, 0, 1) : vent || act === "lifeboat" || crisis ? 1 : 0;
  const flash = bang ? interpolate(t, [0.18, 0.24, 0.6], [0, 1, 0], clamp) : 0;
  const tumble = vent || crisis ? Math.sin(T * 0.7) * 7 - 8 + (crisis ? t * 6 : 0) : act === "lifeboat" ? -6 : 0;
  if (act === "reentry") {
    const glow = 0.7 + 0.3 * Math.sin(T * 9);
    return (
      <>
        <Fixed><Space t={T} /></Fixed>
        <W>
          {/* Earth's curve below, its air glowing */}
          <circle cx={960} cy={2600} r={1900} fill="#2F6FB8" />
          <circle cx={960} cy={2600} r={1930} fill="none" stroke="rgba(150,200,255,0.5)" strokeWidth={40} />
          {/* the command module alone, heat shield first (down, toward Earth), the fire trail streaming up behind it */}
          <g transform={`translate(${960 + Math.sin(T * 20) * 2} ${470 + t * 30})`}>
            <path d="M -60 -150 Q 0 -760 60 -150" fill="rgba(255,150,70,0.22)" />
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <path key={k} d={`M ${-90 + k * 36} -40 L ${-130 + k * 52 + Math.sin(T * 7 + k) * 10} ${-430 - rand(k) * 220}`} stroke="rgba(255,200,120,0.5)" strokeWidth={10} strokeLinecap="round" />
            ))}
            <Pool x={0} y={20} rx={360} ry={240} color="255,170,90" o={0.6} />
            <path d={path([[-110, 0], [-40, -160], [40, -160], [110, 0]])} fill="#D3DAE8" stroke="rgba(255,255,255,0.55)" strokeWidth={3} />
            <rect x={-18} y={-110} width={36} height={22} rx={5} fill="#3A4466" />
            <ellipse cx={0} cy={6} rx={120} ry={30} fill="#E9894A" />
            <ellipse cx={0} cy={22} rx={170 * glow} ry={60} fill="rgba(255,140,60,0.45)" />
          </g>
          {new Array(40).fill(0).map((_, i) => {
            const y = ((rand(i) * 800 - T * 900) % 800 + 800) % 800 - 420; // stays above the capsule (it trails behind)
            return <line key={i} x1={820 + rand(i + 2) * 280} y1={y} x2={820 + rand(i + 2) * 280} y2={y - 90} stroke="rgba(255,190,120,0.45)" strokeWidth={4} />;
          })}
        </W>
      </>
    );
  }
  return (
    <>
      <Fixed><Space t={T} /></Fixed>
      <W depth={0.2}>
        <Earth x={1450} y={act === "crisis" ? -40 : 40} r={act === "crisis" ? 46 : 64} />
        <Moon x={480} y={1150} r={140} />
      </W>
      <W>
        <Stack x={900} y={560} s={1} rot={tumble} panel={panel} lmGlow={act === "lifeboat" ? 0.6 + 0.3 * Math.sin(T * 3) : 0} />
        {crisis && <Pool x={1000} y={560} rx={900} ry={800} color="255,60,50" o={0.16 + 0.12 * Math.abs(Math.sin(T * 5))} />}
        {(panel > 0 && (bang ? t > 0.22 : true)) && <Vent x={900 + 15} y={560 - 60} t={T} dir={-80} power={bang ? ease(t, 0.22, 1.0, 0.2, 1) : 0.9} />}
        {flash > 0 && <Pool x={915} y={500} rx={700 * flash} ry={600 * flash} color="255,230,200" o={0.9 * flash} />}
        {bang && t > 0.22 && new Array(10).fill(0).map((_, i) => {
          const u = ease(t, 0.22, 1.6, 0, 1);
          const a = (-150 + rand(i) * 120) * (Math.PI / 180);
          return <rect key={i} x={915 + Math.cos(a) * u * (300 + rand(i + 3) * 400)} y={500 + Math.sin(a) * u * (300 + rand(i + 3) * 400)} width={10 + rand(i) * 18} height={6 + rand(i + 1) * 10}
            fill="#C7D0E2" transform={`rotate(${u * 400 * rand(i + 5)} ${915 + Math.cos(a) * u * 400} ${500 + Math.sin(a) * u * 400})`} />;
        })}
      </W>
    </>
  );
};

// ================================================================ LAUNCH (April 1970, dawn palette)
const Launch: React.FC<SetProps> = ({ t, abs }) => {
  const T = abs / 60;
  const rise = ease(t, 0.1, 2.2, 0, 160);
  const bells = [-48, -24, 0, 24, 48];
  return (
    <>
      <Fixed><Sky2 day={0.3} t={T} /></Fixed>
      <Fixed><AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 35% at 70% 78%, rgba(255,190,120,0.4), rgba(255,190,120,0))" }} /></Fixed>
      <W>
        <rect x={-800} y={900} width={3600} height={1000} fill="#2E3858" />
        <line x1={-800} y1={900} x2={2800} y2={900} stroke={EDGE} strokeWidth={3} />
        {/* launch tower with swing arms reaching to the rocket */}
        <rect x={700} y={-560} width={70} height={1460} fill="#7A4446" />
        {new Array(16).fill(0).map((_, i) => <line key={i} x1={700} y1={-540 + i * 90} x2={770} y2={-495 + i * 90} stroke="#5E3436" strokeWidth={6} />)}
        {[-300, 0, 300].map((ay) => <rect key={ay} x={770} y={ay} width={130 - (rise > 20 ? 60 : 0)} height={18} fill="#7A4446" />)}
        {/* the Saturn V: escape tower, command/service module, three stages, five F-1 engines */}
        <g transform={`translate(0 ${-rise})`}>
          <line x1={975} y1={-1010} x2={975} y2={-900} stroke="#E9ECF3" strokeWidth={6} />
          <rect x={966} y={-1040} width={18} height={40} rx={6} fill="#E9ECF3" />
          <path d={path([[950, -820], [975, -900], [1000, -820]])} fill="#F2F3F7" />
          <rect x={945} y={-820} width={60} height={70} fill="#D3DAE8" />
          <path d={path([[945, -750], [925, -680], [1025, -680], [1005, -750]])} fill="#E9ECF3" />
          <rect x={925} y={-680} width={100} height={420} fill="#F2F3F7" />
          <rect x={925} y={-470} width={100} height={26} fill="#2B3352" />
          <path d={path([[925, -260], [905, -200], [1045, -200], [1025, -260]])} fill="#E9ECF3" />
          <rect x={905} y={-200} width={140} height={430} fill="#F2F3F7" />
          <rect x={905} y={20} width={140} height={30} fill="#2B3352" />
          <rect x={905} y={230} width={140} height={560} fill="#F2F3F7" />
          {[0, 1, 2].map((k) => <rect key={k} x={905} y={300 + k * 170} width={140} height={30} fill="#2B3352" />)}
          {[-1, 1].map((sg) => <path key={sg} d={path([[975 + sg * 70, 700], [975 + sg * 110, 790], [975 + sg * 70, 790]])} fill="#D3DAE8" />)}
          {bells.map((bx) => <path key={bx} d={path([[975 + bx - 10, 790], [975 + bx + 10, 790], [975 + bx + 16, 830], [975 + bx - 16, 830]])} fill="#59627C" />)}
          {/* flame */}
          <path d={`M 915 830 Q 975 ${1060 + Math.sin(T * 30) * 30} 1035 830 Z`} fill="#FFB347" />
          <path d={`M 940 830 Q 975 ${960 + Math.sin(T * 24) * 20} 1010 830 Z`} fill="#FFF0C0" />
          <Pool x={975} y={900} rx={520} ry={360} color="255,190,110" o={0.6} />
        </g>
        {new Array(18).fill(0).map((_, i) => {
          const side = i % 2 ? 1 : -1;
          const u = ((t * 0.5 + rand(i)) % 1);
          return <circle key={i} cx={975 + side * (80 + u * 700)} cy={880 - rand(i + 3) * 120 - u * 60} r={70 + u * 110} fill="#C9D1E2" opacity={0.8 - u * 0.4} />;
        })}
      </W>
    </>
  );
};

// ================================================================ LM (inside the lunar module "lifeboat")
// Crew stand (the LM had no seats): Jack (blue cap), you (Jim Lovell, teal beanie), Fred (orange headset).
// Each has his own stance; one cool base light + one warm practical (the cabin lamp), plus the red CO2 lamp.
const LM: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const lightsOff = act === "dark" ? ease(t, 0.2, 0.45, 0, 1) : ["cold", "water", "hook", "build", "switch"].includes(act) ? 1 : 0;
  const red = ["hook", "switch"].includes(act) ? 0.6 + 0.4 * Math.abs(Math.sin(T * 3)) : 0;
  const cold = act === "cold" || act === "water";
  const relief = act === "clear";
  const tight = act === "crowded";
  const xs = tight ? [860, 960, 1060] : act === "switch" || act === "clear" ? [740, 960, 1360] : [740, 960, 1180];
  const switchOn = act === "switch" ? snap(t, 0.55, 0, 1) : act === "clear" ? 1 : 0;
  const pipHands: [number, number][] | undefined =
    act === "hook" ? [[22, -206], [40, -200]] // hand to the throat: "poison"
    : act === "radio" ? [[30, -150], [-16, -232]] // handset to the ear
    : cold ? [[40, -150], [-20, -150]]
    : act === "build" ? [[100, -168], [110, -146]]
    : act === "water" ? [[34, -150], [44, -140]]
    : act === "switch" || act === "clear" ? [[60, -150], [snap(t, 0.35, 70, 150), snap(t, 0.35, -170, -262)]]
    : undefined;
  const pip = fig("pip", abs, {
    x: xs[1], y: 900, facing: act === "switch" || act === "clear" ? 1 : -1, curve: 0.35, hipShift: 8, lean: act === "hook" ? 6 : 0,
    brow: relief ? -3 : act === "intro" ? 0 : 7, browArch: relief ? 1.5 : 0.6, mouth: relief ? 0.7 : act === "intro" ? 0.3 : -0.4,
    mouthOpen: act === "radio" ? 0.5 : act === "hook" ? 0.35 : 0, headTilt: act === "hook" ? 8 : 0, hands: pipHands,
  });
  const jack = fig("jack", abs, { x: xs[0], y: 900, facing: 1, curve: 0.55, hipShift: 14, lean: -4, headTilt: -6, brow: relief ? -2 : 5, browArch: 0.8, mouth: relief ? 0.6 : -0.2,
    hands: cold ? [[-10, -160], [30, -165]] : act === "build" ? [[110, -168], [104, -146]] : act === "crowded" ? [[40, -200], [70, -150]] : undefined });
  const fred = fig("fred", abs, { x: xs[2], y: 900, facing: -1, curve: 0.15, hipShift: -6, lean: 3, headTilt: 7, scale: 0.97, brow: relief ? -2 : 6, browArch: 0.7, mouth: relief ? 0.6 : -0.3,
    hands: cold ? [[46, -214], [56, -208]] : act === "dark" ? [[50, -230], [-30, -150]] : undefined, look: act === "switch" ? -0.5 : 0 });
  const dim = 0.15 + lightsOff * 0.55;
  const crawlY = act === "crawl" ? ease(t, 0.05, 1.5, 120, 900) : 900;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#171E34" }} /></Fixed>
      <W>
        <rect x={-600} y={-800} width={3200} height={2600} fill="#2A3352" />
        <path d={path([[300, -800], [1620, -800], [1500, 40], [420, 40]])} fill="#323C60" />
        <circle cx={960} cy={-300} r={130} fill="#1A2140" stroke="#6B7898" strokeWidth={16} />
        {[[620, 1], [1300, -1]].map(([wx, sgn], i) => (
          <g key={i}>
            <path d={path([[wx - 150 * sgn, 60], [wx + 140 * sgn, 60], [wx + 140 * sgn, 330]])} fill="#0F1528" stroke="#8693B0" strokeWidth={12} />
            {new Array(8).fill(0).map((_, k) => <circle key={k} cx={wx + (rand(k + i * 9) - 0.3) * 200 * sgn} cy={90 + rand(k + 4 + i) * 150} r={1.8} fill="#E3E9FF" />)}
            {i === 0 && <circle cx={wx + 60} cy={150} r={22} fill="#2F6FB8" />}
            {cold && <path d={path([[wx - 150 * sgn, 60], [wx + 140 * sgn, 60], [wx + 140 * sgn, 330]])} fill="rgba(220,235,255,0.18)" />}
          </g>
        ))}
        {[[-260, 1], [1820, -1]].map(([px, sg], i) => (
          <g key={i}>
            <rect x={px - 200} y={-200} width={400} height={1100} fill="#3A4466" stroke={EDGE} strokeWidth={3} />
            {new Array(60).fill(0).map((_, k) => (
              <rect key={k} x={px - 170 + (k % 6) * 56} y={-160 + Math.floor(k / 6) * 90} width={24} height={14} rx={3}
                fill={lightsOff > 0.5 ? "#232B45" : k % 7 === 0 ? "#FFD27A" : "#9AA6C0"} opacity={lightsOff > 0.5 ? 0.6 : 0.9} />
            ))}
            <line x1={px + 200 * sg} y1={-200} x2={px + 200 * sg} y2={900} stroke="rgba(255,255,255,0.12)" strokeWidth={3} />
          </g>
        ))}
        <rect x={420} y={380} width={1080} height={150} rx={12} fill="#3E4A6E" stroke={EDGE} strokeWidth={3} />
        {new Array(14).fill(0).map((_, k) => <circle key={k} cx={470 + k * 72} cy={440} r={12} fill={lightsOff > 0.5 ? "#2A3150" : "#9AA6C0"} />)}
        <g transform="translate(1380 455)">
          <circle r={46} fill="#C9D3E6" stroke="#6B7898" strokeWidth={6} />
          <path d="M 0 0 L 32 -26" stroke="#FF5B4F" strokeWidth={6} strokeLinecap="round" transform={`rotate(${relief ? -110 : act === "intro" || act === "radio" || act === "crawl" ? -100 : 20})`} />
        </g>
        {red > 0 && <><circle cx={1290} cy={420} r={18} fill="#FF4040" /><Pool x={1290} y={420} rx={460} ry={380} color="255,70,60" o={0.2 * red} /></>}
        {act === "hook" && <rect x={-600} y={-800} width={3200} height={2600} fill={`rgba(255,60,50,${0.06 + 0.05 * Math.abs(Math.sin(T * 3))})`} />}
        {/* the switch box where the mailbox is mounted (within your reach) */}
        {(act === "switch" || act === "clear") && (
          <g>
            <rect x={1080} y={600} width={140} height={90} rx={8} fill="#3E4A6E" stroke={EDGE} strokeWidth={3} />
            <rect x={1140} y={622} width={18} height={40} rx={6} fill="#C9D3E6" transform={`rotate(${switchOn ? 30 : -30} 1149 660)`} />
            <circle cx={1200} cy={620} r={8} fill={switchOn ? "#7CF08A" : "#3A4466"} />
            <g transform="translate(1150 540) scale(0.22)"><MailboxProp t={T} hose={false} /></g>
          </g>
        )}
        <rect x={-600} y={900} width={3200} height={900} fill="#1E2640" />
        <line x1={-600} y1={900} x2={2600} y2={900} stroke={EDGE} strokeWidth={3} />
        <rect x={900} y={-120} width={120} height={26} rx={10} fill={lightsOff > 0.5 ? "#4A4A50" : "#FFE7A8"} />
        <Pool x={960} y={520} rx={760} ry={620} o={0.2 * (1 - lightsOff) + 0.05} />
        {act !== "hook" && act !== "crawl" && <Figure pose={jack} />}
        {act !== "hook" && <Figure pose={fred} />}
        {act === "crawl" && (
          // Jack comes down through the docking tunnel, feet first, hands still on the rim
          <Figure pose={fig("jack", abs, { x: 960, y: crawlY - 480, mode: "hang", facing: 1, brow: 4, hands: [[-50, -330], [50, -330]] })} />
        )}
        <Figure pose={act === "crawl" ? { ...pip, x: 1180 } : pip} />
        {act === "radio" && (() => {
          // the handset at your ear, its coiled cord to the panel
          const hx = xs[1] + 16, hy = 900 - 232;
          return <g><rect x={hx - 16} y={hy - 30} width={22} height={64} rx={8} fill="#59627C" stroke="#9AA6C0" strokeWidth={2} />
            <path d={`M ${hx} ${hy + 34} q -60 60 -20 120 q 40 60 -40 140`} stroke="#59627C" strokeWidth={5} fill="none" /></g>;
        })()}
        {act === "build" && (
          // the mailbox in front of you both, at chest height (no hose while it's being built)
          <g transform="translate(860 712) scale(0.3)"><MailboxProp t={T} hose={false} /></g>
        )}
        {act === "water" && (
          // a water bag being passed around: rationed
          <g transform={`translate(${922} ${762 + Math.sin(T * 2) * 3}) scale(0.6)`}>
            <path d="M -30 -50 Q -40 30 0 50 Q 40 30 30 -50 Z" fill="rgba(120,180,255,0.5)" stroke="rgba(220,235,255,0.8)" strokeWidth={3} />
            <rect x={-8} y={-66} width={16} height={18} fill="#9AA6C0" />
          </g>
        )}
        {cold && new Array(26).fill(0).map((_, i) => {
          const x = rand(i + 50) * 1900;
          const y = -200 + ((rand(i + 60) * 900 + T * (30 + rand(i) * 40)) % 1000);
          return <ellipse key={i} cx={x} cy={y} rx={5} ry={8} fill="rgba(200,225,255,0.55)" />;
        })}
        <defs>
          <radialGradient id="lmDark" gradientUnits="userSpaceOnUse" cx={960} cy={650} r={760}>
            <stop offset="0%" stopColor="rgba(4,6,16,0)" />
            <stop offset="100%" stopColor={`rgba(4,6,16,${dim})`} />
          </radialGradient>
        </defs>
        <rect x={-3000} y={-3000} width={8000} height={8000} fill="url(#lmDark)" />
      </W>
    </>
  );
};

// ================================================================ GAUGE (CO2 insert)
const Gauge: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const a = act === "rise" ? ease(t, 0, 2.6, -100, 10) : act === "danger" ? 40 + Math.sin(T * 9) * 4 : act === "fall" ? ease(t, 0.15, 1.6, 40, -100) : -100;
  const lamp = act === "danger" ? (Math.sin(T * 8) > 0 ? 1 : 0.25) : act === "rise" ? 0.4 : 0;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#1A2138" }} /></Fixed>
      <W>
        <rect x={-600} y={-800} width={3200} height={2600} fill="#2E3858" />
        {new Array(30).fill(0).map((_, k) => <circle key={k} cx={-200 + (k % 10) * 260} cy={-600 + Math.floor(k / 10) * 900} r={8} fill="rgba(255,255,255,0.14)" />)}
        <g transform="translate(960 520)">
          <circle r={330} fill="#3E4A6E" stroke="#8693B0" strokeWidth={14} />
          <circle r={290} fill="#C9D3E6" />
          <path d="M 0 0 L 230 -150 A 275 275 0 0 1 275 40 Z" fill="rgba(255,91,79,0.35)" />
          {new Array(11).fill(0).map((_, i) => {
            const ang = ((-130 + i * 20 - 90) * Math.PI) / 180;
            return <line key={i} x1={Math.cos(ang) * 230} y1={Math.sin(ang) * 230} x2={Math.cos(ang) * 270} y2={Math.sin(ang) * 270} stroke="#2B3352" strokeWidth={8} />;
          })}
          <text x={0} y={140} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={64} fill="#2B3352">CO₂</text>
          <g transform={`rotate(${a})`}><path d="M -12 30 L 0 -250 L 12 30 Z" fill="#FF5B4F" /></g>
          <circle r={26} fill="#2B3352" />
        </g>
        <circle cx={1360} cy={170} r={44} fill={lamp > 0.5 ? "#FF4040" : "#5A2A30"} stroke="#8693B0" strokeWidth={8} />
        {lamp > 0 && <Pool x={1360} y={170} rx={500} ry={500} color="255,70,60" o={0.4 * lamp} />}
        {act === "fall" && <Pool x={960} y={520} rx={600} ry={600} color="255,220,170" o={ease(t, 0.3, 1.6, 0, 0.3)} />}
      </W>
    </>
  );
};

// ================================================================ FILTERS (a shape-sorter you can't win)
// The command module's spare canister is square; the lunar module's port is round. Your hand pushes the square
// canister at the round port on the wall: it bumps and won't go in.
const Canister: React.FC = () => (
  <g>
    <rect x={-160} y={-160} width={320} height={320} rx={26} fill="#C9D1E2" stroke="rgba(255,255,255,0.6)" strokeWidth={5} />
    <rect x={-120} y={-120} width={240} height={240} rx={14} fill="#AEB8CC" />
    {new Array(7).fill(0).map((_, k) => <line key={k} x1={-100 + k * 33} y1={-104} x2={-100 + k * 33} y2={104} stroke="#8E99B2" strokeWidth={8} />)}
    {[[-130, -130], [130, -130], [-130, 130], [130, 130]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill="#8E99B2" />)}
  </g>
);
const Filters: React.FC<SetProps> = ({ act, t }) => {
  const tryFit = act === "round";
  const cx = act === "spare" ? 700 : act === "square" ? 760 : 960 - (tryFit ? Math.max(0, 1 - ease(t, 0.05, 0.45, 0, 1)) * 260 : 0);
  const bump = tryFit && t > 0.45 && t < 1.2 ? Math.sin((t - 0.45) * 40) * 14 * (1.2 - t) : 0;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#1A2138" }} /></Fixed>
      <W>
        <rect x={-600} y={-800} width={3200} height={2600} fill="#2E3858" />
        {new Array(24).fill(0).map((_, k) => <circle key={k} cx={-200 + (k % 8) * 330} cy={-600 + Math.floor(k / 8) * 700} r={8} fill="rgba(255,255,255,0.12)" />)}
        <Pool x={960} y={540} rx={800} ry={640} o={0.2} />
        {/* the round port in the wall */}
        <g transform="translate(1180 540)">
          <circle r={190} fill="#3E4A6E" stroke="#8693B0" strokeWidth={14} />
          <circle r={120} fill="#0F1528" stroke="#5E6B8C" strokeWidth={10} />
          {new Array(8).fill(0).map((_, i) => <circle key={i} cx={Math.cos((i / 8) * Math.PI * 2) * 158} cy={Math.sin((i / 8) * Math.PI * 2) * 158} r={9} fill="#9AA6C0" />)}
        </g>
        {/* your arm and the square canister */}
        <g transform={`translate(${(tryFit ? cx + 220 : cx) + bump} ${540})`}>
          <path d={`M -900 520 Q -420 300 -150 60`} stroke="#F2F3F7" strokeWidth={70} strokeLinecap="round" fill="none" />
          <Canister />
        </g>
        {tryFit && t > 0.45 && <Pool x={1180} y={540} rx={300} ry={300} color="255,70,60" o={0.35 * Math.max(0, 1.4 - t)} />}
      </W>
    </>
  );
};

/** The finished "mailbox": a square canister in a plastic bag, cardboard sides, grey tape, a suit hose. */
const MailboxProp: React.FC<{ t: number; hose?: boolean }> = ({ t, hose = true }) => (
  <g>
    {hose && <path d="M -260 -40 Q -420 0 -440 160 Q -450 260 -380 300" stroke="#5E6E96" strokeWidth={46} fill="none" strokeLinecap="round" />}
    <rect x={-230} y={-200} width={460} height={400} rx={12} fill="#C9D1E2" />
    <path d={path([[-250, -220], [250, -220], [270, 220], [-270, 220]])} fill="rgba(220,235,255,0.35)" stroke="rgba(255,255,255,0.7)" strokeWidth={4} />
    <rect x={-250} y={-260} width={500} height={60} fill="#D8B987" />
    {[-150, 0, 150].map((x) => <rect key={x} x={x - 30} y={-240} width={60} height={470} fill="#8E95A8" opacity={0.9} />)}
    <rect x={-270} y={-30} width={540} height={60} fill="#8E95A8" opacity={0.9} />
    <path d="M -20 -120 l 40 0" stroke="rgba(255,255,255,0.6)" strokeWidth={6} />
    {hose && <ellipse cx={-440 + Math.sin(t) * 2} cy={300} rx={40} ry={18} fill="#4A5679" />}
  </g>
);
/** "reveal": the finished adapter taped to the LM wall, the camera pulls back on it.
 *  "tape": the hook's tease - just a roll of duct tape in the dark (no spoiler). */
const MailboxSet: React.FC<SetProps> = ({ act, abs }) => {
  const T = abs / 60;
  if (act === "tape") {
    return (
      <>
        <Fixed><AbsoluteFill style={{ background: "#141A2E" }} /></Fixed>
        <W>
          <rect x={-600} y={-800} width={3200} height={2600} fill="#1E2640" />
          <Pool x={960} y={600} rx={520} ry={420} o={0.35} />
          <g transform={`translate(960 ${620 + Math.sin(T * 1.4) * 8}) rotate(${T * 12})`}>
            <circle r={210} fill="#8E95A8" stroke="rgba(255,255,255,0.55)" strokeWidth={8} />
            <circle r={120} fill="#C9B48A" />
            <circle r={96} fill="#141A2E" />
            <path d="M 160 120 Q 260 230 220 380" stroke="#8E95A8" strokeWidth={70} fill="none" />
          </g>
        </W>
      </>
    );
  }
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#1A2138" }} /></Fixed>
      <W>
        <rect x={-600} y={-800} width={3200} height={2600} fill="#2B3352" />
        {new Array(24).fill(0).map((_, k) => <circle key={k} cx={-200 + (k % 8) * 330} cy={-600 + Math.floor(k / 8) * 700} r={8} fill="rgba(255,255,255,0.12)" />)}
        <Pool x={960} y={540} rx={760} ry={700} o={0.32} />
        {/* taped to the wall: tape strips anchor it */}
        <rect x={660} y={260} width={70} height={140} fill="#8E95A8" opacity={0.9} transform="rotate(-20 695 330)" />
        <rect x={1290} y={260} width={70} height={140} fill="#8E95A8" opacity={0.9} transform="rotate(20 1325 330)" />
        <g transform="translate(1000 560)"><MailboxProp t={T} /></g>
      </W>
    </>
  );
};

// ================================================================ HOUSTON (Mission Control)
const Houston: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const table = act !== "room";
  const drop = (on: boolean) => (on ? snap(t, 0.02, -260, 0, 0.12) : 0); // the item slams onto the table on its word
  const eng = (x: number, facing: 1 | -1, seed: number, who: "eng" | "eng2", p: Partial<Pose> = {}) =>
    fig(who, abs + seed * 13, { x, y: 900, facing, curve: 0.2 + rand(seed) * 0.4, hipShift: -6 + rand(seed + 2) * 16, scale: 0.92 + rand(seed + 4) * 0.14, brow: 3, browArch: 0.8, mouth: -0.1, ...p });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#141B30" }} /></Fixed>
      <W>
        <rect x={-600} y={-800} width={3200} height={1700} fill="#232C48" />
        <rect x={420} y={-420} width={1080} height={420} rx={10} fill="#0F1528" stroke="#56638A" strokeWidth={10} />
        <circle cx={600} cy={-200} r={50} fill="#2F6FB8" />
        <circle cx={1320} cy={-240} r={28} fill="#B9B8B0" />
        <path d="M 650 -210 Q 1000 -360 1320 -270 Q 1380 -230 1320 -200 Q 1000 -110 650 -190" stroke="#FFD27A" strokeWidth={5} fill="none" strokeDasharray="14 10" />
        {/* the CO2 warning on the big board: the danger is still on everyone's mind */}
        <rect x={1180} y={-90} width={300} height={70} rx={8} fill={`rgba(255,70,60,${0.55 + 0.35 * Math.abs(Math.sin(T * 3))})`} />
        <text x={1330} y={-42} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={800} fontSize={40} fill="#FFFFFF">CO₂ HIGH</text>
        <Pool x={1330} y={-60} rx={520} ry={360} color="255,70,60" o={0.22} />
        <rect x={-600} y={900} width={3200} height={900} fill="#1C2440" />
        <line x1={-600} y1={900} x2={2600} y2={900} stroke={EDGE} strokeWidth={3} />
        {table ? (
          <>
            <Figure pose={eng(430, 1, 1, "eng", { brow: 6, browArch: 0.6, hands: [[70, -150], [96, -160]] })} />
            <Figure pose={eng(1500, -1, 2, "eng2", { brow: 4, lean: 6, hands: [[70, -150], [40, -170]] })} />
            {/* a solid table, items resting on it */}
            <rect x={480} y={740} width={960} height={36} rx={6} fill="#6B7898" />
            <rect x={480} y={776} width={960} height={14} fill="#4A5679" />
            <rect x={520} y={790} width={26} height={110} fill="#47536F" /><rect x={1374} y={790} width={26} height={110} fill="#47536F" />
            <Pool x={960} y={700} rx={540} ry={200} o={0.3} />
            {/* plastic bag: crinkled, flattened */}
            <g transform={`translate(0 ${drop(act === "bags")})`}>
              <path d="M 560 740 L 580 660 Q 620 640 660 666 Q 700 640 740 660 L 760 740 Z" fill="rgba(220,235,255,0.5)" stroke="rgba(255,255,255,0.85)" strokeWidth={4} />
              <path d="M 600 700 L 640 690 M 680 712 L 720 700" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
            </g>
            {/* cardboard cover */}
            <g transform={`translate(0 ${drop(act === "cardboard")})`}><rect x={800} y={704} width={220} height={36} rx={3} fill="#D8B987" stroke="rgba(255,255,255,0.4)" strokeWidth={3} /></g>
            {/* duct tape roll */}
            <g transform={`translate(0 ${drop(act === "tape")})`}>
              <ellipse cx={1160} cy={712} rx={64} ry={30} fill="#8E95A8" stroke="rgba(255,255,255,0.5)" strokeWidth={4} />
              <ellipse cx={1160} cy={706} rx={30} ry={12} fill="#3A4466" />
            </g>
            <path d="M 1250 740 Q 1300 680 1390 724" stroke="#5E6E96" strokeWidth={22} fill="none" strokeLinecap="round" />
            {[["bags", 660], ["cardboard", 910], ["tape", 1160]].map(([k, x]) => act === k && <Pool key={k} x={x as number} y={700} rx={180} ry={150} color="235,240,255" o={0.45} />)}
          </>
        ) : (
          <>
            <Figure pose={eng(640, 1, 3, "eng")} />
            <Figure pose={eng(1000, -1, 4, "eng2", { hands: [[60, -200], [-20, -150]] })} />
            <Figure pose={eng(1300, -1, 5, "eng", { headTilt: 6 })} />
            {/* a row of consoles in FRONT of the engineers, on the floor */}
            {new Array(5).fill(0).map((_, k) => (
              <g key={k}>
                <path d={path([[300 + k * 280, 760], [560 + k * 280, 760], [580 + k * 280, 900], [280 + k * 280, 900]])} fill="#3A4466" stroke={EDGE} strokeWidth={3} />
                <rect x={330 + k * 280} y={772} width={200} height={50} fill={`rgba(140,220,170,${0.45 + 0.2 * Math.sin(T * 2 + k)})`} />
              </g>
            ))}
            <Pool x={960} y={760} rx={900} ry={260} color="160,230,190" o={0.14} />
          </>
        )}
      </W>
    </>
  );
};

// ================================================================ OCEAN (splashdown, April 17) in a dawn palette
const Ocean: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const home = act === "home";
  const capY = home ? 830 + Math.sin(T * 1.6) * 6 : ease(t, 0, 2.2, 180, 420);
  const sea = (y: number, amp: number, k: number) => {
    const pts: Pt[] = [];
    for (let x = -800; x <= 2800; x += 40) pts.push([x, y + Math.sin(x / 160 + T * 1.4 + k) * amp]);
    return path([...pts, [2800, 1900], [-800, 1900]]);
  };
  const raftY = 860 + Math.sin(T * 1.6 + 1) * 6;
  return (
    <>
      <Fixed><Sky2 day={0.32} t={T} /></Fixed>
      <Fixed><AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 30% at 78% 66%, rgba(255,190,120,0.45), rgba(255,190,120,0))" }} /></Fixed>
      <W depth={0.15}><circle cx={1540} cy={760} r={34} fill="#FFD9A0" /><Pool x={1540} y={760} rx={260} ry={200} o={0.4} /></W>
      <W>
        <path d={sea(860, 8, 0)} fill="#2F4C78" />
        <g transform={`translate(${home ? 760 : 960} ${capY}) scale(2)`}>
          {!home && [-170, 0, 170].map((dx, i) => (
            <g key={i}>
              {[-60, 0, 60].map((sx) => <line key={sx} x1={0} y1={-80} x2={dx + sx} y2={-330} stroke="rgba(255,255,255,0.55)" strokeWidth={1.5} />)}
              <path d={`M ${dx - 90} -330 Q ${dx - 92} -440 ${dx} -446 Q ${dx + 92} -440 ${dx + 90} -330 Q ${dx} -350 ${dx - 90} -330 Z`} fill="#F2F3F7" stroke="rgba(255,255,255,0.8)" strokeWidth={2} />
              {[-60, -20, 20, 60].map((gx, g) => g % 2 === 0 && <path key={gx} d={`M ${dx + gx} -334 Q ${dx + gx * 0.9} -420 ${dx + gx * 0.2} -444 L ${dx + (gx + 40) * 0.2} -444 Q ${dx + (gx + 40) * 0.9} -420 ${dx + gx + 40} -336 Z`} fill="#E8733A" />)}
            </g>
          ))}
          <path d={path([[-80, 40], [-30, -80], [30, -80], [80, 40]])} fill="#D3DAE8" stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
          <rect x={-18} y={-40} width={36} height={22} rx={5} fill="#3A4466" />
        </g>
        {home && (
          <g>
            {/* an inflatable life raft: a fat orange ring */}
            <ellipse cx={1230} cy={raftY + 10} rx={270} ry={44} fill="#C9782E" />
            <ellipse cx={1230} cy={raftY} rx={270} ry={40} fill="#E9A93B" stroke="#FFD98A" strokeWidth={4} />
            <ellipse cx={1230} cy={raftY - 4} rx={210} ry={22} fill="#7A4A1E" />
            <Figure pose={fig("jack", abs, { x: 1090, y: raftY - 6, facing: -1, scale: 0.8, brow: -3, browArch: 1.5, mouth: 0.8, hands: [[40, -150], [snap(t, 0.3, 60, -20), snap(t, 0.3, -160, -340)]] })} />
            <Figure pose={fig("pip", abs, { x: 1230, y: raftY - 6, facing: -1, scale: 0.8, brow: -3, browArch: 1.6, mouth: 0.9 })} />
            <Figure pose={fig("fred", abs, { x: 1370, y: raftY - 6, facing: -1, scale: 0.8, brow: -3, browArch: 1.5, mouth: 0.8, hands: [[50, -160], [80, -170]] })} />
          </g>
        )}
        <path d={sea(900, 12, 2)} fill="#26406A" opacity={0.95} />
        <path d={sea(1000, 16, 4)} fill="#1F3558" />
      </W>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = {
  space: SpaceSet, launch: Launch, lm: LM, gauge: Gauge, filters: Filters, mailbox: MailboxSet, houston: Houston, ocean: Ocean,
};
