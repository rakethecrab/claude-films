import React from "react";
import { AbsoluteFill } from "remotion";
import { Figure, Pose, skeleton, worldPoint } from "../../shared/v2/Figure";
import { rand } from "../../shared/wobble";
import { ease, fig, Fixed, Particles, path, SetProps, snap, W } from "../../shared/v4/kit";
import { T_MOMENTS as TM, type SetId } from "./timeline";

// THE FALL (full-screen v4). Juliane Koepcke = a dark ponytail with a red band (a real person: her own look, not
// the mascot). Respectful by design: the crash is shown as light, wind and an empty seat; injuries are stylised marks.
// World: the phone sees x cam±540/z, y cam±960/z; floors at y 840; sets are drawn tall.
const FLOOR = 840;
type P2 = [number, number];
const SEAT = "#3A5A9A", SEAT_L = "#6A8ACF";

/** a row of aircraft seats (cushion top at `y`), `n` seats from x, 240 apart */
const SeatRow: React.FC<{ x: number; y: number; n?: number; tilt?: number; skip?: number }> = ({ x, y, n = 3, tilt = 0, skip = -1 }) => (
  <g transform={`rotate(${tilt} ${x + 240} ${y})`}>
    <rect x={x - 120} y={y + 30} width={n * 240} height={26} rx={8} fill="#5A6270" />
    {new Array(n).fill(0).map((_, i) => i === skip ? null : (
      <g key={i}>
        <rect x={x - 100 + i * 240} y={y - 300} width={200} height={300} rx={34} fill={SEAT} stroke={SEAT_L} strokeWidth={4} />
        <rect x={x - 110 + i * 240} y={y - 10} width={220} height={50} rx={16} fill={SEAT} stroke={SEAT_L} strokeWidth={4} />
        <rect x={x - 60 + i * 240} y={y - 290} width={120} height={50} rx={14} fill="#E9EFF8" opacity={0.8} />
      </g>
    ))}
  </g>
);
/** a lap belt across a sitting figure's hips */
const Belt: React.FC<{ pose: Partial<Pose>; open?: boolean }> = ({ pose, open }) => {
  const h = worldPoint(pose, skeleton(pose).hip);
  return (
    <g>
      <path d={`M ${h[0] - 60} ${h[1] - 10} Q ${h[0]} ${h[1] + 6} ${h[0] + 60} ${h[1] - 10}`} stroke="#8A8F9A" strokeWidth={14} fill="none" strokeLinecap="round" opacity={open ? 0.4 : 1} />
      <rect x={h[0] - 18} y={h[1] - 14} width={36} height={22} rx={4} fill="#D8DCE4" stroke="#5A6270" strokeWidth={3} />
    </g>
  );
};
/** a glowing dashed ring (an injury / a detail), drawn in the set so it follows the figure */
const Ring: React.FC<{ c: P2; r: number; o: number; col?: string }> = ({ c, r, o, col = "#FF5B4F" }) => (
  <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={col} strokeWidth={6} strokeDasharray="16 12" opacity={o} style={{ filter: `drop-shadow(0 0 10px ${col})` }} />
);
/** jungle: layered trunks, leaves and ferns (depth = parallax) */
const Trunks: React.FC<{ xs: number[]; c: string; w: number }> = ({ xs, c, w }) => (
  <g>{xs.map((x, i) => <rect key={i} x={x - w / 2} y={-1400} width={w * (0.8 + rand(i) * 0.5)} height={FLOOR + 1500} fill={c} />)}</g>
);
const Leaves: React.FC<{ n: number; x0: number; x1: number; y0: number; y1: number; c: string; s?: number; seed?: number; T?: number }> = ({ n, x0, x1, y0, y1, c, s = 1, seed = 1, T = 0 }) => (
  <g>
    {new Array(n).fill(0).map((_, i) => {
      const x = x0 + rand(i + seed) * (x1 - x0), y = y0 + rand(i + seed * 3) * (y1 - y0);
      const a = rand(i + seed * 5) * 360 + Math.sin(T * 0.8 + i) * 4;
      return <ellipse key={i} cx={x} cy={y} rx={70 * s} ry={26 * s} fill={c} transform={`rotate(${a} ${x} ${y})`} />;
    })}
  </g>
);
const Ferns: React.FC<{ xs: number[]; c: string; s?: number }> = ({ xs, c, s = 1 }) => (
  <g>
    {xs.map((x, i) => (
      <g key={i}>
        {[-60, -30, 0, 30, 60].map((a) => <path key={a} d={`M ${x} ${FLOOR} q ${a * 2 * s} ${-120 * s} ${a * 4 * s} ${-150 * s}`} stroke={c} strokeWidth={18 * s} fill="none" strokeLinecap="round" />)}
      </g>
    ))}
  </g>
);
const JungleBack: React.FC<{ T: number; warm?: boolean }> = ({ T, warm }) => (
  <>
    <Fixed><AbsoluteFill style={{ background: warm ? "linear-gradient(180deg, #F2E2A8 0%, #9AC07A 45%, #3E6A3A 100%)" : "linear-gradient(180deg, #A8C8A0 0%, #4E7A56 40%, #1E3A2A 100%)" }} /></Fixed>
    <W depth={0.35}>
      <Trunks xs={[-600, -100, 300, 700, 1100, 1500, 1900, 2400]} c={warm ? "#7A9A62" : "#3E6248"} w={60} />
      <Leaves n={40} x0={-800} x1={2800} y0={-1400} y1={200} c={warm ? "#8AB06A" : "#3A6A46"} s={2.2} seed={2} T={T} />
    </W>
    <W depth={0.65}>
      <Trunks xs={[-300, 450, 1300, 2100]} c={warm ? "#5A7A44" : "#2A4632"} w={110} />
      <Leaves n={30} x0={-600} x1={2600} y0={-1300} y1={0} c={warm ? "#6A9A52" : "#2E5A3A"} s={2.6} seed={5} T={T} />
    </W>
  </>
);
/** a big stylised close-up of her forearm (the maggots / the fuel), not graphic: a wound line and white dots */
const CloseArm: React.FC<{ T: number; dots: number; leave?: number }> = ({ T, dots, leave = 0 }) => (
  <g>
    <path d="M 420 860 Q 900 700 1500 520" stroke="#CFCFD8" strokeWidth={190} fill="none" strokeLinecap="round" />
    <path d="M 420 860 Q 900 700 1500 520" stroke="#F2F3F7" strokeWidth={170} fill="none" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 30px rgba(255,255,255,0.35))" }} />
    <path d="M 780 700 Q 900 650 1040 640" stroke="#C0283A" strokeWidth={16} fill="none" strokeLinecap="round" />
    <ellipse cx={910} cy={660} rx={160} ry={50} fill="rgba(192,40,58,0.18)" />
    {new Array(Math.round(dots)).fill(0).map((_, i) => {
      const bx = 800 + rand(i) * 230, by = 640 + rand(i + 4) * 40;
      const away = leave * (60 + rand(i + 9) * 260);
      return <ellipse key={i} cx={bx + Math.sin(T * 6 + i) * 4 + away * (rand(i + 2) - 0.3)} cy={by + Math.cos(T * 5 + i) * 3 + away} rx={9} ry={5} fill="#FFF8E8"
        transform={`rotate(${Math.sin(T * 4 + i) * 30} ${bx} ${by})`} opacity={1 - leave * 0.6} />;
    })}
  </g>
);

// ================================================================ THE SKY: falling through cloud, the canopy rushing up
const Sky: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const pov = act === "pov";
  const ju = fig("juliane", abs, { x: 960, y: 700, mode: "sit", rotate: Math.sin(T * 1.9) * 28, expr: "shock", look: 0.4, headTilt: -10, hands: [[-60, -260], [90, -280]] });
  const grow = pov ? 0.25 + Math.pow(Math.max(0, t - 1.7) / 1.3, 2) * 4 : 0;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: pov ? "linear-gradient(180deg, #6A7A8A 0%, #4E6A5A 100%)" : "linear-gradient(180deg, #2A3048 0%, #4A5470 55%, #8A96A8 100%)" }} /></Fixed>
      {!pov && (
        <>
          <W depth={0.5}>
            {new Array(14).fill(0).map((_, i) => {
              const y = ((rand(i) * 3000 - T * 900 * (0.6 + rand(i + 2))) % 3000 + 3000) % 3000 - 1000;
              return <ellipse key={i} cx={-200 + rand(i + 5) * 2400} cy={y} rx={300 + rand(i + 1) * 300} ry={90} fill="#C9D0DC" opacity={0.35} />;
            })}
          </W>
          <W>
            <g transform={`rotate(${Math.sin(T * 1.9) * 28} 960 640)`}>
              <SeatRow x={960} y={700 - 0} n={3} skip={1} />
            </g>
            <Figure pose={ju} />
            <Belt pose={ju} />
            <Particles t={T} n={50} x0={-200} x1={2200} y0={-800} y1={2000} kind="streak" size={6} seed={3} o={0.6} />
          </W>
          <W depth={1.5} blur={10}>
            {new Array(6).fill(0).map((_, i) => {
              const y = ((rand(i + 20) * 3600 - T * 2400) % 3600 + 3600) % 3600 - 1200;
              return <ellipse key={i} cx={rand(i + 7) * 2000} cy={y} rx={500} ry={140} fill="#E9EEF5" opacity={0.5} />;
            })}
          </W>
        </>
      )}
      {pov && (
        <W>
          {/* looking down: the canopy rushes up (circles of trees growing from the centre) */}
          <g transform={`translate(960 600) scale(${grow})`}>
            <circle cx={0} cy={0} r={1400} fill="#2E5A3A" />
            {new Array(90).fill(0).map((_, i) => {
              const a = rand(i) * Math.PI * 2, d = Math.sqrt(rand(i + 3)) * 1300;
              return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={60 + rand(i + 6) * 90} fill={["#3E7A46", "#4E8A52", "#2A5A36", "#6A9A5A"][i % 4]} />;
            })}
            <path d="M -1400 200 Q -400 -100 200 300 T 1400 100" stroke="#8AA0B0" strokeWidth={40} fill="none" opacity={0.6} />
          </g>
          {new Array(10).fill(0).map((_, i) => {
            const u = (T * 1.2 + rand(i)) % 1;
            const a = rand(i + 9) * Math.PI * 2;
            return <ellipse key={i} cx={960 + Math.cos(a) * u * 1400} cy={600 + Math.sin(a) * u * 1400} rx={200 * u + 40} ry={70 * u + 20} fill="#E9EEF5" opacity={0.5 * (1 - u)} />;
          })}
        </W>
      )}
    </>
  );
};

// ================================================================ THE CABIN: Christmas Eve, the lightning, the break-up
const Cabin: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const storm = act === "storm";
  const flash = storm ? Math.max(0, 1 - Math.abs(t - TM.flash - 0.1) * 5) + Math.max(0, 1 - Math.abs(t - TM.breaks) * 4) : 0;
  const torn = storm && t > TM.breaks ? snap(t, TM.breaks, 0, 1, 0.2) : 0;
  const ju = fig("juliane", abs, { x: 880, y: FLOOR - 150, mode: "sit", facing: -1, curve: 0.3, expr: storm ? (t > TM.flash ? "shock" : undefined) : undefined, mouth: storm ? 0 : 0.4,
    look: storm ? 0.9 : 0.6, headTilt: storm && t > TM.flash ? -8 : 0, hands: storm && t > TM.breaks ? [[-80, -250], [60, -270]] : [[60, -110], [90, -100]] });
  const mo = fig("mother", abs + 40, { x: 1120, y: FLOOR - 150, mode: "sit", facing: -1, curve: 0.3, expr: storm && t > TM.flash ? "panic" : undefined, mouth: 0.4, look: storm ? 0.8 : -0.4,
    hands: storm && t > TM.breaks ? [[-120, -170], [40, -260]] : [[60, -110], [90, -100]] });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#2A2430" }} /></Fixed>
      <W depth={0.5}>
        {/* the sky outside the windows: storm clouds, lightning */}
        <rect x={-400} y={-600} width={2800} height={1800} fill={`rgb(${40 + flash * 200},${44 + flash * 200},${70 + flash * 180})`} />
        {flash > 0.3 && <path d="M 600 -400 L 520 -100 L 600 -80 L 480 300" stroke="#F2F6FF" strokeWidth={10} fill="none" style={{ filter: "drop-shadow(0 0 20px #CFE0FF)" }} />}
      </W>
      <W>
        {/* the cabin wall with windows (the right part tears away) */}
        <path d={`M -1000 -1100 L 2900 -1100 L 2900 ${FLOOR + 1400} L -1000 ${FLOOR + 1400} Z ${[300, 640].map((x) => `M ${x} 160 L ${x + 160} 160 L ${x + 160} 400 L ${x} 400 Z`).join(" ")}`}
          fill="#C9C2B8" fillRule="evenodd" />
        {[300, 640].map((x) => <rect key={x} x={x} y={160} width={160} height={240} rx={60} fill="none" stroke="#8A8278" strokeWidth={14} />)}
        <rect x={-1000} y={-200} width={3900} height={160} fill="#E9E2D6" />
        {[200, 700, 1200].map((x) => <circle key={x} cx={x} cy={-40} r={14} fill={storm && Math.sin(T * 20) > 0 ? "#FF5B4F" : "#FFE7A8"} />)}
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#5A4A52" />
        <SeatRow x={880} y={FLOOR - 150} n={2} />
        <Figure pose={ju} />
        <Figure pose={mo} />
        <Belt pose={ju} />
        {!storm && (
          // a small Christmas present on her lap
          <g transform={`translate(${worldPoint(ju, skeleton(ju).hip)[0] - 40} ${worldPoint(ju, skeleton(ju).hip)[1] - 60})`}>
            <rect x={0} y={0} width={70} height={50} rx={6} fill="#C0283A" /><rect x={30} y={0} width={10} height={50} fill="#F2D48A" /><rect x={0} y={20} width={70} height={10} fill="#F2D48A" />
          </g>
        )}
        <circle cx={960} cy={300} r={520} fill={`rgba(255,220,160,${storm ? 0.05 : 0.14})`} />
        {torn > 0 && (
          <g>
            {/* the tear: the wall rips open to the night, wind and debris pour in */}
            <path d={path([[1260, -1100], [1300 - 80 * torn, 0], [1240, 300], [1330 - 60 * torn, 600], [1260, FLOOR + 400], [2900, FLOOR + 400], [2900, -1100]])} fill="#141A2E" />
            {new Array(12).fill(0).map((_, i) => {
              const u = ((t - TM.breaks) * 2 + rand(i)) % 1;
              return <rect key={i} x={1300 - u * 900} y={100 + rand(i + 3) * 600} width={26} height={16} fill={["#E9EFF8", "#C0283A", "#F2D48A"][i % 3]} transform={`rotate(${u * 400} ${1300 - u * 900} ${100 + rand(i + 3) * 600})`} />;
            })}
          </g>
        )}
        {storm && <Particles t={T} n={50} x0={0} x1={1900} y0={-600} y1={FLOOR} kind="streak" size={6} seed={4} o={0.4 + torn * 0.5} />}
        <Particles t={T} n={16} x0={300} x1={1700} y0={-300} y1={FLOOR} kind="dust" size={4} seed={6} o={0.6} />
      </W>
      <W depth={1.4} blur={8}><rect x={-700} y={-1200} width={340} height={3000} fill="#8A8278" /></W>
    </>
  );
};

// ================================================================ THE JUNGLE FLOOR: the seat row, waking, injuries, the empty seat
const Floor: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const awake = act !== "alone" && !(act === "wake" && t < 1.0);
  const pain = act === "bone" || act === "cut" || act === "sandal";
  const ju = fig("juliane", abs, { x: 840, y: FLOOR - 130, mode: "sit", facing: 1, curve: 0.3, still: !awake, lean: awake ? 6 : 26, headTilt: awake ? (act === "empty" ? 4 : -4) : 26,
    eyeOpen: awake ? (act === "wake" ? ease(t, 1.0, 1.5, 0.2, 1) : 1) : 0, expr: act === "empty" ? "cry" : pain ? "pain" : act === "wake" && t > 1.4 ? "shock" : undefined,
    look: act === "empty" ? 1 : 0.4, hands: act === "bone" ? [[30, -185], [40, -175]] : act === "cut" ? [[70, -150], [20, -175]] : [[40, -110], [80, -100]] });
  const sk = skeleton(ju);
  const shoulder = worldPoint(ju, sk.shoulder);
  const el = worldPoint(ju, sk.arms[1].elbow), hd = worldPoint(ju, sk.arms[1].hand);
  const feet = sk.legs.map((l) => worldPoint(ju, l.foot));
  return (
    <>
      <JungleBack T={T} />
      <W>
        {/* light shafts through the canopy */}
        {[500, 1150, 1600].map((x, i) => <path key={i} d={`M ${x - 60} -1300 L ${x + 60} -1300 L ${x + 300} ${FLOOR} L ${x + 60} ${FLOOR} Z`} fill="rgba(255,250,210,0.08)" />)}
        <Trunks xs={[150, 1750]} c="#24402C" w={170} />
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#3A2E22" />
        <path d={`M -1000 ${FLOOR} ${new Array(24).fill(0).map((_, i) => `L ${-1000 + i * 170} ${FLOOR - 6 - rand(i) * 18}`).join(" ")} L 2900 ${FLOOR}`} fill="#4A3A2A" />
        <Ferns xs={[300, 1500, 1820, 60]} c="#3E7A46" s={1.1} />
        <SeatRow x={840} y={FLOOR - 130} n={3} tilt={3} />
        <Figure pose={ju} />
        <Belt pose={ju} />
        {/* one sandal: a strap on one foot, mud on the other */}
        <path d={`M ${feet[1][0] - 26} ${feet[1][1] - 6} L ${feet[1][0] + 26} ${feet[1][1] - 6}`} stroke="#8A5A36" strokeWidth={10} strokeLinecap="round" />
        <ellipse cx={feet[0][0]} cy={feet[0][1] + 2} rx={34} ry={12} fill="#4A3424" opacity={0.8} />
        {/* the injuries, stylised */}
        <path d={`M ${(el[0] * 2 + hd[0]) / 3} ${(el[1] * 2 + hd[1]) / 3 - 6} L ${(el[0] + hd[0] * 2) / 3} ${(el[1] + hd[1] * 2) / 3 - 6}`} stroke="#C0283A" strokeWidth={7} strokeLinecap="round" opacity={awake ? 1 : 0.6} />
        {act === "bone" && <Ring c={[shoulder[0] + 6, shoulder[1] + 6]} r={58} o={ease(t, 0.2, 0.5, 0, 1)} />}
        {act === "cut" && <Ring c={[(el[0] + hd[0]) / 2, (el[1] + hd[1]) / 2]} r={64} o={ease(t, 0.2, 0.5, 0, 1)} />}
        {act === "sandal" && <Ring c={feet[0]} r={60} o={ease(t, 0.2, 0.5, 0, 1)} col="#FFB23F" />}
        {/* the seat next to her: empty, a soft light on it */}
        {act === "empty" && <ellipse cx={1080} cy={FLOOR - 260} rx={180} ry={260} fill={`rgba(220,230,255,${ease(t, 0.3, 1.2, 0, 0.12)})`} />}
        <Particles t={T} n={30} x0={0} x1={2000} y0={-900} y1={FLOOR} kind="dust" size={4} seed={2} o={0.7} />
      </W>
      <W depth={1.5} blur={9}>
        <Leaves n={8} x0={-500} x1={300} y0={-600} y1={1500} c="#16301E" s={3.4} seed={9} T={T} />
        <Leaves n={6} x0={1700} x1={2500} y0={-600} y1={1500} c="#16301E" s={3.4} seed={11} T={T} />
      </W>
    </>
  );
};

// ================================================================ THE MEMORY (warm): her father at a stream, the hut downstream
const Memory: React.FC<SetProps> = ({ abs }) => {
  const T = abs / 60;
  const dad = fig("father", abs, { x: 880, y: FLOOR, mode: "kneel", facing: 1, lean: 10, mouth: 0.4, brow: 2, browArch: 1.3, look: 0.6, hands: [[150, -260], [60, -120]] });
  const kid = fig("juliane", abs + 30, { x: 1080, y: FLOOR, scale: 0.78, facing: -1, curve: 0.3, expr: "joy", mouth: 0.5, look: 0.5, hands: [[40, -150], [70, -140]] });
  return (
    <>
      <JungleBack T={T} warm />
      <W depth={0.6}>
        {/* the hut far downstream, smoke rising */}
        <g transform="translate(2150 640)">
          <rect x={-120} y={-60} width={240} height={140} fill="#8A6A44" />
          <path d={path([[-170, -50], [0, -170], [170, -50]])} fill="#B89A5A" />
          {[0, 1, 2].map((k) => <circle key={k} cx={60 + Math.sin(T + k) * 10} cy={-200 - k * 70 - ((T * 30) % 70)} r={30 + k * 10} fill="#E9E2D2" opacity={0.5 - k * 0.12} />)}
        </g>
      </W>
      <W>
        <rect x={-1000} y={FLOOR} width={4000} height={1400} fill="#6A5A36" />
        {/* the stream: flows from left to right toward the hut */}
        <path d={`M -1000 ${FLOOR + 40} Q 600 ${FLOOR + 10} 1300 ${FLOOR + 30} T 3000 ${FLOOR - 10} L 3000 ${FLOOR + 160} Q 1300 ${FLOOR + 190} -1000 ${FLOOR + 170} Z`} fill="#6AA8C8" />
        {new Array(14).fill(0).map((_, i) => {
          const x = ((rand(i) * 4000 + T * 220) % 4000) - 1000;
          return <line key={i} x1={x} y1={FLOOR + 70 + rand(i + 2) * 70} x2={x + 90} y2={FLOOR + 70 + rand(i + 2) * 70} stroke="#E9F6FF" strokeWidth={5} opacity={0.7} strokeLinecap="round" />;
        })}
        <Ferns xs={[200, 1500, 1900, 2600]} c="#7AA85A" s={1.1} />
        <circle cx={980} cy={FLOOR - 220} r={420} fill="rgba(255,230,170,0.18)" />
        <Figure pose={dad} />
        <Figure pose={kid} />
        {/* an arrow along the water: downstream */}
        <path d={`M 1250 ${FLOOR + 95} L 1700 ${FLOOR + 85}`} stroke="#FFB23F" strokeWidth={10} strokeDasharray="22 14" strokeDashoffset={-T * 60} fill="none" strokeLinecap="round" />
        <path d={`M 1700 ${FLOOR + 60} l 40 25 l -40 25 z`} fill="#FFB23F" />
        <Particles t={T} n={30} x0={0} x1={2800} y0={-800} y1={FLOOR} kind="dust" size={5} seed={3} o={0.9} />
      </W>
      <W depth={1.4} blur={8}><Leaves n={8} x0={-500} x1={300} y0={-600} y1={1500} c="#4E6A3A" s={3.4} seed={9} T={T} /></W>
    </>
  );
};

// ================================================================ THE STREAM: wading, looking up, the arm (close-up)
const Stream: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  if (act === "arm") {
    return (
      <>
        <Fixed><AbsoluteFill style={{ background: "#1E2E26" }} /></Fixed>
        <W depth={0.5}><Leaves n={30} x0={-200} x1={2200} y0={-600} y1={1600} c="#2A4A36" s={2.6} seed={4} T={T} /></W>
        <W><CloseArm T={T} dots={ease(t, 0.2, 1.4, 2, 12)} />
          {new Array(5).fill(0).map((_, i) => <circle key={i} cx={700 + Math.sin(T * 3 + i) * 300} cy={300 + Math.cos(T * 4 + i * 2) * 150} r={6} fill="#1A1A1A" />)}
        </W>
      </>
    );
  }
  const wade = act === "wade";
  const ju = fig("juliane", abs, { x: wade ? 760 + t * 130 : 960, y: FLOOR - 10, stride: wade ? 22 : 0, phase: abs / 10, armSwing: wade ? 12 : 0, curve: 0.35, lean: wade ? 10 : -4,
    expr: wade ? "grimace" : "panic", look: wade ? 0.3 : 0.1, headTilt: wade ? 4 : -30, hands: wade ? undefined : [[60, -330], [40, -170]] });
  const hd = worldPoint(ju, skeleton(ju).head);
  return (
    <>
      <JungleBack T={T} />
      <W>
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#3A3426" />
        <Ferns xs={[100, 1700, 2000]} c="#2E6A3A" s={1.2} />
        <Figure pose={ju} />
        {/* the water at her knees (drawn over her legs) */}
        <rect x={-1000} y={FLOOR - 110} width={3900} height={1600} fill="rgba(70,110,110,0.82)" />
        {new Array(16).fill(0).map((_, i) => {
          const x = ((rand(i) * 3600 + T * 160) % 3600) - 800;
          return <line key={i} x1={x} y1={FLOOR - 100 + rand(i + 2) * 200} x2={x + 80} y2={FLOOR - 100 + rand(i + 2) * 200} stroke="#BFE0E0" strokeWidth={4} opacity={0.6} strokeLinecap="round" />;
        })}
        <ellipse cx={hd[0] - 10} cy={FLOOR - 108} rx={120 + Math.sin(T * 3) * 10} ry={16} fill="none" stroke="#DFF2F2" strokeWidth={4} opacity={0.7} />
        <Particles t={T} n={30} x0={0} x1={2000} y0={-900} y1={FLOOR - 120} kind="dust" size={4} seed={7} o={0.6} />
      </W>
      <W depth={1.5} blur={9}><Leaves n={8} x0={1600} x1={2400} y0={-800} y1={1200} c="#16301E" s={3.4} seed={13} T={T} /></W>
    </>
  );
};

// ================================================================ THE CANOPY (looking up): a search plane in a gap, then gone
const Canopy: React.FC<SetProps> = ({ t, abs }) => {
  const T = abs / 60;
  const px = ease(t, 0.1, 1.6, 700, 1250);
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "radial-gradient(ellipse 40% 30% at 50% 40%, #E9F2F8 0%, #B8D0DC 50%, #2A4A36 100%)" }} /></Fixed>
      <W>
        <g transform={`translate(${px} ${380 - (px - 700) * 0.08}) scale(0.9)`} opacity={t < 1.6 ? 1 : Math.max(0, 1 - (t - 1.6) * 4)}>
          {/* a small plane silhouette */}
          <rect x={-50} y={-8} width={100} height={16} rx={8} fill="#3A4256" />
          <path d="M -10 -4 L 14 -60 L 26 -60 L 16 -4 Z M -10 4 L 14 60 L 26 60 L 16 4 Z" fill="#3A4256" />
          <path d="M -48 -4 L -60 -26 L -52 -26 L -38 -4 Z" fill="#3A4256" />
        </g>
      </W>
      <W depth={1.2}>
        {/* the dense canopy around the gap (fills in over the plane's path) */}
        {new Array(70).fill(0).map((_, i) => {
          const a = rand(i) * Math.PI * 2, d = 340 + rand(i + 3) * 900;
          const x = 960 + Math.cos(a) * d, y = 420 + Math.sin(a) * d * 1.3;
          return <ellipse key={i} cx={x + Math.sin(T + i) * 6} cy={y} rx={160 + rand(i + 2) * 120} ry={60 + rand(i + 4) * 40} fill={["#1E3A26", "#2A4A30", "#183020", "#3A5A36"][i % 4]}
            transform={`rotate(${rand(i + 7) * 180} ${x} ${y})`} />;
        })}
        {[[700, -300], [1250, 1100], [500, 900]].map(([x, y], i) => <line key={i} x1={x} y1={y} x2={960} y2={420} stroke="#14261A" strokeWidth={50} />)}
      </W>
    </>
  );
};

// ================================================================ THE RIVER: day 9, the boat and fuel, the arm, the owners
const River: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  if (act === "pour" || act === "crawl") {
    const pour = act === "pour";
    return (
      <>
        <Fixed><AbsoluteFill style={{ background: "#3A3024" }} /></Fixed>
        <W depth={0.5}><Leaves n={24} x0={-200} x1={2200} y0={-600} y1={1600} c="#4A5A36" s={2.6} seed={6} T={T} /></W>
        <W>
          <CloseArm T={T} dots={pour ? 12 : 12} leave={pour ? 0 : ease(t, 0.1, 1.0, 0, 1)} />
          {pour && (
            <g transform={`translate(1100 ${180 + ease(t, 0, 0.4, -120, 0)}) rotate(${ease(t, 0, 0.5, 0, 70)})`}>
              {/* the fuel can */}
              <rect x={-90} y={-130} width={180} height={240} rx={18} fill="#C0283A" stroke="#FF8A80" strokeWidth={5} />
              <rect x={60} y={-170} width={40} height={60} rx={8} fill="#8A1A2A" />
              <rect x={-40} y={-160} width={80} height={30} rx={10} fill="#8A1A2A" />
            </g>
          )}
          {pour && t > 0.45 && <path d={`M ${1000} ${130} Q ${960} ${400} ${930 + Math.sin(T * 9) * 6} ${650}`} stroke="rgba(230,210,150,0.8)" strokeWidth={14} fill="none" strokeLinecap="round" />}
        </W>
      </>
    );
  }
  const owners = act === "owners";
  const ju = owners
    ? fig("juliane", abs, { x: 880, y: FLOOR, mode: "sit", facing: 1, curve: 0.4, lean: 10, expr: t > 0.6 ? "cry" : "shock", mouth: 0.3, look: 0.9, headTilt: -6, hands: [[40, -110], [80, -100]] })
    : fig("juliane", abs, { x: 740 + ease(t, 0, 1.6, 0, 120), y: FLOOR, stride: t < 1.6 ? 18 : 0, phase: abs / 10, curve: 0.35, lean: 12, expr: "shock", look: 0.8, headTilt: -4 });
  const l1 = fig("logger", abs + 30, { x: 1200 - ease(t, 0.3, 1.2, 0, 60), y: FLOOR, facing: -1, curve: 0.3, expr: "shock", look: 0.9, hands: [[60, -200], [40, -160]] });
  const l2 = fig("logger", abs + 80, { x: 1340 - ease(t, 0.5, 1.4, 0, 50), y: FLOOR, facing: -1, curve: 0.25, scale: 0.97, brow: 6, browArch: 1.4, look: 0.8, seed: 31 });
  return (
    <>
      <JungleBack T={T} warm={owners} />
      {!owners && (
        <W>
          <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#5A4A34" />
          {/* the river with the moored boat, the fuel can, the hut up the bank */}
          <rect x={-1000} y={FLOOR + 90} width={3900} height={1400} fill="#6A8A7A" />
          {new Array(12).fill(0).map((_, i) => { const x = ((rand(i) * 3600 + T * 120) % 3600) - 800; return <line key={i} x1={x} y1={FLOOR + 130 + rand(i + 2) * 200} x2={x + 90} y2={FLOOR + 130 + rand(i + 2) * 200} stroke="#CFE6DA" strokeWidth={4} opacity={0.6} />; })}
          <path d={`M 1080 ${FLOOR + 90} Q 1340 ${FLOOR + 170} 1620 ${FLOOR + 90} L 1600 ${FLOOR + 60} L 1100 ${FLOOR + 60} Z`} fill="#7A5A3A" stroke="#B88A5A" strokeWidth={5} />
          <rect x={1580} y={FLOOR + 10} width={40} height={70} rx={8} fill="#3A4256" />
          <g transform={`translate(1000 ${FLOOR - 70})`}>
            <rect x={-40} y={-50} width={80} height={110} rx={10} fill="#C0283A" stroke="#FF8A80" strokeWidth={4} />
            <rect x={20} y={-70} width={20} height={30} rx={4} fill="#8A1A2A" />
          </g>
          <g transform={`translate(${400} ${FLOOR - 140})`}>
            <rect x={-150} y={-120} width={300} height={200} fill="#8A6A44" />
            <rect x={-40} y={-60} width={80} height={140} fill="#2A2018" />
            <path d={path([[-200, -110], [0, -260], [200, -110]])} fill="#B89A5A" />
            {[-120, 120].map((x) => <rect key={x} x={x - 8} y={80} width={16} height={60} fill="#6A4C36" />)}
          </g>
          <circle cx={900} cy={FLOOR - 200} r={380} fill="rgba(255,230,170,0.14)" />
          <Figure pose={ju} />
          <Particles t={T} n={30} x0={0} x1={2000} y0={-900} y1={FLOOR} kind="dust" size={4} seed={8} o={0.7} />
        </W>
      )}
      {owners && (
        <W>
          {/* inside the hut: the doorway fills with the owners */}
          <rect x={-1000} y={-1100} width={3900} height={FLOOR + 1100} fill="#6A5038" />
          {new Array(18).fill(0).map((_, i) => <line key={i} x1={-1000 + i * 220} y1={-1100} x2={-1000 + i * 220} y2={FLOOR} stroke="#5A4230" strokeWidth={8} />)}
          <rect x={1080} y={180} width={420} height={FLOOR - 180} fill="#F2E2A8" />
          <rect x={1080} y={180} width={420} height={FLOOR - 180} fill="none" stroke="#4A3626" strokeWidth={20} />
          <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#4A3626" />
          {new Array(10).fill(0).map((_, i) => <line key={i} x1={-1000 + i * 400} y1={FLOOR + 10} x2={-1000 + i * 400} y2={FLOOR + 400} stroke="#3A2A1E" strokeWidth={6} />)}
          <circle cx={1290} cy={500} r={420} fill="rgba(255,230,170,0.18)" />
          <Figure pose={l2} />
          <Figure pose={l1} />
          <Figure pose={ju} />
          <Particles t={T} n={24} x0={600} x1={1600} y0={0} y1={FLOOR} kind="dust" size={5} seed={9} o={0.9} />
        </W>
      )}
      <W depth={1.5} blur={9}><Leaves n={7} x0={-600} x1={200} y0={-600} y1={1500} c="#20341E" s={3.4} seed={15} T={T} /></W>
    </>
  );
};

// ================================================================ 92 SEATS -> 1
const Count: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const one = act === "one";
  const fade = one ? ease(t, TM.one, TM.one + 0.5, 1, 0.08) : 1;
  const ONE = 57;  // the lit seat: row 5, col 7 -> world (1120, 440)
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #141A33 0%, #1E2750 100%)" }} /></Fixed>
      <W>
        {new Array(92).fill(0).map((_, i) => {
          const col = i % 10, row = Math.floor(i / 10);
          const x = 900 - 4.5 * 88 + col * 88, y = row * 88;
          const lit = i === ONE;
          const appear = act === "all" ? ease(t, i * 0.008, i * 0.008 + 0.2, 0, 1) : 1;
          return (
            <g key={i} opacity={(lit ? 1 : fade) * appear} transform={`translate(${x} ${y})`}>
              <rect x={-24} y={-34} width={48} height={52} rx={12} fill={lit && one ? "#FFB23F" : "#9FB4E8"} style={lit && one ? { filter: "drop-shadow(0 0 16px rgba(255,190,90,0.9))" } : undefined} />
              <rect x={-28} y={14} width={56} height={16} rx={6} fill={lit && one ? "#FFD27A" : "#7A8CC0"} />
            </g>
          );
        })}
        <Particles t={T} n={20} x0={300} x1={1600} y0={-600} y1={1200} kind="dust" size={4} seed={6} o={0.3} />
      </W>
    </>
  );
};

// ================================================================ TODAY: the research station in the same rainforest
const Station: React.FC<SetProps> = ({ act, abs }) => {
  const T = abs / 60;
  const ju = fig("juliane", abs, { x: 880, y: FLOOR, curve: 0.45, lean: 4, expr: act === "end" ? "joy" : undefined, mouth: 0.5, brow: 2, browArch: 1.3, look: 0.5, hands: [[90, -200], [-40, -150]] });
  const hd = worldPoint(ju, skeleton(ju).arms[0].hand);
  return (
    <>
      <JungleBack T={T} warm />
      <W>
        {/* the canopy around the clearing (for the pull-out) */}
        <Leaves n={60} x0={-1400} x1={3400} y0={-1800} y1={-700} c="#4E7A3E" s={3.0} seed={21} T={T} />
        <rect x={-1400} y={FLOOR} width={4800} height={1600} fill="#6A5A36" />
        <Leaves n={40} x0={-1400} x1={300} y0={-700} y1={2200} c="#3E6A36" s={3.0} seed={23} T={T} />
        <Leaves n={40} x0={1700} x1={3400} y0={-700} y1={2200} c="#3E6A36" s={3.0} seed={25} T={T} />
        {/* the station: a raised wooden lab hut and its sign */}
        <g transform={`translate(1300 ${FLOOR - 160})`}>
          <rect x={-220} y={-200} width={440} height={260} fill="#9A7A4A" />
          <path d={path([[-280, -190], [0, -380], [280, -190]])} fill="#5A7A4A" />
          <rect x={-150} y={-120} width={110} height={90} fill="#E9F2F8" opacity={0.7} />
          <rect x={40} y={-140} width={90} height={200} fill="#4A3626" />
          {[-200, 200].map((x) => <rect key={x} x={x - 10} y={60} width={20} height={100} fill="#6A4C36" />)}
        </g>
        <g transform={`translate(560 ${FLOOR - 420})`}>
          <rect x={-8} y={0} width={16} height={420} fill="#6A4C36" />
          <rect x={-170} y={-70} width={340} height={90} rx={10} fill="#F4EEDD" stroke="#6A4C36" strokeWidth={8} />
          <text x={0} y={2} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={52} fill="#3E5A2E">PANGUANA</text>
        </g>
        <circle cx={900} cy={FLOOR - 220} r={420} fill="rgba(255,230,170,0.2)" />
        <Figure pose={ju} />
        {/* a notebook */}
        <rect x={hd[0] - 30} y={hd[1] - 20} width={60} height={44} rx={4} fill="#E9EFF8" stroke="#8A6A44" strokeWidth={3} />
        {/* a blue morpho butterfly */}
        <g transform={`translate(${1060 + Math.sin(T * 1.3) * 120} ${380 + Math.sin(T * 2.1) * 60})`}>
          {[-1, 1].map((s) => <ellipse key={s} cx={s * 18} cy={0} rx={20} ry={14 * Math.abs(Math.sin(T * 9))} fill="#3A8AF2" />)}
        </g>
        <Particles t={T} n={30} x0={0} x1={2000} y0={-900} y1={FLOOR} kind="dust" size={5} seed={10} o={0.9} />
      </W>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = { sky: Sky, cabin: Cabin, floor: Floor, memory: Memory, stream: Stream, canopy: Canopy, river: River, count: Count, station: Station };
