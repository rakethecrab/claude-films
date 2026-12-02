import React from "react";
import { AbsoluteFill } from "remotion";
import { Figure, Pose, skeleton, worldPoint } from "../../shared/v2/Figure";
import { rand } from "../../shared/wobble";
import { ease, fig, Fixed, Particles, path, SetProps, snap, W } from "../../shared/v4/kit";
import type { SetId } from "./timeline";

// THE CELL (full-screen v4 + trial rules). Ludger Sylbaris: dark skin and a bright red shirt in every shot. His burns
// are kept off-screen. World: the phone sees x cam±540/z, y cam±960/z; floor 840.
const FLOOR = 840;
const WIN = { x: 1060, y: 420, w: 230, h: 220 };

const Stones: React.FC<{ x0: number; x1: number; y0: number; y1: number; c: string; c2: string }> = ({ x0, x1, y0, y1, c, c2 }) => (
  <g>
    <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={c} />
    {new Array(Math.ceil((y1 - y0) / 90)).fill(0).map((_, r) => new Array(Math.ceil((x1 - x0) / 160) + 1).fill(0).map((__, k) => (
      <rect key={`${r}-${k}`} x={x0 + k * 160 - (r % 2) * 80 + 4} y={y0 + r * 90 + 4} width={152} height={82} rx={10} fill={(r + k) % 3 ? c : c2} stroke="rgba(0,0,0,0.25)" strokeWidth={4} />
    )))}
  </g>
);
const Volcano: React.FC<{ T: number; blast: number; s?: number }> = ({ T, blast, s = 1 }) => (
  <g transform={`scale(${s})`}>
    {/* Mount Pelée: a steep cone, smoking; `blast` 0..1 = the top blowing open */}
    <path d={path([[-900, 900], [-200, -260], [-60, -330], [80, -320], [240, -230], [1000, 900]])} fill="#5A4A4A" />
    <path d={path([[80, -320], [240, -230], [1000, 900], [400, 900]])} fill="#4A3C3E" />
    {new Array(8).fill(0).map((_, i) => {
      const u = (T * 0.15 + i / 8) % 1;
      return <circle key={i} cx={Math.sin(i * 2 + T * 0.4) * 60 + u * 120} cy={-360 - u * 520} r={60 + u * 140} fill="#8A7E80" opacity={0.6 * (1 - u)} />;
    })}
    {blast > 0 && (
      <g>
        <circle cx={0} cy={-340} r={80 + blast * 900} fill={`rgba(255,140,60,${0.5 * (1 - blast * 0.6)})`} />
        {new Array(14).fill(0).map((_, i) => {
          const a = -Math.PI / 2 + (i - 6.5) * 0.18;
          const d = blast * (500 + rand(i) * 700);
          return <circle key={i} cx={Math.cos(a) * d} cy={-340 + Math.sin(a) * d} r={120 + blast * 260 * rand(i + 3)} fill={i % 3 ? "#6A5A58" : "#C8602E"} opacity={0.9} />;
        })}
      </g>
    )}
  </g>
);

// ================================================================ THE CELL
const Cell: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const heat = act === "heat" ? ease(t, 0.1, 0.6, 0, 1) : act === "hold" ? 1 : act === "silence" ? ease(t, 0, 1.0, 0.8, 0) : 0;
  const door = act === "door" ? ease(t, 0.1, 1.0, 0, 1) : 0;
  const shake = (a: number) => Math.sin(T * 34) * a;
  let p: Partial<Pose>;
  if (act === "bars") p = fig("sylbaris", abs, { x: 900, y: FLOOR, curve: 0.3, lean: 10, expr: "panic", mouth: 0.4, mouthOpen: 0.6, look: 0.1, brow: 8, browArch: 0.4,
    hands: [[-60 + shake(10), -330], [120 + shake(10), -320]] });
  else if (act === "slam") p = fig("sylbaris", abs, { x: 900, y: FLOOR, curve: 0.3, lean: 6, expr: "shock", look: -0.6, hands: [[-60, -330], [120, -320]] });
  else if (act === "sweat") p = fig("sylbaris", abs, { x: 900, y: FLOOR, curve: 0.3, expr: "panic", look: 0.8, headTilt: -10, hands: [[40, -160], [60, -150]] });
  else if (act === "wall") p = fig("sylbaris", abs, { x: 760, y: FLOOR, curve: 0.3, facing: 1, lean: 8, expr: "grimace", look: 0.7, hands: [[200, -260], [60, -150]] });
  else if (act === "heat" || act === "hold") p = fig("sylbaris", abs, { x: 640, y: FLOOR, mode: "kneel", facing: 1, lean: 24, expr: "pain", look: 0.4, headTilt: 12, hands: [[70, -230], [90, -220]] });
  else if (act === "silence") p = fig("sylbaris", abs, { x: 640, y: FLOOR, mode: "kneel", facing: 1, lean: 20, expr: t > 1.0 ? "shock" : "pain", eyeOpen: t > 1.0 ? 0.7 : 0.2, look: 0.6, headTilt: 6, hands: [[70, -230], [90, -220]] });
  else p = fig("sylbaris", abs, { x: 900, y: FLOOR, curve: 0.3, lean: -4, expr: door > 0.5 ? "cry" : "shock", eyeOpen: 0.45, brow: 7, look: 0.9, headTilt: -8, hands: [[110, -300], [60, -170]] });
  const head = worldPoint(p, skeleton(p).head);
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#1A1416" }} /></Fixed>
      <W depth={0.3}>
        {/* the view through the small window: the orange morning sky and the smoking mountain */}
        <rect x={900} y={-400} width={700} height={900} fill={heat > 0.3 ? "#FF7A2A" : "#F2A86A"} />
        <g transform={`translate(1060 690) scale(0.5)`}><Volcano T={T} blast={0} /></g>
      </W>
      <W>
        {/* the stone cell: back wall with the window, the floor */}
        <path d={`M -1000 -1200 L 2900 -1200 L 2900 ${FLOOR} L -1000 ${FLOOR} Z M ${WIN.x - WIN.w / 2} ${WIN.y - WIN.h / 2} L ${WIN.x + WIN.w / 2} ${WIN.y - WIN.h / 2} L ${WIN.x + WIN.w / 2} ${WIN.y + WIN.h / 2} L ${WIN.x - WIN.w / 2} ${WIN.y + WIN.h / 2} Z`}
          fill="#6A6260" fillRule="evenodd" />
        <g clipPath="url(#cellwall)">
          <defs><clipPath id="cellwall"><path d={`M -1000 -1200 L 2900 -1200 L 2900 ${FLOOR} L -1000 ${FLOOR} Z M ${WIN.x - WIN.w / 2} ${WIN.y - WIN.h / 2} L ${WIN.x - WIN.w / 2} ${WIN.y + WIN.h / 2} L ${WIN.x + WIN.w / 2} ${WIN.y + WIN.h / 2} L ${WIN.x + WIN.w / 2} ${WIN.y - WIN.h / 2} Z`} clipRule="evenodd" /></clipPath></defs>
          <Stones x0={-1000} x1={2900} y0={-1200} y1={FLOOR} c="#6A6260" c2="#5A5250" />
        </g>
        {[0, 1, 2].map((k) => <rect key={k} x={WIN.x - WIN.w / 2 + 50 + k * 60} y={WIN.y - WIN.h / 2} width={12} height={WIN.h} fill="#2A2224" />)}
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#3A3230" />
        {/* the light (and later the heat) through the opening */}
        <path d={`M ${WIN.x - WIN.w / 2} ${WIN.y - WIN.h / 2} L ${WIN.x + WIN.w / 2} ${WIN.y + WIN.h / 2} L ${400} ${FLOOR + 200} L ${-200} ${FLOOR + 200} Z`} fill={heat > 0 ? `rgba(255,120,40,${0.2 + heat * 0.5})` : "rgba(255,230,190,0.12)"} />
        {heat > 0 && <rect x={-1000} y={-1200} width={3900} height={3600} fill={`rgba(255,100,30,${heat * 0.25})`} />}
        {/* the door: open at the end, letting the sunlight in */}
        {act === "door" && <rect x={300} y={-200} width={360 * (0.2 + door * 0.8)} height={1040} fill="#FFF2D0" opacity={0.95} />}
        {act === "door" && <path d={`M ${300 + 360 * (0.2 + door * 0.8)} -200 L 1500 ${FLOOR + 300} L 300 ${FLOOR + 300} L 300 -200 Z`} fill="rgba(255,240,200,0.25)" />}
        <Figure pose={p} />
        {(act === "heat" || act === "hold") && <path d={`M ${head[0] - 30} ${head[1] + 14} Q ${head[0] + 10} ${head[1] + 40} ${head[0] + 40} ${head[1] + 14} L ${head[0] + 30} ${head[1] + 50} L ${head[0] - 24} ${head[1] + 50} Z`} fill="#E0222E" />}
        {act === "sweat" && [0, 1].map((k) => <ellipse key={k} cx={head[0] - 14 + k * 30} cy={head[1] - 18 + ((T * 30 + k * 10) % 30)} rx={4} ry={7} fill="#CFE8FF" />)}
        {act === "silence" && <Particles t={T} n={40} x0={WIN.x - 400} x1={WIN.x + 100} y0={WIN.y} y1={FLOOR} kind="dust" size={5} seed={3} o={0.9} />}
        <Particles t={T} n={act === "heat" || act === "hold" ? 50 : 16} x0={0} x1={1900} y0={-400} y1={FLOOR} kind={act === "heat" || act === "hold" ? "ember" : "dust"} size={4} seed={5} o={0.7} />
      </W>
      {/* the door grate in front of him (the opening shots) and the heavy door slamming shut */}
      {(act === "bars" || act === "slam" || act === "sweat") && (
        <W depth={1.0}>
          <g transform={`translate(${act === "bars" ? shake(6) : 0} 0)`}>
            {[600, 840, 1080, 1320].map((x) => <rect key={x} x={x - 12} y={-1400} width={24} height={3200} rx={10} fill="#2A2226" stroke="rgba(255,255,255,0.15)" strokeWidth={3} />)}
            <rect x={400} y={60} width={1000} height={24} fill="#2A2226" />
          </g>
          {act === "slam" && <rect x={-1400 + snap(t, 0.05, 0, 1, 0.12) * 1120} y={-1400} width={1100} height={3200} fill="#3A2A22" stroke="#1A1210" strokeWidth={10} />}
        </W>
      )}
      <W depth={1.5} blur={10}><rect x={-900} y={-1400} width={360} height={3400} fill="#2A2224" /></W>
    </>
  );
};

// ================================================================ OUTSIDE: Saint-Pierre under the mountain; the blast; the cloud
const Outside: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const blast = act === "blast" ? ease(t, 0.15, 1.2, 0, 1) : act === "cloud" ? 1 : 0;
  const front = act === "cloud" ? ease(t, 0, 2.4, -200, 1500) : -2000;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: act === "calm" ? "linear-gradient(180deg, #F2A86A 0%, #FFE2B0 70%)" : "linear-gradient(180deg, #3A1A14 0%, #C8602E 70%)" }} /></Fixed>
      <W depth={0.5}><g transform="translate(700 700)"><Volcano T={T} blast={blast} s={1.3} /></g></W>
      <W>
        {/* the city's rooftops and the harbour */}
        <rect x={-1500} y={1100} width={4800} height={2000} fill="#2E5A7A" />
        {new Array(26).fill(0).map((_, i) => {
          const x = 200 + i * 70 + (i % 3) * 10, h = 60 + rand(i) * 50;
          return <g key={i}><rect x={x} y={1080 - h} width={60} height={h} fill={["#E9D8B8", "#D8C0A0", "#F2E6D0"][i % 3]} /><path d={path([[x - 6, 1080 - h], [x + 30, 1080 - h - 34], [x + 66, 1080 - h]])} fill="#B8503A" /></g>;
        })}
        {/* the pyroclastic cloud racing downhill over the roofs */}
        {act === "cloud" && (
          <g>
            <path d={`M -1500 -400 L ${front} -400 Q ${front + 260} 300 ${front} 1150 L -1500 1150 Z`} fill="#6A5A58" opacity={0.95} />
            {new Array(14).fill(0).map((_, i) => <circle key={i} cx={front - 40 + rand(i) * 120} cy={-300 + i * 100} r={120 + rand(i + 2) * 80} fill={i % 3 ? "#7A6A66" : "#D86A2E"} />)}
          </g>
        )}
        <Particles t={T} n={act === "calm" ? 10 : 60} x0={-400} x1={2400} y0={-1200} y1={1100} kind={act === "calm" ? "dust" : "ash"} size={6} seed={6} o={0.8} wind={act === "cloud" ? 300 : 20} />
      </W>
    </>
  );
};

// ================================================================ THE RUINS: day 4, two rescuers; his red sleeve waving through the opening
const Ruins: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const r1 = fig("rescuer2", abs, { x: 700, y: FLOOR, curve: 0.3, facing: 1, look: t > 0.6 ? 0.9 : -0.4, expr: t > 0.6 ? "shock" : undefined, headTilt: t > 0.6 ? -6 : 0, seed: 141 });
  const r2 = fig("rescuer2", abs + 40, { x: 520, y: FLOOR, curve: 0.3, facing: 1, look: t > 0.8 ? 0.9 : 0.2, expr: t > 0.8 ? "shock" : undefined, seed: 143,
    hands: t > 0.9 ? [[150, -300], [40, -170]] : undefined });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #6A6A72 0%, #B8B0A8 70%)" }} /></Fixed>
      <W depth={0.5}>
        {[-200, 300, 800, 1400, 1900].map((x, i) => <path key={i} d={path([[x - 160, FLOOR], [x - 120, FLOOR - 200 - (i % 2) * 80], [x - 20, FLOOR - 140], [x + 60, FLOOR - 260], [x + 160, FLOOR]])} fill="#5A5658" />)}
      </W>
      <W>
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#6A6460" />
        {/* the prison wall with the small opening */}
        <Stones x0={1150} x1={1800} y0={200} y1={FLOOR} c="#7A7270" c2="#6A6260" />
        <rect x={1250} y={480} width={110} height={90} fill="#141012" />
        {act === "arm" && (
          // his red-sleeved arm waving through the opening
          <g transform={`rotate(${Math.sin(T * 6) * 18} 1305 525)`}>
            <path d="M 1305 525 L 1200 360" stroke="#E0222E" strokeWidth={40} strokeLinecap="round" />
            <path d="M 1200 360 L 1160 280" stroke="#7A4E34" strokeWidth={28} strokeLinecap="round" />
            <circle cx={1155} cy={272} r={22} fill="#7A4E34" />
          </g>
        )}
        {[[200, 50], [900, 70], [1050, 40]].map(([x, h], i) => <path key={i} d={path([[x - 90, FLOOR], [x - 40, FLOOR - h], [x + 50, FLOOR - h * 0.6], [x + 90, FLOOR]])} fill="#5A5452" />)}
        <Figure pose={r2} />
        <Figure pose={r1} />
        <Particles t={T} n={40} x0={-400} x1={2400} y0={-800} y1={FLOOR} kind="ash" size={5} seed={7} o={0.7} wind={20} />
      </W>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = { cell: Cell, outside: Outside, ruins: Ruins };
