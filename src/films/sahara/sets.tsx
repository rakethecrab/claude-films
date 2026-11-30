import React from "react";
import { AbsoluteFill } from "remotion";
import { Figure, Pose, skeleton, worldPoint } from "../../shared/v2/Figure";
import { rand } from "../../shared/wobble";
import { ease, fig, Fixed, Particles, path, SetProps, snap, W } from "../../shared/v4/kit";
import type { SetId } from "./timeline";

// LOST IN THE SAHARA (full-screen v4). Mauro Prosperi = orange sand goggles on his forehead + a race bib.
// The bats are a dark silhouette moment; nothing graphic. World: the phone sees x cam±540/z, y cam±960/z; floor 840.
const FLOOR = 840;

const SKY: Record<string, [string, string]> = {
  day: ["#F2C27A", "#FFE7B8"], noon: ["#FFF2D8", "#FFE0A0"], dawn: ["#3A2A5A", "#FF9A5A"], dusk: ["#5A2A4A", "#FF7A4A"], storm: ["#B8783A", "#D89A5A"],
};
const Dunes: React.FC<{ T: number; tone?: number }> = ({ T, tone = 0 }) => {
  const c = (a: string, b: string) => (tone ? b : a);
  return (
    <>
      <W depth={0.3}><path d={path([[-2200, 520], [-900, 380], [200, 470], [1200, 330], [2400, 450], [3800, 360], [3800, 2600], [-2200, 2600]])} fill={c("#E9B878", "#C8884A")} /></W>
      <W depth={0.6}><path d={`M -2000 700 Q -800 470 300 640 T 2500 600 T 4200 640 L 4200 2600 L -2000 2600 Z`} fill={c("#E0A462", "#B8783A")} /></W>
      <W>
        <path d={`M -2000 ${FLOOR} Q -600 ${FLOOR - 120} 600 ${FLOOR - 20} T 2800 ${FLOOR - 40} T 4400 ${FLOOR} L 4400 ${FLOOR + 1600} L -2000 ${FLOOR + 1600} Z`} fill={c("#D89A58", "#A8683A")} />
        {new Array(10).fill(0).map((_, i) => <path key={i} d={`M ${-600 + i * 360} ${FLOOR + 60 + (i % 3) * 30} q 80 -14 160 0`} stroke="rgba(120,70,30,0.25)" strokeWidth={5} fill="none" />)}
        {void T}
      </W>
    </>
  );
};
const Bib: React.FC<{ pose: Partial<Pose> }> = ({ pose }) => {
  const sk = skeleton(pose);
  const a = worldPoint(pose, sk.hip), b = worldPoint(pose, sk.neck);
  const m: [number, number] = [(a[0] * 0.45 + b[0] * 0.55), (a[1] * 0.45 + b[1] * 0.55)];
  return <g><rect x={m[0] - 24} y={m[1] - 18} width={48} height={36} rx={4} fill="#F4F6FA" stroke="#C0283A" strokeWidth={3} /><text x={m[0]} y={m[1] + 8} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={20} fill="#C0283A">94</text></g>;
};
const Bottle: React.FC<{ x: number; y: number; r?: number; level?: number }> = ({ x, y, r = 0, level = 0.1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M -22 0 L -24 -90 Q -22 -110 -8 -114 L -8 -134 L 8 -134 L 8 -114 Q 22 -110 24 -90 L 22 0 Z" fill="rgba(220,235,245,0.55)" stroke="#E9F2F8" strokeWidth={3} />
    <rect x={-20} y={-90 * level} width={40} height={90 * level} fill="rgba(240,210,120,0.6)" />
    <rect x={-10} y={-146} width={20} height={14} rx={3} fill="#3A8AF2" />
  </g>
);
const sunGlare = (x: number, y: number, r: number) => <circle cx={x} cy={y} r={r} fill="#FFF8E0" style={{ filter: "drop-shadow(0 0 90px rgba(255,245,210,1))" }} />;

// ================================================================ THE DUNES (most of the film)
const DunesSet: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const lapse = act === "lapse";
  const ph = lapse ? (t * 0.9) % 1 : 0;
  const sky = act === "noon" || act === "nosee" ? SKY.noon : act === "settle" ? SKY.storm : lapse ? (ph < 0.5 ? SKY.dawn : SKY.dusk) : SKY.day;
  const wide = act === "wide" || act === "alone" || act === "settle";
  let pose: Partial<Pose>;
  if (act === "open") pose = fig("prosperi", abs, { x: 960, y: FLOOR, mode: "kneel", lean: 14, expr: "pain", eyeOpen: 0.5, brow: 8, browArch: 0.5, look: 0.3, headTilt: 8, hands: [[110, -60], [40, -120]] });
  else if (act === "bottle") pose = fig("prosperi", abs, { x: 960, y: FLOOR, curve: 0.3, lean: 4, expr: "grimace", look: 0.6, headTilt: -10, hands: [[80, -300 + Math.sin(T * 14) * 16], [40, -170]] });
  else if (act === "plane") pose = fig("prosperi", abs, { x: 960, y: FLOOR, curve: 0.3, expr: "panic", mouth: 0.5, mouthOpen: 0.4, look: 0.9, headTilt: -26,
    hands: [[100 + Math.sin(T * 9) * 40, -340], [-70, -320 + Math.cos(T * 9) * 30]] });
  else if (act === "nosee") pose = fig("prosperi", abs, { x: 960, y: FLOOR, mode: "kneel", lean: 20, expr: "cry", look: 0.5, headTilt: -14, hands: [[70, -150], [40, -120]] });
  else if (act === "noon") pose = fig("prosperi", abs, { x: 1000, y: FLOOR - 4, mode: "lie", headTilt: -10, eyeOpen: 0.3, expr: "pain", hands: [[40, -11], [100, -11]] });
  else pose = fig("prosperi", abs, { x: wide ? 960 : 800 + (lapse ? t * 160 : 0), y: FLOOR, stride: lapse ? 26 : 0, phase: abs / 8, armSwing: lapse ? 14 : 0, lean: 10, curve: 0.3,
    expr: act === "settle" ? "shock" : "grimace", look: act === "settle" ? -0.6 : 0.4, scale: wide ? 0.8 : 1 });
  const hand = worldPoint(pose, skeleton(pose).arms[1].hand);
  const planeX = act === "plane" ? 600 + t * 300 : act === "nosee" ? 1300 + t * 200 : 0;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: `linear-gradient(180deg, ${sky[0]} 0%, ${sky[1]} 60%)` }} /></Fixed>
      <W depth={0.12}>
        {act === "noon" || act === "nosee" ? sunGlare(960, -400, 130) : lapse ? sunGlare(300 + ph * 1400, 400 - Math.sin(ph * Math.PI) * 300, 80) : sunGlare(1500, -250, 90)}
        {planeX > 0 && (
          <g transform={`translate(${planeX} ${act === "plane" ? -150 : -250}) scale(${act === "nosee" ? 0.6 - t * 0.2 : 0.8})`}>
            <rect x={-60} y={-8} width={120} height={16} rx={8} fill="#5A4A4A" />
            <path d="M -10 -4 L 14 -70 L 28 -70 L 18 -4 Z M -10 4 L 14 70 L 28 70 L 18 4 Z" fill="#5A4A4A" />
            <path d="M -56 -4 L -70 -28 L -60 -28 L -44 -4 Z" fill="#5A4A4A" />
          </g>
        )}
      </W>
      <Dunes T={T} tone={lapse && ph >= 0.5 ? 1 : 0} />
      <W>
        {/* a rock for the noon shade */}
        {act === "noon" && <path d={path([[880, FLOOR + 10], [930, FLOOR - 200], [1120, FLOOR - 240], [1260, FLOOR - 140], [1300, FLOOR + 10]])} fill="#8A5A3A" stroke="rgba(255,255,255,0.18)" strokeWidth={4} />}
        {act === "noon" && <ellipse cx={1040} cy={FLOOR + 6} rx={240} ry={22} fill="rgba(60,30,20,0.35)" />}
        {/* the route markers: in the storm they are knocked over and buried */}
        {act === "settle" && [600, 1300].map((x, i) => <g key={i} transform={`rotate(${70 + i * 10} ${x} ${FLOOR})`} opacity={0.5}><rect x={x - 4} y={FLOOR - 140} width={8} height={140} fill="#6A4C36" /><rect x={x} y={FLOOR - 140} width={50} height={30} fill="#E5533D" /></g>)}
        <circle cx={pose.x!} cy={FLOOR - 200} r={300} fill="rgba(255,240,200,0.12)" />
        <Figure pose={lapse ? { ...pose, warm: 0 } : pose} />
        {act !== "lapse" && <Bib pose={pose} />}
        {act === "bottle" && <Bottle x={hand[0]} y={hand[1] + 40} r={160} level={0.03} />}
        {act === "open" && <Bottle x={hand[0] + 20} y={FLOOR + 10} r={8} level={0.25} />}
        {act === "bottle" && t > 0.4 && [0, 1].map((k) => <circle key={k} cx={hand[0] + 6} cy={hand[1] + 70 + ((t * 300 + k * 60) % 120)} r={6} fill="#F2D88A" opacity={0.8} />)}
        {act === "open" && (() => { const h = worldPoint(pose, skeleton(pose).head); return <path d={`M ${h[0] + 8} ${h[1] + 22} l 6 -4 l 4 6 l 6 -5`} stroke="#A83A2A" strokeWidth={3} fill="none" />; })()}
        {act === "away" && <Bottle x={960} y={FLOOR + 10} r={80} level={0.3} />}
        {lapse && <rect x={-2000} y={-2000} width={6000} height={6000} fill={`rgba(40,10,30,${ph >= 0.5 ? 0.25 : 0.1})`} />}
        <Particles t={T} n={act === "settle" ? 80 : 30} x0={-600} x1={2600} y0={-800} y1={FLOOR} kind="dust" size={act === "settle" ? 6 : 4} seed={3} o={0.8} wind={act === "settle" ? 200 : 40} />
      </W>
      {/* heat haze in front */}
      <W depth={1.5} blur={12}><path d={`M -1000 ${FLOOR + 400} Q 500 ${FLOOR + 250} 2000 ${FLOOR + 420} L 2000 3000 L -1000 3000 Z`} fill="#C8884A" opacity={0.7} /></W>
    </>
  );
};

// ================================================================ THE RACE: runners in the dunes, the sandstorm; years later
const Race: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const storm = act === "storm" ? 1 : act === "race" ? ease(t, 0.6, 1.6, 0, 0.92) : 0;
  const later = act === "finish" || act === "again";
  const run = act !== "finish" && act !== "storm";
  const mp = act === "storm"
    ? fig("prosperi", abs, { x: 960, y: FLOOR, curve: 0.3, lean: 24, expr: "grimace", eyeOpen: 0.3, look: 0.2, hands: [[90, -330], [60, -300]] })
    : act === "finish" ? fig("prosperi", abs, { x: 960, y: FLOOR, curve: 0.5, expr: "joy", mouth: 0.6, look: 0.4, hands: [[90, -360], [-80, -360]] })
      : fig("prosperi", abs, { x: 900 + (run ? t * 120 : 0), y: FLOOR, stride: 30, phase: abs / 6, armSwing: 18, lean: 12, curve: 0.3, expr: act === "race" && t > 0.8 ? "shock" : later ? "joy" : undefined, look: 0.4 });
  const others = [-380, -220, 300].map((dx, i) => fig("colleague", abs + 20 * i, { x: 900 + dx + (run ? t * 120 : 0), y: FLOOR - (i === 2 ? 40 : 0), stride: 28, phase: abs / 6 + i, armSwing: 16, lean: 12, scale: 0.85, seed: 50 + i }));
  const hand = worldPoint(mp, skeleton(mp).arms[1].hand);
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: later ? "linear-gradient(180deg, #8AC0E8 0%, #FFE7B8 70%)" : "linear-gradient(180deg, #F2C27A 0%, #FFE7B8 60%)" }} /></Fixed>
      <W depth={0.12}>{sunGlare(1500, -250, 90)}</W>
      <Dunes T={T} />
      <W>
        {act === "finish" && (
          <g>
            <path d={`M 560 ${FLOOR} L 560 120 Q 960 -80 1360 120 L 1360 ${FLOOR}`} stroke="#E5533D" strokeWidth={34} fill="none" />
            {new Array(10).fill(0).map((_, i) => <path key={i} d={`M ${600 + i * 80} ${60 + Math.abs(i - 4.5) * 18} l 26 50 l 26 -50`} fill={["#FFD27A", "#3A8AF2", "#F4F6FA"][i % 3]} />)}
          </g>
        )}
        {(act === "race" || act === "again") && others.map((p, i) => <g key={i}><Figure pose={p} /><Bib pose={p} /></g>)}
        {[300, 1700].map((x) => <g key={x}><rect x={x - 4} y={FLOOR - 160} width={8} height={160} fill="#6A4C36" /><rect x={x} y={FLOOR - 160} width={56} height={34} fill="#E5533D" /></g>)}
        <Figure pose={mp} />
        <Bib pose={mp} />
        {act === "storm" && <circle cx={hand[0]} cy={hand[1]} r={60} fill="rgba(255,255,255,0.15)" />}
        <Particles t={T} n={30} x0={-400} x1={2400} y0={-800} y1={FLOOR} kind="dust" size={4} seed={5} o={0.8} wind={40} />
      </W>
      {storm > 0 && (
        <Fixed>
          {/* the wall of sand */}
          <AbsoluteFill style={{ background: `rgba(190,120,60,${storm * 0.9})` }} />
          <AbsoluteFill style={{ background: "repeating-linear-gradient(170deg, rgba(255,220,170,0.18) 0 6px, rgba(0,0,0,0) 6px 40px)", backgroundPosition: `${-T * 900}px 0`, opacity: storm }} />
        </Fixed>
      )}
      {act === "storm" && (
        // his hand, barely visible in front of his face
        <W><circle cx={hand[0]} cy={hand[1]} r={34} fill="#F2F3F7" opacity={0.25 + 0.1 * Math.sin(T * 3)} /><Particles t={T} n={90} x0={-400} x1={2400} y0={-800} y1={FLOOR + 200} kind="dust" size={7} seed={9} o={0.9} wind={500} /></W>
      )}
    </>
  );
};

// ================================================================ THE SHRINE: a small white dome; inside, bats in the roof
const Shrine: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  if (act === "out") {
    const mp = fig("prosperi", abs, { x: 520 + ease(t, 0, 2.0, 0, 200), y: FLOOR, stride: 22, phase: abs / 9, armSwing: 12, lean: 16, curve: 0.3, expr: "shock", look: 0.6 });
    return (
      <>
        <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #F2C27A 0%, #FFE7B8 60%)" }} /></Fixed>
        <W depth={0.12}>{sunGlare(400, -300, 90)}</W>
        <Dunes T={T} />
        <W>
          <g transform={`translate(1250 ${FLOOR})`}>
            <rect x={-180} y={-260} width={360} height={260} fill="#F2EEE4" stroke="rgba(0,0,0,0.12)" strokeWidth={4} />
            <path d="M -150 -258 Q 0 -500 150 -258 Z" fill="#F4F0E8" />
            <path d="M -60 0 L -60 -150 Q 0 -210 60 -150 L 60 0 Z" fill="#3A2A24" />
            <path d="M -180 0 L -180 -260" stroke="rgba(0,0,0,0.08)" strokeWidth={30} />
          </g>
          <ellipse cx={1150} cy={FLOOR + 10} rx={260} ry={20} fill="rgba(80,40,20,0.3)" />
          <Figure pose={mp} />
          <Bib pose={mp} />
          <Particles t={T} n={30} x0={0} x1={2000} y0={-800} y1={FLOOR} kind="dust" size={4} seed={6} o={0.8} wind={40} />
        </W>
      </>
    );
  }
  const eat = act === "eat";
  const mp = fig("prosperi", abs, { x: 960, y: FLOOR, mode: "kneel", lean: 22, expr: "grimace", look: 0.4, headTilt: 10, hands: [[60, -210], [90, -220]] });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#120C0A" }} /></Fixed>
      <W>
        {/* the dome from inside, the doorway's light */}
        <path d={`M 200 ${FLOOR} L 200 -100 Q 960 -900 1720 -100 L 1720 ${FLOOR} Z`} fill="#2A1E18" />
        <path d={`M 1400 ${FLOOR} L 1400 400 Q 1480 300 1560 400 L 1560 ${FLOOR} Z`} fill="#FFD8A0" opacity={0.7} />
        <path d={`M 1400 ${FLOOR} L 900 ${FLOOR + 300} L 1300 ${FLOOR + 300} L 1560 ${FLOOR} Z`} fill="rgba(255,216,160,0.15)" />
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#1E1410" />
        {/* the bats, hanging, wings wrapped */}
        {new Array(9).fill(0).map((_, i) => {
          const x = 620 + i * 85 + (i % 2) * 20, y = -180 + Math.abs(i - 4) * 70;
          return <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(T * 0.8 + i) * 4})`}>
            <line x1={0} y1={-40} x2={0} y2={0} stroke="#3A2A24" strokeWidth={3} />
            <path d="M -16 0 Q -20 40 0 64 Q 20 40 16 0 Z" fill="#0A0606" stroke="rgba(255,200,160,0.25)" strokeWidth={2} />
            <circle cx={-5} cy={52} r={2.5} fill="#FFB0A0" opacity={0.6} /><circle cx={5} cy={52} r={2.5} fill="#FFB0A0" opacity={0.6} />
          </g>;
        })}
        {/* eating: a silhouette only, against the doorway light */}
        {eat ? <g style={{ filter: "brightness(0)" }} opacity={0.92}><Figure pose={mp} /></g> : null}
        <Particles t={T} n={20} x0={300} x1={1700} y0={-300} y1={FLOOR} kind="dust" size={3} seed={7} o={0.5} />
      </W>
    </>
  );
};

// ================================================================ THE OASIS: a puddle at a dry oasis; cupped hands
const Oasis: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const drink = act === "drink";
  const mp = fig("prosperi", abs, { x: 820, y: FLOOR, mode: drink ? "kneel" : "stand", lean: drink ? 40 : 10, stride: drink ? 0 : 18, phase: abs / 9, curve: 0.3, expr: drink ? "cry" : "shock", look: 0.7,
    headTilt: drink ? 20 : 0, hands: drink ? [[150, -60], [170, -50]] : undefined });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #F2C27A 0%, #FFE7B8 60%)" }} /></Fixed>
      <W depth={0.12}>{sunGlare(1500, -260, 90)}</W>
      <Dunes T={T} />
      <W>
        {/* dead palms */}
        {[[1300, 1], [1550, -1], [450, 1]].map(([x, s], i) => (
          <g key={i}>
            <path d={`M ${x} ${FLOOR} Q ${x + 30 * s} ${FLOOR - 300} ${x + 10 * s} ${FLOOR - 560}`} stroke="#6A4C36" strokeWidth={26} fill="none" />
            {[-60, -20, 20, 60].map((a) => <path key={a} d={`M ${x + 10 * s} ${FLOOR - 560} q ${a * 2} ${-40} ${a * 4} ${60 + Math.abs(a)}`} stroke="#8A6A3A" strokeWidth={12} fill="none" />)}
          </g>
        ))}
        {/* the puddle */}
        <ellipse cx={1050} cy={FLOOR + 30} rx={220} ry={40} fill="#7A6A4A" />
        <ellipse cx={1050} cy={FLOOR + 26} rx={180} ry={28} fill="#8AA0A0" opacity={0.8} />
        <ellipse cx={1050 + Math.sin(T) * 40} cy={FLOOR + 22} rx={50} ry={6} fill="#F2F8F8" opacity={0.5} />
        <Figure pose={mp} />
        <Bib pose={mp} />
        {drink && (() => { const h = worldPoint(mp, skeleton(mp).arms[1].hand); return <ellipse cx={h[0]} cy={h[1] - 6} rx={30} ry={10} fill="#8A8060" opacity={ease(t, 0.2, 0.6, 0, 0.9)} />; })()}
        <Particles t={T} n={24} x0={0} x1={2000} y0={-800} y1={FLOOR} kind="dust" size={4} seed={8} o={0.7} wind={30} />
      </W>
      <W depth={1.5} blur={12}><path d={`M -1000 ${FLOOR + 400} Q 500 ${FLOOR + 250} 2000 ${FLOOR + 420} L 2000 3000 L -1000 3000 Z`} fill="#C8884A" opacity={0.7} /></W>
    </>
  );
};

// ================================================================ THE NOMADS: goats over a dune, a child, the camp, milk
const Goat: React.FC<{ x: number; y: number; T: number; i: number }> = ({ x, y, T, i }) => (
  <g transform={`translate(${x} ${y + Math.abs(Math.sin(T * 4 + i)) * -6})`}>
    <ellipse cx={0} cy={-50} rx={50} ry={28} fill={i % 2 ? "#F2EEE4" : "#5A4A3A"} />
    <circle cx={44} cy={-74} r={16} fill={i % 2 ? "#F2EEE4" : "#5A4A3A"} />
    <path d="M 40 -88 q 6 -16 18 -18" stroke="#3A2A24" strokeWidth={4} fill="none" />
    {[-30, -10, 14, 30].map((lx) => <rect key={lx} x={lx} y={-30} width={6} height={30 + Math.sin(T * 8 + lx) * 3} fill="#3A2A24" />)}
  </g>
);
const Camp: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const milk = act === "milk";
  const kid = fig("nomad", abs + 10, { x: 1350, y: FLOOR, scale: 0.65, facing: -1, curve: 0.3, expr: "shock", look: 0.8, hands: act === "child" ? [[-60, -200], [40, -150]] : undefined, seed: 61 });
  const woman = fig("nomad", abs + 40, { x: 1120, y: FLOOR, facing: -1, curve: 0.3, lean: 10, mouth: 0.4, brow: 3, browArch: 1.3, look: 0.7, hands: [[90, -190], [110, -200]], seed: 63 });
  const mp = milk
    ? fig("prosperi", abs, { x: 880, y: FLOOR, mode: "kneel", lean: 6, expr: "cry", mouth: 0.5, look: 0.8, hands: [[90, -190], [110, -200]] })
    : fig("prosperi", abs, { x: 700, y: FLOOR, curve: 0.3, lean: 14, expr: act === "goats" ? "shock" : "cry", look: 0.6 });
  const wh = worldPoint(woman, skeleton(woman).arms[1].hand);
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #F2B86A 0%, #FFE2B0 60%)" }} /></Fixed>
      <W depth={0.12}>{sunGlare(400, 0, 100)}</W>
      <Dunes T={T} />
      <W depth={0.6}>
        {/* the nomads' tents */}
        {[[1500, 1], [1900, 0.8], [2250, 0.9]].map(([x, s], i) => (
          <g key={i} transform={`translate(${x} 620) scale(${s})`}>
            <path d="M -200 0 L -150 -150 L 150 -150 L 200 0 Z" fill={["#6A4A3A", "#8A5A3A", "#5A3A3A"][i]} />
            <rect x={-30} y={-110} width={60} height={110} fill="#2A1E18" />
          </g>
        ))}
        {act === "camp" && [1600, 2000].map((x, i) => <circle key={i} cx={x} cy={520 - ((T * 30 + i * 40) % 120)} r={30} fill="#F2EEE4" opacity={0.3} />)}
      </W>
      <W>
        {(act === "goats" || act === "child") && [0, 1, 2, 3, 4].map((i) => <Goat key={i} x={1180 + i * 110 - (act === "goats" ? t * 60 : 60)} y={FLOOR - 40 + (i % 2) * 30} T={T} i={i} />)}
        {act !== "goats" && <Figure pose={kid} />}
        {milk && <Figure pose={woman} />}
        {milk && <path d={`M ${wh[0] - 40} ${wh[1] - 10} Q ${wh[0]} ${wh[1] + 40} ${wh[0] + 40} ${wh[1] - 10} Z`} fill="#F2EEE4" stroke="#8A6A3A" strokeWidth={4} />}
        <Figure pose={mp} />
        <Bib pose={mp} />
        <circle cx={960} cy={FLOOR - 220} r={420} fill="rgba(255,230,170,0.16)" />
        <Particles t={T} n={24} x0={0} x1={2400} y0={-800} y1={FLOOR} kind="dust" size={4} seed={10} o={0.8} wind={20} />
      </W>
    </>
  );
};

// ================================================================ THE MAP: the dotted line wanders over the border
const MapSet: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const prog = act === "map" ? ease(t, 0.1, 1.6, 0, 0.55) : ease(t, 0, 1.0, 0.55, 1);
  const pts: [number, number][] = [[560, 620], [640, 560], [720, 600], [800, 520], [880, 540], [960, 470], [1050, 500], [1130, 420], [1220, 440], [1300, 380]];
  const n = Math.max(2, Math.round(prog * (pts.length - 1)) + 1);
  const cur = pts[n - 1];
  const over = act === "algeria" && prog > 0.7;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #1E2238 0%, #2A2E48 100%)" }} /></Fixed>
      <W>
        {/* the land, the border line, the two country labels */}
        <path d={path([[300, -200], [1600, -200], [1650, 1000], [260, 1000]])} fill="#C8925A" opacity={0.9} />
        <path d="M 980 -200 L 1020 120 L 1000 300 L 1060 520 L 1040 1000" stroke="#F4F6FA" strokeWidth={6} strokeDasharray="20 14" fill="none" />
        <text x={640} y={60} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={84} fill="#5A3A24">MOROCCO</text>
        <text x={1330} y={60} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={84} fill={over ? "#C0283A" : "#5A3A24"}>ALGERIA</text>
        <circle cx={560} cy={620} r={14} fill="#3A8AF2" />
        <text x={560} y={690} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={34} fill="#2A3040">RACE ROUTE</text>
        <path d={"M " + pts.slice(0, n).map((p) => p.join(" ")).join(" L ")} stroke="#C0283A" strokeWidth={8} strokeDasharray="16 12" fill="none" strokeLinecap="round" />
        <circle cx={cur[0]} cy={cur[1]} r={18 + Math.sin(T * 6) * 3} fill="#FFB23F" stroke="#F4F6FA" strokeWidth={4} />
      </W>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = { dunes: DunesSet, race: Race, shrine: Shrine, oasis: Oasis, camp: Camp, map: MapSet };
void snap; void rand;
