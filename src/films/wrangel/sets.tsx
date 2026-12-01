import React from "react";
import { AbsoluteFill } from "remotion";
import { Figure, Pose, skeleton, worldPoint } from "../../shared/v2/Figure";
import { rand } from "../../shared/wobble";
import { ease, fig, Fixed, Particles, path, SetProps, snap, W } from "../../shared/v4/kit";
import type { SetId } from "./timeline";

// ALONE ON WRANGEL ISLAND (full-screen v4). Ada Blackjack = a brown parka hood with a fur ruff (a real person: her own
// look). Knight's death is a still sleeping bag; nothing more. World: the phone sees x cam±540/z, y cam±960/z; floor 840.
const FLOOR = 840;

const Crate: React.FC<{ x: number; y: number; w?: number; h?: number; c?: string }> = ({ x, y, w = 150, h = 110, c = "#8A6A44" }) => (
  <g>
    <rect x={x - w / 2} y={y - h} width={w} height={h} fill={c} stroke="#5A4430" strokeWidth={5} />
    <line x1={x - w / 2} y1={y - h} x2={x + w / 2} y2={y} stroke="#5A4430" strokeWidth={4} />
    <rect x={x - w / 2} y={y - h - 6} width={w} height={10} fill="#E9EFF8" opacity={0.85} />
  </g>
);
const Tent: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${FLOOR}) scale(${s})`}>
    <path d="M -180 0 L 0 -240 L 180 0 Z" fill="#C9B88A" stroke="#8A7A5A" strokeWidth={5} />
    <path d="M -40 0 L 0 -150 L 40 0 Z" fill="#5A4A3A" />
    <path d="M -180 0 L 0 -240" stroke="#F2F5FA" strokeWidth={10} opacity={0.9} />
  </g>
);
const Bear: React.FC<{ x: number; y: number; s?: number; T: number; walk?: boolean; dark?: boolean }> = ({ x, y, s = 1, T, walk, dark }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-110} rx={170} ry={90} fill={dark ? "#1A2030" : "#EDE8DA"} />
    <circle cx={160} cy={-140} r={52} fill={dark ? "#1A2030" : "#EDE8DA"} />
    <circle cx={150} cy={-186} r={14} fill={dark ? "#1A2030" : "#E0D8C6"} />
    <circle cx={206} cy={-136} r={9} fill="#2A2A30" />
    {[-110, -40, 50, 120].map((lx, i) => <rect key={lx} x={lx - 22} y={-70 + (walk ? Math.sin(T * 5 + i * 1.6) * 6 : 0)} width={44} height={70} rx={18} fill={dark ? "#1A2030" : "#E0D8C6"} />)}
    {!dark && <circle cx={176} cy={-150} r={5} fill="#1A1A1A" />}
  </g>
);
const Snow: React.FC<{ T: number; dusk?: boolean }> = ({ T, dusk }) => (
  <>
    <Fixed><AbsoluteFill style={{ background: dusk ? "linear-gradient(180deg, #1A2238 0%, #3B4668 60%)" : "linear-gradient(180deg, #8AA0C0 0%, #DCE4EE 60%)" }} /></Fixed>
    <W depth={0.3}>
      {/* the frozen sea and far hills */}
      <path d={path([[-2200, 560], [-800, 470], [300, 520], [1300, 440], [2600, 520], [3800, 470], [3800, 2600], [-2200, 2600]])} fill={dusk ? "#4A5676" : "#B8C6D8"} />
    </W>
    <W depth={0.6}>
      <path d={`M -2000 700 Q -600 540 400 660 T 2600 620 T 4200 660 L 4200 2600 L -2000 2600 Z`} fill={dusk ? "#5A6688" : "#CDD8E6"} />
    </W>
    <W><rect x={-2000} y={FLOOR} width={6000} height={1600} fill={dusk ? "#6A7698" : "#E6ECF4"} />{void T}</W>
  </>
);

// ================================================================ THE ISLAND: camp, tents, the stores + platform, the ridge, the sea
const Island: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const dusk = act === "bear";
  const melt = act === "melt";
  let pose: Partial<Pose>;
  const rifleArms: [number, number][] = [[150, -250], [90, -240]];
  if (act === "tracks") pose = fig("ada", abs, { x: 1300, y: FLOOR, scale: 0.55, curve: 0.3, look: 0.5 });
  else if (act === "ridge") pose = fig("ada", abs, { x: 900, y: FLOOR, curve: 0.3, expr: "shock", look: 0.9, headTilt: -10 });
  else if (act === "face") pose = fig("ada", abs, { x: 900, y: FLOOR, curve: 0.3, expr: "panic", brow: 8, browArch: 0.5, look: 0.6 });
  else if (act === "aim" || act === "shoot") pose = fig("ada", abs, { x: 880, y: FLOOR, curve: 0.2, lean: 6, expr: act === "aim" ? "grimace" : t > 1.4 ? "joy" : "grimace", look: 0.9, hands: rifleArms });
  else if (act === "trap") pose = fig("ada", abs, { x: 1180, y: FLOOR, mode: "kneel", lean: 20, expr: "joy", look: 0.7, hands: [[120, -60], [90, -80]] });
  else if (act === "birds") pose = fig("ada", abs, { x: 960, y: FLOOR, curve: 0.2, lean: -14, headTilt: -30, look: 0.4, expr: "grimace", hands: [[110, -330], [70, -300]] });
  else if (act === "bear") pose = fig("ada", abs, { x: 820, y: FLOOR, mode: "kneel", lean: 8, expr: "panic", look: 0.9, hands: rifleArms });
  else if (act === "platform") pose = t <= 1.0
    ? fig("ada", abs, { x: 1170, y: FLOOR - ease(t, 0, 1.0, 0, 330), mode: "hang", lean: 10, hands: [[40, -140], [80, -150]], expr: "grimace" })
    : fig("ada", abs, { x: 1250, y: FLOOR - 330, curve: 0.2, look: 0.9, expr: "grimace", hands: rifleArms });
  else if (act === "ship") pose = fig("ada", abs, { x: 1250, y: FLOOR - 330, curve: 0.3, expr: "cry", mouth: 0.6, look: 0.9, hands: [[110, -340], [-60, -330]] });
  else pose = fig("ada", abs, { x: 960, y: FLOOR, curve: 0.3, look: 0.5 });
  const showAda = !melt;
  const hands = [worldPoint(pose, skeleton(pose).arms[0].hand), worldPoint(pose, skeleton(pose).arms[1].hand)];
  const rifle = ["aim", "shoot", "bear", "platform", "birds"].includes(act) && !(act === "platform" && t <= 1.0);
  const fade = act === "tracks" ? ease(t, 0.2, 1.2, 1, 0.15) : 1;
  return (
    <>
      <Snow T={T} dusk={dusk} />
      <W depth={0.3}>
        {/* the summer ice break-up: dark water opening in the frozen sea */}
        {melt && new Array(9).fill(0).map((_, i) => {
          const g = ease(t, i * 0.12, i * 0.12 + 1.2, 0, 1);
          const x = -600 + i * 420, y = 560 + (i % 3) * 40;
          return <path key={i} d={`M ${x} ${y} l ${120 * g} ${-30 * g} l ${200 * g} ${20 * g} l ${60 * g} ${60 * g}`} stroke="#2A3A5A" strokeWidth={24 * g} fill="none" strokeLinecap="round" />;
        })}
        {act === "ship" && (
          <g transform={`translate(${ease(t, 0, 1.4, 1500, 1400)} 520)`}>
            <path d={path([[-220, 0], [220, 0], [190, 50], [-190, 50]])} fill="#2A3040" />
            <rect x={-40} y={-260} width={12} height={260} fill="#2A3040" />
            <path d="M -28 -250 L -28 -40 L 140 -60 Z" fill="#E9EEF5" opacity={0.9} />
            <rect x={-150} y={-60} width={110} height={60} fill="#3A4256" />
          </g>
        )}
      </W>
      <W depth={0.6}>
        {/* the ridge with the bear (cold open) */}
        {(act === "tracks" || act === "ridge" || act === "face") && <Bear x={1250 + ease(t, 0, 3, 0, 60)} y={650} s={0.5} T={T} walk />}
      </W>
      <W>
        {/* the camp: two tents, the stores (crates) with the lookout platform on top */}
        <Tent x={500} />
        <Tent x={820} s={0.9} />
        <g>
          {[[1180, FLOOR], [1330, FLOOR], [1255, FLOOR - 110], [1180, FLOOR - 220], [1330, FLOOR - 220]].map(([x, y], i) => <Crate key={i} x={x} y={y} />)}
          <rect x={1080} y={FLOOR - 340} width={350} height={18} fill="#6A5236" />
          {[1090, 1420].map((x) => <rect key={x} x={x - 4} y={FLOOR - 400} width={8} height={70} fill="#6A5236" />)}
        </g>
        {/* footprints in the snow: four sets fade, one remains */}
        {act === "tracks" && [0, 1, 2, 3, 4].map((k) => (
          <g key={k} opacity={k === 4 ? 1 : fade}>
            {new Array(10).fill(0).map((_, i) => <ellipse key={i} cx={200 + i * 110 + (i % 2) * 14} cy={FLOOR + 60 + k * 70 + (i % 2) * 14} rx={18} ry={8} fill="#B8C6D8" />)}
          </g>
        ))}
        {/* the snare and the fox */}
        {act === "trap" && (
          <g transform={`translate(1380 ${FLOOR})`}>
            <path d="M -60 0 Q 0 -40 60 0" stroke="#6A5236" strokeWidth={6} fill="none" />
            <ellipse cx={0} cy={-34} rx={60} ry={30} fill="#F2F2F4" />
            <circle cx={58} cy={-50} r={22} fill="#F2F2F4" />
            <path d="M 50 -70 L 60 -92 L 70 -70 Z" fill="#F2F2F4" />
            <path d="M -60 -34 Q -110 -60 -100 -10" stroke="#F2F2F4" strokeWidth={22} fill="none" strokeLinecap="round" />
            <circle cx={66} cy={-52} r={4} fill="#1A1A1A" />
          </g>
        )}
        {/* target practice: a tin on a crate, knocked off on the second shot */}
        {act === "shoot" && <rect x={1480} y={FLOOR - 150 - (t > 1.25 ? (t - 1.25) * 600 : 0)} width={40} height={50} rx={6} fill="#C0283A" transform={`rotate(${t > 1.25 ? (t - 1.25) * 400 : 0} 1500 ${FLOOR - 120})`} />}
        {act === "shoot" && <Crate x={1500} y={FLOOR} w={120} h={100} />}
        {act === "shoot" && [0.65, 1.25].map((p, i) => t > p && t < p + 0.12 ? <circle key={i} cx={hands[0][0] + 70} cy={hands[0][1] - 10} r={28} fill="#FFE7A8" opacity={0.9} /> : null)}
        {/* birds overhead */}
        {act === "birds" && new Array(6).fill(0).map((_, i) => {
          const x = ((rand(i) * 1600 + t * 260) % 1600) + 200, y = -200 + rand(i + 3) * 300 + Math.sin(T * 3 + i) * 20;
          return <path key={i} d={`M ${x - 30} ${y} q 15 ${-14 - Math.sin(T * 10 + i) * 10} 30 0 q 15 ${-14 - Math.sin(T * 10 + i) * 10} 30 0`} stroke="#2A3040" strokeWidth={6} fill="none" />;
        })}
        {/* the bear between the tents (a silhouette at dusk) */}
        {dusk && <Bear x={ease(t, 0, 1.8, 760, 640) + 0} y={FLOOR} s={0.9} T={T} walk dark />}
        {showAda && <Figure pose={pose} />}
        {showAda && rifle && <line x1={hands[1][0] - 40} y1={hands[1][1] + 20} x2={hands[0][0] + 110} y2={hands[0][1] - 20} stroke="#3A2A20" strokeWidth={10} strokeLinecap="round" />}
        <circle cx={pose.x!} cy={(pose.y ?? FLOOR) - 200} r={320} fill={dusk ? "rgba(200,220,255,0.06)" : "rgba(255,250,235,0.12)"} />
        <Particles t={T} n={50} x0={-600} x1={2600} y0={-1000} y1={FLOOR} kind="snow" size={4} seed={3} o={0.7} wind={30} />
      </W>
      <W depth={1.5} blur={10}><Particles t={T} n={14} x0={-600} x1={2600} y0={-1600} y1={FLOOR + 800} kind="snow" size={14} seed={9} o={0.5} wind={60} /></W>
    </>
  );
};

// ================================================================ THE TENT: Knight's sleeping bag; the wall of boxes
const TentIn: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const boxes = act === "boxes" ? Math.min(6, Math.floor(1 + t * 2.4)) : 0;
  const ada = act === "boxes"
    ? fig("ada", abs, { x: 1240, y: FLOOR, curve: 0.4, lean: 20, expr: "cry", look: -0.8, facing: -1, hands: [[90, -200], [110, -190]] })
    : fig("ada", abs, { x: 720, y: FLOOR, mode: "kneel", lean: 14, expr: "cry", look: 0.8, headTilt: 10, hands: [[90, -110], [60, -90]] });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#14141E" }} /></Fixed>
      <W>
        <path d={`M 160 ${FLOOR} L 960 -260 L 1760 ${FLOOR} Z`} fill="#4A4232" />
        <path d={`M 960 -260 L 960 ${FLOOR}`} stroke="#3A3226" strokeWidth={8} />
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#2A2420" />
        {/* the candle / lamp */}
        <rect x={560} y={FLOOR - 60} width={24} height={60} fill="#F2E6C8" />
        <circle cx={572} cy={FLOOR - 74} r={9 + Math.sin(T * 9) * 2} fill="#FFD27A" />
        <circle cx={572} cy={FLOOR - 74} r={360} fill="rgba(255,200,120,0.14)" />
        {/* the sleeping bag (still) */}
        <path d={`M 900 ${FLOOR - 10} Q 920 ${FLOOR - 110} 1100 ${FLOOR - 100} Q 1300 ${FLOOR - 96} 1360 ${FLOOR - 40} L 1360 ${FLOOR} L 900 ${FLOOR} Z`} fill="#6A5A7A" stroke="#8A7A9A" strokeWidth={4} />
        {/* the wall of boxes, stacked one by one */}
        {new Array(boxes).fill(0).map((_, i) => <Crate key={i} x={940 + (i % 3) * 150} y={FLOOR - Math.floor(i / 3) * 110} w={150} />)}
        <Figure pose={ada} />
        <Particles t={T} n={14} x0={300} x1={1700} y0={-200} y1={FLOOR} kind="dust" size={3} seed={5} o={0.5} />
      </W>
    </>
  );
};

// ================================================================ THE SEA ICE (flashback): three men walk away
const Ice: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const gone = act === "gone";
  const go = (k: number) => ease(t, 0, 3.6, 0, 1) * 520 + k * 90;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #A8B8D0 0%, #E6ECF4 55%)" }} /></Fixed>
      <W depth={0.4}><path d={path([[-2000, 520], [4000, 520], [4000, 2600], [-2000, 2600]])} fill="#D6DEEA" /></W>
      <W>
        <rect x={-2000} y={FLOOR - 200} width={6000} height={1800} fill="#E6ECF4" />
        {[0, 1, 2].map((k) => <path key={k} d={`M 400 ${FLOOR + 80 - k * 30} Q 1000 ${FLOOR - 60 - k * 20} 1700 ${FLOOR - 140 - k * 10}`} stroke="#C3CEDD" strokeWidth={8} strokeDasharray="10 22" fill="none" />)}
        {!gone && [0, 1, 2].map((k) => {
          const p = fig("expedition", abs + k * 30, { x: 900 + go(k), y: FLOOR - 40 - go(k) * 0.12 - k * 20, scale: 0.9 - go(k) * 0.0009, stride: 22, phase: abs / 8 + k, armSwing: 10, lean: 8, facing: 1, seed: 70 + k });
          return <Figure key={k} pose={p} />;
        })}
        {!gone && <g transform={`translate(${800 + go(0)} ${FLOOR - 20 - go(0) * 0.12})`}><rect x={-70} y={-30} width={140} height={30} rx={6} fill="#8A6A44" /></g>}
        <Particles t={T} n={40} x0={-600} x1={2600} y0={-1000} y1={FLOOR + 400} kind="snow" size={4} seed={4} o={0.7} wind={80} />
      </W>
    </>
  );
};

// ================================================================ CLOSE-UPS: the needle, the rifle, the diary
const Close: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const hand = (x: number, y: number, r = 0, sx = 1) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${sx} 1)`}>
      <path d="M -340 80 Q -170 30 0 0" stroke="#CFCFD8" strokeWidth={84} fill="none" strokeLinecap="round" />
      <path d="M -340 80 Q -170 30 0 0" stroke="#F2F3F7" strokeWidth={72} fill="none" strokeLinecap="round" />
      <circle cx={0} cy={0} r={50} fill="#F2F3F7" />
    </g>
  );
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: act === "rifle" ? "#3A4458" : "#3A2E26" }} /></Fixed>
      <W>
        {act === "needle" && (
          <g>
            <rect x={300} y={500} width={1300} height={700} rx={30} fill="#7A4A2E" />
            {new Array(14).fill(0).map((_, i) => <line key={i} x1={420 + i * 80} y1={640} x2={450 + i * 80} y2={660} stroke="#EFE4D0" strokeWidth={6} />)}
            <path d={`M 760 640 Q ${960 + Math.sin(T * 3) * 60} ${400} 1100 ${300 + Math.sin(T * 6) * 20}`} stroke="#EFE4D0" strokeWidth={4} fill="none" />
            <line x1={1060} y1={340 + Math.sin(T * 6) * 20} x2={1180} y2={220 + Math.sin(T * 6) * 20} stroke="#C9CED8" strokeWidth={8} strokeLinecap="round" />
            {hand(1180, 230 + Math.sin(T * 6) * 20, -30)}
          </g>
        )}
        {act === "rifle" && (
          <g transform={`rotate(${Math.sin(T * 7) * 2} 960 600)`}>
            <path d="M 360 700 L 1200 520 L 1220 560 L 1500 500 L 1520 540 L 1240 610 L 1260 660 L 420 820 Z" fill="#5A3A28" stroke="#8A6A4A" strokeWidth={5} />
            <rect x={1180} y={490} width={520} height={30} rx={8} fill="#3A3A44" transform="rotate(-12 1180 490)" />
            {hand(820, 700, -10)}
            {hand(1250, 560, 160, 1)}
          </g>
        )}
        {act === "diary" && (
          <g>
            <rect x={460} y={440} width={1000} height={680} rx={14} fill="#F4EEDD" stroke="#C9B48A" strokeWidth={6} />
            <line x1={960} y1={440} x2={960} y2={1120} stroke="#C9B48A" strokeWidth={6} />
            {new Array(9).fill(0).map((_, i) => <line key={i} x1={500} y1={520 + i * 64} x2={920} y2={520 + i * 64} stroke="#BFD0E6" strokeWidth={3} />)}
            {new Array(Math.min(8, Math.floor(t * 4))).fill(0).map((_, i) => <path key={i} d={`M 1000 ${520 + i * 64} q 40 -16 80 0 t 80 0 t 80 0 t ${60 + rand(i) * 80} 0`} stroke="#3A3040" strokeWidth={4} fill="none" />)}
            <text x={700} y={500} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={34} fill="#5A4A3A">{["JUNE 24", "JULY 3", "JULY 19", "AUG 2"][Math.min(3, Math.floor(t * 1.6))]}</text>
            <g transform={`translate(${1000 + (t * 320) % 340} ${520 + Math.min(7, Math.floor(t * 4)) * 64})`}>
              <line x1={0} y1={0} x2={120} y2={-200} stroke="#E5B83A" strokeWidth={16} strokeLinecap="round" />
              {hand(150, -220, -50, 1)}
            </g>
          </g>
        )}
        <Particles t={T} n={16} x0={0} x1={2000} y0={0} y1={1400} kind="dust" size={3} seed={6} o={0.4} />
      </W>
    </>
  );
};

// ================================================================ HOME: Ada, then mother and son together
const Home: React.FC<SetProps> = ({ act, abs }) => {
  const T = abs / 60;
  const hug = act === "hug";
  const ada = fig("ada", abs, { x: hug ? 960 : 900, y: FLOOR, curve: 0.4, lean: hug ? 16 : 4, expr: hug ? "cry" : act === "son" ? "joy" : undefined, mouth: 0.5, look: 0.6,
    hands: hug ? [[130, -180], [150, -200]] : [[60, -150], [90, -140]] });
  const son = fig("bennett", abs + 30, { x: hug ? 1100 : 1140, y: FLOOR, scale: 0.62, facing: -1, curve: 0.3, expr: "joy", mouth: 0.6, look: 0.8, hands: hug ? [[-80, -200], [-60, -220]] : undefined });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#3A2E3E" }} /></Fixed>
      <W>
        <rect x={-1000} y={-1100} width={3900} height={FLOOR + 1100} fill="#6A5450" />
        <rect x={1250} y={-60} width={380} height={460} fill="#FFE7B8" opacity={0.55} />
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#4A3A3A" />
        <circle cx={980} cy={FLOOR - 220} r={440} fill="rgba(255,214,150,0.18)" />
        <Figure pose={ada} />
        {act !== "portrait" && <Figure pose={son} />}
        <Particles t={T} n={24} x0={300} x1={1700} y0={-300} y1={FLOOR} kind="dust" size={5} seed={11} o={0.8} />
      </W>
      <W depth={1.4} blur={8}><rect x={1720} y={-1200} width={260} height={3000} fill="#2A2232" /></W>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = { island: Island, tent: TentIn, ice: Ice, close: Close, home: Home };
void snap;
