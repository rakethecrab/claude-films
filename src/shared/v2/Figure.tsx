import React, { useId } from "react";

// THE FIGURE (v2). One body for every character: thick round-capped tubes in ONE pale material, a soft white glow,
// a curved spine and contrapposto, big oval eyes with a highlight, curved brows. Characters differ ONLY by their
// accessory (Pip: teal beanie with pompom, Simon: purple hood) and the story item. The figure is always the
// brightest thing in the frame. Joints are solved with 2-bone IK; hands and feet never go below the floor (y = 0).
// Origin (0,0) = on the floor under the hips. Faces right; facing -1 mirrors.

export const BODY = "#F2F3F7";
export const BODY_BACK = "#CFCFD8";
const INK = "#383646";
export const ROPE_RED = "#E8574A";

export type Accessory = "beanie" | "hood" | "helmet" | "cap" | "headset" | "glasses" | "tie" | "goggles" | "ponytail" | "none";
export const CAST = {
  pip: { accessory: "beanie" as Accessory, color: "#3FC1B4", light: "#8FEBDF" },
  simon: { accessory: "hood" as Accessory, color: "#9C82F0", light: "#D7CBFF" },
  diver: { accessory: "helmet" as Accessory, color: "#E9A93B", light: "#FFD98A" },
  jack: { accessory: "cap" as Accessory, color: "#4F86E0", light: "#A9C6FF" },
  fred: { accessory: "headset" as Accessory, color: "#E8873A", light: "#FFC48F" },
  eng: { accessory: "glasses" as Accessory, color: "#7F93BF", light: "#C9D6F2" },
  eng2: { accessory: "tie" as Accessory, color: "#B23A48", light: "#E57A86" },
  // UNDER THE ICE: two ski friends (goggles pushed up on the forehead), the rescuers (cap), the doctors (glasses)
  ski1: { accessory: "goggles" as Accessory, color: "#E5533D", light: "#FFA08C" },
  ski2: { accessory: "goggles" as Accessory, color: "#8BD45A", light: "#C8F2A6" },
  rescuer: { accessory: "cap" as Accessory, color: "#D99A2B", light: "#FFD27A" },
  doc: { accessory: "glasses" as Accessory, color: "#7FB0E8", light: "#C9E0FF" },
  // THE SECOND BOMB: his boss (tie), colleagues (glasses), his wife (a rose hood)
  boss: { accessory: "tie" as Accessory, color: "#8A3A4A", light: "#D07A8A" },
  colleague: { accessory: "glasses" as Accessory, color: "#9AA6C0", light: "#D5DCEA" },
  wife: { accessory: "hood" as Accessory, color: "#E58FA8", light: "#FFC6D6" },
  yama: { accessory: "cap" as Accessory, color: "#2E3A5A", light: "#6A7AA6" },
  // LAST BREATH: the saturation divers (yellow / orange-red helmets), the bellman (headset), his fiancee (green hood), the ship's crew (cap)
  lemons: { accessory: "helmet" as Accessory, color: "#F2C230", light: "#FFE38A" },
  yuasa: { accessory: "helmet" as Accessory, color: "#E5603D", light: "#FFA88C" },
  allcock: { accessory: "headset" as Accessory, color: "#3E8AD8", light: "#9CC8FF" },
  morag: { accessory: "hood" as Accessory, color: "#5DBF8A", light: "#B4F0CE" },
  crew: { accessory: "cap" as Accessory, color: "#C9503A", light: "#FF9C86" },
  lemonsb: { accessory: "none" as Accessory, color: "#F2C230", light: "#FFE38A" },
  groom: { accessory: "tie" as Accessory, color: "#F2C230", light: "#FFE38A" },
  // THE FALL: Juliane (a dark ponytail with a red band), her father (glasses), her mother (hood), the lumbermen (cap)
  juliane: { accessory: "ponytail" as Accessory, color: "#4A3226", light: "#E5533D" },
  father: { accessory: "glasses" as Accessory, color: "#6A5A44", light: "#B8A88A" },
  mother: { accessory: "hood" as Accessory, color: "#C98AD8", light: "#EBC6F5" },
  logger: { accessory: "cap" as Accessory, color: "#5A8A3A", light: "#A6D88A" },
  // THE RAFT: Poon Lim (a teal steward's cap), the Brazilian fishermen (straw-coloured caps)
  poon: { accessory: "cap" as Accessory, color: "#2A8A9A", light: "#7AD8E0" },
  fisher: { accessory: "cap" as Accessory, color: "#C9A24A", light: "#F2DA8A" },
  // LOST IN THE SAHARA: Mauro Prosperi (orange sand goggles on the forehead), the nomads (indigo hoods)
  prosperi: { accessory: "goggles" as Accessory, color: "#E58A3A", light: "#FFC48F" },
  nomad: { accessory: "hood" as Accessory, color: "#3A4A9A", light: "#8A9AE0" },
  // ALONE ON WRANGEL ISLAND: Ada Blackjack (a brown parka hood with a fur ruff), the expedition men (caps), her son Bennett
  ada: { accessory: "hood" as Accessory, color: "#7A4A2E", light: "#EFE4D0" },
  expedition: { accessory: "cap" as Accessory, color: "#4A5A7A", light: "#9AAAD0" },
  bennett: { accessory: "cap" as Accessory, color: "#3A8AF2", light: "#9CC8FF" },
  // ON THE RIDGE: Lincoln Hall (bare head: no hat, as found), the Sherpa guides (caps), Mazur's team (goggles)
  lincoln: { accessory: "none" as Accessory, color: "#C0283A", light: "#FF8A80" },
  guide: { accessory: "cap" as Accessory, color: "#E5A93B", light: "#FFD98A" },
  climber: { accessory: "goggles" as Accessory, color: "#3A8AF2", light: "#9CC8FF" },
  // 40 DAYS: Lesly (a black ponytail, yellow band), her sister (green band), her brother (small red cap), the searchers (green caps)
  // THE CELL: Ludger Sylbaris (dark skin, a bright red shirt), the rescuers (caps)
  sylbaris: { accessory: "none" as Accessory, color: "#D8202E", light: "#FF6A6A", skin: "#7A4E34", skinBack: "#5E3A26", skinHi: "#A27050", shirt: "#E0222E", shirtBack: "#A8161F" },
  rescuer2: { accessory: "cap" as Accessory, color: "#5A6A8A", light: "#A8B8D8" },
  // 21 DAYS: Martunis (a red-and-green Portugal football shirt), his dad, the footballer (generic, no likeness), the boy's friends
  martunis: { accessory: "none" as Accessory, color: "#D8202E", light: "#FF6A6A", skin: "#9A6A48", skinBack: "#7A5236", skinHi: "#C08A64", shirt: "#D8202E", shirtBack: "#1E7A3E" },
  dad: { accessory: "cap" as Accessory, color: "#3A5A8A", light: "#8AAAD8", skin: "#8A5C3C", skinBack: "#6A442C", skinHi: "#B07A56", shirt: "#E9E2D2", shirtBack: "#C9C0AE" },
  footballer: { accessory: "none" as Accessory, color: "#D8202E", light: "#FF6A6A", skin: "#D8B08A", skinBack: "#B88E6A", skinHi: "#F2D0AE", shirt: "#D8202E", shirtBack: "#1E7A3E" },
  kid: { accessory: "cap" as Accessory, color: "#F2C230", light: "#FFE38A", skin: "#9A6A48", skinBack: "#7A5236", skinHi: "#C08A64", shirt: "#3A8AF2", shirtBack: "#2A6AC0" },
  lesly: { accessory: "ponytail" as Accessory, color: "#1A1418", light: "#F2C230" },
  sister: { accessory: "ponytail" as Accessory, color: "#1A1418", light: "#5DBF8A" },
  brother: { accessory: "cap" as Accessory, color: "#C0283A", light: "#FF8A80" },
  searcher: { accessory: "cap" as Accessory, color: "#4A6A3A", light: "#9AC07A" },
};

export type Pose = {
  x: number; y: number; scale: number; facing: 1 | -1; rotate: number; squash: number;
  mode: "stand" | "sit" | "hang" | "crawl" | "lie" | "kneel";
  phase: number; stride: number; lift: number; armSwing: number;
  lean: number; curve: number; hipShift: number;
  hands?: [number, number][];
  brow: number; browArch: number; mouth: number; mouthOpen: number; eyeOpen: number; look: number; headTilt: number;
  brokenLeg: boolean; headlamp: number; ropeItem: boolean;
  who: keyof typeof CAST; warm: number; t: number;
  /** expression preset (reference study 2: big, readable emotions): shock = wide eyes, grimace = gritted teeth,
   *  panic = wide eyes + sweat, cry = tears, joy = happy closed eyes + open smile, pain = squeezed eyes */
  expr?: "shock" | "grimace" | "panic" | "cry" | "joy" | "pain";
};
export const basePose: Pose = {
  x: 0, y: 0, scale: 1, facing: 1, rotate: 0, squash: 1, mode: "stand",
  phase: 0, stride: 0, lift: 0, armSwing: 0, lean: 0, curve: 0.25, hipShift: 6,
  brow: 0, browArch: 1, mouth: 0, mouthOpen: 0, eyeOpen: 1, look: 0, headTilt: 0,
  brokenLeg: false, headlamp: 0, ropeItem: false, who: "pip", warm: 0, t: 0,
};

// proportions (H about 300)
const THIGH = 66;
const SHIN = 64;
const TORSO = 86;
const UPPER = 54;
const FORE = 52;
export const HEAD_R = 34;
const LIMB = 22;
const TORSO_W = 40;

type P = [number, number];
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
const dirOf = (deg: number): P => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const floorClamp = (p: P, lim = -LIMB / 2): P => [p[0], Math.min(p[1], lim)];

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
  return { joint: [root[0] + Math.cos(a) * l1, root[1] + Math.sin(a) * l1], end: [root[0] + dx, root[1] + dy] };
};

export type Skel = { hip: P; spineCtrl: P; neck: P; shoulder: P; head: P; headAngle: number; legs: { knee: P; foot: P }[]; arms: { elbow: P; hand: P }[] };

export const skeleton = (pp: Partial<Pose>): Skel => {
  const p = { ...basePose, ...pp };
  const moving = p.stride > 1;
  const spine = (hip: P, deg: number, curve: number) => {
    const d = dirOf(deg);
    const n: P = [-d[1], d[0]];
    const neck = add(hip, mul(d, TORSO));
    const spineCtrl = add(add(hip, mul(d, TORSO / 2)), mul(n, -curve * 18));
    const shoulder = add(hip, mul(d, TORSO - 10));
    const head = add(neck, mul(d, HEAD_R - 14));
    return { neck, spineCtrl, shoulder, head };
  };
  const legsIK = (hip: P, feet: [P, P], bends: [number, number]) => feet.map((f, i) => {
    const s = ik(hip, f, THIGH, SHIN, bends[i]);
    return { knee: s.joint, foot: s.end };
  });
  const armsIK = (sh: P, hands: [P, P], bends: [number, number]) => hands.map((h, i) => {
    const s = ik(sh, h, UPPER, FORE, bends[i]);
    return { elbow: s.joint, hand: s.end };
  });

  if (p.mode === "sit") {
    const hip: P = [0, -TORSO_W / 2];
    const deg = -98 + p.lean;
    const s = spine(hip, deg, p.curve);
    const legs = legsIK(hip, [[86, -9], [104, -9]], [-1, -1]);
    if (p.brokenLeg) legs[1] = { knee: [60, -30], foot: [82, -86] };
    const hands = (p.hands as [P, P]) ?? [[44, -40], [70, -48]];
    const arms = armsIK(s.shoulder, [floorClamp(hands[0]), floorClamp(hands[1])], [1, 1]);
    return { hip, ...s, headAngle: deg + 90 + p.headTilt, legs, arms };
  }
  if (p.mode === "kneel") {
    const hip: P = [0, -64];
    const deg = -90 + p.lean;
    const s = spine(hip, deg, p.curve);
    const legs = [{ knee: [-14, -11] as P, foot: [-72, -11] as P }, { knee: [56, -56] as P, foot: [52, -11] as P }];
    const hands = (p.hands as [P, P]) ?? [[30, -60], [60, -70]];
    const arms = armsIK(s.shoulder, [floorClamp(hands[0]), floorClamp(hands[1])], [1, 1]);
    return { hip, ...s, headAngle: p.headTilt, legs, arms };
  }
  if (p.mode === "hang") {
    const hip: P = [0, -(THIGH + SHIN) + 2];
    const deg = -90 + p.lean;
    const s = spine(hip, deg, p.curve * 0.5);
    const sway = Math.sin(p.t / 28) * 6;
    const legs = legsIK(hip, [[-12 + sway, -8], [14 + sway, -2]], [-1, -1]);
    if (p.brokenLeg) legs[1] = { knee: [12, hip[1] + 60], foot: [52, hip[1] + 88] };
    const hands = (p.hands as [P, P]) ?? [[18, hip[1] - 70], [24, hip[1] - 100]];
    const arms = armsIK(s.shoulder, [hands[0], hands[1]], [1, 1]);
    return { hip, ...s, headAngle: p.headTilt, legs, arms };
  }
  if (p.mode === "crawl" || p.mode === "lie") {
    const lie = p.mode === "lie";
    const hip: P = [0, lie ? -14 : -60];
    const deg = lie ? -3 : -16 + p.lean;
    const s = spine(hip, deg, lie ? 0 : -0.3);
    if (lie) s.head = [s.neck[0] + HEAD_R - 2, -HEAD_R];
    const a = p.phase;
    const kneeF: P = lie ? [-60, -11] : [10 + Math.sin(a) * 18, -11 - Math.max(0, Math.cos(a)) * 10];
    const kneeB: P = lie ? [-58, -11] : [-6 - Math.sin(a) * 18, -11 - Math.max(0, -Math.cos(a)) * 10];
    const legs = [
      { knee: kneeB, foot: [kneeB[0] - SHIN + 6, -11] as P },
      p.brokenLeg ? { knee: [-50, -16] as P, foot: [-112, -11] as P } : { knee: kneeF, foot: [kneeF[0] - SHIN + 6, -11] as P },
    ];
    const reach = s.shoulder[0] + 34;
    const hands: [P, P] = (p.hands as [P, P]) ?? (lie
      ? [[s.shoulder[0] + 20, -11], [s.shoulder[0] + 90, -11]]
      : [[reach - Math.sin(a) * p.armSwing, -11 - Math.max(0, -Math.cos(a)) * 16], [reach + Math.sin(a) * p.armSwing, -11 - Math.max(0, Math.cos(a)) * 16]]);
    const arms = armsIK(s.shoulder, [floorClamp(hands[0]), floorClamp(hands[1])], [-1, -1]);
    return { hip, ...s, headAngle: (lie ? -3 : -8) + p.headTilt, legs, arms };
  }
  // stand / walk / run, with contrapposto: hips shifted onto one leg, spine curved
  const bob = moving ? Math.abs(Math.cos(p.phase)) * p.stride * 0.07 : 0;
  const hip: P = [moving ? 0 : p.hipShift, -(THIGH + SHIN) + 6 + bob];
  const deg = -90 + p.lean;
  const s = spine(hip, deg, p.curve);
  const foot = (off: number, side: number): P => {
    const a = p.phase + off;
    return [Math.sin(a) * p.stride + side, -LIMB / 2 - Math.max(0, Math.cos(a)) * p.lift];
  };
  const legs = legsIK(hip, [foot(Math.PI, -10), foot(0, 12)], [-1, -1]);
  if (p.brokenLeg) legs[1] = { knee: [16, -66], foot: [-30, -24] };
  const handAt = (off: number, rest: number): P => {
    const a = p.phase + off;
    return add(s.shoulder, [-Math.sin(a) * p.armSwing + rest, 96 - Math.abs(Math.sin(a)) * p.armSwing * 0.45]);
  };
  const hands: [P, P] = (p.hands as [P, P]) ?? [handAt(0, -10), handAt(Math.PI, 14)];
  const arms = armsIK(s.shoulder, [floorClamp(hands[0]), floorClamp(hands[1])], [1, 1]);
  return { hip, ...s, headAngle: p.headTilt + p.lean * 0.3, legs, arms };
};

export const worldPoint = (pp: Partial<Pose>, local: P): P => {
  const p = { ...basePose, ...pp };
  const r = (p.rotate * Math.PI) / 180;
  const lx = local[0] * p.facing * p.scale;
  const ly = local[1] * p.scale;
  return [p.x + lx * Math.cos(r) - ly * Math.sin(r), p.y + lx * Math.sin(r) + ly * Math.cos(r)];
};
export const harnessAt = (pp: Partial<Pose>): P => worldPoint(pp, skeleton(pp).hip);
export const handAt = (pp: Partial<Pose>, i: 0 | 1): P => worldPoint(pp, skeleton(pp).arms[i].hand);

/** A soft curved limb: quadratic through a slightly exaggerated joint, round caps. */
const limbPath = (a: P, j: P, b: P) => {
  const mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const c: P = [j[0] + (j[0] - mid[0]) * 0.15, j[1] + (j[1] - mid[1]) * 0.15];
  return `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} Q ${c[0].toFixed(1)} ${c[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
};

export const Figure: React.FC<{ pose: Partial<Pose> }> = ({ pose }) => {
  const id = useId().replace(/:/g, "");
  const p = { ...basePose, ...pose };
  const sk = skeleton(p);
  const cast = CAST[p.who];
  // optional per-character skin tone and shirt (THE CELL: Ludger Sylbaris, dark skin, a red shirt)
  const look = cast as { skin?: string; skinBack?: string; skinHi?: string; shirt?: string; shirtBack?: string };
  const SKIN = look.skin ?? BODY, SKIN_B = look.skinBack ?? BODY_BACK;
  const moving = p.stride > 1;
  const breathe = moving || p.mode === "crawl" ? 1 : 1 + Math.sin(p.t / 26) * 0.006;
  const squash = p.squash * breathe;
  const sx = 1 / Math.sqrt(squash);
  const [hx, hy] = sk.head;
  const D = HEAD_R * 2;
  const fx = 0.12 * D; // face offset toward facing side (3/4 view)
  const glowA = p.warm > 0.5 ? ["#FFE9C8", "#FFDDB0", "#FFD39A"] : ["#E6EDFF", "#D6E2FF", "#C4D4FF"];
  const limb = (a: P, j: P, b: P, color: string) => (
    <path d={limbPath(a, j, b)} stroke={color} strokeWidth={LIMB} strokeLinecap="round" fill="none" />
  );
  const foot = (l: { knee: P; foot: P }, color: string) => (
    <ellipse cx={l.foot[0] + 6} cy={Math.min(l.foot[1], -9) + 2} rx={15} ry={9} fill={color} />
  );
  const xs = sk.legs.map((l) => l.foot[0]).concat(p.mode === "crawl" || p.mode === "lie" ? sk.arms.map((a) => a.hand[0]) : []);
  const shL = Math.min(...xs) - 24;
  const shR = Math.max(...xs) + 24;
  const eyeRy = Math.max(0.08, p.eyeOpen) * 0.105 * D;
  const browY = -0.24 * D - (p.brow < 0 ? 0 : p.brow * 0.08);
  const brow = (cx: number, side: number) => {
    const rot = side * p.brow * 0.9;
    return (
      <path d={`M ${cx - 0.075 * D} ${browY} Q ${cx} ${browY - 0.03 * D * p.browArch} ${cx + 0.075 * D} ${browY}`} stroke={INK} strokeWidth={0.045 * D}
        strokeLinecap="round" fill="none" transform={`rotate(${rot} ${cx} ${browY})`} />
    );
  };

  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${p.scale}) rotate(${p.rotate}) scale(${sx * p.facing} ${squash})`}>
      <defs>
        <filter id={`${id}g`} x="-150%" y="-150%" width="400%" height="400%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation={5} result="a1" />
          <feGaussianBlur in="SourceAlpha" stdDeviation={18} result="a2" />
          <feGaussianBlur in="SourceAlpha" stdDeviation={46} result="a3" />
          <feFlood floodColor={glowA[0]} floodOpacity={0.55} />
          <feComposite in2="a1" operator="in" result="g1" />
          <feFlood floodColor={glowA[1]} floodOpacity={0.3} />
          <feComposite in2="a2" operator="in" result="g2" />
          <feFlood floodColor={glowA[2]} floodOpacity={0.2} />
          <feComposite in2="a3" operator="in" result="g3" />
          <feGaussianBlur in="SourceGraphic" stdDeviation={0.8} result="soft" />
          <feMerge>
            <feMergeNode in="g3" />
            <feMergeNode in="g2" />
            <feMergeNode in="g1" />
            <feMergeNode in="soft" />
          </feMerge>
        </filter>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={look.skinHi ?? "#FFFFFF"} />
          <stop offset="70%" stopColor={SKIN} />
          <stop offset="100%" stopColor={look.skin ? SKIN_B : "#DCDCE5"} />
        </linearGradient>
        <radialGradient id={`${id}s`}>
          <stop offset="0%" stopColor="rgba(5,8,20,0.45)" />
          <stop offset="100%" stopColor="rgba(5,8,20,0)" />
        </radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255,236,200,0.5)" />
          <stop offset="100%" stopColor="rgba(255,236,200,0)" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <circle cx={hx} cy={hy} r={HEAD_R} />
        </clipPath>
      </defs>
      {p.mode !== "hang" && <ellipse cx={(shL + shR) / 2} cy={2} rx={(shR - shL) / 2 + 12} ry={9} fill={`url(#${id}s)`} />}
      <g filter={`url(#${id}g)`}>
        {limb(sk.hip, sk.legs[0].knee, sk.legs[0].foot, SKIN_B)}
        {foot(sk.legs[0], SKIN_B)}
        {limb(sk.shoulder, sk.arms[0].elbow, sk.arms[0].hand, SKIN_B)}
        {look.shirt && <path d={`M ${sk.shoulder[0]} ${sk.shoulder[1]} L ${(sk.shoulder[0] + sk.arms[0].elbow[0]) / 2} ${(sk.shoulder[1] + sk.arms[0].elbow[1]) / 2}`} stroke={look.shirtBack ?? look.shirt} strokeWidth={LIMB + 8} strokeLinecap="round" />}
        {cast.accessory === "helmet" && (
          <path d={`M ${sk.hip[0] - 30} ${sk.hip[1] - 26} L ${sk.neck[0] - 30} ${sk.neck[1] + 14}`} stroke="#9AA6C0" strokeWidth={30} strokeLinecap="round" />
        )}
        {/* torso: one thick curved stroke */}
        <path d={`M ${sk.hip[0]} ${sk.hip[1]} Q ${sk.spineCtrl[0]} ${sk.spineCtrl[1]} ${sk.neck[0]} ${sk.neck[1]}`} stroke={look.shirt ?? SKIN} strokeWidth={TORSO_W} strokeLinecap="round" fill="none" />
        {p.ropeItem && (
          <g>
            <path d={`M ${sk.hip[0] - 18} ${sk.hip[1] + 2} L ${sk.hip[0] + 18} ${sk.hip[1] - 2}`} stroke={ROPE_RED} strokeWidth={4} strokeLinecap="round" />
            <path d={`M ${sk.hip[0] + 12} ${sk.hip[1]} q 14 ${20 + Math.sin(p.t / 18) * 4} 2 ${44 + Math.sin(p.t / 14) * 4}`} stroke={ROPE_RED} strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
        )}
        {cast.accessory === "tie" && (
          <path d={`M ${sk.neck[0] + 6} ${sk.neck[1] + 6} L ${sk.neck[0] + 14} ${sk.neck[1] + 34} L ${sk.neck[0] + 4} ${sk.neck[1] + 62} L ${sk.neck[0] - 4} ${sk.neck[1] + 34} Z`} fill={cast.color} stroke={cast.light} strokeWidth={2} />
        )}
        {limb(sk.hip, sk.legs[1].knee, sk.legs[1].foot, SKIN)}
        {foot(sk.legs[1], SKIN)}
        <g transform={`rotate(${sk.headAngle} ${hx} ${hy + HEAD_R * 0.7})`}>
          {cast.accessory === "helmet" && <circle cx={hx} cy={hy} r={HEAD_R + 17} fill={cast.color} stroke={cast.light} strokeWidth={3} />}
          <circle cx={hx} cy={hy} r={HEAD_R} fill={`url(#${id}h)`} />
          {/* face, 3/4 view */}
          <g transform={`translate(${hx + fx + p.look * 0.04 * D} ${hy + 0.02 * D})`}>
            {[-0.18, 0.18].map((ex, i) => {
              const ox = ex * D;
              if (p.expr === "joy") return <path key={i} d={`M ${ox - 0.075 * D} ${0.02 * D} Q ${ox} ${-0.09 * D} ${ox + 0.075 * D} ${0.02 * D}`} stroke={INK} strokeWidth={0.05 * D} strokeLinecap="round" fill="none" />;
              if (p.expr === "pain") {
                const d = i === 0 ? 1 : -1; // > <
                return <path key={i} d={`M ${ox - d * 0.07 * D} ${-0.06 * D} L ${ox + d * 0.06 * D} 0 L ${ox - d * 0.07 * D} ${0.06 * D}`} stroke={INK} strokeWidth={0.045 * D} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
              }
              const big = p.expr === "shock" || p.expr === "panic";
              const rx = 0.062 * D * (big ? 1.22 : 1);
              const ry = eyeRy * (big ? 1.4 : 1);
              return (
                <g key={i}>
                  {big && <ellipse cx={ox} cy={0} rx={rx * 1.55} ry={ry * 1.3} fill="#FFFFFF" />}
                  <ellipse cx={ox} cy={0} rx={big ? rx * 0.7 : rx} ry={big ? ry * 0.75 : ry} fill={INK} />
                  {p.eyeOpen > 0.5 && <circle cx={ox + 0.022 * D} cy={-0.04 * D} r={0.024 * D} fill="#FFFFFF" opacity={0.95} />}
                </g>
              );
            })}
            {brow(-0.18 * D, -1)}
            {brow(0.18 * D, 1)}
            {p.expr === "grimace" ? (
              <g>
                <rect x={-0.13 * D} y={0.18 * D} width={0.26 * D} height={0.11 * D} rx={0.035 * D} fill={INK} />
                <rect x={-0.115 * D} y={0.195 * D} width={0.23 * D} height={0.08 * D} rx={0.02 * D} fill="#FFFFFF" />
                <line x1={-0.115 * D} y1={0.235 * D} x2={0.115 * D} y2={0.235 * D} stroke="#9AA0B4" strokeWidth={0.015 * D} />
              </g>
            ) : p.expr === "joy" ? (
              <path d={`M ${-0.12 * D} ${0.19 * D} Q 0 ${0.36 * D} ${0.12 * D} ${0.19 * D} Z`} fill={INK} />
            ) : p.mouthOpen > 0.05 || p.expr === "shock" || p.expr === "panic" ? (
              <ellipse cx={0} cy={0.26 * D} rx={0.075 * D} ry={(0.045 + Math.max(p.mouthOpen, p.expr ? 0.6 : 0) * 0.065) * D} fill={INK} />
            ) : (
              <path d={`M ${-0.09 * D} ${0.24 * D} Q 0 ${0.24 * D + p.mouth * 0.09 * D} ${0.09 * D} ${0.24 * D}`} stroke={INK} strokeWidth={0.036 * D} strokeLinecap="round" fill="none" />
            )}
            {(p.expr === "panic" || p.expr === "grimace") && (
              <path d={`M ${0.36 * D} ${-0.34 * D} Q ${0.29 * D} ${-0.2 * D} ${0.36 * D} ${-0.16 * D} Q ${0.43 * D} ${-0.2 * D} ${0.36 * D} ${-0.34 * D} Z`} fill="#9FD3FF" stroke="#FFFFFF" strokeWidth={0.01 * D} />
            )}
            {p.expr === "cry" && [-0.18, 0.18].map((ex, i) => (
              <path key={i} d={`M ${ex * D} ${0.06 * D} Q ${ex * D - 0.04 * D} ${0.17 * D} ${ex * D} ${0.2 * D} Q ${ex * D + 0.04 * D} ${0.17 * D} ${ex * D} ${0.06 * D} Z`} fill="#8FD0FF" />
            ))}
          </g>
          {/* accessory = identity */}
          {cast.accessory === "beanie" && (
            <g>
              <path d={`M ${hx - HEAD_R - 2} ${hy - 4} Q ${hx - HEAD_R} ${hy - HEAD_R - 14} ${hx} ${hy - HEAD_R - 12} Q ${hx + HEAD_R} ${hy - HEAD_R - 14} ${hx + HEAD_R + 2} ${hy - 4} Z`}
                fill={cast.color} stroke={cast.light} strokeWidth={3} />
              <path d={`M ${hx - HEAD_R - 3} ${hy - 6} L ${hx + HEAD_R + 3} ${hy - 6}`} stroke={cast.light} strokeWidth={8} strokeLinecap="round" />
              <circle cx={hx - 4} cy={hy - HEAD_R - 16} r={9} fill={cast.light} />
            </g>
          )}
          {cast.accessory === "hood" && (
            <path d={`M ${hx - HEAD_R - 8} ${hy + HEAD_R * 0.6} Q ${hx - HEAD_R - 14} ${hy - HEAD_R - 14} ${hx} ${hy - HEAD_R - 10} Q ${hx + HEAD_R + 10} ${hy - HEAD_R - 10} ${hx + HEAD_R + 4} ${hy - 10}
              L ${hx + HEAD_R - 4} ${hy - 8} Q ${hx + HEAD_R - 6} ${hy - HEAD_R + 2} ${hx} ${hy - HEAD_R + 2} Q ${hx - HEAD_R + 4} ${hy - HEAD_R + 6} ${hx - HEAD_R + 2} ${hy + HEAD_R * 0.5} Z`}
              fill={cast.color} stroke={cast.light} strokeWidth={3} />
          )}
          {cast.accessory === "helmet" && (
            <g>
              {/* round diving helmet: face window ring, top lamp, side valve */}
              <circle cx={hx} cy={hy} r={HEAD_R + 2} fill="none" stroke={cast.light} strokeWidth={6} />
              <rect x={hx - 9} y={hy - HEAD_R - 26} width={18} height={12} rx={4} fill="#FFF3D9" />
              <circle cx={hx - HEAD_R - 12} cy={hy + 8} r={8} fill={cast.light} />
            </g>
          )}
          {cast.accessory === "ponytail" && (
            <g>
              {/* dark hair: a cap of hair over the top of the head + a ponytail at the back with a red band */}
              <path d={`M ${hx - HEAD_R - 3} ${hy + 4} Q ${hx - HEAD_R - 4} ${hy - HEAD_R - 8} ${hx + 4} ${hy - HEAD_R - 6} Q ${hx + HEAD_R + 4} ${hy - HEAD_R + 2} ${hx + HEAD_R + 2} ${hy - 12}
                Q ${hx + 6} ${hy - HEAD_R + 8} ${hx - HEAD_R + 10} ${hy + 2} Z`} fill={cast.color} />
              <path d={`M ${hx - HEAD_R + 2} ${hy - 14} Q ${hx - HEAD_R - 40} ${hy - 4} ${hx - HEAD_R - 30} ${hy + 50} Q ${hx - HEAD_R - 14} ${hy + 20} ${hx - HEAD_R + 6} ${hy - 2} Z`} fill={cast.color} />
              <circle cx={hx - HEAD_R - 4} cy={hy - 8} r={7} fill={cast.light} />
            </g>
          )}
          {cast.accessory === "cap" && (
            <g>
              <path d={`M ${hx - HEAD_R - 2} ${hy - 6} Q ${hx - HEAD_R} ${hy - HEAD_R - 12} ${hx} ${hy - HEAD_R - 10} Q ${hx + HEAD_R} ${hy - HEAD_R - 12} ${hx + HEAD_R + 2} ${hy - 6} Z`}
                fill={cast.color} stroke={cast.light} strokeWidth={3} />
              <path d={`M ${hx + HEAD_R - 10} ${hy - 9} L ${hx + HEAD_R + 30} ${hy - 3}`} stroke={cast.light} strokeWidth={9} strokeLinecap="round" />
              <circle cx={hx} cy={hy - HEAD_R - 11} r={5} fill={cast.light} />
            </g>
          )}
          {cast.accessory === "headset" && (
            <g>
              <path d={`M ${hx - HEAD_R + 4} ${hy} Q ${hx - 6} ${hy - HEAD_R - 22} ${hx + HEAD_R - 10} ${hy - HEAD_R + 6}`} stroke={cast.color} strokeWidth={7} fill="none" strokeLinecap="round" />
              <circle cx={hx - HEAD_R + 6} cy={hy + 4} r={13} fill={cast.color} stroke={cast.light} strokeWidth={3} />
              <path d={`M ${hx - HEAD_R + 12} ${hy + 14} Q ${hx} ${hy + HEAD_R + 4} ${hx + fx + 12} ${hy + 0.3 * D}`} stroke={cast.light} strokeWidth={4} fill="none" strokeLinecap="round" />
              <circle cx={hx + fx + 12} cy={hy + 0.3 * D} r={5} fill={cast.color} />
            </g>
          )}
          {cast.accessory === "goggles" && (
            <g>
              {/* ski goggles pushed up onto the forehead: a strap round the head + one wide tinted lens */}
              <path d={`M ${hx - HEAD_R - 1} ${hy - 12} Q ${hx} ${hy - 24} ${hx + HEAD_R + 1} ${hy - 12}`} stroke={cast.color} strokeWidth={9} fill="none" strokeLinecap="round" />
              <rect x={hx + fx - 0.3 * D} y={hy - HEAD_R - 2} width={0.6 * D} height={0.26 * D} rx={0.12 * D} fill={cast.color} stroke={cast.light} strokeWidth={3} />
              <path d={`M ${hx + fx - 0.2 * D} ${hy - HEAD_R + 4} L ${hx + fx - 0.06 * D} ${hy - HEAD_R + 4}`} stroke="rgba(255,255,255,0.7)" strokeWidth={4} strokeLinecap="round" />
            </g>
          )}
          {cast.accessory === "glasses" && (
            <g transform={`translate(${hx + fx} ${hy + 0.02 * D})`}>
              {[-0.18, 0.18].map((ex) => <rect key={ex} x={ex * D - 0.11 * D} y={-0.08 * D} width={0.22 * D} height={0.16 * D} rx={0.05 * D} fill="none" stroke={cast.color} strokeWidth={4} />)}
              <line x1={-0.07 * D} y1={-0.02 * D} x2={0.07 * D} y2={-0.02 * D} stroke={cast.color} strokeWidth={4} />
            </g>
          )}
          {p.headlamp > 0 && (
            <g>
              <path d={`M ${hx - HEAD_R} ${hy - 0.3 * D} Q ${hx} ${hy - 0.42 * D} ${hx + HEAD_R} ${hy - 0.3 * D}`} stroke="#3A4256" strokeWidth={0.07 * D} fill="none" clipPath={`url(#${id}c)`} />
              <circle cx={hx + HEAD_R - 3} cy={hy - 0.3 * D} r={0.09 * D} fill="#FFF3D9" stroke="#3A4256" strokeWidth={2} />
              <polygon points={`${hx + HEAD_R + 4},${hy - 0.36 * D} ${hx + 420},${hy - 0.36 * D - 70} ${hx + 420},${hy - 0.3 * D + 80} ${hx + HEAD_R + 4},${hy - 0.24 * D}`} fill={`url(#${id}b)`} opacity={p.headlamp * 0.7} />
            </g>
          )}
        </g>
        {limb(sk.shoulder, sk.arms[1].elbow, sk.arms[1].hand, SKIN)}
        {look.shirt && <path d={`M ${sk.shoulder[0]} ${sk.shoulder[1]} L ${(sk.shoulder[0] + sk.arms[1].elbow[0]) / 2} ${(sk.shoulder[1] + sk.arms[1].elbow[1]) / 2}`} stroke={look.shirt} strokeWidth={LIMB + 8} strokeLinecap="round" />}
      </g>
    </g>
  );
};
