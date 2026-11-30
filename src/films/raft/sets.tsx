import React from "react";
import { AbsoluteFill } from "remotion";
import { Figure, Pose, skeleton, worldPoint } from "../../shared/v2/Figure";
import { rand } from "../../shared/wobble";
import { ease, fig, Fixed, Particles, path, SetProps, snap, W } from "../../shared/v4/kit";
import type { SetId } from "./timeline";

// THE RAFT (full-screen v4). Poon Lim = a teal steward's cap (a real person: his own look, not the mascot).
// The sinking is shown as light, fire and a tilting hull; the shark is a dark shape, never gore.
// World: the phone sees x cam±540/z, y cam±960/z. The sea surface is at y 760; the raft spans x 760..1160.
const SEA = 760;
type P2 = [number, number];

const skyFor = (act: string) => ({
  open: ["#7AB0D8", "#F2D8A8"], late: ["#7AB0D8", "#F2D8A8"], climb: ["#0E1428", "#2A2A48"], empty: ["#0E1428", "#2A2A48"], rain: ["#2A3040", "#5A6478"],
  ship: ["#6A9AC8", "#CFE0EC"], away: ["#6A9AC8", "#CFE0EC"], drink: ["#6A9AC8", "#E9E2C8"], shark: ["#5A8AB8", "#CFE0EC"], fight: ["#5A8AB8", "#CFE0EC"],
  blood: ["#5A8AB8", "#CFE0EC"], boat: ["#7AB0D8", "#F2D8A8"], near: ["#7AB0D8", "#F2D8A8"], pull: ["#7AB0D8", "#F2D8A8"], saved: ["#8AB8E0", "#FFE7C0"], end: ["#8AB8E0", "#FFE7C0"],
} as Record<string, [string, string]>)[act] ?? ["#6A9AC8", "#CFE0EC"];

const Waves: React.FC<{ t: number; y: number; c: string; amp?: number; x0?: number; x1?: number }> = ({ t, y, c, amp = 1, x0 = -3000, x1 = 5000 }) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 80) pts.push(`${x} ${(y + (Math.sin(x / 150 + t * 1.8) * 18 + Math.sin(x / 63 - t * 2.6) * 7) * amp).toFixed(1)}`);
  return <path d={`M ${x0} ${y + 3000} L ${pts.join(" L ")} L ${x1} ${y + 3000} Z`} fill={c} />;
};
/** the raft: an 8 ft square of planks on two floats, seen from the side, bobbing */
const Raft: React.FC<{ x?: number; bob: number; tilt: number; tally?: number }> = ({ x = 960, bob, tilt, tally = 0 }) => (
  <g transform={`translate(0 ${bob}) rotate(${tilt} ${x} ${SEA})`}>
    <rect x={x - 220} y={SEA - 20} width={440} height={36} rx={6} fill="#9A7A52" stroke="#C9A878" strokeWidth={4} />
    {[0, 1, 2, 3, 4].map((k) => <line key={k} x1={x - 220 + k * 88} y1={SEA - 20} x2={x - 220 + k * 88} y2={SEA + 16} stroke="#6A5236" strokeWidth={4} />)}
    <rect x={x - 200} y={SEA + 14} width={120} height={34} rx={14} fill="#7A6A5A" />
    <rect x={x + 80} y={SEA + 14} width={120} height={34} rx={14} fill="#7A6A5A" />
    {tally > 0 && new Array(Math.min(40, Math.round(tally))).fill(0).map((_, i) => <line key={i} x1={x - 200 + (i % 40) * 10} y1={SEA - 14} x2={x - 196 + (i % 40) * 10} y2={SEA + 8} stroke="#4A3626" strokeWidth={3} />)}
  </g>
);

// ================================================================ THE SEA: the raft on endless water (most of the film)
const Sea: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const bob = Math.sin(T * 1.6) * 8, tilt = Math.sin(T * 1.2) * 2.2;
  const lapse = act === "lapse";
  const dayPhase = lapse ? (t * 1.6) % 1 : 0;
  const [sky0, sky1] = lapse ? (dayPhase < 0.5 ? ["#6A9AC8", "#F2D8A8"] : ["#0E1428", "#2A2A48"]) : skyFor(act);
  const night = ["climb", "empty", "rain"].includes(act) || (lapse && dayPhase >= 0.5);
  const thin = ["late", "away", "lapse", "shark", "fight", "blood", "boat", "near", "pull", "saved", "end"].includes(act);   // late in the ordeal: thinner, ragged
  // ---- Poon Lim
  let pose: Partial<Pose>;
  if (act === "climb") pose = fig("poon", abs, { x: 780 - ease(t, 0, 1.0, 40, 0), y: SEA + 40 - ease(t, 0, 1.0, 60, 0), mode: "hang", lean: 30, expr: "grimace", look: 0.5, hands: [[60, -150], [100, -140]] });
  else if (act === "open" || act === "late" || act === "empty") pose = fig("poon", abs, { x: 960, y: SEA - 16 + bob, mode: "sit", curve: 0.5, lean: act === "late" ? 18 : 10, expr: act === "late" ? "pain" : act === "empty" ? "cry" : undefined,
    eyeOpen: act === "late" ? 0.6 : 1, brow: 6, browArch: 0.6, look: act === "empty" ? -0.8 : 0.3, headTilt: act === "late" ? 12 : 0, hands: [[60, -90], [90, -80]] });
  else if (act === "drink") pose = fig("poon", abs, { x: 960, y: SEA - 16 + bob, mode: "sit", curve: 0.4, lean: -6, headTilt: -16, look: 0.2, eyeOpen: 0.5, hands: [[60, -230], [80, -240]] });
  else if (act === "rain") pose = fig("poon", abs, { x: 960, y: SEA - 16 + bob, mode: "sit", curve: 0.3, lean: -4, expr: "joy", mouth: 0.6, headTilt: -24, look: 0.1, hands: [[-80, -260], [110, -270]] });
  else if (act === "ship") pose = fig("poon", abs, { x: 960, y: SEA - 16 + bob, curve: 0.3, expr: "shock", mouth: 0.4, mouthOpen: 0.3 + 0.3 * Math.abs(Math.sin(T * 6)), look: 0.9,
    hands: [[100 + Math.sin(T * 9) * 40, -330], [-60, -300 + Math.cos(T * 9) * 30]] });
  else if (act === "away") pose = fig("poon", abs, { x: 960, y: SEA - 16 + bob, mode: "kneel", lean: 14, expr: "cry", look: 0.9, hands: [[90, -200], [60, -150]] });
  else if (act === "shark") pose = fig("poon", abs, { x: 960, y: SEA - 16 + bob, curve: 0.2, lean: -20, expr: "grimace", look: 0.8, hands: [[130, -170], [110, -190]] });
  else if (act === "fight") pose = fig("poon", abs, { x: 900 + Math.sin(T * 7) * 16, y: SEA - 16 + bob, mode: "kneel", lean: 30 + Math.sin(T * 9) * 10, expr: "grimace", look: 0.7, hands: [[150, -90], [120, -60]] });
  else if (act === "blood") pose = fig("poon", abs, { x: 960, y: SEA - 16 + bob, mode: "sit", curve: 0.4, expr: "pain", headTilt: -10, look: 0.5, hands: [[60, -220], [80, -230]] });
  else if (act === "boat" || act === "near") pose = fig("poon", abs, { x: 960, y: SEA - 16 + bob, mode: "kneel", lean: 6, expr: act === "near" ? "cry" : "shock", look: 0.9, headTilt: -8,
    hands: act === "near" ? [[120, -330], [80, -300]] : [[90, -200], [60, -150]] });
  else if (act === "pull") pose = fig("poon", abs, { x: 1000 + ease(t, 0.2, 1.0, 0, 120), y: SEA - 16 - ease(t, 0.2, 1.0, 0, 90), mode: "hang", lean: -10, expr: "cry", look: 0.7, hands: [[60, -160], [100, -170]] });
  else if (act === "saved" || act === "end") pose = fig("poon", abs, { x: 1150, y: SEA - 150, mode: "sit", curve: 0.4, expr: act === "end" ? "joy" : "cry", mouth: 0.5, look: 0.6, hands: [[60, -120], [90, -110]] });
  else pose = fig("poon", abs, { x: 960, y: SEA - 16 + bob, mode: "sit", curve: 0.4, look: 0.4, hands: [[60, -90], [90, -80]] });
  const hd = worldPoint(pose, skeleton(pose).head);
  const inBoat = act === "saved" || act === "end";
  // ---- the passing freighter, the fishing boat
  const shipX = act === "ship" ? 1650 - t * 30 : act === "away" ? 1600 + t * 60 : 0;
  const boatX = act === "boat" ? ease(t, 0, 1.6, 1900, 1500) : act === "near" ? 1420 : act === "pull" || inBoat ? 1380 : 0;
  const fishers = (n: number) => fig("fisher", abs + n * 40, { x: boatX - 60 + n * 130, y: SEA - 150, curve: 0.3, lean: act === "pull" ? -24 : 8, facing: -1, expr: act === "pull" ? "grimace" : "joy",
    mouth: 0.5, look: 0.8, seed: 40 + n, hands: act === "pull" ? [[-120, -170], [-140, -150]] : act === "near" ? [[-80, -300], [40, -200]] : [[40, -170], [60, -160]] });
  const shark = act === "shark" || act === "fight";
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: `linear-gradient(180deg, ${sky0} 0%, ${sky1} 50%, #1E4A6A 50.1%, #0A1E30 100%)` }} /></Fixed>
      <W depth={0.15}>
        {!night && <circle cx={lapse ? 300 + dayPhase * 2 * 1400 : 1500} cy={lapse ? 200 - Math.sin(dayPhase * 2 * Math.PI) * 500 : -200} r={90} fill="#FFF2C8" style={{ filter: "drop-shadow(0 0 60px rgba(255,240,190,0.9))" }} />}
        {night && <circle cx={lapse ? 300 + (dayPhase - 0.5) * 2 * 1400 : 500} cy={lapse ? 200 - Math.sin((dayPhase - 0.5) * 2 * Math.PI) * 500 : -150} r={50} fill="#E9EEF8" opacity={0.8} />}
        {night && new Array(40).fill(0).map((_, i) => <circle key={i} cx={-1000 + rand(i) * 4000} cy={-1500 + rand(i + 3) * 1900} r={2 + rand(i + 5) * 3} fill="#FFFFFF" opacity={0.6} />)}
      </W>
      <W depth={0.3}>
        {!night && new Array(8).fill(0).map((_, i) => <ellipse key={i} cx={((rand(i) * 5000 + T * (lapse ? 600 : 20)) % 5000) - 1500} cy={-600 + rand(i + 2) * 700} rx={260 + rand(i + 4) * 200} ry={60} fill="#FFFFFF" opacity={0.5} />)}
        {act === "rain" && <rect x={-2000} y={-2000} width={6000} height={2800} fill="#3A4256" opacity={0.6} />}
      </W>
      <W depth={0.5}>
        {/* the passing freighter on the horizon */}
        {shipX > 0 && (
          <g transform={`translate(${shipX} ${SEA - 80}) scale(${act === "away" ? 0.9 - t * 0.15 : 0.9})`}>
            <path d={path([[-300, 0], [300, 0], [260, 80], [-260, 80]])} fill="#3A3A48" />
            <rect x={60} y={-120} width={120} height={120} fill="#CFD4DC" />
            <rect x={-200} y={-60} width={200} height={60} fill="#5A3A3A" />
            <rect x={100} y={-200} width={30} height={80} fill="#2A2A30" />
            {[0, 1, 2].map((k) => <circle key={k} cx={130 + k * 30} cy={-240 - k * 60 - ((T * 40) % 60)} r={30 + k * 12} fill="#9AA0AA" opacity={0.4 - k * 0.1} />)}
          </g>
        )}
      </W>
      <W>
        <Waves t={T} y={SEA + 20} c="#2A5A7A" amp={act === "fight" ? 1.8 : 1} />
        {/* debris on the night sea after the sinking */}
        {(act === "climb" || act === "empty") && [[400, 0.8], [1500, 1.1], [1800, 0.7], [200, 1]].map(([x, s], i) => (
          <g key={i} transform={`translate(${x} ${SEA + Math.sin(T * 1.4 + i) * 8}) rotate(${i * 20 - 10}) scale(${s})`}>
            <rect x={-60} y={-12} width={120} height={22} rx={4} fill="#5A4A3A" />
          </g>
        ))}
        {(act === "climb" || act === "empty") && <circle cx={1700} cy={SEA - 10} r={260} fill="rgba(255,120,60,0.12)" />}
        {/* the fishing boat */}
        {boatX > 0 && (
          <g>
            <path d={`M ${boatX - 260} ${SEA - 140} L ${boatX + 300} ${SEA - 140} Q ${boatX + 260} ${SEA + 30} ${boatX + 120} ${SEA + 40} L ${boatX - 200} ${SEA + 40} Q ${boatX - 260} ${SEA - 40} ${boatX - 260} ${SEA - 140} Z`}
              fill="#3E7AA8" stroke="#9CC8FF" strokeWidth={5} />
            <rect x={boatX - 260} y={SEA - 150} width={560} height={18} fill="#F4EEDD" />
            <rect x={boatX + 160} y={SEA - 560} width={14} height={420} fill="#6A4C36" />
            <path d={`M ${boatX + 176} ${SEA - 550} L ${boatX + 176} ${SEA - 220} L ${boatX + 400} ${SEA - 240} Z`} fill="#F4EEDD" stroke="#C9B48A" strokeWidth={4} />
          </g>
        )}
        {boatX > 0 && <Figure pose={fishers(1)} />}
        {!inBoat && <Raft bob={bob} tilt={tilt} tally={["late", "away", "lapse", "shark", "fight", "blood", "boat", "near", "pull"].includes(act) ? 40 : 0} />}
        <circle cx={hd[0]} cy={hd[1] + 80} r={300} fill={night ? "rgba(200,220,255,0.06)" : "rgba(255,240,200,0.12)"} />
        <Figure pose={pose} />
        {inBoat && <path d={`M ${hd[0] - 46} ${hd[1] + 50} Q ${hd[0]} ${hd[1] + 36} ${hd[0] + 46} ${hd[1] + 50}`} stroke="#B8503A" strokeWidth={22} fill="none" strokeLinecap="round" />}
        {boatX > 0 && <Figure pose={fishers(0)} />}
        {thin && !inBoat && <path d={`M ${hd[0] - 30} ${hd[1] + 40} l 20 10 m 20 -10 l 16 12`} stroke="#9AA0AA" strokeWidth={4} />}
        {/* things in his hands */}
        {(act === "drink" || act === "blood") && (() => { const h = worldPoint(pose, skeleton(pose).arms[1].hand); return <rect x={h[0] - 26} y={h[1] - 46} width={52} height={70} rx={12} fill={act === "blood" ? "#6A2A30" : "#C9D6E2"} stroke="#E9EFF8" strokeWidth={3} />; })()}
        {act === "rain" && (() => { const a = worldPoint(pose, skeleton(pose).arms[0].hand), b = worldPoint(pose, skeleton(pose).arms[1].hand); return <path d={`M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2} ${a[1] + 120} ${b[0]} ${b[1]}`} stroke="#E5803A" strokeWidth={26} fill="rgba(160,200,230,0.5)" strokeLinecap="round" />; })()}
        {/* the line and the shark (a dark shape under the water, then a struggle at the raft's edge) */}
        {shark && (() => {
          const h = worldPoint(pose, skeleton(pose).arms[1].hand);
          const sx = act === "shark" ? 1300 + Math.sin(T * 2) * 60 : 1180, sy = act === "shark" ? SEA + 200 + Math.sin(T * 3) * 20 : SEA + 40;
          return (
            <g>
              <line x1={h[0]} y1={h[1]} x2={sx - 120} y2={sy - 10} stroke="#E9E2D2" strokeWidth={3} />
              <g transform={`translate(${sx} ${sy}) rotate(${act === "fight" ? -20 + Math.sin(T * 10) * 15 : Math.sin(T * 2) * 8})`}>
                <path d="M -160 0 Q -40 -60 140 -10 L 200 -50 L 190 0 L 200 50 L 140 10 Q -40 60 -160 0 Z" fill="#2A3A4A" opacity={0.9} />
                <path d="M -20 -40 L 30 -110 L 50 -36 Z" fill="#2A3A4A" />
              </g>
              {act === "fight" && new Array(8).fill(0).map((_, i) => <circle key={i} cx={1150 + Math.sin(T * 8 + i) * 120} cy={SEA - 20 - ((T * 200 + i * 40) % 160)} r={8} fill="#DFF2FF" opacity={0.8} />)}
            </g>
          );
        })()}
        {act === "rain" && new Array(60).fill(0).map((_, i) => { const x = rand(i) * 2600 - 400, y = ((rand(i + 3) * 2400 + T * 1400) % 2400) - 1600; return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 50} stroke="#BFD6F0" strokeWidth={3} opacity={0.7} />; })}
        <Waves t={T + 0.6} y={SEA + 34} c="rgba(30,74,106,0.85)" amp={act === "fight" ? 1.8 : 1} />
        <Particles t={T} n={20} x0={-400} x1={2400} y0={-1000} y1={SEA} kind={night ? "snow" : "dust"} size={3} seed={4} o={night ? 0.15 : 0.5} />
      </W>
      <W depth={1.5} blur={10}><Waves t={T * 1.2} y={SEA + 600} c="#14324A" x0={-2000} x1={4000} amp={2} /></W>
      {lapse && <Fixed><AbsoluteFill style={{ background: `rgba(10,14,30,${dayPhase >= 0.5 ? 0.35 : 0})` }} /></Fixed>}
    </>
  );
};

// ================================================================ THE SHIP: the cargo ship at night, the torpedo, the sinking, the jump
const Ship: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const hit = act === "hit", sink = act === "sink";
  const fire = hit ? snap(t, 0.25, 0, 1, 0.1) : sink ? 1 : 0;
  const list = sink ? ease(t, 0, 1.6, 4, 16) : hit ? snap(t, 0.25, 0, 3, 0.4) : 0;
  const drop = sink ? ease(t, 0, 1.6, 0, 120) : 0;
  const poon = act === "deck"
    ? fig("poon", abs, { x: 1180, y: 520, curve: 0.3, hipShift: 6, look: 0.4, mouth: 0.3, hands: [[60, -170], [90, -180]] })
    : sink && t > 0.6 ? fig("poon", abs, { x: 1300 + ease(t, 0.6, 1.4, 0, 260), y: 520 + ease(t, 0.6, 1.4, 0, 300) + drop, rotate: 20, expr: "panic", lean: 20, hands: [[-60, -300], [80, -310]], stride: 30, phase: abs / 4 })
      : fig("poon", abs, { x: 1180, y: 520, curve: 0.3, look: 0.4 });
  const flash = hit ? Math.max(0, 1 - Math.abs(t - 0.3) * 3) : 0;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #0A0E20 0%, #1A2040 50%, #0E2A40 50.1%, #06121E 100%)" }} /></Fixed>
      <W depth={0.15}>{new Array(50).fill(0).map((_, i) => <circle key={i} cx={-1000 + rand(i) * 4000} cy={-1500 + rand(i + 3) * 1900} r={2 + rand(i + 5) * 3} fill="#FFFFFF" opacity={0.5} />)}</W>
      <W>
        <g transform={`translate(0 ${drop}) rotate(${list} 960 ${SEA})`}>
          {/* the cargo ship */}
          <path d={path([[200, 560], [1720, 560], [1640, SEA + 120], [300, SEA + 120]])} fill="#3A3A48" stroke="rgba(255,255,255,0.18)" strokeWidth={4} />
          <rect x={200} y={540} width={1520} height={24} fill="#5A5A6A" />
          <rect x={1250} y={280} width={300} height={260} fill="#C9CED8" />
          {[0, 1, 2].map((k) => <rect key={k} x={1270 + k * 92} y={320} width={70} height={60} fill={fire > 0 ? "#FF8A4A" : "#FFE7A8"} opacity={0.85} />)}
          <rect x={1400} y={140} width={50} height={140} fill="#2A2A30" />
          {[400, 700, 1000].map((x) => <rect key={x} x={x - 100} y={460} width={200} height={80} fill="#5A3A30" stroke="#7A5A48" strokeWidth={4} />)}
          {act !== "sink" && <circle cx={1180} cy={420} r={260} fill="rgba(255,230,170,0.12)" />}
          {act !== "sink" || t <= 0.6 ? <Figure pose={poon} /> : null}
          {/* the torpedo's hit: fire in the hull */}
          {fire > 0 && (
            <g>
              <circle cx={700} cy={SEA + 40} r={200 * fire} fill="rgba(255,140,60,0.5)" />
              {new Array(10).fill(0).map((_, i) => <circle key={i} cx={640 + rand(i) * 140 + Math.sin(T * 6 + i) * 10} cy={SEA - (((T * 160 + i * 50) % 400))} r={30 + rand(i + 2) * 30} fill={i % 2 ? "#FFB23F" : "#FF5B4F"} opacity={0.7} />)}
            </g>
          )}
        </g>
        {sink && t > 0.6 && <Figure pose={poon} />}
        {/* the torpedo's wake */}
        {hit && t < 0.3 && <line x1={0 + t * 2000} y1={SEA + 60} x2={-300 + t * 2000} y2={SEA + 60} stroke="#DFF2FF" strokeWidth={6} />}
        <Waves t={T} y={SEA + 20} c="rgba(20,50,80,0.92)" />
        {flash > 0 && <rect x={-2000} y={-2000} width={6000} height={6000} fill={`rgba(255,230,190,${flash * 0.6})`} />}
        <Particles t={T} n={30} x0={0} x1={2000} y0={-400} y1={SEA} kind="ember" size={5} seed={3} o={fire * 0.9} />
      </W>
    </>
  );
};

// ================================================================ THE PLANKS: close-ups on the raft's deck
const Planks: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const n = act === "items1" ? 1 : act === "items2" ? 2 : act === "items3" ? 3 : 4;
  const items = act.startsWith("items");
  const Y = 760;   // the deck surface in this close-up world
  const day = !items;
  const appear = (k: number) => (k < n - 1 || !items ? 1 : snap(t, 0.15, 0, 1, 0.25));
  const hand = (x: number, y: number, r = 0) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d="M -300 60 Q -150 20 0 0" stroke="#CFCFD8" strokeWidth={70} fill="none" strokeLinecap="round" />
      <path d="M -300 60 Q -150 20 0 0" stroke="#F2F3F7" strokeWidth={60} fill="none" strokeLinecap="round" />
      <circle cx={0} cy={0} r={42} fill="#F2F3F7" />
    </g>
  );
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: day ? "linear-gradient(180deg, #8AB8E0 0%, #2A5A7A 100%)" : "linear-gradient(180deg, #0E1428 0%, #14243A 100%)" }} /></Fixed>
      <W depth={0.5}><Waves t={T} y={300} c={day ? "#2A5A7A" : "#14243A"} /></W>
      <W>
        {/* the deck: big planks */}
        <rect x={-600} y={Y} width={3200} height={1600} fill="#9A7A52" />
        {new Array(16).fill(0).map((_, i) => <line key={i} x1={-600} y1={Y + 10 + i * 90} x2={2600} y2={Y + 10 + i * 90} stroke="#7A5E3E" strokeWidth={6} />)}
        <rect x={-600} y={Y - 20} width={3200} height={24} fill="#B8966A" />
        {/* tally marks scratched into the wood */}
        {(act === "tally" || act === "empty" || act === "wire" || act === "hook" || act === "fish") && new Array(act === "tally" ? Math.min(30, Math.floor(2 + t * 14)) : 50).fill(0).map((_, i) => (
          <line key={i} x1={560 + (i % 25) * 26} y1={Y + 30 + Math.floor(i / 25) * 70} x2={548 + (i % 25) * 26 + (i % 5 === 4 ? -60 : 0)} y2={Y + 84 + Math.floor(i / 25) * 70} stroke="#4A3626" strokeWidth={5} />
        ))}
        {items && (
          <g>
            {/* 1 tins of biscuits, 2 the water jug, 3 flares, 4 the torch */}
            <g opacity={appear(0)} transform={`translate(800 ${Y - 10})`}>
              {[0, 1].map((k) => <g key={k} transform={`translate(${k * 90 - 45} 0)`}><rect x={-40} y={-120} width={80} height={120} rx={8} fill="#C9B48A" stroke="#8A7A5A" strokeWidth={4} /><rect x={-40} y={-90} width={80} height={30} fill="#B8503A" /></g>)}
            </g>
            {n >= 2 && <g opacity={appear(1)} transform={`translate(1000 ${Y - 10})`}><path d="M -50 0 L -60 -150 Q -50 -200 0 -205 Q 50 -200 60 -150 L 50 0 Z" fill="#9AB8C8" stroke="#E9F2F8" strokeWidth={4} opacity={0.9} /><rect x={-18} y={-240} width={36} height={40} rx={6} fill="#6A5A4A" /></g>}
            {n >= 3 && <g opacity={appear(2)} transform={`translate(1170 ${Y - 10})`}>{[0, 1, 2].map((k) => <rect key={k} x={-60 + k * 40} y={-170} width={30} height={170} rx={8} fill="#E5533D" stroke="#FFA08C" strokeWidth={3} />)}</g>}
            {n >= 4 && <g opacity={appear(3)} transform={`translate(1330 ${Y - 10}) rotate(-8)`}><rect x={-80} y={-50} width={140} height={50} rx={12} fill="#3A4256" /><path d="M 60 -55 L 100 -70 L 100 15 L 60 0 Z" fill="#5A6270" /><circle cx={100} cy={-27} r={18} fill="#FFF3D9" /></g>}
            <g transform={`translate(${800 + (n - 1) * 170 + 70 + ease(t, 0, 0.3, 50, 0)} ${Y - 250}) scale(0.5) rotate(200)`}>{hand(0, 0, 0)}</g>
          </g>
        )}
        {act === "ration" && (
          <g>
            {/* breaking a biscuit in half */}
            {[-1, 1].map((s) => <g key={s} transform={`translate(${960 + s * ease(t, 0.3, 0.7, 0, 50)} 600) rotate(${s * ease(t, 0.3, 0.7, 0, 12)})`}>
              <rect x={s > 0 ? 0 : -70} y={-50} width={70} height={100} rx={6} fill="#D8B878" stroke="#A8884A" strokeWidth={3} />
              {[0, 1].map((k) => <circle key={k} cx={s * 35} cy={-20 + k * 40} r={5} fill="#A8884A" />)}
            </g>)}
            {hand(900 - ease(t, 0.3, 0.7, 0, 50), 620, -20)}
            <g transform="scale(-1 1) translate(-1920 0)">{hand(900 - ease(t, 0.3, 0.7, 0, 50), 620, -20)}</g>
          </g>
        )}
        {act === "empty" && (
          <g transform={`translate(860 ${Y - 10}) rotate(${ease(t, 0.3, 0.8, 0, -80)} 40 0)`}>
            <rect x={-40} y={-120} width={80} height={120} rx={8} fill="#C9B48A" stroke="#8A7A5A" strokeWidth={4} />
            <rect x={-40} y={-90} width={80} height={30} fill="#B8503A" />
            <ellipse cx={0} cy={-120} rx={40} ry={10} fill="#3A2E22" />
          </g>
        )}
        {(act === "wire" || act === "hook") && (
          <g>
            {/* the torch taken apart, the wire bent into a hook */}
            <g transform={`translate(700 ${Y - 10}) rotate(-8)`}><rect x={-80} y={-50} width={140} height={50} rx={12} fill="#3A4256" /><path d="M 60 -55 L 100 -70 L 100 15 L 60 0 Z" fill="#5A6270" /></g>
            <path d={act === "hook" ? `M 980 ${520} L 1000 ${640} Q 1004 ${700} 970 ${700} Q 940 ${696} 948 ${664}` : `M 900 ${560} Q 960 ${560 + Math.sin(T * 4) * 20} 1040 ${600}`}
              stroke="#C9CED8" strokeWidth={7} fill="none" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px rgba(255,255,255,0.6))" }} />
            {hand(890, 600, -10)}
            <g transform="scale(-1 1) translate(-2100 0)">{hand(1010, 620, -10)}</g>
          </g>
        )}
        {act === "fish" && (
          <g transform={`translate(1000 ${Y - 40 - Math.abs(Math.sin(T * 9)) * 50}) rotate(${Math.sin(T * 11) * 25})`}>
            <path d="M -120 0 Q 0 -70 110 0 Q 0 70 -120 0 Z" fill="#9AC0D8" stroke="#E9F6FF" strokeWidth={4} />
            <path d="M 100 0 L 170 -50 L 160 0 L 170 50 Z" fill="#7AA0B8" />
            <circle cx={-70} cy={-10} r={8} fill="#1A2030" />
          </g>
        )}
        <Particles t={T} n={20} x0={0} x1={2000} y0={-400} y1={Y} kind={day ? "dust" : "snow"} size={3} seed={8} o={day ? 0.5 : 0.15} />
      </W>
      <W depth={1.5} blur={10}><rect x={-700} y={Y + 200} width={3400} height={1600} fill="#7A5E3E" opacity={0.6} /></W>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = { sea: Sea, ship: Ship, planks: Planks };
void (null as unknown as P2);
