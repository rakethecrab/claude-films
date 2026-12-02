import React from "react";
import { AbsoluteFill } from "remotion";
import { Figure, Pose, skeleton, worldPoint } from "../../shared/v2/Figure";
import { rand } from "../../shared/wobble";
import { ease, fig, Fixed, Particles, path, SetProps, snap, W } from "../../shared/v4/kit";
import type { SetId } from "./timeline";

// 40 DAYS (full-screen v4 + trial rules). Lesly = a black ponytail with a yellow band; her sister a green band, her
// brother a small red cap, the baby a bundle in her arms. Respectful: the crash itself is never shown, only the tail fin.
// World: the phone sees x cam±540/z, y cam±960/z; floor 840.
const FLOOR = 840;

const Leaves: React.FC<{ n: number; x0: number; x1: number; y0: number; y1: number; c: string; s?: number; seed?: number; T?: number }> = ({ n, x0, x1, y0, y1, c, s = 1, seed = 1, T = 0 }) => (
  <g>{new Array(n).fill(0).map((_, i) => {
    const x = x0 + rand(i + seed) * (x1 - x0), y = y0 + rand(i + seed * 3) * (y1 - y0);
    const a = rand(i + seed * 5) * 360 + Math.sin(T * 0.8 + i) * 4;
    return <ellipse key={i} cx={x} cy={y} rx={70 * s} ry={28 * s} fill={c} transform={`rotate(${a} ${x} ${y})`} />;
  })}</g>
);
/** a giant leaf on a stem, swinging (it snaps back after she pushes it) */
const BigLeaf: React.FC<{ x: number; y: number; a: number; s?: number; c?: string }> = ({ x, y, a, s = 1, c = "#3E7A3E" }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <path d="M 0 0 L 0 -120" stroke="#2A4A26" strokeWidth={10} />
    <path d="M 0 -120 Q -180 -260 0 -520 Q 180 -260 0 -120 Z" fill={c} />
    <path d="M 0 -130 L 0 -500" stroke="rgba(255,255,255,0.25)" strokeWidth={5} />
  </g>
);
const Baby: React.FC<{ at: [number, number]; T: number }> = ({ at, T }) => (
  <g transform={`translate(${at[0] - 10} ${at[1] - 30})`}>
    <ellipse cx={0} cy={0} rx={48} ry={32} fill="#E9D8B8" stroke="#C9A24A" strokeWidth={4} />
    <circle cx={-26} cy={-6} r={20} fill="#F2F3F7" />
    <path d={`M -32 -6 q 4 ${-3 - Math.sin(T * 2)} 8 0 M -22 -6 q 4 -3 8 0`} stroke="#383646" strokeWidth={3} fill="none" />
  </g>
);
const Back: React.FC<{ T: number; dusk?: boolean }> = ({ T, dusk }) => (
  <>
    <Fixed><AbsoluteFill style={{ background: dusk ? "linear-gradient(180deg, #1A3A2A 0%, #0E2018 100%)" : "linear-gradient(180deg, #B8D8A0 0%, #4E8A56 40%, #1E3A2A 100%)" }} /></Fixed>
    <W depth={0.35}>
      {[-600, -100, 300, 700, 1100, 1500, 1900, 2400].map((x, i) => <rect key={i} x={x - 30} y={-1400} width={60 * (0.8 + rand(i) * 0.5)} height={2400} fill={dusk ? "#183022" : "#3E6248"} />)}
      <Leaves n={40} x0={-800} x1={2800} y0={-1400} y1={200} c={dusk ? "#1E3A26" : "#3A6A46"} s={2.2} seed={2} T={T} />
    </W>
    <W depth={0.65}>
      {[-300, 450, 1300, 2100].map((x, i) => <rect key={i} x={x - 55} y={-1400} width={110} height={2400} fill={dusk ? "#14281C" : "#2A4632"} />)}
      <Leaves n={30} x0={-600} x1={2600} y0={-1300} y1={0} c={dusk ? "#18301E" : "#2E5A3A"} s={2.6} seed={5} T={T} />
    </W>
  </>
);

// ================================================================ THE JUNGLE (most of the film)
const Jungle: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const dusk = act === "wait";
  const kids = ["behind", "eat", "freeze", "listen", "wait", "found", "alive"].includes(act);
  const walking = act === "push" || act === "behind";
  const fromBehind = act === "behind";
  let les: Partial<Pose>;
  if (act === "flour" || act === "portions") les = fig("lesly", abs, { x: 820, y: FLOOR, mode: "kneel", lean: 30, expr: "grimace", look: 0.8, hands: [[150, -60], [120, -40]] });
  else if (act === "fruit") les = fig("lesly", abs, { x: 900, y: FLOOR, curve: 0.2, lean: -10, headTilt: -22, look: 0.6, expr: undefined, hands: [[90, -420], [40, -200]] });
  else if (act === "freeze" || act === "listen" || act === "wait") les = fig("lesly", abs, { x: 960, y: FLOOR, curve: 0.3, headTilt: act === "wait" ? 6 : -20, look: 0.2, expr: act === "listen" ? "cry" : act === "wait" ? "pain" : "shock", eyeOpen: act === "wait" ? 0.6 : 1, hands: [[60, -130], [90, -140]] });
  else if (act === "found" || act === "alive") les = fig("lesly", abs, { x: 960, y: FLOOR, curve: 0.3, expr: act === "alive" ? "cry" : "shock", mouth: 0.5, look: 0.8, hands: [[60, -130], [90, -140]] });
  else if (act === "name") les = fig("lesly", abs, { x: 960, y: FLOOR, curve: 0.4, expr: "joy", mouth: 0.5, look: 0.4, hands: [[60, -130], [90, -140]] });
  else les = fig("lesly", abs, { x: (fromBehind ? 820 : 880) + (walking ? t * 60 : 0), y: FLOOR, facing: 1, stride: walking ? 24 : 0, phase: abs / 8, armSwing: 0, lean: 14, curve: 0.3,
    expr: fromBehind ? undefined : "grimace", brow: 6, browArch: 0.6, look: 0.6, hands: [[60, -130], [90, -140]] });
  const babyAt = worldPoint(les, skeleton(les).arms[1].hand);
  const holdsBaby = act !== "flour" && act !== "portions" && act !== "fruit";
  const sis = fig("sister", abs + 20, { x: (fromBehind ? 700 : 1160) + (walking ? t * 60 : 0), y: FLOOR, scale: 0.75, facing: fromBehind ? 1 : -1, stride: walking ? 22 : 0, phase: abs / 7, curve: 0.3,
    expr: act === "eat" || act === "alive" ? "joy" : act === "freeze" || act === "listen" ? "shock" : act === "wait" ? "pain" : undefined, look: 0.6, seed: 121,
    hands: act === "eat" ? [[60, -170], [40, -160]] : undefined });
  const bro = fig("brother", abs + 40, { x: (fromBehind ? 1000 : 1300) + (walking ? t * 60 : 0), y: FLOOR, scale: 0.58, facing: fromBehind ? 1 : -1, stride: walking ? 22 : 0, phase: abs / 6, curve: 0.3,
    expr: act === "eat" ? "joy" : act === "freeze" ? "shock" : act === "alive" ? "joy" : undefined, look: 0.6, seed: 123, hands: act === "eat" ? [[60, -170], [40, -160]] : undefined });
  const searchers = (n: number) => fig("searcher", abs + n * 30, { x: act === "found" ? 1350 : n === 0 ? 1350 : n === 1 ? 600 : 1550, y: FLOOR, facing: n === 1 ? 1 : -1, curve: 0.3, lean: 8,
    expr: act === "found" ? "shock" : "joy", mouth: 0.5, look: 0.8, seed: 130 + n, hands: act === "alive" && n === 0 ? [[-140, -330], [-120, -340]] : undefined });
  const leafA = act === "push" || act === "loop" ? Math.sin(Math.max(0, t - 0.2) * 7) * 40 * Math.exp(-t * 1.2) - 20 : 0;
  return (
    <>
      <Back T={T} dusk={dusk} />
      <W>
        {[400, 1500, 1800].map((x, i) => <path key={i} d={`M ${x - 60} -1300 L ${x + 60} -1300 L ${x + 300} ${FLOOR} L ${x + 60} ${FLOOR} Z`} fill={dusk ? "rgba(200,220,255,0.04)" : "rgba(255,250,210,0.08)"} />)}
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill={dusk ? "#1E1A14" : "#3A2E22"} />
        {/* the plane's tail fin through the trees (never the crash itself) */}
        {act === "behind" && (
          <g transform={`translate(1750 ${FLOOR - 40}) rotate(-14)`}>
            <path d="M -60 0 L -10 -320 L 60 -320 L 90 0 Z" fill="#D8DCE4" stroke="#8A9098" strokeWidth={6} />
            <rect x={-40} y={-200} width={110} height={30} fill="#C0283A" />
          </g>
        )}
        {/* fruit on a branch: she picks one, leaves the other */}
        {act === "fruit" && (
          <g>
            <path d="M 600 160 Q 900 120 1300 200" stroke="#3A2A1E" strokeWidth={16} fill="none" />
            <circle cx={1150} cy={240} r={26} fill="#8A3A8A" />
            <circle cx={1050 - (t > 0.5 ? 0 : 0)} cy={230 + (t > 0.6 ? 0 : 0)} r={24} fill="#F2A83A" opacity={t > 0.6 ? 0 : 1} />
          </g>
        )}
        {/* the flour: a sack, her hands scooping it onto a leaf; four small portions */}
        {(act === "flour" || act === "portions") && (
          <g>
            <path d={`M 1080 ${FLOOR} L 1060 ${FLOOR - 170} Q 1120 ${FLOOR - 200} 1180 ${FLOOR - 170} L 1170 ${FLOOR} Z`} fill="#E9DCC0" stroke="#B8A47A" strokeWidth={4} />
            {act === "flour" && <ellipse cx={1010} cy={FLOOR - 40} rx={80} ry={20} fill="#4E8A3E" />}
            {act === "flour" && <ellipse cx={1010} cy={FLOOR - 50} rx={40 * ease(t, 0.3, 1.2, 0.2, 1)} ry={14 * ease(t, 0.3, 1.2, 0.2, 1)} fill="#F4EEDD" />}
            {act === "portions" && [0, 1, 2, 3].map((k) => (
              <g key={k} opacity={snap(t, k * 0.18, 0, 1, 0.15)}>
                <ellipse cx={800 + k * 110} cy={FLOOR + 30} rx={46} ry={14} fill="#4E8A3E" />
                <ellipse cx={800 + k * 110} cy={FLOOR + 22} rx={k === 3 ? 12 : 20} ry={7} fill="#F4EEDD" />
              </g>
            ))}
          </g>
        )}
        {(act === "found" || act === "alive") && <Figure pose={searchers(0)} />}
        {act === "alive" && <Figure pose={searchers(1)} />}
        {act === "alive" && <Figure pose={searchers(2)} />}
        {kids && <Figure pose={sis} />}
        {kids && <Figure pose={bro} />}
        <Figure pose={les} />
        {holdsBaby && act !== "alive" && <Baby at={babyAt} T={T} />}
        {act === "alive" && (() => { const h = worldPoint(searchers(0), skeleton(searchers(0)).arms[0].hand); return <Baby at={[h[0] + 20, h[1] + 20]} T={T} />; })()}
        {act === "eat" && [worldPoint(sis, skeleton(sis).arms[0].hand), worldPoint(bro, skeleton(bro).arms[0].hand)].map((h, i) => <circle key={i} cx={h[0]} cy={h[1] - 10} r={14} fill="#F2A83A" />)}
        {act === "fruit" && t > 0.6 && (() => { const h = worldPoint(les, skeleton(les).arms[0].hand); return <circle cx={h[0]} cy={h[1] - 6} r={24} fill="#F2A83A" />; })()}
        {/* the leaves she pushes through (snapping back), and the ones the searchers part */}
        {(act === "push") && <BigLeaf x={1180} y={FLOOR - 20} a={leafA + 8} s={1.4} />}
        {(act === "push") && <BigLeaf x={760} y={FLOOR} a={-leafA * 0.7 - 14} s={1.2} c="#4E8A4A" />}
        {act === "found" && [-1, 1].map((s) => <BigLeaf key={s} x={1250 + s * 90} y={FLOOR - 120} a={s * ease(t, 0, 0.6, 5, 40)} s={1.3} />)}
        <Particles t={T} n={30} x0={0} x1={2000} y0={-900} y1={FLOOR} kind="dust" size={4} seed={2} o={dusk ? 0.3 : 0.7} />
      </W>
      <W depth={1.5} blur={9}>
        <Leaves n={8} x0={-500} x1={300} y0={-600} y1={1500} c="#16301E" s={3.4} seed={9} T={T} />
        <Leaves n={6} x0={1700} x1={2500} y0={-600} y1={1500} c="#16301E" s={3.4} seed={11} T={T} />
      </W>
    </>
  );
};

// ================================================================ ABOVE / BELOW THE CANOPY: the pull-up; the helicopter
const Sky: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  if (act === "heli") {
    const sx = ease(t, 0, 1.6, -600, 2400);
    return (
      <>
        <Fixed><AbsoluteFill style={{ background: "radial-gradient(ellipse 40% 30% at 50% 35%, #E9F2F8 0%, #B8D0DC 50%, #2A4A36 100%)" }} /></Fixed>
        <W>
          {/* the canopy from below, shaking in the rotor wash; the helicopter's shadow passing over */}
          {new Array(70).fill(0).map((_, i) => {
            const a = rand(i) * Math.PI * 2, d = 300 + rand(i + 3) * 900;
            const x = 960 + Math.cos(a) * d + Math.sin(T * 18 + i) * 10, y = 400 + Math.sin(a) * d * 1.3;
            return <ellipse key={i} cx={x} cy={y} rx={160 + rand(i + 2) * 120} ry={60 + rand(i + 4) * 40} fill={["#1E3A26", "#2A4A30", "#183020", "#3A5A36"][i % 4]} transform={`rotate(${rand(i + 7) * 180 + Math.sin(T * 14 + i) * 6} ${x} ${y})`} />;
          })}
          <g transform={`translate(${sx} 380)`} opacity={0.55}>
            <ellipse cx={0} cy={0} rx={200} ry={70} fill="#0A1410" />
            <rect x={-420} y={-8} width={840} height={16} fill="#0A1410" transform={`rotate(${T * 900})`} />
            <rect x={160} y={-14} width={300} height={28} fill="#0A1410" />
          </g>
        </W>
      </>
    );
  }
  // the pull-up: from the leaves to endless green, no roads
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #9AC8E8 0%, #E9F2F8 40%)" }} /></Fixed>
      <W>
        <rect x={-4000} y={300} width={10000} height={8000} fill="#2E5A36" />
        {new Array(260).fill(0).map((_, i) => {
          const x = -3200 + rand(i) * 8400, y = 330 + rand(i + 2) * 3600;
          return <circle key={i} cx={x} cy={y} r={60 + rand(i + 4) * 120} fill={["#3E7A46", "#4E8A52", "#2A5A36", "#5A9A5A"][i % 4]} />;
        })}
        {new Array(8).fill(0).map((_, i) => <ellipse key={i} cx={-2400 + i * 900 + ((T * 40) % 900)} cy={200 + (i % 3) * 60} rx={500} ry={70} fill="#FFFFFF" opacity={0.6} />)}
        <path d="M -3000 1800 Q -800 1500 400 2100 T 4400 1900" stroke="#8A9A7A" strokeWidth={60} fill="none" opacity={0.5} />
      </W>
    </>
  );
};

// ================================================================ 👁 HER VIEW: the baby on her chest, two small hands grab hers
const Pov: React.FC<SetProps> = ({ t, abs }) => {
  const T = abs / 60;
  const grab = ease(t, 0.2, 0.9, 0, 1);
  const arm = (side: number) => (
    <g>
      {/* your arm, hanging down at your side */}
      <path d={`M ${960 + side * 300} 2000 Q ${960 + side * 330} 1500 ${960 + side * 300} 1260`} stroke="#E2E3EA" strokeWidth={130} fill="none" strokeLinecap="round" />
      <circle cx={960 + side * 300} cy={1240} r={62} fill="#F2F3F7" />
      {/* a small hand reaching up to grab it */}
      <path d={`M ${960 + side * 480} ${1750} Q ${960 + side * 430} ${1450 - grab * 40} ${960 + side * (400 - grab * 70)} ${1330 - grab * 60}`} stroke="#E2E3EA" strokeWidth={66} fill="none" strokeLinecap="round" />
      <circle cx={960 + side * (400 - grab * 70)} cy={1330 - grab * 60} r={32} fill="#F2F3F7" />
    </g>
  );
  return (
    <>
      <Back T={T} />
      <W>
        <rect x={-1000} y={FLOOR} width={3900} height={2400} fill="#3A2E22" />
        <Leaves n={30} x0={-400} x1={2400} y0={FLOOR} y1={2200} c="#3E6A36" s={1.6} seed={14} T={T} />
        {/* the baby on your chest */}
        <ellipse cx={960} cy={1120} rx={230} ry={150} fill="#E9D8B8" stroke="#C9A24A" strokeWidth={8} />
        <circle cx={880} cy={1080} r={90} fill="#F2F3F7" />
        <path d={`M 850 1080 q 12 ${-8 - Math.sin(T * 2) * 3} 24 0 M 890 1080 q 12 -8 24 0`} stroke="#383646" strokeWidth={6} fill="none" />
        {arm(-1)}
        {arm(1)}
        <Particles t={T} n={20} x0={0} x1={2000} y0={-400} y1={1600} kind="dust" size={4} seed={6} o={0.6} />
      </W>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = { jungle: Jungle, sky: Sky, pov: Pov };
void path;
