import React, { useId } from "react";
import { COLORS } from "./theme";

// THE STICKMAN. Every character in every film is this one figure: round head, no neck, dot eyes, one-line brows and
// mouth, a long slim jacket torso, thin limbs, no fingers. Head, hands, trousers and boots are the SAME colours for
// everyone; characters differ ONLY by jacket colour (`palette`).
// Joints are solved with 2-bone IK, so knees/elbows bend naturally and hands/feet never go below the floor (y = 0).
// Origin (0,0) = on the floor under the hips. Faces right by default (facing: -1 mirrors).

export type Palette = { main: string; back: string; light: string; dark: string };
export const PALETTES: Record<string, Palette> = {
  pip: { main: "#3FC1B4", back: "#2A8F87", light: "#8EEBDF", dark: "#1F6E6A" },
  simon: { main: "#9C82F0", back: "#6E58C2", light: "#D7CBFF", dark: "#4E3E99" },
  richard: { main: "#A3AD4E", back: "#757D33", light: "#DCE39A", dark: "#535A22" },
};
export const SKIN = "#EFE6D6";
const SKIN_SHADE = "#B9AE9B";
const PANTS = "#5E6880";
const PANTS_BACK = "#454D62";
const BOOT = "#1C2029";
export const ROPE_RED = "#E8574A";

export type PipPose = {
  x: number;
  y: number;
  phase: number;
  stride: number;
  lift: number;
  armSwing: number;
  lean: number;
  rotate: number;
  squash: number;
  brow: number;
  browRaise: number;
  browWiggle: number;
  mouth: number;
  eyeOpen: number;
  headTilt: number;
  light: number;
  lightAngle: number;
  rim: string;
  rimStrength: number;
  t: number;
  facing: 1 | -1;
  mode: "stand" | "sit" | "hang" | "crawl" | "lie";
  brokenLeg: boolean;
  headlamp: number;
  ropeItem: boolean;
  palette: Palette;
  scale: number;
  /** Optional hand targets (local coords, facing right) to override the pose's hands, e.g. gripping a rope. */
  hands?: [number, number][];
};

export const defaultPose: PipPose = {
  x: 0, y: 0, phase: 0, stride: 0, lift: 0, armSwing: 0, lean: 0, rotate: 0, squash: 1,
  brow: 0, browRaise: 0, browWiggle: 0, mouth: 0, eyeOpen: 1, headTilt: 0,
  light: 0.5, lightAngle: -40, rim: "#CFE3FF", rimStrength: 0.4, t: 0, facing: 1,
  mode: "stand", brokenLeg: false, headlamp: 0, ropeItem: false, palette: PALETTES.pip, scale: 1,
};

// ---- proportions ----
const THIGH = 52;
const SHIN = 50;
const TORSO = 112;
const UPPER = 50;
const FORE = 48;
export const HEAD_R = 44;
const LIMB = 7;

type P = [number, number];
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
const dirOf = (deg: number): P => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const floor = (p: P, lim = -3): P => [p[0], Math.min(p[1], lim)];

/** 2-bone IK: joint between root and target. bend -1 / +1 picks which side the joint bows to. */
const ik = (root: P, target: P, l1: number, l2: number, bend: number): { joint: P; end: P } => {
  let dx = target[0] - root[0];
  let dy = target[1] - root[1];
  let d = Math.hypot(dx, dy) || 0.001;
  const maxD = l1 + l2 - 0.5;
  const minD = Math.abs(l1 - l2) + 0.5;
  if (d > maxD || d < minD) {
    const k = Math.min(maxD, Math.max(minD, d)) / d;
    dx *= k;
    dy *= k;
    d = Math.hypot(dx, dy);
  }
  const a0 = Math.atan2(dy, dx);
  const c = Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const a = a0 + bend * Math.acos(c);
  const joint: P = [root[0] + Math.cos(a) * l1, root[1] + Math.sin(a) * l1];
  return { joint, end: [root[0] + dx, root[1] + dy] };
};

export type Skeleton = {
  hip: P; neck: P; shoulder: P; head: P; headAngle: number; torsoDeg: number;
  legs: { knee: P; foot: P }[]; // [back, front]
  arms: { elbow: P; hand: P }[]; // [back, front]
};

/** Solve the skeleton for a pose, in local coordinates (facing right, origin on the floor). */
export const skeleton = (pp: Partial<PipPose>): Skeleton => {
  const p = { ...defaultPose, ...pp };
  const moving = p.stride > 1;
  const torsoFrom = (hip: P, torsoDeg: number) => {
    const d = dirOf(torsoDeg);
    const neck = add(hip, mul(d, TORSO));
    const shoulder = add(hip, mul(d, TORSO - 12));
    const head = add(neck, mul(d, HEAD_R - 6));
    return { neck, shoulder, head };
  };
  const legsIK = (hip: P, feet: [P, P], bends: [number, number]) =>
    feet.map((f, i) => {
      const s = ik(hip, f, THIGH, SHIN, bends[i]);
      return { knee: s.joint, foot: s.end };
    });
  const armsIK = (sh: P, hands: [P, P], bends: [number, number]) =>
    hands.map((h, i) => {
      const s = ik(sh, h, UPPER, FORE, bends[i]);
      return { elbow: s.joint, hand: s.end };
    });

  if (p.mode === "sit") {
    const hip: P = [0, -16];
    const torsoDeg = -90 - 10 + p.lean;
    const t = torsoFrom(hip, torsoDeg);
    const legs = legsIK(hip, [[78, -4], [96, -4]], [-1, -1]);
    if (p.brokenLeg) legs[1] = { knee: [54, -12], foot: [70, -64] };
    const hands = p.hands ?? [[38, -10], [60, -20]];
    const arms = armsIK(t.shoulder, [floor(hands[0]), floor(hands[1])], [1, 1]);
    return { hip, ...t, headAngle: torsoDeg + 90 + p.headTilt, torsoDeg, legs, arms };
  }
  if (p.mode === "hang") {
    const hip: P = [0, -98];
    const torsoDeg = -90 + p.lean;
    const t = torsoFrom(hip, torsoDeg);
    const sway = Math.sin(p.t / 14) * 6;
    const legs = legsIK(hip, [[-10 + sway, -6], [12 + sway, 0]], [-1, -1]);
    if (p.brokenLeg) legs[1] = { knee: [10, -46], foot: [44, -20] };
    const hands = p.hands ?? [[22, -150], [26, -176]];
    const arms = armsIK(t.shoulder, [hands[0], hands[1]], [1, 1]);
    return { hip, ...t, headAngle: p.headTilt, torsoDeg, legs, arms };
  }
  if (p.mode === "crawl" || p.mode === "lie") {
    const lie = p.mode === "lie";
    const hip: P = [0, lie ? -14 : -54];
    const torsoDeg = lie ? -4 : -14 + p.lean;
    const t = torsoFrom(hip, torsoDeg);
    if (lie) t.head = [t.neck[0] + HEAD_R - 4, -HEAD_R - 2];
    const a = p.phase;
    const kneeF: P = lie ? [-52, -8] : [8 + Math.sin(a) * 18, -5 - Math.max(0, Math.cos(a)) * 10];
    const kneeB: P = lie ? [-50, -6] : [-6 - Math.sin(a) * 18, -5 - Math.max(0, -Math.cos(a)) * 10];
    const legs = [
      { knee: kneeB, foot: [kneeB[0] - SHIN + 4, -7] as P },
      p.brokenLeg ? { knee: [-36, -14] as P, foot: [-88, -8] as P } : { knee: kneeF, foot: [kneeF[0] - SHIN + 4, -7] as P },
    ];
    const reach = t.shoulder[0] + 30;
    const hands: [P, P] = (p.hands as [P, P]) ?? (lie
      ? [[t.shoulder[0] + 20, -5], [t.shoulder[0] + 90, -5]]
      : [
          [reach - Math.sin(a) * p.armSwing, -3 - Math.max(0, -Math.cos(a)) * 16],
          [reach + Math.sin(a) * p.armSwing, -3 - Math.max(0, Math.cos(a)) * 16],
        ]);
    const arms = armsIK(t.shoulder, [floor(hands[0]), floor(hands[1])], [-1, -1]);
    return { hip, ...t, headAngle: (lie ? -4 : -10) + p.headTilt, torsoDeg, legs, arms };
  }
  // stand / walk / run
  const bob = moving ? Math.abs(Math.cos(p.phase)) * p.stride * 0.08 : 0;
  const hip: P = [0, -98 + bob];
  const torsoDeg = -90 + p.lean;
  const t = torsoFrom(hip, torsoDeg);
  const foot = (off: number, side: number): P => {
    const a = p.phase + off;
    return [Math.sin(a) * p.stride + side, -Math.max(0, Math.cos(a)) * p.lift];
  };
  const legs = legsIK(hip, [foot(Math.PI, -8), foot(0, 9)], [-1, -1]);
  if (p.brokenLeg) legs[1] = { knee: [6, -50], foot: [-34, -12] };
  const handAt = (off: number, rest: number): P => {
    const a = p.phase + off;
    return add(t.shoulder, [-Math.sin(a) * p.armSwing + rest, 88 - Math.abs(Math.sin(a)) * p.armSwing * 0.45]);
  };
  const hands: [P, P] = (p.hands as [P, P]) ?? [handAt(0, -8), handAt(Math.PI, 12)];
  const arms = armsIK(t.shoulder, [floor(hands[0]), floor(hands[1])], [1, 1]);
  return { hip, ...t, headAngle: p.headTilt + p.lean * 0.3, torsoDeg, legs, arms };
};

/** World position of a local skeleton point for a pose (applies scale, rotate, facing; ignores squash). */
export const worldPoint = (pp: Partial<PipPose>, local: P): P => {
  const p = { ...defaultPose, ...pp };
  const r = (p.rotate * Math.PI) / 180;
  const lx = local[0] * p.facing * p.scale;
  const ly = local[1] * p.scale;
  return [p.x + lx * Math.cos(r) - ly * Math.sin(r), p.y + lx * Math.sin(r) + ly * Math.cos(r)];
};
/** Where a rope clips in (the harness at the hips), in world coordinates. */
export const harness = (pp: Partial<PipPose>): P => worldPoint(pp, skeleton(pp).hip);
/** Back-compat helper for a standing figure. */
export const harnessPoint = (x: number, y: number, scale = 1) => ({ x, y: y - 98 * scale });

const seg = (pts: P[]) => "M " + pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" L ");

export const Pip: React.FC<{ pose: Partial<PipPose> }> = ({ pose }) => {
  const id = useId().replace(/:/g, "");
  const p = { ...defaultPose, ...pose };
  const pal = p.palette;
  const sk = skeleton(p);
  const moving = p.stride > 1;
  const breathe = moving || p.mode === "crawl" ? 1 : 1 + Math.sin(p.t / 13) * 0.012;
  const squash = p.squash * breathe;
  const sx = 1 / Math.sqrt(squash);
  const brightness = 0.6 + p.light * 0.55;
  const la = ((p.facing === 1 ? p.lightAngle : 180 - p.lightAngle) * Math.PI) / 180;
  const lx = Math.cos(la);
  const ly = Math.sin(la);
  const [hx, hy] = sk.head;
  const browY = -18 - p.browRaise;

  // jacket: a slim rounded slab from hips to neck
  const td = dirOf(sk.torsoDeg);
  const nrm: P = [-td[1], td[0]];
  const j0 = add(sk.hip, mul(td, -6));
  const j1 = add(sk.neck, mul(td, -4));
  const jacket: P[] = [add(j0, mul(nrm, 15)), add(j1, mul(nrm, 18)), add(j1, mul(nrm, -18)), add(j0, mul(nrm, -15))];

  const feetX = sk.legs.map((l) => l.foot[0]).concat(p.mode === "crawl" || p.mode === "lie" ? sk.arms.map((a) => a.hand[0]) : []);
  const shadowL = Math.min(...feetX) - 20;
  const shadowR = Math.max(...feetX) + 20;

  const limb = (pts: P[], color: string, w = LIMB) => (
    <path d={seg(pts)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  );
  const boot = (l: { knee: P; foot: P }, color: string) => {
    const ang = (Math.atan2(l.foot[1] - l.knee[1], l.foot[0] - l.knee[0]) * 180) / Math.PI - 90;
    return <ellipse cx={l.foot[0] + 6} cy={l.foot[1] - 1} rx={11} ry={6} fill={color} transform={`rotate(${ang * 0.3} ${l.foot[0]} ${l.foot[1]})`} />;
  };
  const hand = (h: P, c: string) => <circle cx={h[0]} cy={h[1]} r={6.5} fill={c} />;

  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${p.scale}) rotate(${p.rotate}) scale(${sx * p.facing} ${squash})`}>
      <defs>
        <radialGradient id={`${id}h`} cx={0.5 + lx * 0.3} cy={0.5 + ly * 0.3} r={0.8}>
          <stop offset="0%" stopColor="#FFFBF2" />
          <stop offset="55%" stopColor={SKIN} />
          <stop offset="100%" stopColor={SKIN_SHADE} />
        </radialGradient>
        <linearGradient id={`${id}j`} x1={0.5 - lx * 0.5} y1={0.5 - ly * 0.5} x2={0.5 + lx * 0.5} y2={0.5 + ly * 0.5}>
          <stop offset="0%" stopColor={pal.dark} />
          <stop offset="55%" stopColor={pal.main} />
          <stop offset="100%" stopColor={pal.light} />
        </linearGradient>
        <linearGradient id={`${id}rf`} x1={0.5 - lx * 0.5} y1={0.5 - ly * 0.5} x2={0.5 + lx * 0.5} y2={0.5 + ly * 0.5}>
          <stop offset="0%" stopColor="black" />
          <stop offset="55%" stopColor="black" />
          <stop offset="100%" stopColor="white" />
        </linearGradient>
        <mask id={`${id}rm`} maskContentUnits="userSpaceOnUse">
          <rect x={-200} y={-340} width={400} height={360} fill={`url(#${id}rf)`} />
        </mask>
        <radialGradient id={`${id}s`}>
          <stop offset="0%" stopColor="rgba(0,0,0,0.5)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
        <radialGradient id={`${id}l`}>
          <stop offset="0%" stopColor="rgba(255,246,220,0.9)" />
          <stop offset="25%" stopColor="rgba(255,236,190,0.35)" />
          <stop offset="100%" stopColor="rgba(255,230,180,0)" />
        </radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255,240,200,0.42)" />
          <stop offset="100%" stopColor="rgba(255,240,200,0)" />
        </linearGradient>
      </defs>
      {p.mode !== "hang" && (
        <ellipse cx={(shadowL + shadowR) / 2} cy={2} rx={(shadowR - shadowL) / 2 + 10} ry={7} fill={`url(#${id}s)`} />
      )}
      <g style={{ filter: `brightness(${brightness})` }}>
        {/* back limbs */}
        {limb([sk.hip, sk.legs[0].knee, sk.legs[0].foot], PANTS_BACK)}
        {boot(sk.legs[0], BOOT)}
        {limb([sk.shoulder, sk.arms[0].elbow, sk.arms[0].hand], pal.back)}
        {hand(sk.arms[0].hand, SKIN_SHADE)}
        {/* jacket torso */}
        <path d={seg(jacket) + " Z"} fill={`url(#${id}j)`} stroke={`url(#${id}j)`} strokeWidth={10} strokeLinejoin="round" />
        <path d={seg([add(j0, mul(nrm, -2)), add(j1, mul(nrm, -2))])} stroke={pal.light} strokeOpacity={0.45} strokeWidth={2} />
        <path d={seg(jacket) + " Z"} fill="none" stroke={p.rim} strokeWidth={3} opacity={p.rimStrength * 0.8} mask={`url(#${id}rm)`} />
        {/* harness + rope item */}
        <path d={seg([add(sk.hip, mul(nrm, 17)), add(sk.hip, mul(nrm, -17))])} stroke="#262B38" strokeWidth={6} strokeLinecap="round" />
        {p.ropeItem && (
          <g>
            <path d={`M ${sk.hip[0] + 10} ${sk.hip[1]} q 12 ${18 + Math.sin(p.t / 9) * 4} 2 ${40 + Math.sin(p.t / 7) * 4}`} stroke={ROPE_RED} strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d={`M ${sk.hip[0] + 12} ${sk.hip[1] + 40} l -5 8 m 5 -8 l 1 9 m -1 -9 l 6 7`} stroke="#F2A79F" strokeWidth={2} strokeLinecap="round" />
          </g>
        )}
        {/* front leg */}
        {limb([sk.hip, sk.legs[1].knee, sk.legs[1].foot], PANTS)}
        {boot(sk.legs[1], BOOT)}
        {/* head (no neck: it sits right on the jacket collar) */}
        <g transform={`rotate(${sk.headAngle} ${hx} ${hy + HEAD_R * 0.6})`}>
          <circle cx={hx} cy={hy} r={HEAD_R} fill={`url(#${id}h)`} />
          <g transform={`translate(${hx} ${hy})`}>
            <ellipse cx={12} cy={-4} rx={4.6} ry={Math.max(0.6, 4.6 * p.eyeOpen)} fill={COLORS.ink} />
            <ellipse cx={32} cy={-4} rx={4.6} ry={Math.max(0.6, 4.6 * p.eyeOpen)} fill={COLORS.ink} />
            <line x1={4} x2={19} y1={browY} y2={browY} stroke={COLORS.ink} strokeWidth={4.6} strokeLinecap="round" transform={`rotate(${-(p.brow + p.browWiggle)} 12 ${browY})`} />
            <line x1={25} x2={40} y1={browY} y2={browY} stroke={COLORS.ink} strokeWidth={4.6} strokeLinecap="round" transform={`rotate(${p.brow - p.browWiggle} 32 ${browY})`} />
            <path d={`M 14 16 Q 23 ${16 + p.mouth * 9} 32 16`} stroke={COLORS.ink} strokeWidth={3.8} strokeLinecap="round" fill="none" />
            {p.headlamp > 0 && (
              <g>
                <path d="M -42 -26 Q 0 -54 34 -34" stroke="#3A4256" strokeWidth={4} fill="none" strokeLinecap="round" />
                <polygon points="38,-38 380,-110 380,40 38,-28" fill={`url(#${id}b)`} opacity={p.headlamp * 0.75} />
                <circle cx={36} cy={-33} r={20} fill={`url(#${id}l)`} opacity={p.headlamp * 0.6} />
                <circle cx={36} cy={-33} r={5.5} fill="#FFF6DC" />
              </g>
            )}
          </g>
          <circle cx={hx} cy={hy} r={HEAD_R - 2} fill="none" stroke={p.rim} strokeWidth={4} opacity={p.rimStrength} mask={`url(#${id}rm)`} />
        </g>
        {/* front arm last, so hands read on top */}
        {limb([sk.shoulder, sk.arms[1].elbow, sk.arms[1].hand], pal.main)}
        {hand(sk.arms[1].hand, SKIN)}
      </g>
    </g>
  );
};
