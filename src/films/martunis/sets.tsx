import React from "react";
import { AbsoluteFill } from "remotion";
import { Figure, Pose, skeleton, worldPoint } from "../../shared/v2/Figure";
import { rand } from "../../shared/wobble";
import { ease, fig, Fixed, Particles, path, SetProps, snap, W } from "../../shared/v4/kit";
import type { SetId } from "./timeline";

// 21 DAYS (full-screen v4 + trial rules). Martunis: a small boy (scale 0.72) in a red-and-green Portugal shirt in every
// shot. The tsunami is shown as a wall of water and a surface ride, never as harm. The footballer is a generic figure
// (no likeness, no name or number). World: the phone sees x cam±540/z, y cam±960/z.
const WATER = 760;      // the swamp's surface
const BED = 840;        // where his feet stand under the water (waist-deep)
const FLOOR = 840;      // dry ground (street, stadium)
const S = 0.72;

const Swampy: React.FC<{ T: number; warm?: boolean }> = ({ T, warm }) => (
  <>
    <Fixed><AbsoluteFill style={{ background: warm ? "linear-gradient(180deg, #F2C88A 0%, #CFE0C8 60%)" : "linear-gradient(180deg, #8A9AA8 0%, #C9D2D0 60%)" }} /></Fixed>
    <W depth={0.35}>
      {/* flooded palms and broken roofs far off */}
      {[-500, 0, 500, 1300, 1800, 2300].map((x, i) => (
        <g key={i}>
          <path d={`M ${x} ${WATER} Q ${x + 30} ${WATER - 300} ${x + 10} ${WATER - 560}`} stroke="#4A5A3E" strokeWidth={20} fill="none" />
          {[-60, -20, 20, 60].map((a) => <path key={a} d={`M ${x + 10} ${WATER - 560} q ${a * 2} -40 ${a * 4} ${60 + Math.abs(a)}`} stroke="#5A7A4A" strokeWidth={12} fill="none" />)}
        </g>
      ))}
      {[200, 900, 1600].map((x, i) => <path key={i} d={path([[x - 120, WATER], [x - 100, WATER - 80], [x, WATER - 140], [x + 90, WATER - 60], [x + 120, WATER]])} fill="#8A5A44" opacity={0.8} />)}
    </W>
    <W depth={0.6}><rect x={-2000} y={WATER - 10} width={6000} height={3000} fill="#7A7A5A" />{void T}</W>
  </>
);
const Water: React.FC<{ T: number; y?: number; c?: string }> = ({ T, y = WATER, c = "rgba(110,104,72,0.88)" }) => {
  const pts: string[] = [];
  for (let x = -2000; x <= 4000; x += 80) pts.push(`${x} ${(y + Math.sin(x / 120 + T * 1.6) * 8 + Math.sin(x / 47 - T * 2.2) * 3).toFixed(1)}`);
  return <path d={`M -2000 ${y + 3000} L ${pts.join(" L ")} L 4000 ${y + 3000} Z`} fill={c} />;
};

// ================================================================ THE SWAMP (the opening, the days, the rescue)
const Swamp: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const warm = ["lookup", "spot", "dad", "hug"].includes(act);
  let boy: Partial<Pose>;
  if (act === "wade" || act === "wide") boy = fig("martunis", abs, { x: 960 + (act === "wade" ? t * 20 : 0), y: BED, scale: S, stride: 14, phase: abs / 10, lean: 16, curve: 0.3,
    expr: "panic", mouth: -0.3, eyeOpen: 1, brow: 8, browArch: 0.4, look: 0.5, hands: [[90, -150], [60, -140]] });
  else if (act === "days") boy = fig("martunis", abs, { x: 960, y: BED - 40, scale: S, mode: "kneel", lean: 20, expr: "pain", eyeOpen: 0.6, look: 0.2, headTilt: 10 });
  else if (act === "lookup") boy = fig("martunis", abs, { x: 960, y: BED - 40, scale: S, mode: "kneel", lean: 4, expr: "shock", look: 0.9, headTilt: -12 });
  else if (act === "hug") boy = fig("martunis", abs, { x: 980, y: BED - 20, scale: S, curve: 0.3, lean: 10, expr: "cry", mouth: 0.6, look: 0.9, hands: [[110, -170], [130, -190]] });
  else boy = fig("martunis", abs, { x: 960, y: BED - 40, scale: S, mode: "kneel", lean: 6, expr: act === "dad" ? "cry" : "shock", mouth: act === "dad" ? 0.6 : 0, look: 0.9, headTilt: -6 });
  const man = fig("dad", abs + 30, act === "spot" ? { x: 1420, y: FLOOR - 60, facing: -1, curve: 0.3, expr: "shock", look: 0.8, hands: [[-170, -300], [40, -170]], seed: 151 }
    : act === "dad" ? { x: 1500 - ease(t, 0, 1.4, 0, 360), y: BED - 20, facing: -1, stride: 26, phase: abs / 5, armSwing: 20, lean: 16, expr: "cry", mouth: 0.6, look: 0.8, seed: 153 }
    : { x: 1110, y: BED - 20, facing: -1, curve: 0.3, lean: 16, expr: "cry", mouth: 0.5, look: 0.8, hands: [[-130, -190], [-110, -210]], seed: 153 });
  const showMan = act === "spot" || act === "dad" || act === "hug";
  return (
    <>
      <Swampy T={T} warm={warm} />
      <W>
        {/* the edge of the swamp (dry ground on the right), floating debris */}
        <path d={path([[1250, FLOOR - 60], [1600, FLOOR - 90], [2600, FLOOR - 70], [2600, 3000], [1250, 3000]])} fill="#8A7A52" />
        {[[500, 0], [1150, 1], [300, 2]].map(([x, k]) => <rect key={k} x={x - 70 + Math.sin(T + k) * 10} y={WATER - 10 + Math.sin(T * 1.4 + k) * 4} width={140} height={20} rx={4} fill="#6A5A44" transform={`rotate(${k * 12 - 8} ${x} ${WATER})`} />)}
        {showMan && <Figure pose={man} />}
        <Figure pose={boy} />
        <Water T={T} />
        {/* ripples around him */}
        <ellipse cx={(boy.x ?? 960)} cy={WATER + 4} rx={90 + Math.sin(T * 3) * 8} ry={10} fill="none" stroke="#E9E2C8" strokeWidth={3} opacity={0.6} />
        {act === "days" && <Particles t={T} n={40} x0={600} x1={1400} y0={300} y1={WATER} kind="dust" size={3} seed={4} o={0.8} />}
        <Particles t={T} n={20} x0={-400} x1={2400} y0={-600} y1={WATER} kind="dust" size={4} seed={2} o={0.5} />
      </W>
      <W depth={1.5} blur={10}><path d={`M -600 ${WATER + 300} Q -100 ${WATER - 600} 100 -800`} stroke="#3A4A2E" strokeWidth={60} fill="none" /></W>
    </>
  );
};

// ================================================================ THE STREET (warm flashback): the ball; the sea comes
const Street: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const sea = act === "sea";
  const freeze = sea && t > 0.3;
  const boy = fig("martunis", abs, { x: 920, y: FLOOR, scale: S, curve: 0.3, stride: freeze ? 0 : 20, phase: abs / 6, armSwing: freeze ? 0 : 14, lean: freeze ? -4 : 10,
    facing: freeze ? -1 : 1, expr: freeze ? "shock" : "joy", mouth: 0.6, look: freeze ? 0.9 : 0.4, headTilt: freeze ? -12 : 0 });
  const kids = [0, 1].map((k) => fig("kid", abs + 20 * (k + 1), { x: 1180 + k * 160, y: FLOOR, scale: 0.68, facing: freeze ? -1 : -1, curve: 0.3, stride: freeze ? 0 : 18, phase: abs / 6 + k,
    expr: freeze ? "shock" : "joy", mouth: 0.6, look: freeze ? 0.9 : 0.3, headTilt: freeze ? -12 : 0, seed: 161 + k }));
  const foot = worldPoint(boy, skeleton(boy).legs[1].foot);
  const wall = sea ? ease(t, 0.4, 1.4, 0, 1) : 0;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: sea ? "linear-gradient(180deg, #4A5A6A 0%, #B8C0B0 60%)" : "linear-gradient(180deg, #7AB8E8 0%, #FFE7B8 60%)" }} /></Fixed>
      <W depth={0.4}>
        {/* the wall of dark water rising behind the houses */}
        {wall > 0 && <path d={`M -1500 ${700 - wall * 900} Q 400 ${600 - wall * 1100} 2000 ${700 - wall * 900} L 3400 ${700 - wall * 900} L 3400 900 L -1500 900 Z`} fill="#1E3A4A" />}
        {wall > 0 && <path d={`M -1500 ${700 - wall * 900} Q 400 ${600 - wall * 1100} 2000 ${700 - wall * 900}`} stroke="#DFF2F8" strokeWidth={24} fill="none" opacity={0.8} />}
      </W>
      <W depth={0.65}>
        {[-200, 250, 700, 1200, 1700, 2200].map((x, i) => (
          <g key={i}>
            <rect x={x - 150} y={FLOOR - 260} width={300} height={260} fill={["#F2E6D0", "#E9D8B8", "#D8E6E0"][i % 3]} />
            <path d={path([[x - 180, FLOOR - 250], [x, FLOOR - 380], [x + 180, FLOOR - 250]])} fill="#B8503A" />
            <rect x={x - 40} y={FLOOR - 140} width={80} height={140} fill="#6A4A3A" />
          </g>
        ))}
      </W>
      <W>
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#C9B48A" />
        {kids.map((k, i) => <Figure key={i} pose={k} />)}
        <Figure pose={boy} />
        {/* the ball */}
        {!freeze && <circle cx={foot[0] + 40 + Math.abs(Math.sin(T * 4)) * 30} cy={foot[1] - 20 - Math.abs(Math.sin(T * 4)) * 60} r={22} fill="#F4F6FA" stroke="#2A2A30" strokeWidth={4} />}
        {freeze && <circle cx={foot[0] + 60} cy={FLOOR - 22} r={22} fill="#F4F6FA" stroke="#2A2A30" strokeWidth={4} />}
        <Particles t={T} n={20} x0={0} x1={2000} y0={-400} y1={FLOOR} kind="dust" size={4} seed={5} o={0.7} />
      </W>
    </>
  );
};

// ================================================================ THE WAVE: carried along on the surface with debris
const Wave: React.FC<SetProps> = ({ t, abs }) => {
  const T = abs / 60;
  const x = 900 + ease(t, 0, 2.2, 0, 400);
  const boy = fig("martunis", abs, { x, y: WATER - 40, scale: S, mode: "kneel", lean: -10, rotate: Math.sin(T * 3) * 12, expr: "panic", look: 0.6, hands: [[110, -110], [60, -90]] });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #5A6878 0%, #A8B0A8 60%)" }} /></Fixed>
      <W depth={0.5}>
        {new Array(8).fill(0).map((_, i) => {
          const tx = ((i * 420 - T * 300) % 3400 + 3400) % 3400 - 800;
          return <g key={i}><path d={`M ${tx} ${WATER} Q ${tx + 30} ${WATER - 300} ${tx + 10} ${WATER - 520}`} stroke="#3A4A2E" strokeWidth={18} fill="none" />
            {[-50, 0, 50].map((a) => <path key={a} d={`M ${tx + 10} ${WATER - 520} q ${a * 2} -40 ${a * 4} ${60 + Math.abs(a)}`} stroke="#4A6A3A" strokeWidth={10} fill="none" />)}</g>;
        })}
      </W>
      <W>
        {/* a door he floats on, debris around */}
        <rect x={x - 130} y={WATER - 18 + Math.sin(T * 2) * 6} width={260} height={30} rx={4} fill="#8A6A44" transform={`rotate(${Math.sin(T * 3) * 6} ${x} ${WATER})`} />
        <Figure pose={boy} />
        {new Array(8).fill(0).map((_, i) => <rect key={i} x={((rand(i) * 2400 + T * 260) % 2400) - 200} y={WATER - 6 + Math.sin(T * 2 + i) * 6} width={60 + rand(i + 3) * 80} height={14} rx={4} fill={["#6A5A44", "#8A7A62", "#5A4A3A"][i % 3]} />)}
        <Water T={T * 1.6} y={WATER + 6} c="rgba(70,84,80,0.9)" />
        <Particles t={T} n={50} x0={-400} x1={2400} y0={WATER - 200} y1={WATER + 600} kind="streak" size={6} seed={6} o={0.6} />
      </W>
    </>
  );
};

// ================================================================ MONTHS LATER: the footballer kneels to his height
const Stadium: React.FC<SetProps> = ({ act, abs }) => {
  const T = abs / 60;
  const boy = fig("martunis", abs, { x: 880, y: FLOOR, scale: S, curve: 0.4, expr: "joy", mouth: 0.7, look: 0.9, hands: act === "meet" ? [[110, -210], [60, -170]] : [[60, -170], [80, -160]] });
  const star = fig("footballer", abs + 30, { x: 1120, y: FLOOR, mode: "kneel", facing: -1, lean: 10, expr: "joy", mouth: 0.6, look: 0.9, hands: [[-110, -170], [-60, -150]], seed: 171 });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #2A3A6A 0%, #FFE2A8 70%)" }} /></Fixed>
      <W depth={0.4}>
        {/* stadium lights and stands */}
        {[300, 1600].map((x) => <g key={x}><rect x={x - 10} y={-300} width={20} height={700} fill="#3A3A48" /><rect x={x - 100} y={-360} width={200} height={70} rx={10} fill="#FFF6D8" style={{ filter: "drop-shadow(0 0 40px rgba(255,250,220,1))" }} /></g>)}
        <path d={path([[-1600, 600], [3400, 600], [3400, 900], [-1600, 900]])} fill="#4A4A6A" />
        {new Array(120).fill(0).map((_, i) => <circle key={i} cx={-1400 + (i % 40) * 120} cy={640 + Math.floor(i / 40) * 70} r={18} fill={["#D8202E", "#1E7A3E", "#F4F6FA"][i % 3]} opacity={0.6} />)}
      </W>
      <W>
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#3E8A46" />
        <line x1={-1000} y1={FLOOR + 160} x2={2900} y2={FLOOR + 160} stroke="#F4F6FA" strokeWidth={8} opacity={0.7} />
        <circle cx={960} cy={FLOOR - 200} r={420} fill="rgba(255,240,200,0.18)" />
        <Figure pose={star} />
        <Figure pose={boy} />
        <Particles t={T} n={40} x0={0} x1={2000} y0={-600} y1={FLOOR} kind="dust" size={5} seed={8} o={0.9} />
      </W>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = { swamp: Swamp, street: Street, wave: Wave, stadium: Stadium };
void snap;
