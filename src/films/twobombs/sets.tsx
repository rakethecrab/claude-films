import React from "react";
import { AbsoluteFill } from "remotion";
import { Figure, Pose, skeleton, worldPoint } from "../../shared/v2/Figure";
import { rand } from "../../shared/wobble";
import { ease, fig, Fixed, Particles, path, SetProps, snap, W } from "../../shared/v4/kit";
import type { SetId } from "./timeline";

// THE SECOND BOMB (full-screen v4). Tsutomu Yamaguchi = his own dark engineer's cap (a real survivor, so not the mascot's beanie), bandaged after Hiroshima. Respectful by
// design: the bombs are shown as LIGHT (a whiteout), distance and a far cloud, never as injury spectacle.
// World: the phone sees x cam±540/z, y cam±960/z; floors at y 840; sets are drawn tall (y -1100..2200).
const FLOOR = 840;

// ---------------------------------------------------------------- shared props
const Bandages: React.FC<{ pose: Partial<Pose>; arm?: boolean }> = ({ pose, arm = true }) => {
  const sk = skeleton(pose);
  const h = worldPoint(pose, sk.head);
  const s = pose.scale ?? 1;
  const el = worldPoint(pose, sk.arms[1].elbow), hd = worldPoint(pose, sk.arms[1].hand);
  return (
    <g>
      <path d={`M ${h[0] - 35 * s} ${h[1] - 20 * s} Q ${h[0]} ${h[1] - 30 * s} ${h[0] + 35 * s} ${h[1] - 20 * s}`} fill="none" stroke="#E9DFCB" strokeWidth={10 * s} strokeLinecap="round" />
      <line x1={h[0] - 26 * s} y1={h[1] - 22 * s} x2={h[0] + 26 * s} y2={h[1] - 24 * s} stroke="#BFB39C" strokeWidth={2 * s} />
      {arm && <line x1={(el[0] * 2 + hd[0]) / 3} y1={(el[1] * 2 + hd[1]) / 3} x2={(el[0] + hd[0] * 2) / 3} y2={(el[1] + hd[1] * 2) / 3} stroke="#E9DFCB" strokeWidth={28 * s} strokeLinecap="round" />}
    </g>
  );
};
const MushroomCloud: React.FC<{ x: number; y: number; s: number; t: number; o?: number }> = ({ x, y, s, t, o = 1 }) => {
  const grow = Math.min(1, 0.6 + t * 0.12);
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s * grow})`}>
      <path d="M -40 0 Q -30 -200 -60 -380 L 60 -380 Q 30 -200 40 0 Z" fill="#A89A96" />
      {[[-120, -420, 90], [0, -460, 120], [120, -420, 95], [-60, -500, 90], [60, -505, 95], [0, -540, 80], [-170, -380, 60], [170, -380, 60]].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx + Math.sin(t * 0.6 + i) * 4} cy={cy - t * 4} r={r} fill={i % 2 ? "#BDAEA8" : "#CBBDB4"} />
      ))}
      <ellipse cx={0} cy={-380} rx={200} ry={40} fill="rgba(255,150,80,0.35)" />
    </g>
  );
};
/** A full-screen whiteout (the flash): screen-fixed, rises over `a..b` seconds. */
const Whiteout: React.FC<{ o: number }> = ({ o }) => (o > 0 ? <Fixed><AbsoluteFill style={{ background: `rgba(255,252,240,${o})` }} /></Fixed> : null);
const House: React.FC<{ x: number; w: number; h: number; dark?: number; seed: number }> = ({ x, w, h, dark = 0, seed }) => {
  const y = FLOOR;
  const wall = dark ? "#3A2E34" : "#6E5A52", roof = dark ? "#231C22" : "#3A3442";
  return (
    <g>
      <rect x={x - w / 2} y={y - h} width={w} height={h} fill={wall} stroke="rgba(255,255,255,0.14)" strokeWidth={3} />
      <path d={path([[x - w / 2 - 40, y - h + 6], [x - w / 2 + 30, y - h - 70], [x + w / 2 - 30, y - h - 70], [x + w / 2 + 40, y - h + 6]])} fill={roof} />
      <path d={`M ${x - w / 2 - 40} ${y - h + 6} Q ${x} ${y - h - 20} ${x + w / 2 + 40} ${y - h + 6}`} stroke="rgba(255,255,255,0.12)" strokeWidth={3} fill="none" />
      {[0.25, 0.65].map((k, i) => (
        <rect key={i} x={x - w / 2 + w * k - 40} y={y - h * 0.7} width={80} height={h * 0.45} fill={dark ? "#1E1820" : "#C9B48A"} opacity={dark ? 1 : 0.7}
          stroke="rgba(0,0,0,0.25)" strokeWidth={4} />
      ))}
      {!dark && <line x1={x - w / 2 + 10} y1={y - h * 0.85} x2={x + w / 2 - 10} y2={y - h * 0.85} stroke="rgba(255,255,255,0.1)" strokeWidth={2} />}
      {void seed}
    </g>
  );
};

// ================================================================ THE OFFICE IN NAGASAKI (cold open, the boss, the second flash)
const Office: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  // the window glows (cold open, and during the silence after "mad"), then the whiteout
  const glow = act === "open" ? ease(t, 0, 2.6, 0.25, 0.85) : act === "boss" ? ease(t, 1.7, 2.45, 0, 0.7) : act === "light" ? ease(t, 0, 0.95, 0.7, 1) : 0;
  const white = act === "light" ? Math.max(0, 1 - Math.max(0, t - 1.3) * 0.9) * snap(t, 0.95, 0, 1, 0.1) : act === "open" ? ease(t, 2.6, 3.0, 0, 0.9) : 0;
  const after = act === "after" || act === "why";
  const talk = act === "work";
  const yam = after
    ? fig("yama", abs, { x: 1180, y: FLOOR, mode: "kneel", facing: -1, lean: 20, expr: "shock", brow: -4, look: 0.8, headTilt: -16, hands: [[60, -150], [90, -170]] })
    : fig("yama", abs, { x: 760, y: FLOOR, curve: 0.3, hipShift: 8, lean: talk ? 6 : 2, facing: act === "open" ? -1 : 1, expr: act === "light" || glow > 0.3 ? "shock" : undefined,
      brow: talk ? 2 : 4, browArch: talk ? 1.4 : 0.8, mouth: talk ? 0.2 : -0.2, mouthOpen: talk ? 0.25 + 0.25 * Math.max(0, Math.sin(T * 9)) : 0, look: glow > 0.3 ? 0.9 : 0.6,
      hands: talk ? [[-90 - 30 * Math.sin(T * 3), -250 - 40 * Math.abs(Math.sin(T * 2))], [110 + 30 * Math.sin(T * 3), -260 - 40 * Math.abs(Math.cos(T * 2))]] : act === "light" ? [[40, -260], [80, -250]] : [[-30, -150], [50, -160]] });
  const boss = after
    ? fig("boss", abs + 40, { x: 1300, y: FLOOR, mode: "sit", facing: -1, lean: 6, expr: "shock", brow: -4, look: 0.6, hands: [[60, -60], [80, -80]] })
    : fig("boss", abs + 40, { x: 1120, y: FLOOR, facing: -1, curve: 0.25, hipShift: -6, scale: 1.06,
      brow: act === "boss" ? 9 : act === "doubt" ? 1 : 5, browArch: act === "boss" ? 0.35 : act === "doubt" ? 1.7 : 0.8, mouth: act === "boss" ? -0.6 : act === "doubt" ? -0.35 : -0.2,
      mouthOpen: act === "boss" && t < 1.6 ? 0.2 + 0.2 * Math.max(0, Math.sin(T * 9)) : 0, expr: act === "light" || (act === "open" && glow > 0.3) ? "shock" : undefined,
      hands: act === "boss" ? [[60, -300], [30, -160]] : act === "doubt" ? [[50, -175], [30, -185]] : [[30, -160], [50, -150]], look: glow > 0.3 ? -0.9 : act === "doubt" ? 0.8 : 0.5, headTilt: act === "boss" ? 8 : 0 });
  const ys = worldPoint(yam, skeleton(yam).head);
  const papers = after ? new Array(10).fill(0).map((_, i) => {
    const u = ((T * 0.2 + rand(i)) % 1);
    return <rect key={i} x={1300 + rand(i + 3) * 450 + Math.sin(T + i) * 30} y={-200 + u * 1000} width={46} height={60} fill="#E9E2D2" opacity={0.8} transform={`rotate(${T * 40 * (rand(i) - 0.5)} ${600 + rand(i + 3) * 700} ${u * 1000})`} />;
  }) : null;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: after ? "#3A3240" : "#3E4660" }} /></Fixed>
      <W depth={0.5}>
        {/* the view through the window: Nagasaki's hills */}
        <rect x={180} y={-200} width={900} height={760} fill={after ? "#B89A8A" : "#9DB2CF"} />
        <path d={path([[180, 420], [330, 250], [520, 330], [720, 200], [930, 310], [1080, 260], [1080, 560], [180, 560]])} fill={after ? "#6A5A5A" : "#5F7A6A"} />
        <path d={path([[180, 470], [420, 380], [640, 440], [860, 360], [1080, 420], [1080, 560], [180, 560]])} fill={after ? "#55484A" : "#4E6656"} />
        {after && <MushroomCloud x={640} y={470} s={0.7} t={t + 2} />}
        <circle cx={900} cy={0} r={160 + glow * 900} fill={`rgba(255,250,230,${glow})`} />
      </W>
      <W>
        <rect x={-1000} y={-1100} width={3900} height={FLOOR + 1100} fill={after ? "#4A3E44" : "#58607E"} />
        {/* the window */}
        <rect x={230} y={-150} width={780} height={640} fill="none" stroke={after ? "#3A2E34" : "#7A6A5A"} strokeWidth={26} />
        <line x1={620} y1={-150} x2={620} y2={490} stroke={after ? "#3A2E34" : "#7A6A5A"} strokeWidth={16} />
        <line x1={230} y1={170} x2={1010} y2={170} stroke={after ? "#3A2E34" : "#7A6A5A"} strokeWidth={16} />
        {after && [[320, -100, 260, 220], [700, 200, 860, 420], [520, 300, 400, 470]].map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#E9EFF8" strokeWidth={4} opacity={0.6} />)}
        {/* the concrete stairwell (what shielded them) */}
        <rect x={1300} y={-1100} width={420} height={FLOOR + 1100} fill={after ? "#5E5A62" : "#6B7290"} stroke="rgba(255,255,255,0.2)" strokeWidth={4} />
        {new Array(9).fill(0).map((_, i) => <path key={i} d={`M ${1320} ${FLOOR - i * 70} L ${1700} ${FLOOR - i * 70} L ${1700} ${FLOOR - i * 70 - 12}`} stroke="rgba(255,255,255,0.18)" strokeWidth={4} fill="none" />)}
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill={after ? "#2E2630" : "#3A3048"} />
        <line x1={-1000} y1={FLOOR} x2={2900} y2={FLOOR} stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
        {/* drafting desks with ship plans */}
        {[[500, 0], [960, 1]].map(([x, k]) => (
          <g key={x} transform={after ? `rotate(${k ? 8 : -6} ${x} ${FLOOR})` : undefined}>
            <rect x={x - 150} y={FLOOR - 230} width={300} height={22} fill="#7A5A40" />
            <rect x={x - 130} y={FLOOR - 208} width={16} height={208} fill="#6A4C36" />
            <rect x={x + 114} y={FLOOR - 208} width={16} height={208} fill="#6A4C36" />
            <g transform={`rotate(-14 ${x} ${FLOOR - 240})`}>
              <rect x={x - 140} y={FLOOR - 330} width={280} height={96} fill="#2E5A9A" />
              <path d={`M ${x - 110} ${FLOOR - 270} Q ${x} ${FLOOR - 250} ${x + 110} ${FLOOR - 270} L ${x + 90} ${FLOOR - 300} L ${x - 90} ${FLOOR - 300} Z`} fill="none" stroke="#CFE0FF" strokeWidth={3} />
            </g>
          </g>
        ))}
        <circle cx={ys[0]} cy={ys[1] + 60} r={300} fill={`rgba(255,240,210,${0.1 + glow * 0.3})`} />
        <Figure pose={boss} />
        <Figure pose={yam} />
        <Bandages pose={yam} />
        {papers}
        <Particles t={T} n={36} x0={200} x1={1700} y0={-500} y1={FLOOR} kind={after ? "ash" : "dust"} size={after ? 6 : 5} seed={3} o={0.8} />
      </W>
      <W depth={1.4} blur={8}><rect x={-600} y={-1200} width={300} height={3000} fill="#2A2436" /></W>
      <Whiteout o={white} />
    </>
  );
};

// ================================================================ HIROSHIMA, 6 AUGUST: the morning street, the flash, after
const Street: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const afterF = act === "burns";
  const flash = act === "flash";
  const white = flash ? snap(t, 1.78, 0, 1, 0.1) * (1 - ease(t, 2.1, 2.4, 0, 0.15)) : afterF ? Math.max(0, 0.7 - t * 1.4) : 0;
  const walkBack = act === "back";
  const walking = act === "street" || walkBack;
  const yam = afterF
    ? fig("yama", abs, { x: 960, y: FLOOR, mode: "kneel", lean: 30, brow: 9, browArch: 0.4, eyeOpen: 0.45, mouth: -0.5, hands: [[6, -232], [56, -150]], headTilt: 22 })
    : act === "stamp"
      ? fig("yama", abs, { x: 900, y: FLOOR, curve: 0.3, hipShift: 6, expr: t > 0.4 ? "shock" : undefined, brow: 4, browArch: 1.4, look: -0.3, headTilt: t > 0.4 ? -8 : 0,
        hands: t < 0.45 ? [[10, -210], [40, -200]] : [[20, -190], [50, -260]] })
      : fig("yama", abs, { x: walking ? 700 + (walkBack ? -1 : 1) * t * 110 : 900, y: FLOOR, facing: walkBack ? -1 : 1, stride: walking ? 30 : 0, phase: abs / 7, armSwing: walking ? 16 : 0,
        curve: 0.3, hipShift: 8, expr: act === "home" ? "joy" : flash && t > 1.5 ? "shock" : undefined, mouth: 0.5, look: flash && t > 1.4 ? 0.8 : 0.2,
        headTilt: flash && t > 1.5 ? -14 : 0, hands: flash && t > 1.6 ? [[30, -250], [70, -262]] : walking ? undefined : [[-30, -150], [40, -150]] });
  const ys = worldPoint(yam, skeleton(yam).head);
  const sky = afterF ? "linear-gradient(180deg, #2A1418 0%, #6A2A22 40%, #B8502E 75%, #E08A4A 100%)" : "linear-gradient(180deg, #4E6E9E 0%, #8AA6C8 45%, #F2D2A2 85%, #FFE8C2 100%)";
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: sky }} /></Fixed>
      <W depth={0.3}>
        <path d={path([[-1400, 560], [-600, 300], [100, 420], [800, 240], [1500, 380], [2300, 260], [3300, 420], [3300, 2400], [-1400, 2400]])} fill={afterF ? "#3A2026" : "#6A86A6"} opacity={0.8} />
        {afterF && <MushroomCloud x={1180} y={420} s={1.1} t={t} />}
      </W>
      <W depth={0.65}>
        {[-300, 120, 520, 1500, 1900, 2300].map((x, i) => <House key={i} x={x} w={300} h={260 + (i % 3) * 40} dark={afterF ? 1 : 0} seed={i} />)}
      </W>
      <W>
        {[300, 1700].map((x, i) => <House key={i} x={x} w={420} h={320 + i * 40} dark={afterF ? 1 : 0} seed={i + 9} />)}
        {/* telephone poles and wires */}
        {[0, 1150, 2300].map((x) => <rect key={x} x={x - 8} y={-200} width={16} height={FLOOR + 200} fill="#3A3040" />)}
        <path d="M 0 -150 Q 575 -60 1150 -150 Q 1725 -60 2300 -150" stroke="#2A2230" strokeWidth={4} fill="none" />
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill={afterF ? "#2A1E22" : "#8A7A6A"} />
        <line x1={-1000} y1={FLOOR} x2={2900} y2={FLOOR} stroke="rgba(255,255,255,0.22)" strokeWidth={3} />
        {afterF && new Array(6).fill(0).map((_, i) => (
          <path key={i} d={`M ${200 + i * 300} ${FLOOR} q ${-30 - i * 5} ${-200 - t * 60} ${20} ${-420 - t * 80}`} stroke="rgba(60,40,44,0.7)" strokeWidth={60} fill="none" strokeLinecap="round" />
        ))}
        <circle cx={ys[0]} cy={ys[1] + 120} r={340} fill={afterF ? "rgba(255,120,60,0.12)" : "rgba(255,230,180,0.14)"} />
        <Figure pose={yam} />
        {afterF && <>
          {/* burns, shown gently, and the ringing ears */}
          <ellipse cx={ys[0] + 24} cy={ys[1] + 70} rx={14} ry={9} fill="rgba(255,120,100,0.4)" />
          <ellipse cx={ys[0] - 30} cy={ys[1] + 120} rx={16} ry={10} fill="rgba(255,120,100,0.35)" />
          {[0, 1].map((k) => <path key={k} d={`M ${ys[0] - 52 - k * 16} ${ys[1] - 6 - k * 12} q ${-12} ${-10} 0 ${-24}`} stroke="#FFE3B0" strokeWidth={3} fill="none" opacity={0.3} />)}
        </>}
        {act === "home" && (
          <g transform={`translate(${ys[0] + 170} ${ys[1] - 190}) scale(${snap(t, 0.5, 0.3, 1, 0.25)})`} opacity={snap(t, 0.5, 0, 1, 0.2)}>
            {[[-120, 150, 12], [-90, 110, 18]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#F4EEDD" />)}
            <ellipse cx={20} cy={0} rx={150} ry={110} fill="#F4EEDD" stroke="#E9C98A" strokeWidth={4} />
            <Figure pose={{ ...fig("wife", abs + 20, { x: 30, y: 85, scale: 0.42, facing: -1, expr: "joy", mouth: 0.6 }) }} />
            <ellipse cx={-10} cy={30} rx={22} ry={15} fill="#F2E6D6" stroke="#E58FA8" strokeWidth={3} />
            <circle cx={-20} cy={26} r={10} fill="#F2F3F7" />
          </g>
        )}
        {/* a briefcase */}
        {!afterF && act !== "stamp" && <rect x={worldPoint(yam, skeleton(yam).arms[0].hand)[0] - 24} y={worldPoint(yam, skeleton(yam).arms[0].hand)[1]} width={48} height={34} rx={6} fill="#5A3E2E" />}
        <Particles t={T} n={afterF ? 60 : 30} x0={0} x1={2000} y0={-900} y1={FLOOR} kind={afterF ? "ember" : "dust"} size={afterF ? 5 : 4} seed={2} o={0.85} wind={afterF ? 30 : 6} />
        {afterF && <Particles t={T} n={50} x0={0} x1={2000} y0={-900} y1={FLOOR} kind="ash" size={6} seed={6} o={0.7} wind={20} />}
      </W>
      <W depth={1.4} blur={8}>{[200, 1750].map((x) => <rect key={x} x={x} y={-1200} width={140} height={3000} fill="#2A2230" opacity={0.85} />)}</W>
      <Whiteout o={white} />
    </>
  );
};

// ================================================================ THE NIGHT SHELTER, THE TRAIN
const Shelter: React.FC<SetProps> = ({ abs }) => {
  const T = abs / 60;
  const yam = fig("yama", abs, { x: 900, y: FLOOR - 10, mode: "lie", headTilt: -16, eyeOpen: 0.5, expr: "pain", brow: 8, hands: [[40, -11], [100, -11]] });
  const c1 = fig("colleague", abs + 30, { x: 620, y: FLOOR, mode: "sit", brow: 7, browArch: 0.5, mouth: -0.4, look: 0.6 });
  const c2 = fig("colleague", abs + 70, { x: 1300, y: FLOOR, mode: "sit", facing: -1, brow: 8, browArch: 0.5, mouth: -0.4, look: 0.5, scale: 0.95 });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#1A1418" }} /></Fixed>
      <W>
        <path d={path([[-1000, -1100], [2900, -1100], [2900, FLOOR + 1400], [-1000, FLOOR + 1400]])} fill="#3A2C26" />
        <path d={`M 200 ${FLOOR} L 200 -100 Q 960 -420 1720 -100 L 1720 ${FLOOR} Z`} fill="#2A201C" />
        {[400, 960, 1520].map((x) => <rect key={x} x={x - 14} y={-260} width={28} height={FLOOR + 260} fill="#5A4030" />)}
        <rect x={160} y={-200} width={1600} height={30} fill="#5A4030" />
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#2A1E18" />
        <rect x={560} y={FLOOR - 16} width={800} height={16} fill="#8A7A4A" />
        {/* the lantern: the one warm light */}
        <line x1={1120} y1={-170} x2={1120} y2={120} stroke="#5A4030" strokeWidth={4} />
        <rect x={1094} y={120} width={52} height={70} rx={10} fill="#FFD58A" />
        <circle cx={1120} cy={160} r={420} fill="rgba(255,200,120,0.16)" />
        <Figure pose={c1} />
        <Figure pose={yam} />
        <Bandages pose={yam} arm={false} />
        <Figure pose={c2} />
        <Particles t={T} n={30} x0={300} x1={1700} y0={-300} y1={FLOOR} kind="dust" size={4} seed={9} o={0.8} />
      </W>
    </>
  );
};
const Train: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const scroll = (T * 600) % 1200;
  const sign = act === "sign";
  const yam = fig("yama", abs, { x: 900, y: FLOOR - 140, mode: "sit", facing: -1, expr: "pain", brow: 7, browArch: 0.5, look: -0.8, headTilt: -6, hands: [[44, -40], [70, -48]] });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #2E3A66 0%, #C88A6A 70%, #F2C28A 100%)" }} /></Fixed>
      <W depth={0.4}>
        <g transform={`translate(${-scroll * 0.4} 0)`}>
          {[0, 1200, 2400].map((o) => <path key={o} d={path([[o - 600, 600], [o - 200, 360], [o + 200, 460], [o + 600, 320], [o + 1000, 480], [o + 1400, 600], [o + 1400, 2400], [o - 600, 2400]])} fill="#3E4A6A" />)}
        </g>
      </W>
      <W depth={0.8}>
        <g transform={`translate(${-scroll} 0)`}>
          {[0, 600, 1200, 1800, 2400].map((x) => <rect key={x} x={x} y={100} width={14} height={600} fill="#2A2234" />)}
        </g>
        {sign && (
          <g transform={`translate(${ease(t, 0, 0.6, 220, 0)} 0)`}>
            <rect x={300} y={160} width={560} height={150} rx={10} fill="#E9EFF8" stroke="#2A2234" strokeWidth={10} />
            <text x={580} y={262} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={80} fill="#B3263A" letterSpacing="2">NAGASAKI</text>
          </g>
        )}
      </W>
      <W>
        {/* the carriage: window frame, seat */}
        <path d={`M -1000 -1100 L 2900 -1100 L 2900 ${FLOOR + 1400} L -1000 ${FLOOR + 1400} Z M 260 40 L 1660 40 L 1660 700 L 260 700 Z`} fill="#4A3A34" fillRule="evenodd" />
        <rect x={260} y={40} width={1400} height={660} fill="none" stroke="#2A2024" strokeWidth={24} />
        <rect x={700} y={FLOOR - 180} width={520} height={60} rx={14} fill="#6A3A3A" />
        <rect x={1180} y={FLOOR - 420} width={60} height={300} rx={14} fill="#6A3A3A" />
        <circle cx={960} cy={FLOOR - 300} r={360} fill="rgba(255,200,150,0.12)" />
        <Figure pose={yam} />
        <Bandages pose={yam} />
        <Particles t={T} n={20} x0={300} x1={1700} y0={-200} y1={FLOOR} kind="dust" size={4} seed={4} o={0.7} />
      </W>
    </>
  );
};

// ================================================================ WHY HE LIVED (infographic): 3 km, the hills, the stairwell
const Explain: React.FC<SetProps> = ({ t, abs }) => {
  const T = abs / 60;
  const km = ease(t, 0.05, 0.6, 0, 1);      // the 3 km, at once
  const hill = ease(t, 0.75, 1.15, 0, 1);    // "hills"
  const stair = ease(t, 1.95, 2.35, 0, 1);   // "stairwell"
  const wave = ((t * 0.9) % 1);
  const label = (x: number, y: number, s: string, o: number, c = "#F0EAD5", fs = 84) => <text x={x} y={y} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={fs} fill={c} opacity={o}>{s}</text>;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #141A33 0%, #1E2750 100%)" }} /></Fixed>
      <W>
        {new Array(30).fill(0).map((_, i) => <line key={`g${i}`} x1={-200 + i * 90} y1={-1200} x2={-200 + i * 90} y2={2200} stroke="rgba(140,170,255,0.07)" strokeWidth={2} />)}
        <g transform="translate(900 -450) scale(0.66) translate(-960 0)">
        {/* the cross-section: blast point, ground, the hill, the office with its stairwell */}
        <line x1={300} y1={700} x2={1650} y2={700} stroke="#9FB4E8" strokeWidth={5} />
        <circle cx={420} cy={520} r={40} fill="#FFE7A8" style={{ filter: "drop-shadow(0 0 30px rgba(255,230,160,0.9))" }} />
        {[0, 1, 2].map((k) => {
          const u = (wave + k / 3) % 1;
          const r = 60 + u * 1100;
          const blocked = hill > 0.5;
          return <path key={k} d={`M ${420 + r * Math.cos(-0.5)} ${520 + r * Math.sin(-0.5)} A ${r} ${r} 0 0 1 ${420 + r * Math.cos(0.32)} ${520 + r * Math.sin(0.32)}`} stroke="#FFB23F"
            strokeWidth={6} fill="none" opacity={(1 - u) * (blocked && r > 700 ? 0.25 : 0.9)} />;
        })}
        <path d={`M 900 700 Q 1040 ${700 - 280 * hill} 1180 700 Z`} fill="#4E6656" stroke="#9FB4E8" strokeWidth={4} opacity={0.4 + 0.6 * hill} />
        <g transform="translate(1330 520)">
          <rect x={0} y={0} width={220} height={180} fill="#3A4566" stroke="#9FB4E8" strokeWidth={4} />
          <rect x={150} y={0} width={70} height={180} fill={stair > 0.5 ? "#9FB4E8" : "#4A5680"} opacity={0.9} />
          {new Array(5).fill(0).map((_, i) => <path key={i} d={`M 150 ${170 - i * 34} L 220 ${170 - i * 34}`} stroke="#1E2750" strokeWidth={4} />)}
          <g opacity={stair}><circle cx={185} cy={110} r={20} fill="#F2F3F7" style={{ filter: "drop-shadow(0 0 12px rgba(230,240,255,0.9))" }} /><path d="M 165 100 Q 185 84 205 100 Z" fill="#2E3A5A" /></g>
        </g>
        {/* 3 km */}
        <path d={`M 420 760 L ${420 + 1020 * km} 760`} stroke="#F0EAD5" strokeWidth={5} strokeDasharray="14 10" />
        {label(930, 850, "3 KM", km, "#F0EAD5", 100)}
        {label(420, 430, "BOMB", 1, "#FFE7A8", 80)}
        {label(1040, 380, "HILLS", hill, "#8FD0A0", 90)}
        {label(1400, 470, "STAIRWELL", stair, "#C9E0FF", 64)}
        {label(960, 200, "NAGASAKI", 1, "#FF8A80", 90)}
        </g>
        <Particles t={T} n={30} x0={300} x1={1700} y0={-600} y1={1500} kind="dust" size={4} seed={6} o={0.35} />
      </W>
    </>
  );
};

// ================================================================ THE RUINS, HOME, THE SICKBED, 2009
const Ruins: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const reunion = act === "alive";
  const yam = reunion
    ? fig("yama", abs, { x: 860, y: FLOOR, curve: 0.3, lean: 10, expr: "cry", brow: 6, browArch: 1.2, mouth: 0.6, look: 0.8, hands: [[90, -190], [120, -210]] })
    : fig("yama", abs, { x: 500 + t * 260, y: FLOOR, stride: 46, phase: abs / 5, armSwing: 26, lean: 14, expr: "panic", brow: 9, browArch: 0.5, look: 0.6 });
  const wife = fig("wife", abs + 20, { x: 1080, y: FLOOR, facing: -1, curve: 0.3, expr: reunion ? "cry" : undefined, brow: 5, browArch: 1.3, mouth: 0.4, look: 0.6, hands: [[50, -170], [70, -160]] });
  const wh = worldPoint(wife, skeleton(wife).arms[1].hand);
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #2A1E26 0%, #6A4A4A 55%, #A06A56 100%)" }} /></Fixed>
      <W depth={0.35}><MushroomCloud x={1500} y={560} s={0.6} t={t + 4} o={0.6} /></W>
      <W depth={0.65}>
        {[-200, 300, 800, 1400, 1900].map((x, i) => (
          <g key={i}>
            <path d={path([[x - 160, FLOOR], [x - 120, FLOOR - 200 - (i % 2) * 80], [x - 20, FLOOR - 140], [x + 60, FLOOR - 260], [x + 160, FLOOR]])} fill="#2E2228" />
            <line x1={x - 140} y1={FLOOR - 40} x2={x + 140} y2={FLOOR - 220} stroke="#4A3A34" strokeWidth={14} />
          </g>
        ))}
      </W>
      <W>
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#2A1E22" />
        <line x1={-1000} y1={FLOOR} x2={2900} y2={FLOOR} stroke="rgba(255,255,255,0.15)" strokeWidth={3} />
        {[[200, 40], [1500, 60], [700, 30]].map(([x, h], i) => <path key={i} d={path([[x - 90, FLOOR], [x - 40, FLOOR - h], [x + 50, FLOOR - h * 0.6], [x + 90, FLOOR]])} fill="#3A2E30" />)}
        <circle cx={yam.x!} cy={FLOOR - 160} r={330} fill="rgba(255,190,140,0.1)" />
        {reunion && <Figure pose={wife} />}
        {reunion && (
          // the baby, a bundle in her arms
          <g transform={`translate(${wh[0] - 10} ${wh[1] - 30})`}>
            <ellipse cx={0} cy={0} rx={44} ry={30} fill="#F2E6D6" stroke="#E58FA8" strokeWidth={4} />
            <circle cx={-22} cy={-6} r={20} fill="#F2F3F7" />
            <path d="M -28 -6 q 4 -4 8 0 M -18 -6 q 4 -4 8 0" stroke="#383646" strokeWidth={3} fill="none" />
          </g>
        )}
        <Figure pose={yam} />
        <Bandages pose={yam} />
        <Particles t={T} n={60} x0={0} x1={2000} y0={-900} y1={FLOOR} kind="ash" size={6} seed={6} o={0.75} wind={20} />
      </W>
      <W depth={1.4} blur={8}><path d={path([[-600, FLOOR + 400], [-200, FLOOR - 60], [100, FLOOR + 400]])} fill="#1E1418" /></W>
    </>
  );
};
const Sickbed: React.FC<SetProps> = ({ abs }) => {
  const T = abs / 60;
  const yam = fig("yama", abs, { x: 860, y: FLOOR - 20, mode: "lie", headTilt: -20, eyeOpen: 0.45, expr: "panic", brow: 8, browArch: 0.5, hands: [[40, -11], [100, -11]] });
  const wife = fig("wife", abs + 20, { x: 1170, y: FLOOR, mode: "kneel", facing: -1, lean: 22, brow: 8, browArch: 0.6, mouth: -0.4, look: 0.6, hands: [[150, -90], [120, -70]] });
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#1E1A2A" }} /></Fixed>
      <W>
        <rect x={-1000} y={-1100} width={3900} height={FLOOR + 1100} fill="#3A3448" />
        {/* paper window (shoji), night outside */}
        <rect x={300} y={-200} width={560} height={600} fill="#2A2E4A" stroke="#6A5A4A" strokeWidth={18} />
        {[1, 2].map((k) => <line key={k} x1={300 + k * 187} y1={-200} x2={300 + k * 187} y2={400} stroke="#6A5A4A" strokeWidth={8} />)}
        {[1, 2, 3].map((k) => <line key={k} x1={300} y1={-200 + k * 150} x2={860} y2={-200 + k * 150} stroke="#6A5A4A" strokeWidth={8} />)}
        <circle cx={720} cy={-80} r={34} fill="#EEF2FF" opacity={0.7} />
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#5A4A3A" />
        <rect x={560} y={FLOOR - 30} width={640} height={30} rx={10} fill="#D9CFC0" />
        <rect x={1300} y={FLOOR - 50} width={80} height={50} rx={8} fill="#7A8AA6" />
        <circle cx={1060} cy={FLOOR - 200} r={360} fill="rgba(255,200,130,0.12)" />
        <Figure pose={yam} />
        <Bandages pose={yam} arm={false} />
        <Figure pose={wife} />
        <rect x={worldPoint(wife, skeleton(wife).arms[1].hand)[0] - 30} y={worldPoint(wife, skeleton(wife).arms[1].hand)[1] - 10} width={60} height={20} rx={8} fill="#E9EFF8" />
        <Particles t={T} n={24} x0={300} x1={1700} y0={-300} y1={FLOOR} kind="dust" size={4} seed={8} o={0.7} />
      </W>
    </>
  );
};
const Today: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const smile = act === "end" || t > 3.6;
  const yam = fig("yama", abs, { x: 900, y: FLOOR, curve: 0.55, lean: 6, scale: 0.97, expr: smile ? "joy" : undefined, brow: 2, browArch: 1.3, mouth: 0.5, look: smile ? 0.6 : -0.5,
    hands: [[-60, -120], [80, -190]] });
  const hand = worldPoint(yam, skeleton(yam).arms[1].hand);
  const cane = worldPoint(yam, skeleton(yam).arms[0].hand);
  const head = worldPoint(yam, skeleton(yam).head);
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#3A2E3E" }} /></Fixed>
      <W>
        <rect x={-1000} y={-1100} width={3900} height={FLOOR + 1100} fill="#5A4A5E" />
        <rect x={1200} y={-80} width={360} height={460} fill="#E9C98A" opacity={0.55} />
        <path d="M 1200 380 L 700 1500 L 2000 1500 L 1560 380 Z" fill="rgba(255,220,150,0.12)" />
        <rect x={-1000} y={FLOOR} width={3900} height={1400} fill="#3E3044" />
        <rect x={300} y={500} width={360} height={30} rx={8} fill="#7A5A44" />
        <rect x={330} y={530} width={20} height={FLOOR - 530} fill="#6A4C36" />
        <rect x={610} y={530} width={20} height={FLOOR - 530} fill="#6A4C36" />
        <circle cx={900} cy={FLOOR - 200} r={420} fill="rgba(255,214,150,0.16)" />
        <line x1={cane[0]} y1={cane[1]} x2={cane[0] - 10} y2={FLOOR} stroke="#6A4C36" strokeWidth={10} strokeLinecap="round" />
        <Figure pose={yam} />
        {/* glasses (older now) */}
        <g transform={`translate(${head[0] + 10} ${head[1] + 2})`}>
          {[-14, 14].map((x) => <circle key={x} cx={x} cy={0} r={11} fill="none" stroke="#3A3040" strokeWidth={3} />)}
        </g>
        {/* the certificate: officially a survivor of both */}
        <g transform={`translate(${hand[0] - 70} ${hand[1] - 30}) rotate(-6) scale(0.8)`}>
          <rect x={0} y={0} width={150} height={190} fill="#F4EEDD" stroke="#C9B48A" strokeWidth={4} />
          {[30, 52, 74, 96, 118].map((y) => <line key={y} x1={18} y1={y} x2={132} y2={y} stroke="#9A8A6A" strokeWidth={3} />)}
          <circle cx={108} cy={158} r={18} fill="#C0283A" />
          <text x={75} y={22} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={16} fill="#5A4A3A">2009</text>
        </g>
        <Particles t={T} n={30} x0={200} x1={1700} y0={-400} y1={FLOOR} kind="dust" size={5} seed={11} o={0.9} />
      </W>
      <W depth={1.4} blur={8}><rect x={1700} y={-1200} width={260} height={3000} fill="#2A2436" /></W>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = { office: Office, street: Street, shelter: Shelter, train: Train, explain: Explain, ruins: Ruins, sickbed: Sickbed, today: Today };
