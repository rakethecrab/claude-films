import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { CamLayer } from "../../shared/Camera";
import { basePose, Figure, harnessAt, Pose } from "../../shared/v2/Figure";
import {
  Block2, Ceiling2, Cluster2, Ground2, Icicles2, IceWall2, Lantern2, Layer, Orb, PAL, Pool, Range2, Rock2, Rope2, Serac2, Sky2, Snow2, Tent2, WallIcicles2, yOn,
} from "../../shared/v2/Set";
import { rand } from "../../shared/wobble";
import type { SetId } from "./timeline";

type Pt = [number, number];
export type SetProps = { act: string; t: number; abs: number; dur: number };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const snap = (t: number, at: number, from: number, to: number, len = 0.15) =>
  interpolate(t, [at, at + len], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });

// blinks: irregular, 8 frames at 60 fps
const blink = (abs: number, seed: number) => {
  const period = 150 + Math.floor(rand(seed) * 120);
  const ph = (abs + seed * 37) % period;
  return ph < 8 ? [0.5, 0.15, 0.1, 0.1, 0.1, 0.15, 0.5, 0.8][ph] : 1;
};
const fig = (who: "pip" | "simon", abs: number, p: Partial<Pose>): Partial<Pose> => ({ ...basePose, who, t: abs, eyeOpen: blink(abs, who === "pip" ? 3 : 7), ...p });
const Fixed: React.FC<{ children: React.ReactNode }> = ({ children }) => <CamLayer depth={0}>{children}</CamLayer>;
const W: React.FC<{ children: React.ReactNode; depth?: number; blur?: number }> = ({ children, depth = 1, blur }) => (
  <CamLayer depth={depth}><Layer style={blur ? { filter: `blur(${blur}px)` } : undefined}>{children}</Layer></CamLayer>
);

// ================================================================ SUMMIT
const SUMMIT: Pt[] = [[-900, 1500], [300, 990], [780, 712], [890, 662], [1130, 664], [1240, 712], [1700, 990], [2800, 1500]];
const Summit: React.FC<SetProps> = ({ act, t, abs }) => {
  const up = act === "cheer";
  const k = snap(t, 0.05, 0, 1);
  const bounce = up ? Math.abs(Math.sin(t * 5)) * 6 * k : 0;
  const simon = fig("simon", abs, { x: 900, y: 662 - bounce * 0.6, headlamp: 0.9, brow: -6, browArch: 1.4, mouth: 0.8, curve: 0.4, hands: up && k > 0.5 ? [[-14, -120], [30, -300]] : undefined });
  const pip = fig("pip", abs, act === "shrug"
    ? { x: 1110, y: 664, facing: -1, headlamp: 0.9, brow: -2, browArch: 1.8, mouth: 0.9, hands: [[-70, -150], [80, -160]], hipShift: 10, curve: 0.5, headTilt: -8 }
    : { x: 1110, y: 664 - bounce, facing: -1, headlamp: 0.9, brow: -4, browArch: 1.6, mouth: 1, mouthOpen: act === "cheer" ? 0.5 : 0, hands: up && k > 0.5 ? [[-26, -300], [34, -310]] : undefined, squash: 1 - bounce * 0.01 });
  return (
    <>
      <Fixed><Sky2 t={abs / 60} /></Fixed>
      <W depth={0.1}><Orb x={1520} y={270} /></W>
      <CamLayer depth={0.35}><Range2 dy={330} /></CamLayer>
      <W>
        <Serac2 x={1720} y={yOn(SUMMIT, 1720) + 30} w={170} h={250} seed={7} dim={0.85} />
        <Serac2 x={240} y={yOn(SUMMIT, 240) + 30} w={190} h={300} seed={3} dim={0.85} />
        <Ground2 top={SUMMIT} />
        <Serac2 x={560} y={yOn(SUMMIT, 560)} w={120} h={190} seed={5} />
        <Cluster2 x={790} y={yOn(SUMMIT, 790)} s={0.7} seed={2} />
        <Rock2 x={1300} y={yOn(SUMMIT, 1300)} s={0.6} seed={9} />
        <Block2 x={420} y={yOn(SUMMIT, 420)} s={0.8} seed={12} />
        <Rope2 pts={[harnessAt(simon), harnessAt(pip)]} sag={26} />
        <Figure pose={simon} />
        <Figure pose={pip} />
      </W>
    </>
  );
};

// ================================================================ WALL (the west face, tiny climbers near the top)
const Wall: React.FC<SetProps> = ({ abs }) => {
  const face: Pt[] = [[150, 1500], [620, 760], [930, 300], [1080, 190], [1200, 250], [1520, 720], [1950, 1500]];
  return (
    <>
      <Fixed><Sky2 t={abs / 60} /></Fixed>
      <W depth={0.1}><Orb x={1600} y={240} r={30} /></W>
      <CamLayer depth={0.35}><Range2 dy={240} /></CamLayer>
      <W>
        <path d={"M " + face.map((p) => p.join(" ")).join(" L ") + " Z"} fill={PAL.iceDark} />
        <path d={`M 1080 190 L 1200 250 L 1520 720 L 1950 1500 L 1100 1500 Z`} fill={PAL.iceMid} />
        {[0.25, 0.4, 0.55, 0.7, 0.85].map((k, i) => (
          <path key={i} d={`M ${1080 - 700 * k} ${190 + 1100 * k} Q ${1080} ${190 + 1100 * k + 30} ${1080 + 650 * k} ${190 + 1100 * k - 10}`} stroke={PAL.iceEdge} strokeOpacity={0.22} strokeWidth={2} fill="none" />
        ))}
        {[[900, 430], [1160, 500], [780, 700], [1300, 780], [1000, 920]].map(([x, y], i) => {
          const w = 90 + rand(i) * 70;
          return <path key={i} d={`M ${x - w / 2} ${y} Q ${x} ${y - 12} ${x + w / 2} ${y - 4} L ${x + w / 2 - 8} ${y + 6} Q ${x} ${y + 2} ${x - w / 2 + 6} ${y + 8} Z`} fill={PAL.snow} opacity={0.8} />;
        })}
        <path d={`M 1000 220 Q 1080 160 1160 220 L 1140 232 Q 1080 200 1020 234 Z`} fill={PAL.snow} />
        <path d={"M " + face.slice(1, 6).map((p) => p.join(" ")).join(" L ")} stroke={PAL.edge} strokeWidth={3} fill="none" />
        <Figure pose={fig("simon", abs, { x: 1062, y: 206, scale: 0.16, headlamp: 1 })} />
        <Figure pose={fig("pip", abs, { x: 1100, y: 204, scale: 0.16, headlamp: 1, facing: -1 })} />
      </W>
    </>
  );
};

// ================================================================ RIDGE (walk, break, land, after)
const ridgeY = (x: number, s: number) => 700 + Math.sin((x + s) / 130) * 10 + Math.sin((x + s) / 53) * 5;
const ridgeLine = (s: number, from = -1200, to = 3100): Pt[] => {
  const pts: Pt[] = [];
  for (let x = from; x <= to; x += 40) pts.push([x, ridgeY(x, s)]);
  return pts;
};
const BREAK_X = 1030;
const LEDGE_Y = 900;
const LEDGE: Pt[] = [[BREAK_X - 60, LEDGE_Y], [1700, LEDGE_Y - 6], [3100, LEDGE_Y + 4]];
const Ridge: React.FC<SetProps> = ({ act, t, abs }) => {
  const walking = act === "walk" || (act === "break" && t < 0.55);
  const s = act === "walk" ? (abs / 60) * 140 : act === "break" ? 1400 + Math.min(t, 0.55) * 140 : 1477;
  const broken = (act === "break" && t >= 0.55) || act === "land" || act === "after";
  const top0 = ridgeY(1100, s);
  const ft = act === "break" ? interpolate(t, [0.55, 0.95], [0, 1], clamp) : 1;
  const pipFalling = act === "break" && t >= 0.55 && ft < 1;
  const landed = (act === "break" && ft >= 1) || act === "land" || act === "after";
  const sq = act === "land" ? interpolate(t, [0, 0.03, 0.1, 0.18], [0.72, 0.78, 1.05, 1], clamp) : 1;
  const walk = { stride: 46, lift: 16, armSwing: 20, lean: 4, phase: s / 46 };
  const simonX = act === "after" ? 960 : 760;
  const simon = fig("simon", abs, {
    x: simonX, y: ridgeY(simonX, s), headlamp: 0.9, ...(walking ? { ...walk, phase: s / 46 + 1.3 } : {}),
    lean: act === "after" ? 6 : broken ? -14 : 4, brow: broken ? 18 : 2, browArch: broken ? 1.8 : 1, mouthOpen: broken && act !== "after" ? 0.4 : 0, headTilt: act === "after" ? 22 : 0, look: act === "after" ? 1 : 0,
  });
  const pip = landed
    ? fig("pip", abs, { x: 1140, y: LEDGE_Y, mode: "sit", brokenLeg: true, headlamp: 0.8, squash: sq, brow: 24, mouthOpen: act === "land" ? 0.5 : 0, mouth: -0.8, eyeOpen: act === "after" ? 0.6 : 0.3, headTilt: act === "after" ? -10 : 6 })
    : fig("pip", abs, { x: 1100 + (pipFalling ? ft * 40 : 0), y: pipFalling ? top0 + (LEDGE_Y - top0) * ft * ft : ridgeY(1100, s), headlamp: 0.9, ...(walking ? walk : {}), brow: pipFalling ? 24 : 6, mouthOpen: pipFalling ? 0.6 : 0, hands: pipFalling ? [[-40, -300], [50, -290]] : undefined });
  return (
    <>
      <Fixed><Sky2 t={abs / 60} /></Fixed>
      <W depth={0.1}><Orb x={1560} y={250} /></W>
      <CamLayer depth={0.35}><Range2 scroll={s} dy={170} /></CamLayer>
      <W>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const x = (((i * 560 + rand(i + 40) * 200 - s * 0.8) % 3920) + 3920) % 3920 - 1000;
          return <Serac2 key={i} x={x} y={830} w={150 + rand(i + 50) * 100} h={210 + rand(i + 60) * 170} seed={i + 20} dim={0.8} />;
        })}
        {broken ? (
          <>
            <Ground2 top={[...ridgeLine(s, -1200, BREAK_X), [BREAK_X + 8, LEDGE_Y + 40]]} />
            <Ground2 top={LEDGE} />
            <Serac2 x={1650} y={LEDGE_Y - 4} w={200} h={260} seed={31} />
            <Cluster2 x={1400} y={LEDGE_Y - 2} s={0.7} seed={17} />
            {act === "break" && t < 1.2 && [0, 1, 2].map((i) => {
              const tt = t - 0.55;
              const cx = 1110 + i * 50 + tt * (i - 1) * 120;
              const cy = top0 + 20 + tt * tt * 2600 + i * 6;
              return <ellipse key={i} cx={cx} cy={cy} rx={30 - i * 6} ry={22 - i * 4} fill={PAL.snow} transform={`rotate(${tt * 400 * (i + 1)} ${cx} ${cy})`} />;
            })}
          </>
        ) : (
          <Ground2 top={ridgeLine(s)} />
        )}
        <Rope2 pts={[harnessAt(simon), harnessAt(pip)]} sag={walking ? 60 : 6} />
        <Figure pose={simon} />
        <Figure pose={pip} />
      </W>
      <Fixed><Snow2 t={abs / 60} count={30} wind={0.5} /></Fixed>
    </>
  );
};

// ================================================================ INSERTS
const Leg: React.FC<SetProps> = ({ t }) => (
  <>
    <Fixed><AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, #33406A 0%, #1A2238 70%)" }} /></Fixed>
    <W>
      <Ground2 top={[[-900, 820], [2800, 812]]} band={30} />
      <g filter="url(#legGlow)">
        <defs>
          <filter id="legGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation={14} result="a" />
            <feFlood floodColor="#E6EDFF" floodOpacity={0.4} />
            <feComposite in2="a" operator="in" result="g" />
            <feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <path d="M -200 520 Q 400 560 820 640 L 1120 330" stroke="#F2F3F7" strokeWidth={96} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <ellipse cx={1150} cy={300} rx={70} ry={46} fill="#F2F3F7" transform="rotate(-50 1150 300)" />
      </g>
      {new Array(8).fill(0).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const r0 = 70 + t * 160;
        return <line key={i} x1={820 + Math.cos(a) * r0} y1={640 + Math.sin(a) * r0} x2={820 + Math.cos(a) * (r0 + 70)} y2={640 + Math.sin(a) * (r0 + 70)} stroke={PAL.rope} strokeWidth={8} strokeLinecap="round" opacity={Math.max(0, 1 - t * 2.2)} />;
      })}
    </W>
  </>
);
const Hands: React.FC<SetProps> = ({ t }) => {
  const flow = t * 600;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #33406A 0%, #1A2238 70%)" }} /></Fixed>
      <W>
        <Ground2 top={[[-900, 900], [2800, 880]]} band={30} />
        <path d="M -100 200 L 2000 950" stroke={PAL.rope} strokeWidth={34} strokeLinecap="round" />
        <path d="M -100 200 L 2000 950" stroke="#B23E34" strokeWidth={34} strokeDasharray="14 30" strokeDashoffset={-flow} />
        {[[760, 470], [1040, 570]].map(([x, y], i) => (
          <g key={i}>
            <path d={`M ${x - 300} ${y + 260} Q ${x - 120} ${y + 140} ${x} ${y}`} stroke={i ? "#F2F3F7" : "#CFCFD8"} strokeWidth={70} strokeLinecap="round" fill="none" />
            <ellipse cx={x} cy={y} rx={54} ry={44} fill={i ? "#F2F3F7" : "#CFCFD8"} />
          </g>
        ))}
      </W>
    </>
  );
};
const Bottle: React.FC<SetProps> = ({ t }) => (
  <>
    <Fixed><AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #3A4670 0%, #1A2238 70%)" }} /></Fixed>
    <W>
      <Ground2 top={[[-900, 760], [2800, 750]]} band={30} />
      <g transform="translate(960 690) rotate(-82)">
        <rect x={-70} y={-180} width={140} height={330} rx={50} fill="#6F8FB3" opacity={0.8} />
        <rect x={-34} y={-214} width={68} height={42} rx={10} fill="#4E6A8A" />
        <rect x={-55} y={-150} width={18} height={250} rx={9} fill="#FFFFFF" opacity={0.25} />
      </g>
      {t > 0.15 && t < 0.6 && <ellipse cx={1170} cy={690 + (t - 0.15) ** 2 * 300} rx={7} ry={10} fill="#BFE0FF" />}
    </W>
  </>
);
const Slash: React.FC<SetProps> = ({ t }) => {
  const arc = interpolate(t, [0.05, 0.14], [0, 1], clamp);
  const part = t >= 0.1 ? Math.min(1, (t - 0.1) / 0.25) : 0;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #2B3352 0%, #12182A 70%)" }} /></Fixed>
      <W>
        <g transform={`translate(${-part * 70} ${part * 160}) rotate(${part * 14} 940 560)`}><Rope2 pts={[[-300, 560], [940, 560]]} sag={0} w={46} /></g>
        <g transform={`translate(${part * 100} ${-part * 220}) rotate(${-part * 22} 990 560)`}><Rope2 pts={[[990, 560], [2300, 560]]} sag={0} w={46} /></g>
        {t < 0.3 && (
          <path d="M 620 300 Q 960 520 1320 820" stroke="#FFFFFF" strokeWidth={22 * (1 - Math.abs(arc - 0.5) * 1.4)} strokeLinecap="round" fill="none"
            strokeDasharray="1200" strokeDashoffset={1200 * (1 - arc)} style={{ filter: "drop-shadow(0 0 22px white)" }} />
        )}
      </W>
      {t >= 0.1 && t < 0.2 && <Fixed><AbsoluteFill style={{ background: "white", opacity: interpolate(t, [0.1, 0.2], [0.85, 0], clamp) }} /></Fixed>}
    </>
  );
};

// ================================================================ SIMON close-ups (expression = act)
const SimonClose: React.FC<SetProps> = ({ act, t, abs }) => {
  const warm = act === "sad";
  const e = {
    think: { brow: 14, look: -1, headTilt: 10, mouth: -0.3 },
    decide: { brow: snap(t, 0.12, 14, -16), browArch: 0.5, look: 0, headTilt: snap(t, 0.12, 10, -4), mouth: 0, eyeOpen: t > 0.08 && t < 0.16 ? 0.1 : 1 },
    eyesClosed: { brow: 22, eyeOpen: snap(t, 0.2, 1, 0.08, 0.2), headTilt: 8, mouth: -0.6 },
    sad: { brow: 24, eyeOpen: 0.55, headTilt: 16, mouth: -0.7, look: -1 },
  }[act as "think"] ?? {};
  return (
    <>
      <Fixed><Sky2 t={abs / 60} /></Fixed>
      <CamLayer depth={0.3}><Range2 dy={120} /></CamLayer>
      <W depth={0.6} blur={5}>
        <Ground2 top={[[-900, 980], [2800, 960]]} />
        {warm ? <><Tent2 x={1500} y={980} glow={0.8} /><Lantern2 x={1250} y={980} /></> : <><Serac2 x={260} y={985} w={240} h={380} seed={61} /><Serac2 x={1700} y={975} w={260} h={420} seed={62} /></>}
      </W>
      <W>
        <Figure pose={fig("simon", abs, { x: 880, y: 1160, scale: 2.7, headlamp: warm ? 0 : 0.5, warm: warm ? 1 : 0, ...e })} />
      </W>
    </>
  );
};

// ================================================================ SLOPE (lowering)
const steepY = (x: number) => 250 + x * 0.62;
const LIP_X = 1500;
const SLOPE: Pt[] = [[-1600, steepY(-1600)], [LIP_X, steepY(LIP_X)], [LIP_X + 14, 3000]];
const Slope: React.FC<SetProps> = ({ act, t, abs }) => {
  const sx = 200;
  const sy = steepY(sx) - 26;
  const px = act === "belay" ? 600 + t * 110 : act === "slide" ? 700 + t * 240 : act === "slide2" ? 1080 + t * 220 : 1290 + t * 150;
  const py = steepY(px);
  const simon = fig("simon", abs, { x: sx, y: sy, mode: "sit", lean: -12, headlamp: 0.9, brow: -12, browArch: 0.5, headTilt: 14, hands: [[64, -50], [94, -60]] });
  const pip = fig("pip", abs, { x: px, y: py, mode: "sit", brokenLeg: true, headlamp: 0.8, brow: 22, mouth: -0.8, eyeOpen: 0.5, rotate: 31.8 });
  return (
    <>
      <Fixed><Sky2 t={abs / 60} /></Fixed>
      <W depth={0.1}><Orb x={1600} y={240} /></W>
      <CamLayer depth={0.3}><Range2 dy={420} scroll={900} /></CamLayer>
      <W>
        <Ground2 top={SLOPE} />
        {[-200, 420, 520, 860, 1000, 1240, 1400].map((x, i) => (i % 3 === 1 ? <Cluster2 key={i} x={x} y={steepY(x)} s={0.6} seed={140 + i} /> : <Rock2 key={i} x={x} y={steepY(x)} s={0.55 + (i % 2) * 0.3} seed={150 + i} />))}
        <Ground2 top={[[sx - 150, sy + 2], [sx + 110, sy + 2]]} band={16} />
        <WallIcicles2 edge={[[LIP_X + 12, steepY(LIP_X) + 20], [LIP_X + 14, steepY(LIP_X) + 500]]} side="left" seed={77} len={60} />
        <Rope2 pts={[harnessAt(simon), harnessAt(pip)]} sag={8} />
        <Figure pose={simon} />
        <Figure pose={pip} />
      </W>
      <Fixed><Snow2 t={abs / 60} count={40} wind={0.8} /></Fixed>
    </>
  );
};

// ================================================================ CLIFF (hook, over, hang, struggle)
const ANCHOR: Pt = [1000, 300];
const Cliff: React.FC<SetProps> = ({ act, t, abs }) => {
  const L = act === "hook" ? 330 : 420;
  let pose: Partial<Pose>;
  let ropeTo: Pt;
  if (act === "over" && t < 0.42) {
    const x = interpolate(t, [0, 0.3], [760, 1000], clamp);
    const y = t < 0.3 ? 300 : 300 + (t - 0.3) ** 2 * 12000;
    pose = fig("pip", abs, { x, y, mode: "sit", brokenLeg: true, headlamp: 0.8, brow: 24, mouthOpen: 0.5, rotate: t < 0.3 ? 0 : 30 });
    ropeTo = harnessAt(pose);
  } else {
    const tt = act === "over" ? t - 0.42 : t + abs / 60;
    const amp = act === "over" ? 14 * Math.exp(-tt * 1.5) + 4 : 5;
    const th = (Math.sin(tt * 2.6) * amp * Math.PI) / 180;
    const hip: Pt = [ANCHOR[0] + Math.sin(th) * L, ANCHOR[1] + Math.cos(th) * L];
    const rot = (-th * 180) / Math.PI;
    const sc = 1.1;
    const phi = (rot * Math.PI) / 180;
    const hipLocalY = -(66 + 64) + 2;
    const origin: Pt = [hip[0] + hipLocalY * sc * Math.sin(phi), hip[1] - hipLocalY * sc * Math.cos(phi)];
    const strain = act === "struggle" ? Math.sin(t * 9) : 0;
    pose = fig("pip", abs, {
      x: origin[0], y: origin[1], scale: sc, rotate: rot, mode: "hang", brokenLeg: true, headlamp: 0.8,
      brow: act === "hook" ? 14 : 24, browArch: 1.6, mouthOpen: act === "struggle" ? 0.4 : 0, mouth: -0.6, headTilt: act === "struggle" ? -16 : -6, look: 0,
      hands: act === "struggle" ? [[16, -230 - strain * 18], [22, -200 + strain * 18]] : undefined,
    });
    ropeTo = hip;
  }
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #2B3352 0%, #1A2238 45%, #0E1322 100%)" }} /></Fixed>
      <CamLayer depth={0.4}><Range2 dy={700} /></CamLayer>
      <W depth={0.6} blur={4}>{[300, 900, 1500].map((x, i) => <Serac2 key={i} x={x} y={1700} w={260} h={460} seed={110 + i} dim={0.5} />)}</W>
      <W>
        <Ground2 top={[[-1200, 300], [ANCHOR[0] - 20, 300], [ANCHOR[0] + 6, 312], [ANCHOR[0] - 40, 3000]]} />
        <IceWall2 edge={[[ANCHOR[0] - 30, 330], [ANCHOR[0] - 70, 900], [ANCHOR[0] - 40, 1800]]} side="left" glow={0.4} />
        {[420, 560, 700, 860, 1020, 1200].map((y, i) => (
          <path key={i} d={`M ${-400} ${y + rand(i) * 30} Q ${400} ${y + 40} ${ANCHOR[0] - 60} ${y - 10}`} stroke={PAL.iceEdge} strokeOpacity={0.2} strokeWidth={2} fill="none" />
        ))}
        {[[520, 520, 160], [300, 760, 200], [700, 980, 150]].map(([x, y, w], i) => (
          <g key={i}>
            <path d={`M ${x - w / 2} ${y} Q ${x} ${y - 16} ${x + w / 2} ${y} L ${x + w / 2 - 10} ${y + 12} L ${x - w / 2 + 10} ${y + 12} Z`} fill={PAL.snow} opacity={0.85} />
            <Icicles2 x1={x - w / 2 + 14} x2={x + w / 2 - 14} y={y + 10} len={36} seed={200 + i} t={abs / 60} />
          </g>
        ))}
        {[[640, 400], [420, 640], [820, 820]].map(([x, y], i) => (
          <path key={i} d={`M ${x} ${y} l 30 40 l -14 30 l 26 50`} stroke="#1E2E48" strokeWidth={3} fill="none" strokeLinecap="round" />
        ))}
        <WallIcicles2 edge={[[ANCHOR[0] - 30, 340], [ANCHOR[0] - 70, 900], [ANCHOR[0] - 40, 1500]]} side="left" seed={113} len={70} />
        <Icicles2 x1={ANCHOR[0] - 140} x2={ANCHOR[0] + 4} y={316} len={50} seed={114} t={abs / 60} />
        <Rope2 pts={[[-400, 296], ANCHOR, ropeTo]} sag={0} />
        <Figure pose={pose} />
        <Pool x={ANCHOR[0] + 120} y={ANCHOR[1] + L + 60} rx={300} ry={300} color="255,225,180" o={0.1} />
      </W>
      <Fixed><Snow2 t={abs / 60} count={45} wind={1} /></Fixed>
    </>
  );
};

// ================================================================ EDGE (Simon at the lip: watch, hold, slide, both)
const EDGE_X = 1240;
const EDGE: Pt[] = [[-1200, 560], [700, 690], [EDGE_X, 712], [EDGE_X + 12, 3000]];
const Edge: React.FC<SetProps> = ({ act, t, abs }) => {
  const slide = act === "slide" ? interpolate(t, [0.1, 0.35, 0.7, 0.95], [0, 18, 18, 40], clamp) : 0;
  const strain = act === "hold" || act === "slide";
  const simon = fig("simon", abs, {
    x: 700 + slide, y: 690 + slide * 0.04, mode: "sit", lean: strain ? -18 : -12, headlamp: 0.9, headTilt: 14, look: 1,
    brow: strain ? 26 : 18, browArch: 1.8, mouth: -0.6, mouthOpen: strain ? 0.25 : 0, hands: [[70, -50], [98, -58]],
    eyeOpen: strain && Math.sin(t * 3) > 0.6 ? 0.3 : undefined,
  });
  const hip: Pt = [EDGE_X + 180, 1090];
  const pip = fig("pip", abs, { x: hip[0] - 2, y: hip[1] + 128 * 1.0, mode: "hang", brokenLeg: true, headlamp: 0.7, brow: 24, mouth: -0.6, rotate: Math.sin(abs / 60 * 2.6) * 3 });
  return (
    <>
      <Fixed><Sky2 t={abs / 60} /></Fixed>
      <CamLayer depth={0.3}><Range2 dy={300} /></CamLayer>
      <W depth={0.5} blur={3}><Serac2 x={260} y={700} w={260} h={420} seed={101} dim={0.7} /><Serac2 x={-140} y={690} w={200} h={300} seed={102} dim={0.6} /></W>
      <W>
        <Ground2 top={EDGE} />
        <IceWall2 edge={[[EDGE_X + 12, 730], [EDGE_X + 20, 1400], [EDGE_X + 6, 2400]]} side="left" glow={0.35} />
        <WallIcicles2 edge={[[EDGE_X + 12, 740], [EDGE_X + 20, 1400]]} side="left" seed={104} len={60} />
        <Block2 x={430} y={yOn(EDGE, 430)} s={0.8} seed={103} />
        {act === "slide" && [0, 1, 2].map((i) => {
          const tt = t - 0.1 - i * 0.05;
          if (tt < 0 || tt > 0.8) return null;
          return <ellipse key={i} cx={800 + slide + i * 24 + tt * 200} cy={700 + tt * tt * 1600} rx={12} ry={9} fill={PAL.snow} />;
        })}
        <Rope2 pts={[harnessAt(simon), [EDGE_X, 708], [hip[0], hip[1]]]} sag={0} />
        <Figure pose={simon} />
        {act === "both" && <Figure pose={pip} />}
      </W>
      <Fixed><Snow2 t={abs / 60} count={55} wind={1.2} /></Fixed>
    </>
  );
};

// ================================================================ FALL + TOP-DOWN
const Fall: React.FC<SetProps> = ({ t, abs }) => (
  <>
    <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #22305A, #0B1020)" }} /></Fixed>
    <W>
      <g transform={`translate(0 ${-t * 1600})`}>
        <IceWall2 edge={[[600, -400], [660, 900], [620, 2000], [690, 3400]]} side="left" glow={0.5} />
        <IceWall2 edge={[[1360, -400], [1300, 1000], [1350, 2000], [1300, 3400]]} side="right" glow={0.4} />
      </g>
      {new Array(22).fill(0).map((_, i) => {
        const x = 660 + rand(i) * 620;
        const y = ((rand(i + 30) * 1400 - t * 2400) % 1400 + 1400) % 1400 - 200;
        return <line key={i} x1={x} y1={y} x2={x} y2={y + 160 + rand(i + 2) * 200} stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={3 + rand(i) * 3} strokeLinecap="round" />;
      })}
      <g transform={`rotate(${t * 320} 960 470)`}>
        <Figure pose={fig("pip", abs, { x: 960, y: 600, mode: "hang", brokenLeg: true, ropeItem: true, brow: 26, mouthOpen: 0.7, headlamp: 0.6, hands: [[-50, -250], [70, -240]] })} />
      </g>
    </W>
  </>
);
const TopDown: React.FC<SetProps> = ({ t, dur }) => {
  const fall = interpolate(t, [0, dur * 0.85], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const s = interpolate(fall, [0, 1], [0.9, 0.05]);
  const opening: Pt[] = [[540, 520], [700, 430], [960, 400], [1250, 420], [1420, 500], [1330, 640], [1040, 690], [760, 670]];
  const ring = (k: number): Pt[] => opening.map(([x, y]) => [960 + (x - 960) * k, 540 + (y - 540) * k * 0.9] as Pt);
  const poly = (pts: Pt[]) => "M " + pts.map((p) => p.join(" ")).join(" L ") + " Z";
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #A9B6CF 0%, #7D8BA8 70%, #56627E 100%)" }} /></Fixed>
      <W>
        {new Array(30).fill(0).map((_, i) => <ellipse key={i} cx={rand(i) * 2200 - 140} cy={rand(i + 50) * 1300 - 100} rx={60 + rand(i + 9) * 140} ry={14 + rand(i + 3) * 30} fill="#FFFFFF" opacity={0.18} />)}
        {[1, 0.78, 0.58, 0.4, 0.24].map((k, i) => <path key={i} d={poly(ring(k))} fill={[PAL.iceLit, PAL.iceMid, PAL.iceDark, "#1E2E48", "#0A1220"][i]} />)}
        <path d={poly(ring(0.12))} fill="#000" />
        <path d={poly(opening)} fill="none" stroke={PAL.snowEdge} strokeWidth={10} />
        <g transform={`translate(${960 + (1 - fall) * 60} ${540 - (1 - fall) * 30}) scale(${s}) rotate(${t * 300})`}>
          <path d="M 0 0 L 0 -160" stroke={PAL.rope} strokeWidth={8} />
          <path d="M -10 30 L -60 100 M 10 30 L 50 110 M -12 -20 L -76 -50 M 12 -20 L 78 -40" stroke="#F2F3F7" strokeWidth={22} strokeLinecap="round" />
          <rect x={-22} y={-34} width={44} height={76} rx={22} fill="#F2F3F7" />
          <circle cx={0} cy={-56} r={34} fill="#F2F3F7" />
          <path d="M -34 -60 Q 0 -100 34 -60 Z" fill="#3FC1B4" />
        </g>
      </W>
    </>
  );
};

// ================================================================ CREVASSE (land, up, dark, tie) + SLOT + TUNNEL + EXIT
const CV_L: Pt[] = [[560, 160], [520, 620], [470, 1600]];
const CV_R: Pt[] = [[1440, 200], [1520, 640], [1580, 1600]];
const Crevasse: React.FC<SetProps> = ({ act, t, abs }) => {
  const land = act === "land";
  const py = land ? interpolate(t, [0, 0.05], [600, 728], clamp) : 728;
  const tying = act === "tie";
  const w = t * 12;
  const pose = fig("pip", abs, {
    x: 1090, y: py, mode: "sit", brokenLeg: true, ropeItem: true, headlamp: 0.5, warm: 0,
    squash: land ? interpolate(t, [0.05, 0.08, 0.15, 0.25], [0.72, 0.78, 1.05, 1], clamp) : 1,
    headTilt: act === "up" ? -22 : act === "dark" ? 18 : tying ? 16 : 0, look: act === "dark" ? 1 : 0,
    brow: act === "up" ? 18 : act === "dark" ? 14 : tying ? -8 : 22, browArch: 1.5, mouth: tying ? -0.1 : -0.6, mouthOpen: land ? 0.5 : 0,
    hands: tying ? [[112 + Math.cos(w) * 16, -62 + Math.sin(w) * 14], [128 - Math.cos(w * 1.1) * 14, -56 - Math.sin(w * 1.1) * 12]] : undefined,
  });
  const knot: Pt = [1090 + 120, 728 - 60];
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #24365A 0%, #15203A 55%, #070B14 100%)" }} /></Fixed>
      <W>
        <defs>
          <linearGradient id="shaft2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(215,228,255,0.55)" />
            <stop offset="100%" stopColor="rgba(215,228,255,0.03)" />
          </linearGradient>
          <filter id="shaftBlur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter>
        </defs>
        <polygon points="900,110 1060,110 1240,740 760,740" fill="url(#shaft2)" filter="url(#shaftBlur2)" />
        <IceWall2 edge={CV_L} side="left" glow={0.6} />
        <IceWall2 edge={CV_R} side="right" glow={0.6} />
        <WallIcicles2 edge={CV_L} side="left" seed={41} len={70} />
        <WallIcicles2 edge={CV_R} side="right" seed={42} len={70} />
        <Ceiling2 edge={[[-500, 150], [200, 240], [600, 200], [880, 120]]} seed={11} len={90} t={abs / 60} />
        <Ceiling2 edge={[[1080, 120], [1300, 210], [1700, 250], [2500, 170]]} seed={12} len={90} t={abs / 60} />
        <path d="M 500 728 L 1300 732 L 1300 800 L 500 800 Z" fill={PAL.iceDark} />
        <path d="M 500 728 L 1300 732 L 1300 748 L 500 744 Z" fill={PAL.snow} />
        <Icicles2 x1={520} x2={1290} y={798} len={40} seed={43} t={abs / 60} />
        <ellipse cx={1385} cy={738} rx={70} ry={14} fill="#000" />
        <rect x={1252} y={704} width={10} height={28} rx={2} fill="#9AA4B5" />
        <circle cx={1257} cy={704} r={7} fill="none" stroke="#C9D1DE" strokeWidth={3} />
        {tying && (
          <>
            <Rope2 pts={[[1257, 708], knot]} sag={20} w={5} />
            <circle cx={knot[0]} cy={knot[1]} r={11} fill="none" stroke={PAL.rope} strokeWidth={5} strokeDasharray="20 10" strokeDashoffset={-abs * 1.5} />
          </>
        )}
        <Figure pose={pose} />
      </W>
    </>
  );
};
const slotX = (y: number) => 980 + Math.sin((y - 300) / 110) * 70;
const Slot: React.FC<SetProps> = ({ t, abs, dur }) => {
  const py = interpolate(t, [0, dur], [380, 760], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const pose = fig("pip", abs, { x: slotX(py), y: py, mode: "hang", brokenLeg: true, ropeItem: true, headlamp: 0.8, brow: -8, mouth: -0.3, headTilt: 12, rotate: Math.cos((py - 300) / 110) * 8 });
  const wl: Pt[] = [];
  const wr: Pt[] = [];
  for (let y = -300; y <= 1900; y += 60) {
    wl.push([slotX(y) - 190 - (Math.round(y / 60) % 3 === 0 ? 50 : 0), y]);
    wr.push([slotX(y) + 190 + (Math.round(y / 60) % 4 === 1 ? 60 : 0), y]);
  }
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#0A1222" }} /></Fixed>
      <W>
        <Rope2 pts={[[slotX(-300), -300], harnessAt(pose)]} sag={0} />
        <Figure pose={pose} />
        <IceWall2 edge={wl} side="left" glow={0.7} />
        <IceWall2 edge={wr} side="right" glow={0.7} />
        <WallIcicles2 edge={wl} side="left" seed={60} len={80} />
        <WallIcicles2 edge={wr} side="right" seed={61} len={80} />
      </W>
    </>
  );
};
const Tunnel: React.FC<SetProps> = ({ t, abs }) => {
  const x = 600 + t * 300;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(90deg, #0B1222 0%, #1E2E4E 55%, #6F8EBB 100%)" }} /></Fixed>
      <W>
        <Pool x={1600} y={780} rx={620} ry={520} color="230,240,255" o={0.6} />
        <Ground2 top={[[-900, 862], [2800, 854]]} />
        <Ceiling2 edge={[[-900, 600], [400, 640], [900, 620], [1350, 650], [1500, 560], [2800, 420]]} seed={14} len={60} t={abs / 60} />
        <Figure pose={fig("pip", abs, { x, y: 862, mode: "crawl", brokenLeg: true, ropeItem: true, phase: x / 26, armSwing: 24, brow: 8, browArch: 1.6, mouth: 0.1, headTilt: -4 })} />
      </W>
    </>
  );
};
const Exit: React.FC<SetProps> = ({ t, abs }) => {
  const HX = 760;
  const F = 860;
  let pose: Partial<Pose>;
  if (t < 0.45) {
    const y = interpolate(t, [0, 0.45], [F + 250, F + 150], { ...clamp, easing: Easing.inOut(Easing.quad) });
    pose = { x: HX, y, mode: "hang", hands: [[-50, F - 11 - y], [48, F - 11 - y]], brow: -14, mouthOpen: 0.3, headTilt: -10 };
  } else if (t < 0.8) {
    const u = interpolate(t, [0.45, 0.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
    pose = { x: HX + 20 + u * 40, y: F + 60 * (1 - u), mode: "crawl", rotate: -55 * (1 - u), brow: -12 };
  } else {
    const x = HX + 60 + (t - 0.8) * 150;
    pose = { x, y: F, mode: "crawl", phase: x / 26, armSwing: 24, brow: -6, mouth: 0.3, headTilt: -8 };
  }
  return (
    <>
      <Fixed><Sky2 t={abs / 60} /></Fixed>
      <W depth={0.1}><Orb x={1450} y={240} /></W>
      <CamLayer depth={0.35}><Range2 /></CamLayer>
      <W>
        <Serac2 x={300} y={F} w={220} h={330} seed={121} />
        <Serac2 x={1640} y={F} w={260} h={380} seed={122} />
        <rect x={HX - 130} y={F - 4} width={260} height={700} fill="#0E1730" />
        <Figure pose={fig("pip", abs, { brokenLeg: true, ropeItem: true, ...pose })} />
        <IceWall2 edge={[[HX - 104, F + 6], [HX - 92, F + 200], [HX - 110, F + 600]]} side="left" glow={0.7} />
        <IceWall2 edge={[[HX + 98, F + 6], [HX + 86, F + 220], [HX + 104, F + 600]]} side="right" glow={0.7} />
        <Ground2 top={[[-900, F], [HX - 110, F - 2], [HX - 100, F + 12], [HX - 120, F + 600]]} />
        <Ground2 top={[[HX + 100, F + 600], [HX + 96, F + 14], [HX + 110, F - 2], [2800, F]]} />
        <WallIcicles2 edge={[[HX - 100, F + 30], [HX - 96, F + 170]]} side="left" seed={125} len={34} />
        <WallIcicles2 edge={[[HX + 96, F + 30], [HX + 92, F + 170]]} side="right" seed={126} len={34} />
        <Block2 x={470} y={F} s={0.7} seed={123} />
        <Rock2 x={1330} y={F} s={0.7} seed={124} />
      </W>
    </>
  );
};

// ================================================================ CAMP (simonSad, arrive, runs, reunion)
const F2 = 860;
const Camp: React.FC<SetProps> = ({ act, t, abs }) => {
  const lantern = <Lantern2 x={1280} y={F2} />;
  let figs: React.ReactNode = null;
  if (act === "simonSad") {
    figs = <Figure pose={fig("simon", abs, { x: 1060, y: F2, mode: "sit", headTilt: 26, brow: 22, eyeOpen: 0.5, mouth: -0.7, warm: 1, curve: -0.8, hands: [[56, -40], [76, -48]] })} />;
  } else if (act === "arrive") {
    const x = interpolate(t, [0, 0.8], [520, 820], clamp);
    const down = t > 0.85;
    figs = <Figure pose={fig("pip", abs, { x, y: F2, mode: down ? "lie" : "crawl", brokenLeg: true, ropeItem: true, phase: x / 26, armSwing: 24, brow: 22, eyeOpen: down ? 0.3 : 0.6, mouth: -0.6, warm: 1,
      squash: interpolate(t, [0.85, 0.88, 0.95], [1, 0.85, 1], clamp) })} />;
  } else if (act === "runs") {
    const sx = interpolate(t, [0, 1.2], [1520, 1060], { ...clamp, easing: Easing.out(Easing.quad) });
    figs = (
      <>
        <Figure pose={fig("pip", abs, { x: 820, y: F2, mode: "lie", brokenLeg: true, ropeItem: true, eyeOpen: 0.3, brow: 22, warm: 1 })} />
        <Figure pose={fig("simon", abs, { x: sx, y: F2, facing: -1, headlamp: 1, stride: t < 1.1 ? 56 : 0, lift: 30, armSwing: 40, phase: sx / 30, lean: t < 1.1 ? 14 : 0, brow: 4, browArch: 2, mouthOpen: 0.5, warm: 1 })} />
      </>
    );
  } else {
    figs = (
      <>
        <Figure pose={fig("pip", abs, { x: 820, y: F2, mode: "sit", brokenLeg: true, ropeItem: true, eyeOpen: 0.8, brow: 10, mouth: 0.5, warm: 1, lean: -6, headTilt: -6 })} />
        <Figure pose={fig("simon", abs, { x: 1000, y: F2, facing: -1, mode: "sit", lean: 8, brow: 12, browArch: 1.6, mouth: 0.8, eyeOpen: 0.9, warm: 1, headTilt: 6, hands: [[110, -120], [150, -150]] })} />
      </>
    );
  }
  return (
    <>
      <Fixed><Sky2 t={abs / 60} /></Fixed>
      <W depth={0.1}><Orb x={1660} y={230} /></W>
      <CamLayer depth={0.35}><Range2 scroll={600} dy={40} /></CamLayer>
      <W>
        <Serac2 x={220} y={F2} w={200} h={300} seed={131} dim={0.85} />
        <Ground2 top={[[-900, F2], [2800, F2]]} />
        <Block2 x={340} y={F2} s={0.7} seed={132} />
        <Rock2 x={640} y={F2} s={0.6} seed={133} />
        <Cluster2 x={1860} y={F2} s={0.8} seed={134} />
        <Tent2 x={1560} y={F2} glow={act === "runs" || act === "reunion" ? 1 : 0.6} />
        {lantern}
        {figs}
      </W>
      <Fixed><Snow2 t={abs / 60} count={25} wind={0.2} /></Fixed>
    </>
  );
};

// ================================================================ GLACIER (the crawl; time of day per act)
const DECOR = new Array(18).fill(0).map((_, i) => ({ x: i * 380 + rand(i + 300) * 160, kind: i % 4, s: 0.6 + rand(i + 310) * 0.6 }));
const Glacier: React.FC<SetProps> = ({ act, t, abs }) => {
  const day = act === "day" ? 1 : act === "dawn" ? interpolate(t, [0, 1], [0.15, 0.75], clamp) : act === "far" ? 0.35 : act === "night" || act === "boulders" ? 0 : 0.7;
  const scroll = abs * 1.6;
  const F = 860;
  const tiny = act === "far" || act === "day" || act === "night" || act === "dawn";
  const pip = fig("pip", abs, {
    x: 900, y: F, mode: "crawl", phase: scroll / 26, armSwing: 24, brokenLeg: true, ropeItem: true, scale: tiny ? 0.55 : 1,
    brow: 18, mouth: -0.5, eyeOpen: 0.75, warm: 0,
  });
  const orb = act === "night" || act === "boulders" ? <Orb x={1500} y={260} /> : act === "dawn" ? <Orb sun x={420 + t * 200} y={760 - t * 260} r={40} /> : <Orb sun x={1300} y={240} r={40} />;
  return (
    <>
      <Fixed><Sky2 day={day} t={abs / 60} /></Fixed>
      <W depth={0.1}>{orb}</W>
      <CamLayer depth={0.35}><Range2 scroll={scroll} day={day * 0.9} /></CamLayer>
      <W depth={0.7}>
        {DECOR.map((d, i) => {
          const x = ((d.x - scroll * 0.7) % 6840 + 6840) % 6840 - 800;
          return d.kind === 0 ? <Serac2 key={i} x={x} y={F - 40} w={170 * d.s} h={290 * d.s} seed={400 + i} dim={0.85} /> : null;
        })}
      </W>
      <W>
        <Ground2 top={[[-900, F], [2800, F]]} />
        {DECOR.map((d, i) => {
          const x = ((d.x * 1.3 - scroll) % 8890 + 8890) % 8890 - 900;
          if (act === "boulders") return i % 2 ? <Rock2 key={i} x={x} y={F} s={0.8 + d.s * 0.6} seed={420 + i} /> : <Cluster2 key={i} x={x} y={F} s={0.6} seed={440 + i} />;
          return d.kind === 1 ? <Block2 key={i} x={x} y={F} s={d.s} seed={420 + i} /> : d.kind === 2 ? <Rock2 key={i} x={x} y={F} s={d.s * 0.8} seed={430 + i} /> : null;
        })}
        <Figure pose={pip} />
      </W>
      {day < 0.5 && <Fixed><Snow2 t={abs / 60} count={25} wind={0.3} /></Fixed>}
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = {
  summit: Summit, wall: Wall, ridge: Ridge, leg: Leg, simon: SimonClose, slope: Slope, hands: Hands, cliff: Cliff, edge: Edge,
  slash: Slash, fall: Fall, topdown: TopDown, crevasse: Crevasse, slot: Slot, tunnel: Tunnel, exit: Exit, camp: Camp, glacier: Glacier, bottle: Bottle,
};
