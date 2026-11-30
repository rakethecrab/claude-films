import React from "react";
import { AbsoluteFill } from "remotion";
import { Figure, Pose, skeleton, worldPoint } from "../../shared/v2/Figure";
import { rand } from "../../shared/wobble";
import { ease, fig, Fixed, Particles, path, SetProps, snap, W } from "../../shared/v4/kit";
import { T_MOMENTS as TM, type SetId } from "./timeline";

// LAST BREATH (full-screen v4). Chris Lemons = the yellow diving helmet (a real person: his own colour, not the
// mascot), Dave Yuasa = the orange-red helmet, Duncan Allcock = the bellman's blue headset, Morag = a green hood.
// World: the phone sees x cam±540/z, y cam±960/z. The SEA set is ONE tall world: the ship at the surface (y ~-2300),
// the water column, the bell (y ~-420) and the seabed (y 840) with the manifold (top deck at y 520).
const SB = 840;          // seabed
const TOP = 520;         // the manifold's top deck
const SURF = -2050;      // the sea surface
const BX = 1000, BY = -420;
const FLOOR = 840;       // interiors

/** a screen-fixed overlay in PHONE pixels (0..1080 x 0..1920) */
const Phone: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Fixed><div style={{ position: "absolute", left: 820, top: 180, width: 1080, height: 1920 }}>{children}</div></Fixed>
);
const Dark: React.FC<{ o: number }> = ({ o }) => (o > 0 ? <Fixed><AbsoluteFill style={{ background: `rgba(2,6,14,${o})` }} /></Fixed> : null);

/** bubbles rising from a point (exhaled gas) */
const Bubbles: React.FC<{ x: number; y: number; t: number; n?: number; rate?: number; o?: number; seed?: number }> = ({ x, y, t, n = 10, rate = 1, o = 0.8, seed = 1 }) => (
  <g opacity={o}>
    {new Array(n).fill(0).map((_, i) => {
      const u = ((t * 0.55 * rate + rand(i + seed * 7)) % 1);
      const r = 4 + rand(i + seed) * 9;
      return <circle key={i} cx={x + Math.sin(t * 3 + i) * 10 + (rand(i + 3) - 0.5) * 30} cy={y - u * 520} r={r * (0.6 + u * 0.6)} fill="none" stroke="#CFEAFF" strokeWidth={3} opacity={1 - u} />;
    })}
  </g>
);
/** the diving bell (outside): a steel sphere-cylinder with portholes and floodlights */
const BellOut: React.FC<{ x: number; y: number; lit: number }> = ({ x, y, lit }) => (
  <g>
    <circle cx={x} cy={y + 260} r={520} fill={`rgba(255,226,150,${0.14 * lit})`} />
    <path d={`M ${x - 160} ${y + 200} L ${x - 420} ${SB} L ${x + 420} ${SB} L ${x + 160} ${y + 200} Z`} fill={`rgba(255,232,170,${0.08 * lit})`} />
    <line x1={x} y1={y - 140} x2={x} y2={SURF} stroke="#7A8494" strokeWidth={8} />
    <rect x={x - 120} y={y - 120} width={240} height={260} rx={110} fill="#8C6A2E" stroke="#E9C46A" strokeWidth={5} />
    <rect x={x - 150} y={y + 110} width={300} height={40} rx={10} fill="#5A6270" />
    {[-55, 55].map((dx) => <circle key={dx} cx={x + dx} cy={y - 10} r={26} fill={lit > 0.3 ? "#FFE7A8" : "#2A3040"} stroke="#3A3030" strokeWidth={6} />)}
    {[-150, 150].map((dx) => <circle key={dx} cx={x + dx} cy={y + 150} r={14} fill={lit > 0.3 ? "#FFF6D8" : "#3A4050"} style={lit > 0.3 ? { filter: "drop-shadow(0 0 18px rgba(255,240,200,0.95))" } : undefined} />)}
  </g>
);
/** the manifold on the seabed: a yellow-grey steel frame with pipes, valves and the outcrop the line snags on */
const Manifold: React.FC = () => (
  <g>
    <rect x={760} y={TOP} width={580} height={28} fill="#8C7A3A" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
    {[780, 1040, 1310].map((x) => <rect key={x} x={x - 12} y={TOP + 28} width={24} height={SB - TOP - 28} fill="#6E6232" />)}
    <path d={`M 780 ${TOP + 40} L 1040 ${SB - 10} M 1040 ${TOP + 40} L 1310 ${SB - 10}`} stroke="#5E5430" strokeWidth={12} />
    {[0, 1].map((k) => <rect key={k} x={700} y={TOP + 120 + k * 110} width={720} height={34} rx={16} fill="#4A5868" stroke="rgba(255,255,255,0.18)" strokeWidth={3} />)}
    <circle cx={900} cy={TOP + 137} r={26} fill="#C0283A" stroke="#FF8A80" strokeWidth={3} />
    <rect x={896} y={TOP + 100} width={8} height={30} fill="#C0283A" />
    {/* the outcrop at the top right corner */}
    <path d={path([[1330, TOP], [1380, TOP - 40], [1395, TOP - 30], [1350, TOP + 10]])} fill="#8C7A3A" stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
  </g>
);
const Ship: React.FC<{ x: number; t: number; alarm: number; day?: boolean }> = ({ x, t, alarm, day }) => {
  const bob = Math.sin(t * 1.4) * 10, roll = Math.sin(t * 1.1) * 1.6;
  const red = alarm > 0 && Math.sin(t * 12) > 0;
  return (
    <g transform={`translate(${x} ${bob}) rotate(${roll} 1000 ${SURF})`}>
      <path d={path([[420, SURF - 200], [1720, SURF - 200], [1640, SURF + 60], [520, SURF + 60]])} fill={day ? "#C0503A" : "#6A2E2A"} stroke="rgba(255,255,255,0.2)" strokeWidth={4} />
      <rect x={420} y={SURF - 230} width={1300} height={34} fill={day ? "#E9EFF8" : "#B8C0CC"} />
      <rect x={1300} y={SURF - 520} width={330} height={290} fill={day ? "#F2F5FA" : "#C9D0DC"} stroke="rgba(0,0,0,0.25)" strokeWidth={4} />
      {[0, 1, 2].map((k) => <rect key={k} x={1320 + k * 105} y={SURF - 470} width={85} height={70} fill={red ? "#FF3A3A" : day ? "#7AA6D8" : "#FFD58A"} opacity={red ? 0.95 : 0.85} />)}
      {red && <circle cx={1465} cy={SURF - 430} r={260} fill="rgba(255,40,40,0.22)" />}
      {/* the A-frame that holds the bell's cable */}
      <path d={`M 880 ${SURF - 200} L 1000 ${SURF - 520} L 1120 ${SURF - 200}`} stroke="#E9A93B" strokeWidth={22} fill="none" />
      <circle cx={1000} cy={SURF - 520} r={20} fill="#5A6270" />
      <line x1={1000} y1={SURF - 520} x2={1000} y2={SURF + 60} stroke="#7A8494" strokeWidth={8} />
      {!day && [500, 760, 1240].map((lx) => <circle key={lx} cx={lx} cy={SURF - 240} r={10} fill="#FFF3D9" style={{ filter: "drop-shadow(0 0 14px rgba(255,240,200,0.9))" }} />)}
    </g>
  );
};
const Waves: React.FC<{ t: number; y: number; c: string }> = ({ t, y, c }) => {
  const pts: string[] = [];
  for (let x = -1200; x <= 3200; x += 80) pts.push(`${x} ${y + Math.sin(x / 140 + t * 2.2) * 26 + Math.sin(x / 61 - t * 3) * 10}`);
  return <path d={`M -1200 ${y + 900} L ${pts.join(" L ")} L 3200 ${y + 900} Z`} fill={c} />;
};

// ================================================================ THE SEA: ship, water column, bell, seabed
const Sea: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  // where the ship (and the bell) have drifted to
  const dx = act === "work" ? 0 : act === "drift" ? ease(t, TM.failed + 0.4, 4.2, 0, 260) : act === "drag" ? ease(t, 2.0, 4.4, 260, 620)
    : act === "snap" ? ease(t, 0, 1.6, 620, 820) : act === "dave" ? 0 : act === "open" ? 2400 : 2400;
  const bellLit = act === "dave" ? 1 : act === "open" || act === "black" || act === "quote" || act === "empty" || act === "rov" || act === "climb" || act === "tank" ? 0 : 1;
  const snapped = act !== "work" && act !== "drift" && act !== "drag" && !(act === "snap" && t < TM.snap);
  const dark = { open: 0.55, work: 0, drift: 0.05, drag: 0.12, snap: 0.2, tank: 0.32, climb: ease(t, 0, 2.6, 0.38, 0.6), black: ease(t, 0, 0.6, 0.6, 0.8), quote: 0.62, empty: ease(t, TM.empty, TM.empty + 0.6, 0.62, 0.72), rov: 0.5, dave: 0.32 }[act] ?? 0;
  // ---- Chris Lemons
  let lem: Partial<Pose>;
  let lemLamp = 1;
  const lieStill = { x: 880, y: TOP - 2, mode: "lie" as const, headTilt: -14, eyeOpen: 0, still: true, hands: [[40, -11], [100, -11]] as [number, number][] };
  if (act === "work") lem = fig("lemons", abs, { x: 900, y: SB, curve: 0.3, hipShift: 6, lean: 10, look: 0.5, hands: [[90, -150], [120, -175]] });
  else if (act === "drag" || act === "drift") {
    const x = 900 + ease(t, 2.0, 4.4, 0, 300);
    lem = fig("lemons", abs, { x, y: SB - ease(t, 2.4, 3.2, 0, 40), lean: -24, rotate: 8, stride: 22, phase: abs / 6, expr: "panic", look: 0.6, headTilt: -12, hands: [[-60, -260], [-110, -210]] });
  } else if (act === "snap") {
    const back = t > TM.snap ? snap(t, TM.snap, 0, 1, 0.25) : 0;
    lem = fig("lemons", abs, { x: 1230 - back * 60, y: SB, lean: -10 - back * 18, curve: 0.3, expr: back ? "shock" : "grimace", look: 0.7, headTilt: -10,
      hands: back ? [[60, -330], [-60, -300]] : [[80, -300], [110, -330]] });
  } else if (act === "tank") lem = fig("lemons", abs, { x: 930, y: SB, curve: 0.35, hipShift: 8, lean: 8, expr: "panic", look: -0.2, headTilt: -8, hands: [[-70, -170], [60, -220]] });
  else if (act === "climb") {
    const up = ease(t, 0, 0.8, 0, 1);
    lem = up < 1
      ? fig("lemons", abs, { x: 1320, y: TOP + 120 - up * 120, mode: "hang", lean: -10, hands: [[0, -120], [30, -140]], expr: "grimace" })
      : fig("lemons", abs, { x: 1000 + ease(t, 0.8, 1.8, 120, 0), y: TOP, curve: 0.2, lean: -6, expr: t > 1.8 ? "shock" : "grimace", look: 0.2, headTilt: -10 - ease(t, 1.8, 2.4, 0, 22) });
  } else if (act === "black") lem = fig("lemons", abs, { x: 1000, y: TOP, curve: 0.2, lean: -6, expr: "panic", look: 0.1, headTilt: -32, hands: [[-60, -170], [70, -180]] });
  else if (act === "quote") lem = fig("lemons", abs, { x: 990, y: TOP, mode: "kneel", lean: 20, expr: "cry", look: 0.3, headTilt: 14, eyeOpen: 0.6, hands: [[50, -110], [80, -100]] });
  else if (act === "empty") {
    lem = t < TM.empty + 0.25
      ? fig("lemons", abs, { x: 990, y: TOP, mode: "kneel", lean: 20 + ease(t, 0, TM.empty, 0, 16), expr: "pain", headTilt: 18, eyeOpen: 0.4, hands: [[50, -90], [80, -80]] })
      : fig("lemons", abs, lieStill);
    lemLamp = t < TM.empty + 0.25 ? 1 : 0.6;
  } else if (act === "dave") {
    const rise = ease(t, 1.6, 3.4, 0, 1);
    lem = rise > 0
      ? fig("lemons", abs, { x: 900 + rise * 180, y: TOP - rise * 540, rotate: -66, still: true, eyeOpen: 0, headTilt: 10, hands: [[-20, -80], [30, -70]] })
      : fig("lemons", abs, lieStill);
    lemLamp = 0.6;
  } else { lem = fig("lemons", abs, lieStill); lemLamp = 0.6; }
  lem = { ...lem, headlamp: lemLamp };
  const lemBack = worldPoint(lem, skeleton(lem).hip);
  const lemHead = worldPoint(lem, skeleton(lem).head);
  // ---- Dave Yuasa (diver 1): working by the bell; in "dave" he comes down for him
  let dave: Partial<Pose> | null = null;
  if (act === "work") dave = fig("yuasa", abs + 30, { x: 1180, y: SB - 90, mode: "kneel", facing: -1, lean: 12, look: 0.6, hands: [[60, -100], [90, -120]], headlamp: 1 });
  if (act === "dave") {
    const down = ease(t, 0, 1.4, 0, 1), rise = ease(t, 1.6, 3.4, 0, 1);
    dave = fig("yuasa", abs + 30, { x: 1180 - down * 40 + rise * 20, y: 60 + down * (TOP - 60) - rise * 540, rotate: rise > 0 ? -8 : 18, stride: 26, phase: abs / 5, lean: 10,
      facing: -1, expr: "grimace", look: 0.7, hands: [[90, -150], [120, -130]], headlamp: 1 });
  }
  // the umbilical: from his back to the bell (taut while dragged, through the outcrop when snagged), or a cut stub
  const bellX = BX + dx;
  const lineEnd: [number, number] = [bellX, BY + 150];
  let line: string;
  if (!snapped) {
    const viaHook = act === "snap" || (act === "drag" && t > 3.6);
    line = viaHook ? `M ${lemBack[0]} ${lemBack[1]} L 1380 ${TOP - 40} L ${lineEnd[0]} ${lineEnd[1]}` : act === "work" ? `M ${lemBack[0]} ${lemBack[1]} Q ${lemBack[0] - 40} ${TOP - 200} ${lineEnd[0]} ${lineEnd[1]}` : `M ${lemBack[0]} ${lemBack[1]} L ${lineEnd[0]} ${lineEnd[1]}`;
  } else {
    const w = Math.sin(T * 1.6) * 30;
    line = `M ${lemBack[0]} ${lemBack[1]} q ${-60 + w} ${-120} ${-10 + w} ${-260}`;
  }
  const rov = act === "rov";
  const rx = rov ? ease(t, 0, TM.found, 1500, lemHead[0] + 20) : 0;
  const breathing = act === "tank" ? 1.6 : act === "climb" || act === "black" ? 2 : act === "quote" ? 1.2 : act === "empty" ? Math.max(0, 1 - Math.max(0, t - TM.empty) * 3) : act === "work" ? 0.8 : act === "drag" || act === "snap" ? 2 : 0;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#08141F" }} /></Fixed>
      <W>
        <defs>
          <linearGradient id="la_water" gradientUnits="userSpaceOnUse" x1={0} y1={SURF} x2={0} y2={SB + 400}>
            <stop offset="0" stopColor="#2F6A8A" /><stop offset="0.45" stopColor="#163A56" /><stop offset="1" stopColor="#0A1A2A" />
          </linearGradient>
          <linearGradient id="la_sky" gradientUnits="userSpaceOnUse" x1={0} y1={-3600} x2={0} y2={SURF}>
            <stop offset="0" stopColor="#141A33" /><stop offset="1" stopColor="#3B4668" />
          </linearGradient>
        </defs>
        <rect x={-1400} y={-3800} width={4800} height={1800} fill="url(#la_sky)" />
        <circle cx={300} cy={-3000} r={50} fill="#E9EEF8" opacity={0.6} />
        <rect x={-1400} y={SURF - 30} width={4800} height={SB - SURF + 1600} fill="url(#la_water)" />
      </W>
      <W depth={0.6}>
        {/* distant seabed ridge and pipeline */}
        <path d={path([[-1400, SB - 60], [-400, SB - 160], [500, SB - 90], [1500, SB - 200], [2600, SB - 80], [3400, SB - 140], [3400, SB + 1800], [-1400, SB + 1800]])} fill="#0E2232" />
        <rect x={-1400} y={SB - 70} width={4800} height={26} rx={12} fill="#1E3446" />
      </W>
      <W>
        <Waves t={T} y={SURF} c="#2A5F7E" />
        <Ship x={dx} t={T} alarm={act === "drift" && t > TM.failed ? 1 : 0} />
        <Waves t={T + 0.7} y={SURF + 30} c="rgba(47,106,138,0.85)" />
        {bellLit > 0 && <BellOut x={bellX} y={BY} lit={bellLit} />}
        <rect x={-1400} y={SB} width={4800} height={1600} fill="#14283A" />
        <path d={`M -1400 ${SB} ${new Array(30).fill(0).map((_, i) => `L ${-1400 + i * 170} ${SB - 8 - rand(i) * 16}`).join(" ")} L 3400 ${SB}`} fill="#1C3446" />
        {[[200, 60], [1700, 90], [2100, 50], [-200, 70]].map(([x, h], i) => <path key={i} d={path([[x - 90, SB], [x - 30, SB - h], [x + 60, SB - h * 0.7], [x + 100, SB]])} fill="#203A4E" />)}
        <Manifold />
        {/* Dave's umbilical */}
        {dave && <path d={`M ${worldPoint(dave, skeleton(dave).hip)[0]} ${worldPoint(dave, skeleton(dave).hip)[1]} Q ${bellX + 60} ${BY + 500} ${bellX} ${BY + 150}`} stroke="#E9A93B" strokeWidth={9} fill="none" />}
        <path d={line} stroke="#F2C230" strokeWidth={11} fill="none" strokeLinecap="round" />
        {act === "snap" && t > TM.snap && t < TM.snap + 1 && (
          <g opacity={1 - (t - TM.snap)}>
            {/* the snap: a flash at the outcrop and the free end whipping away */}
            <circle cx={1380} cy={TOP - 40} r={30 + (t - TM.snap) * 200} fill="none" stroke="#FFF3D9" strokeWidth={6} />
            <path d={`M 1380 ${TOP - 40} q ${120} ${-80 - (t - TM.snap) * 300} ${300} ${-260 - (t - TM.snap) * 500}`} stroke="#F2C230" strokeWidth={10} fill="none" />
          </g>
        )}
        {dave && <Figure pose={dave} />}
        <Figure pose={lem} />
        {breathing > 0 && <Bubbles x={lemHead[0] + 10} y={lemHead[1] - 50} t={T} n={8} rate={breathing} seed={3} />}
        {dave && <Bubbles x={worldPoint(dave, skeleton(dave).head)[0]} y={worldPoint(dave, skeleton(dave).head)[1] - 50} t={T} n={8} rate={1.6} seed={5} />}
        <Particles t={T} n={50} x0={-200} x1={2200} y0={-2000} y1={SB} kind="silt" size={5} seed={2} o={0.55} />
      </W>
      <Dark o={dark} />
      {/* the headlamp beam stays visible in the dark (drawn over the darkness) */}
      {dark > 0.3 && lemLamp > 0 && (
        <W>
          <circle cx={lemHead[0]} cy={lemHead[1]} r={170} fill={`rgba(255,240,200,${0.08 * lemLamp})`} />
          <Figure pose={{ ...lem, warm: 0.4 }} />
          {breathing > 0 && <Bubbles x={lemHead[0] + 10} y={lemHead[1] - 50} t={T} n={8} rate={breathing} seed={3} o={0.6} />}
          {rov && <circle cx={rx} cy={lemHead[1] + 10} r={300} fill="rgba(240,248,255,0.16)" style={{ filter: "blur(30px)" }} />}
        </W>
      )}
      <W depth={1.5} blur={9}>
        <Particles t={T} n={18} x0={-400} x1={2400} y0={-2600} y1={SB + 400} kind="silt" size={14} seed={8} o={0.35} />
        <path d={`M ${-200} ${SB + 300} Q ${150 + Math.sin(T) * 30} ${SB - 300} ${80} ${SB - 700}`} stroke="#0C1C28" strokeWidth={70} fill="none" />
      </W>
      {rov && (
        <Phone>
          {/* the ROV's camera feed: grain, frame corners, REC */}
          <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 2px, rgba(0,0,0,0) 2px 6px)" }} />
          {[[130, 300, 1, 1], [950, 300, -1, 1], [130, 1500, 1, -1], [950, 1500, -1, -1]].map(([x, y, sx, sy], i) => (
            <div key={i} style={{ position: "absolute", left: x - (sx < 0 ? 70 : 0), top: y - (sy < 0 ? 70 : 0), width: 70, height: 70,
              borderLeft: sx > 0 ? "6px solid rgba(255,255,255,0.75)" : undefined, borderRight: sx < 0 ? "6px solid rgba(255,255,255,0.75)" : undefined,
              borderTop: sy > 0 ? "6px solid rgba(255,255,255,0.75)" : undefined, borderBottom: sy < 0 ? "6px solid rgba(255,255,255,0.75)" : undefined }} />
          ))}
          <div style={{ position: "absolute", left: 160, top: 1380, fontFamily: "JetBrains Mono", fontSize: 40, color: "rgba(255,255,255,0.85)", fontWeight: 700 }}>
            <span style={{ color: Math.floor(T * 2) % 2 ? "#FF4A4A" : "transparent" }}>● </span>ROV CAM
          </div>
        </Phone>
      )}
    </>
  );
};

// ================================================================ THE BRIDGE: the crew, the alarm, the positioning screen
const Bridge: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const red = Math.sin(T * 6) > 0.2;
  const prog = ease(t, 1.7, 3.3, 0.15, 0.55);
  const c1 = fig("crew", abs, { x: 720, y: FLOOR, curve: 0.3, lean: 14, expr: "grimace", look: 0.7, hands: [[110, -230], [140, -240]] });
  const c2 = fig("crew", abs + 50, { x: 1060, y: FLOOR, curve: 0.25, hipShift: -6, lean: 6, expr: "panic", look: 0.8, headTilt: -6, hands: [[90, -280], [40, -190]], seed: 21 });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#141A2A" }} /></Fixed>
      <W depth={0.5}>
        {/* the night sea outside, rough */}
        <rect x={0} y={-400} width={1900} height={900} fill="#1E2A4A" />
        <Waves t={T} y={260} c="#2A3E62" />
        <Particles t={T} n={40} x0={0} x1={1900} y0={-400} y1={500} kind="streak" size={5} seed={4} o={0.5} />
      </W>
      <W>
        <path d={`M -1000 -1100 L 2900 -1100 L 2900 ${FLOOR + 1400} L -1000 ${FLOOR + 1400} Z M 260 -260 L 1660 -260 L 1660 360 L 260 360 Z`} fill="#2E3446" fillRule="evenodd" />
        {[260, 730, 1200, 1660].map((x) => <rect key={x} x={x - 14} y={-260} width={28} height={620} fill="#20263A" />)}
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#1E2232" />
        {/* the console */}
        <path d={path([[300, 560], [1620, 560], [1700, FLOOR], [220, FLOOR]])} fill="#3A4256" stroke="rgba(255,255,255,0.18)" strokeWidth={4} />
        {new Array(12).fill(0).map((_, i) => <circle key={i} cx={420 + i * 95} cy={640} r={10} fill={i % 3 === 0 && red ? "#FF4A4A" : i % 2 ? "#7AD88A" : "#FFC26A"} />)}
        {/* the positioning (DP) screen */}
        <g transform="translate(1240 420)">
          <rect x={-190} y={-150} width={380} height={290} rx={14} fill="#0A1420" stroke="#5A6A80" strokeWidth={10} />
          <circle cx={-40} cy={0} r={70} fill="none" stroke="#7AD88A" strokeWidth={4} strokeDasharray="10 8" />
          <circle cx={-40} cy={0} r={6} fill="#7AD88A" />
          <path d={`M ${60 + Math.sin(T) * 6} ${-30} l 24 12 l -24 12 z`} fill="#FF5B4F" />
          <line x1={-40} y1={0} x2={60} y2={-18} stroke="#FF5B4F" strokeWidth={3} strokeDasharray="6 6" />
          <text x={0} y={-104} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={30} fill={red ? "#FF5B4F" : "#FFB0A8"}>POSITION LOST</text>
          <rect x={-150} y={96} width={300} height={22} fill="#1E2A3A" />
          <rect x={-150} y={96} width={300 * prog} height={22} fill="#FFB23F" />
          <text x={0} y={86} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={22} fill="#FFE3B0">RESTORING…</text>
        </g>
        <Figure pose={c1} />
        <Figure pose={c2} />
        {red && <circle cx={960} cy={-200} r={900} fill="rgba(255,40,40,0.12)" />}
        <Particles t={T} n={20} x0={300} x1={1700} y0={-300} y1={FLOOR} kind="dust" size={4} seed={5} o={0.5} />
      </W>
      <W depth={1.4} blur={8}><rect x={-700} y={-1200} width={320} height={3000} fill="#0E1220" /></W>
      {void act}
    </>
  );
};

// ================================================================ HOME (Aberdeen): Morag, warm, unaware
const Home: React.FC<SetProps> = ({ abs }) => {
  const T = abs / 60;
  const mo = fig("morag", abs, { x: 1000, y: FLOOR, mode: "sit", facing: -1, curve: 0.3, lean: 4, mouth: 0.4, brow: 2, browArch: 1.2, look: -0.6, hands: [[70, -160], [100, -150]] });
  const hand = worldPoint(mo, skeleton(mo).arms[1].hand);
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#2A2030" }} /></Fixed>
      <W>
        <rect x={-1000} y={-1100} width={3900} height={FLOOR + 1100} fill="#5A4458" />
        {/* the window: night rain */}
        <rect x={260} y={-120} width={480} height={560} fill="#1E2A4A" stroke="#7A5A44" strokeWidth={20} />
        <line x1={500} y1={-120} x2={500} y2={440} stroke="#7A5A44" strokeWidth={10} />
        {new Array(16).fill(0).map((_, i) => {
          const u = (T * 0.8 + rand(i)) % 1;
          return <line key={i} x1={280 + rand(i + 2) * 440} y1={-100 + u * 520} x2={276 + rand(i + 2) * 440} y2={-70 + u * 520} stroke="#9FB4E8" strokeWidth={3} opacity={0.6} />;
        })}
        {/* the photo on the wall: him in his yellow helmet */}
        <g transform="translate(800 560) rotate(-3) scale(0.7)">
          <rect x={-90} y={-110} width={180} height={220} fill="#F4EEDD" stroke="#8A6A4A" strokeWidth={10} />
          <circle cx={0} cy={-10} r={44} fill="#F2C230" /><circle cx={0} cy={-10} r={30} fill="#F2F3F7" />
          <rect x={-40} y={40} width={80} height={50} rx={20} fill="#F2F3F7" />
        </g>
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#3E2E3A" />
        <rect x={500} y={560} width={420} height={26} rx={8} fill="#8A6A4A" />
        <rect x={530} y={586} width={20} height={FLOOR - 586} fill="#6A4C36" />
        <rect x={870} y={586} width={20} height={FLOOR - 586} fill="#6A4C36" />
        <rect x={1080} y={FLOOR - 230} width={180} height={24} rx={8} fill="#6A4C36" />
        {/* the lamp: the one warm light */}
        <line x1={720} y1={-700} x2={720} y2={160} stroke="#3A2E30" strokeWidth={4} />
        <path d="M 650 160 L 790 160 L 760 100 L 680 100 Z" fill="#FFD58A" />
        <circle cx={720} cy={200} r={460} fill="rgba(255,200,120,0.18)" />
        <Figure pose={mo} />
        <rect x={hand[0] - 22} y={hand[1] - 34} width={44} height={50} rx={8} fill="#E9EFF8" />
        <path d={`M ${hand[0] - 6} ${hand[1] - 44} q ${-8} ${-18} 0 ${-34}`} stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.35 + 0.2 * Math.sin(T * 2)} />
        <Particles t={T} n={24} x0={300} x1={1700} y0={-300} y1={FLOOR} kind="dust" size={4} seed={7} o={0.8} />
      </W>
      <W depth={1.4} blur={8}><rect x={1720} y={-1200} width={260} height={3000} fill="#22182A" /></W>
    </>
  );
};

// ================================================================ THE BELL (inside): Allcock, the two breaths, waking up
const Bell: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const awake = act === "wake" && t > TM.up - 0.12;
  const lem = fig("lemonsb", abs, { x: 960, y: FLOOR - 40, mode: "lie", headTilt: awake ? -30 : -14, still: !awake, eyeOpen: awake ? 1 : 0,
    expr: awake ? "shock" : undefined, look: awake ? 0.8 : 0, hands: [[40, -11], [100, -11]] });
  const lh = worldPoint(lem, skeleton(lem).head);
  const lean = act === "breaths" ? ease(t, 0.3, 1.0, 22, 48) : act === "wake" ? ease(t, TM.up, TM.up + 0.4, 46, 14) : 24;
  const al = fig("allcock", abs + 30, { x: lh[0] + 150, y: FLOOR, mode: "kneel", facing: -1, lean, expr: act === "late" ? "cry" : act === "wake" && t > TM.up + 0.25 ? "joy" : "grimace",
    look: 0.9, headTilt: act === "breaths" ? 16 : 6, hands: [[60, -60], [100, -40]] });
  const ah = worldPoint(al, skeleton(al).head);
  const puffs = act === "breaths" ? [TM.two, TM.two + 0.45].map((p) => (t > p && t < p + 0.5 ? (t - p) / 0.5 : -1)) : [];
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#1E2A30" }} /></Fixed>
      <W>
        <rect x={-1000} y={-1100} width={3900} height={FLOOR + 1400} fill="#3A4A50" />
        {/* the curved steel wall of the bell */}
        <circle cx={960} cy={360} r={980} fill="#4E6066" stroke="rgba(255,255,255,0.15)" strokeWidth={6} />
        {new Array(8).fill(0).map((_, i) => <circle key={i} cx={960 + 900 * Math.cos(i * 0.78)} cy={360 + 900 * Math.sin(i * 0.78)} r={14} fill="#7A8C92" />)}
        {/* gas panel, dials, the lamp */}
        <rect x={420} y={-80} width={300} height={360} rx={14} fill="#2E3A40" stroke="#7A8C92" strokeWidth={6} />
        {[0, 1, 2, 3].map((k) => (
          <g key={k}>
            <circle cx={490 + (k % 2) * 160} cy={20 + Math.floor(k / 2) * 150} r={48} fill="#E9EFF8" stroke="#5A6A70" strokeWidth={6} />
            <line x1={490 + (k % 2) * 160} y1={20 + Math.floor(k / 2) * 150} x2={490 + (k % 2) * 160 + 30 * Math.cos(T * 0.6 + k)} y2={20 + Math.floor(k / 2) * 150 - 30 * Math.abs(Math.sin(T * 0.6 + k))} stroke="#C0283A" strokeWidth={5} />
          </g>
        ))}
        <rect x={1220} y={-200} width={120} height={70} rx={20} fill="#FFE7A8" />
        <circle cx={1280} cy={-140} r={520} fill="rgba(255,226,160,0.16)" />
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#2A363C" />
        {/* the hatch to the sea (Dave's helmet in the water) */}
        <ellipse cx={1500} cy={FLOOR + 10} rx={200} ry={44} fill="#163A56" stroke="#7A8C92" strokeWidth={10} />
        <circle cx={1500 + Math.sin(T) * 6} cy={FLOOR - 8} r={46} fill="#E5603D" stroke="#FFA88C" strokeWidth={4} />
        <circle cx={1500 + Math.sin(T) * 6} cy={FLOOR - 8} r={28} fill="#F2F3F7" />
        {/* his yellow helmet, taken off */}
        <circle cx={660} cy={FLOOR - 46} r={48} fill="#F2C230" stroke="#FFE38A" strokeWidth={4} />
        <circle cx={668} cy={FLOOR - 46} r={30} fill="#2A3040" />
        <Figure pose={lem} />
        <Figure pose={al} />
        {puffs.map((u, i) => u >= 0 && (
          <circle key={i} cx={ah[0] + (lh[0] - ah[0]) * (0.3 + u * 0.6)} cy={ah[1] + 30 + (lh[1] - ah[1]) * (0.3 + u * 0.6)} r={12 + u * 22} fill="none" stroke="#F2F8FF" strokeWidth={5} opacity={1 - u} />
        ))}
        {awake && <circle cx={lh[0]} cy={lh[1]} r={120 + snap(t, TM.up, 0, 60, 0.3)} fill="none" stroke="#FFE7A8" strokeWidth={5} opacity={Math.max(0, 1 - (t - TM.up) * 1.5)} />}
        <Particles t={T} n={24} x0={300} x1={1700} y0={-300} y1={FLOOR} kind="dust" size={4} seed={9} o={0.6} />
      </W>
      <W depth={1.4} blur={8}><path d={`M -600 ${FLOOR + 500} Q 200 ${FLOOR - 200} 280 -1200 L -600 -1200 Z`} fill="#1A2428" /></W>
    </>
  );
};

// ================================================================ WHY HE LIVED (explainer): cold brain + oxygen-rich gas, and "?"
const Explain: React.FC<SetProps> = ({ t, abs }) => {
  const T = abs / 60;
  const cold = ease(t, TM.cold - 0.1, TM.cold + 0.4, 0, 1);
  const brain = ease(t, TM.brain - 0.1, TM.brain + 0.3, 0, 1);
  const oxy = ease(t, TM.oxy - 0.1, TM.body, 0, 1);
  const q = ease(t, TM.body + 0.7, TM.body + 1.0, 0, 1);
  const label = (x: number, y: number, s: string, o: number, c: string, fs = 72) => <text x={x} y={y} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={fs} fill={c} opacity={o}>{s}</text>;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #0E1A33 0%, #16284A 100%)" }} /></Fixed>
      <W>
        {new Array(30).fill(0).map((_, i) => <line key={i} x1={-200 + i * 90} y1={-1200} x2={-200 + i * 90} y2={2200} stroke="rgba(140,190,255,0.07)" strokeWidth={2} />)}
        {/* the diver, in outline */}
        <g transform="translate(900 300)">
          <circle cx={0} cy={-330} r={110} fill="none" stroke="#9FC4E8" strokeWidth={8} />
          <path d="M -120 -200 Q -150 60 -110 320 L 110 320 Q 150 60 120 -200 Z" fill="none" stroke="#9FC4E8" strokeWidth={8} />
          {/* oxygen filling the body */}
          <clipPath id="la_body"><path d="M -120 -200 Q -150 60 -110 320 L 110 320 Q 150 60 120 -200 Z" /></clipPath>
          <rect x={-160} y={320 - oxy * 520} width={320} height={520} fill="rgba(122,216,138,0.45)" clipPath="url(#la_body)" />
          {oxy > 0 && <Bubbles x={0} y={300} t={T} n={14} rate={1.4} o={oxy} seed={4} />}
          {/* the brain, cooled */}
          <path d="M -60 -350 Q -70 -420 0 -420 Q 70 -420 60 -350 Q 70 -300 0 -296 Q -70 -300 -60 -350 Z" fill={brain > 0 ? `rgba(120,200,255,${0.4 + 0.5 * brain})` : "#E58FA8"} style={brain > 0 ? { filter: `drop-shadow(0 0 ${20 * brain}px rgba(140,210,255,0.9))` } : undefined} />
          {/* the freezing water around him */}
          {[0, 1, 2].map((k) => {
            const u = (T * 0.5 + k / 3) % 1;
            return <circle key={k} cx={0} cy={-100} r={300 + u * 260} fill="none" stroke="#5FB4FF" strokeWidth={6} opacity={cold * (1 - u) * 0.8} />;
          })}
          {label(0, -540, "FREEZING WATER", cold, "#8FD0FF", 70)}
          {label(0, -470, "→ BRAIN COOLED", brain, "#C9E8FF", 52)}
          {label(0, 430, "OXYGEN-RICH GAS", oxy, "#8FE8A0", 70)}
          {q > 0 && <text x={230} y={-160} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={300} fill="#FF5B4F" opacity={q} transform={`rotate(10 230 -160) scale(${0.8 + 0.2 * q})`}>?</text>}
        </g>
        <Particles t={T} n={30} x0={300} x1={1700} y0={-600} y1={1500} kind="silt" size={4} seed={6} o={0.35} />
      </W>
    </>
  );
};

// ================================================================ PAYOFF: diving again (gold daylight), the wedding
const Deck: React.FC<SetProps> = ({ t, abs }) => {
  const T = abs / 60;
  const lem = fig("lemons", abs, { x: 900, y: FLOOR, curve: 0.5, lean: 4, expr: t > 0.5 ? "joy" : undefined, mouth: 0.6, look: 0.5, hands: [[90, -330 - snap(t, 0.5, 0, 30)], [-40, -150]] });
  const cr = fig("crew", abs + 60, { x: 1240, y: FLOOR, facing: -1, curve: 0.3, expr: "joy", mouth: 0.6, look: 0.6, hands: [[50, -220 + Math.abs(Math.sin(T * 8)) * 20], [70, -230]] });
  const hd = worldPoint(lem, skeleton(lem).arms[1].hand);
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #7AB0E0 0%, #CFE4F4 60%, #FFE7C0 100%)" }} /></Fixed>
      <W depth={0.4}>
        <circle cx={1400} cy={-300} r={110} fill="#FFF2C8" style={{ filter: "drop-shadow(0 0 60px rgba(255,240,190,0.9))" }} />
        <Waves t={T * 0.5} y={420} c="#3E7AA8" />
      </W>
      <W>
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#8A7A6A" />
        <line x1={-1000} y1={FLOOR} x2={2900} y2={FLOOR} stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
        {/* railing */}
        <rect x={-1000} y={FLOOR - 230} width={3900} height={12} fill="#E9EFF8" />
        {new Array(24).fill(0).map((_, i) => <rect key={i} x={-1000 + i * 170} y={FLOOR - 230} width={10} height={230} fill="#E9EFF8" />)}
        {/* the bell, back on deck, in the sun */}
        <rect x={340} y={FLOOR - 420} width={260} height={300} rx={120} fill="#B8873A" stroke="#F2D48A" strokeWidth={5} />
        <rect x={310} y={FLOOR - 130} width={320} height={40} rx={10} fill="#7A8494" />
        <circle cx={900} cy={FLOOR - 200} r={380} fill="rgba(255,230,170,0.2)" />
        <Figure pose={cr} />
        <Figure pose={lem} />
        {/* the thumbs up */}
        <circle cx={hd[0]} cy={hd[1]} r={16} fill="#F2F3F7" />
        <rect x={hd[0] - 6} y={hd[1] - 40} width={12} height={30} rx={6} fill="#F2F3F7" />
        <Particles t={T} n={30} x0={0} x1={2000} y0={-600} y1={FLOOR} kind="dust" size={5} seed={12} o={0.8} />
      </W>
      <W depth={1.4} blur={8}><rect x={1700} y={-1200} width={240} height={3000} fill="#C0503A" opacity={0.8} /></W>
    </>
  );
};
const Wedding: React.FC<SetProps> = ({ act, abs }) => {
  const T = abs / 60;
  const end = act === "end";
  const gr = fig("groom", abs, { x: 860, y: FLOOR, curve: 0.4, lean: 6, expr: "joy", mouth: 0.6, look: 0.8, hands: [[110, -170], [60, -160]] });
  const mo = fig("morag", abs + 30, { x: 1080, y: FLOOR, facing: -1, curve: 0.4, lean: 6, scale: 0.96, expr: end ? "joy" : undefined, mouth: 0.7, brow: 2, browArch: 1.3, look: 0.8, hands: [[100, -170], [40, -200]] });
  const mh = worldPoint(mo, skeleton(mo).head);
  const bq = worldPoint(mo, skeleton(mo).arms[1].hand);
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #8AB8E8 0%, #E8F0F8 55%, #FFE7C0 100%)" }} /></Fixed>
      <W depth={0.5}>
        <path d={path([[-1400, 600], [-300, 420], [700, 520], [1700, 380], [3000, 540], [3000, 2400], [-1400, 2400]])} fill="#7AB07A" />
      </W>
      <W>
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#6A9A5A" />
        {/* the flower arch */}
        <path d={`M 640 ${FLOOR} L 640 120 Q 960 -200 1280 120 L 1280 ${FLOOR}`} stroke="#F4EEDD" strokeWidth={26} fill="none" />
        {new Array(22).fill(0).map((_, i) => {
          const a = Math.PI * (i / 21);
          return <circle key={i} cx={960 - 320 * Math.cos(a)} cy={120 - 230 * Math.sin(a) + (i % 2) * 10} r={22} fill={["#FFB0C8", "#FFF2C8", "#F2F3F7"][i % 3]} />;
        })}
        <circle cx={960} cy={FLOOR - 220} r={400} fill="rgba(255,230,180,0.22)" />
        <Figure pose={gr} />
        <Figure pose={mo} />
        {/* her veil and bouquet */}
        <path d={`M ${mh[0] - 30} ${mh[1] - 40} Q ${mh[0] + 70} ${mh[1] + 20} ${mh[0] + 50} ${mh[1] + 200}`} stroke="rgba(255,255,255,0.75)" strokeWidth={36} fill="none" strokeLinecap="round" />
        {[[-12, 0], [12, -4], [0, -18]].map(([x, y], i) => <circle key={i} cx={bq[0] + x} cy={bq[1] + y} r={14} fill={["#FFB0C8", "#FFF2C8", "#E58FA8"][i]} />)}
        {/* confetti */}
        {new Array(40).fill(0).map((_, i) => {
          const u = ((T * 0.25 + rand(i)) % 1);
          return <rect key={i} x={500 + rand(i + 5) * 900 + Math.sin(T * 2 + i) * 30} y={-500 + u * 1400} width={14} height={8} fill={["#FFB0C8", "#FFE38A", "#9CC8FF", "#B4F0CE"][i % 4]}
            transform={`rotate(${T * 200 * (rand(i) - 0.5)} ${500 + rand(i + 5) * 900} ${-500 + u * 1400})`} />;
        })}
        <Particles t={T} n={20} x0={200} x1={1700} y0={-400} y1={FLOOR} kind="dust" size={5} seed={13} o={0.8} />
      </W>
      <W depth={1.4} blur={8}><circle cx={300} cy={FLOOR + 200} r={260} fill="#4A7A4A" /></W>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = { sea: Sea, bridge: Bridge, home: Home, bell: Bell, explain: Explain, deck: Deck, wedding: Wedding };
