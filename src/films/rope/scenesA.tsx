import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Camera, CamKey, CamLayer } from "../../shared/Camera";
import { SnowPuff } from "../../shared/Fx";
import { Cracks, IceBlock, IceCluster, IceMound, IceShards, Icicles, Rock, Serac, WallIcicles } from "../../shared/Ice";
import { Flash, SpeedLines } from "../../shared/Impact";
import { harness, Pip, PipPose } from "../../shared/Pip";
import { ClimbRope, IceWall, Knife, Layer, Terrain } from "../../shared/Props";
import { Moon, Mountains, Sky, Snowfall, Vignette } from "../../shared/Scenery";
import { COLORS } from "../../shared/theme";
import { rand } from "../../shared/wobble";
import { Black, cast, clamp, ease, toward } from "./common";
import {
  CHOICE_SLASH, CLIFF_CUT, FACES_DECIDE, FALL_BOOT, FALL_BREAK, FALL_IMPACT, LOWER_SHOT, OPEN_KNIFE, RIDGE_V, S, SUMMIT_CUT,
} from "./timeline";

type Pt = [number, number];
export const DarkSky: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(180deg, #03050A 0%, #0A1020 60%, #111A2E 100%)" }} />;
const hp = (pose: Partial<PipPose>): Pt => harness(pose);
/** Height of a terrain line at x (so props sit exactly on slopes). */
export const yOn = (pts: Pt[], x: number) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    if (x >= x0 && x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return pts[x < pts[0][0] ? 0 : pts.length - 1][1];
};

/** Big moon drawn inside the world (so the camera can frame it). */
export const BigMoon: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    <defs>
      <radialGradient id="bigMoonGlow">
        <stop offset="0%" stopColor="rgba(240,240,230,0.45)" />
        <stop offset="25%" stopColor="rgba(190,205,255,0.16)" />
        <stop offset="100%" stopColor="rgba(160,180,255,0)" />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r * 5} fill="url(#bigMoonGlow)" />
    <circle cx={x} cy={y} r={r} fill={COLORS.moon} />
    <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.18} fill="rgba(120,110,90,0.12)" />
    <circle cx={x + r * 0.35} cy={y + r * 0.3} r={r * 0.12} fill="rgba(120,110,90,0.12)" />
  </g>
);

// ================================================================ OPEN: the rope, a blade
export const OpenScene: React.FC = () => {
  const fr = useCurrentFrame();
  const sway = Math.sin(fr / 16) * 6;
  const kx = interpolate(fr, [OPEN_KNIFE - 6, OPEN_KNIFE + 2], [2600, 1330], { ...clamp, easing: Easing.out(Easing.cubic) });
  const keys: CamKey[] = [{ f: 0, x: 960, y: 560, z: 1.45 }, { f: 100, x: 1000, y: 540, z: 1.15 }];
  return (
    <AbsoluteFill>
      <DarkSky />
      <Camera keys={keys} hits={[OPEN_KNIFE + 2]} hitAmp={10}>
        <CamLayer>
          <Layer>
            <g transform={`translate(0 ${sway})`}>
              <ClimbRope pts={[[-300, 720], [2220, 400]]} sag={30} width={34} flow={fr * 0.5} />
            </g>
            {fr >= OPEN_KNIFE - 6 && <Knife x={kx} y={540} angle={172} scale={1.1} glint={interpolate(fr, [OPEN_KNIFE + 2, OPEN_KNIFE + 20], [0, 1], clamp)} />}
          </Layer>
        </CamLayer>
      </Camera>
      <Snowfall scroll={0} count={80} wind={7} />
      <Flash at={OPEN_KNIFE + 2} duration={4} strength={0.35} />
      <Vignette strength={0.75} />
      {fr >= S.open.dur - 5 && <Black />}
    </AbsoluteFill>
  );
};

// ================================================================ SUMMIT: pull out to reveal, then a low hero angle
const SUMMIT: Pt[] = [[-700, 1400], [300, 990], [780, 712], [890, 660], [1130, 662], [1240, 712], [1700, 990], [2600, 1400]];
export const SummitScene: React.FC = () => {
  const fr = useCurrentFrame();
  const abs = S.summit.from + fr;
  const cheer = toward(fr, 20, 0, 1, 12);
  if (fr < SUMMIT_CUT) {
    const simon = cast("simon", abs, { x: 930, y: 661, headlamp: 0.9, brow: -4, browRaise: 4, mouth: 0.6, light: 0.6, hands: cheer > 0.5 ? [[-6, -120], [26, -300]] : undefined });
    const pip = cast("pip", abs, { x: 1090, y: 662, headlamp: 0.9, brow: -2, browRaise: 8, mouth: 0.9, light: 0.65, hands: cheer > 0.5 ? [[-26, -300], [30, -306]] : undefined, squash: interpolate(fr, [20, 23, 28, 32], [1, 0.9, 1.06, 1], clamp) });
    const keys: CamKey[] = [{ f: 0, x: 1010, y: 430, z: 2.2 }, { f: 130, x: 1000, y: 640, z: 1.12 }];
    return (
      <AbsoluteFill>
        <Sky />
        <Camera keys={keys}>
          <CamLayer depth={0.1}><Moon x={1480} y={190} /></CamLayer>
          <CamLayer depth={0.35}><AbsoluteFill style={{ translate: "0px 330px" }}><Mountains scroll={0} /></AbsoluteFill></CamLayer>
          <CamLayer>
            <Layer>
              <Serac x={1700} y={yOn(SUMMIT, 1700) + 40} w={170} h={260} seed={7} dim={0.75} />
              <Serac x={260} y={yOn(SUMMIT, 260) + 40} w={190} h={300} seed={3} dim={0.75} />
              <Terrain top={SUMMIT} seed="summit" body="#1A2438" />
              <Serac x={560} y={yOn(SUMMIT, 560)} w={120} h={190} seed={5} />
              <IceMound x={1420} y={yOn(SUMMIT, 1420)} w={190} h={60} seed={6} />
              <IceCluster x={790} y={yOn(SUMMIT, 790)} s={0.7} seed={2} />
              <Rock x={1290} y={yOn(SUMMIT, 1290)} s={0.6} seed={9} />
              <IceBlock x={420} y={yOn(SUMMIT, 420)} s={0.8} seed={12} />
              <ClimbRope pts={[hp(simon), hp(pip)]} sag={30} />
              <Pip pose={simon} />
              <Pip pose={pip} />
            </Layer>
          </CamLayer>
        </Camera>
        <Snowfall scroll={0} count={60} wind={3} />
        <Vignette />
      </AbsoluteFill>
    );
  }
  // low hero angle: two silhouettes against a huge moon
  const keys: CamKey[] = [{ f: SUMMIT_CUT, x: 940, y: 690, z: 1.2, r: -3 }, { f: S.summit.dur, x: 950, y: 680, z: 1.42, r: -2 }];
  const simon = cast("simon", abs, { x: 820, y: 900, headlamp: 0.9, light: 0.45, rim: "#E8EEFF", rimStrength: 0.9, lightAngle: -60, brow: -4, mouth: 0.5, hands: [[-6, -120], [26, -300]] });
  const pip = cast("pip", abs, { x: 1060, y: 900, headlamp: 0.9, light: 0.45, rim: "#E8EEFF", rimStrength: 0.9, lightAngle: -120, facing: -1, brow: -2, browRaise: 8, mouth: 0.9, hands: [[-26, -300], [30, -306]] });
  return (
    <AbsoluteFill>
      <Sky />
      <Camera keys={keys}>
        <CamLayer>
          <Layer>
            <BigMoon x={1470} y={400} r={46} />
            <Terrain top={HERO} seed="hero" body="#0E1422" band={20} />
            <IceCluster x={520} y={yOn(HERO, 520)} s={0.8} seed={8} />
            <Rock x={1380} y={yOn(HERO, 1380)} s={0.7} seed={14} />
            <ClimbRope pts={[hp(simon), hp(pip)]} sag={40} />
            <Pip pose={simon} />
            <Pip pose={pip} />
          </Layer>
        </CamLayer>
      </Camera>
      <Snowfall scroll={0} count={50} wind={3} />
      <Vignette />
    </AbsoluteFill>
  );
};

const HERO: Pt[] = [[-600, 960], [500, 915], [940, 900], [1400, 915], [2500, 970]];

// ================================================================ RIDGE + FALL
const ridgeY = (x: number, scroll: number) => 760 + Math.sin((x + scroll) / 130) * 10 + Math.sin((x + scroll) / 53) * 5;
const ridgeLine = (scroll: number, from = -700, until = 2600): Pt[] => {
  const pts: Pt[] = [];
  for (let x = from; x <= until; x += 40) pts.push([x, ridgeY(x, scroll)]);
  return pts;
};
const SIMON_X = 760;
const PIP_X = 1100;
const RIDGE_SERACS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ x: i * 520 + rand(i + 40) * 200, w: 140 + rand(i + 50) * 120, h: 200 + rand(i + 60) * 200 }));

const RidgeWorld: React.FC<{ scroll: number; broken?: boolean; breakX?: number; ledgeY?: number; children?: React.ReactNode }> = ({ scroll, broken, breakX = 1020, ledgeY = 960, children }) => (
  <>
    <CamLayer depth={0.1}><Moon x={1480} y={190} /></CamLayer>
    <CamLayer depth={0.35}><AbsoluteFill style={{ translate: "0px 180px" }}><Mountains scroll={scroll} /></AbsoluteFill></CamLayer>
    <CamLayer>
      <Layer>
        {RIDGE_SERACS.map((s, i) => {
          const x = ((s.x - scroll * 0.8) % 4200 + 4200) % 4200 - 900;
          return <Serac key={i} x={x} y={880} w={s.w} h={s.h} seed={i + 20} dim={0.7} />;
        })}
        {broken ? (
          <>
            <Terrain top={[...ridgeLine(scroll, -700, breakX), [breakX + 10, ledgeY + 40]]} seed="ridgeB" body="#141C2E" />
            <Terrain top={[[breakX - 60, ledgeY], [1600, ledgeY - 6], [2600, ledgeY + 4]]} seed="ledge" body="#101726" />
            <Serac x={1620} y={ledgeY - 4} w={200} h={270} seed={31} />
            <IceCluster x={1380} y={ledgeY - 2} s={0.7} seed={17} />
          </>
        ) : (
          <>
            <Terrain top={ridgeLine(scroll)} seed="ridge" body="#141C2E" />
            <Cracks x={((900 - scroll) % 1800 + 1800) % 1800 - 200} y={ridgeY(600, scroll)} len={160} seed={3} />
          </>
        )}
        {children}
      </Layer>
    </CamLayer>
  </>
);

export const RidgeScene: React.FC = () => {
  const fr = useCurrentFrame();
  const abs = S.ridge.from + fr;
  const scroll = fr * RIDGE_V;
  const phase = scroll / 44;
  const walk = { stride: 44, lift: 14, armSwing: 18, lean: 4 };
  const simon = cast("simon", abs, { x: SIMON_X, y: ridgeY(SIMON_X, scroll), ...walk, phase: phase + 1.3, headlamp: 0.9, brow: 4, light: 0.5 });
  const pip = cast("pip", abs, { x: PIP_X, y: ridgeY(PIP_X, scroll), ...walk, phase, headlamp: 0.9, brow: 6, mouth: -0.1, light: 0.55 });
  const keys: CamKey[] = [{ f: 0, x: 930, y: 640, z: 1.25 }, { f: S.ridge.dur, x: 950, y: 650, z: 1.35 }];
  return (
    <AbsoluteFill>
      <Sky scroll={scroll} />
      <Camera keys={keys}>
        <RidgeWorld scroll={scroll}>
          <ClimbRope pts={[hp(simon), hp(pip)]} sag={60} />
          <Pip pose={simon} />
          <Pip pose={pip} />
        </RidgeWorld>
      </Camera>
      <Snowfall scroll={scroll} count={90} wind={5} />
      <Vignette />
    </AbsoluteFill>
  );
};

const BREAK_X = 1030;
const LEDGE_Y = 960;
export const FallScene: React.FC = () => {
  const fr = useCurrentFrame();
  const abs = S.fall.from + fr;
  const scroll = S.ridge.dur * RIDGE_V + Math.min(fr, FALL_BREAK) * RIDGE_V;
  const top0 = ridgeY(PIP_X, scroll);

  if (fr >= FALL_BOOT[0] && fr < FALL_BOOT[1]) {
    // hard cut: the leg, bent the wrong way
    const t = fr - FALL_BOOT[0];
    return (
      <AbsoluteFill>
        <DarkSky />
        <Camera keys={[{ f: FALL_BOOT[0], x: 960, y: 600, z: 1.0 }, { f: FALL_BOOT[1], x: 960, y: 600, z: 1.12 }]} hits={[FALL_BOOT[0]]} hitAmp={14}>
          <CamLayer>
            <Layer>
              <Terrain top={[[-300, 880], [2200, 870]]} seed="bootsnow" />
              <IceShards x1={200} x2={1700} y={872} seed={44} count={14} />
              <path d="M -100 520 L 820 700 L 1130 330" stroke="#5E6880" strokeWidth={60} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <g transform="translate(1140 320) rotate(-55)">
                <rect x={-50} y={-62} width={230} height={124} rx={56} fill="#1C2029" stroke={COLORS.outline} strokeWidth={3} />
              </g>
              {new Array(8).fill(0).map((_, i) => {
                const a = (i / 8) * Math.PI * 2;
                const r0 = 50 + t * 2;
                return <line key={i} x1={820 + Math.cos(a) * r0} y1={700 + Math.sin(a) * r0} x2={820 + Math.cos(a) * (r0 + 60)} y2={700 + Math.sin(a) * (r0 + 60)} stroke="white" strokeWidth={6} strokeLinecap="round" opacity={Math.max(0, 1 - t / 16)} />;
              })}
            </Layer>
          </CamLayer>
        </Camera>
        <Flash at={FALL_BOOT[0]} duration={4} strength={0.6} />
        <Vignette strength={0.8} />
      </AbsoluteFill>
    );
  }

  const fallT = interpolate(fr, [FALL_BREAK, FALL_IMPACT], [0, 1], clamp);
  const pipX = fr < FALL_BREAK ? PIP_X : PIP_X + 40 * fallT;
  const pipY = fr < FALL_BREAK ? top0 : top0 + (LEDGE_Y - top0) * fallT * fallT;
  const after = fr >= FALL_BOOT[1];
  const landed = fr >= FALL_IMPACT;
  const simonX = after ? 960 : SIMON_X;
  const sy = ridgeY(simonX, scroll);
  const braced = interpolate(fr, [6, 18], [0, 1], { ...clamp, easing: ease });
  const simon = cast("simon", abs, {
    x: simonX, y: sy, headlamp: 0.9, lean: after ? 5 : -14 * braced, stride: fr < FALL_BREAK ? 44 : 0, lift: 14, armSwing: 18, phase: scroll / 44 + 1.3,
    brow: fr < 8 ? 4 : 20, browRaise: fr < 8 ? 0 : 10, mouth: fr < 8 ? 0 : -0.5, headTilt: after ? 24 : 0, light: 0.5,
  });
  const pip = landed
    ? cast("pip", abs, {
        x: pipX, y: LEDGE_Y, mode: "sit", brokenLeg: true, headlamp: 0.8, light: 0.6,
        squash: interpolate(fr, [FALL_IMPACT, FALL_IMPACT + 2, FALL_IMPACT + 6, FALL_IMPACT + 10], [0.72, 0.78, 1.06, 1], clamp),
        brow: 22, browRaise: 6, browWiggle: Math.sin(fr * 0.9) * 3, mouth: -0.9, eyeOpen: fr < 90 ? 0.35 : 0.85, headTilt: after ? -14 : 6,
      })
    : cast("pip", abs, { x: pipX, y: pipY, headlamp: 0.9, stride: fr < FALL_BREAK ? 44 : 0, phase: scroll / 44, lift: 14, armSwing: fr < FALL_BREAK ? 18 : 0, hands: fr < FALL_BREAK ? undefined : [[-30, -300], [40, -290]], brow: fr < FALL_BREAK ? 6 : 22, browRaise: fr < FALL_BREAK ? 0 : 16, mouth: fr < FALL_BREAK ? 0 : -0.7, light: 0.55 });
  const keys: CamKey[] = after
    ? [{ f: FALL_BOOT[1], x: 1060, y: 720, z: 1.4 }, { f: S.fall.dur, x: 1070, y: 730, z: 1.6 }]
    : [{ f: 0, x: 950, y: 650, z: 1.35 }, { f: FALL_IMPACT, x: 1060, y: 790, z: 1.05 }];
  return (
    <AbsoluteFill>
      <Sky scroll={scroll} />
      <Camera keys={keys} hits={[FALL_IMPACT]}>
        <RidgeWorld scroll={scroll} broken={fr >= FALL_BREAK} breakX={BREAK_X} ledgeY={LEDGE_Y}>
          {fr >= FALL_BREAK && fr < 50 && [0, 1, 2].map((i) => {
            const t = fr - FALL_BREAK;
            const cx = 1110 + i * 50 + t * (i - 1) * 2;
            const cy = top0 + 20 + t * t * 1.6 + i * 6;
            const r = 26 - i * 6;
            return <ellipse key={i} cx={cx} cy={cy} rx={r * 1.3} ry={r} fill={COLORS.snow} stroke={COLORS.outline} strokeWidth={2} transform={`rotate(${t * (5 + i * 4)} ${cx} ${cy})`} />;
          })}
          <ClimbRope pts={[hp(simon), hp(pip)]} sag={fr < FALL_BREAK ? 60 : 6} />
          <Pip pose={simon} />
          <Pip pose={pip} />
          <SnowPuff at={FALL_IMPACT} x={pipX + 20} y={LEDGE_Y} size={1.8} seed={4} />
          <SnowPuff at={FALL_BREAK} x={PIP_X} y={top0} size={1} seed={5} />
        </RidgeWorld>
        <CamLayer><SpeedLines x={pipX + 20} y={LEDGE_Y - 100} at={FALL_IMPACT} /></CamLayer>
      </Camera>
      <Snowfall scroll={scroll} count={90} wind={5} />
      <Flash at={FALL_IMPACT} />
      <Vignette />
    </AbsoluteFill>
  );
};

// ================================================================ FACES: two-shot, then push to Simon on his decision
export const FacesScene: React.FC = () => {
  const fr = useCurrentFrame();
  const abs = S.faces.from + fr;
  const keys: CamKey[] = [
    { f: 0, x: 960, y: 560, z: 1.0 },
    { f: FACES_DECIDE - 1, x: 930, y: 560, z: 1.07 },
    { f: FACES_DECIDE, x: 650, y: 520, z: 1.6, cut: true },
    { f: S.faces.dur, x: 660, y: 530, z: 1.78 },
  ];
  return (
    <AbsoluteFill>
      <Sky />
      <Camera keys={keys}>
        <CamLayer depth={0.1}><Moon x={1480} y={200} /></CamLayer>
        <CamLayer depth={0.3}><AbsoluteFill style={{ translate: "0px 120px", filter: "blur(2px)" }}><Mountains scroll={300} /></AbsoluteFill></CamLayer>
        <CamLayer depth={0.6}>
          <Layer style={{ filter: "blur(4px)" }}>
            <Terrain top={[[-800, 980], [2700, 960]]} seed="facesfloor" />
            <Serac x={180} y={985} w={220} h={360} seed={61} dim={0.7} />
            <Serac x={1780} y={975} w={240} h={400} seed={62} dim={0.7} />
          </Layer>
        </CamLayer>
        <CamLayer>
          <Layer>
            <Pip pose={cast("simon", abs, {
              x: 600, y: 1120, scale: 2.3, headlamp: 0.5, light: 0.6, rim: "#FFE2A8", rimStrength: 0.5,
              brow: toward(fr, FACES_DECIDE, 16, -14), browRaise: toward(fr, FACES_DECIDE, 8, 0), mouth: toward(fr, FACES_DECIDE, -0.5, 0), headTilt: toward(fr, FACES_DECIDE, 6, -4),
              eyeOpen: fr >= FACES_DECIDE - 2 && fr < FACES_DECIDE + 2 ? 0.1 : undefined,
            })} />
            <Pip pose={cast("pip", abs, { x: 1340, y: 1160, scale: 2.3, facing: -1, headlamp: 0.5, light: 0.6, rim: "#FFE2A8", rimStrength: 0.5, brow: 24 + Math.sin(fr * 0.8) * 1.5, browRaise: 10, mouth: -0.6, headTilt: 4 })} />
          </Layer>
        </CamLayer>
      </Camera>
      <Snowfall scroll={0} count={70} wind={4} />
      <Vignette strength={0.7} />
    </AbsoluteFill>
  );
};

// ================================================================ LOWERING: 2 shots on a steep, rocky face
const STEEP = 0.62; // ~32 degrees
const steepY = (x: number) => 300 + (x + 700) * STEEP;
const STEEP_ROCKS = [-300, 120, 420, 700, 1050, 1350, 1700, 2050];
export const LowerScene: React.FC = () => {
  const fr = useCurrentFrame();
  const abs = S.lower.from + fr;
  const shot = Math.min(1, Math.floor(fr / LOWER_SHOT));
  const st = fr - shot * LOWER_SHOT;
  const face = (
    <>
      <Terrain top={[[-800, steepY(-800)], [2600, steepY(2600)]]} seed="steep" body="#121A2B" />
      {STEEP_ROCKS.map((x, i) => (i % 3 === 1 ? <IceCluster key={i} x={x} y={steepY(x)} s={0.6} seed={140 + i} /> : <Rock key={i} x={x} y={steepY(x)} s={0.55 + (i % 2) * 0.3} seed={150 + i} />))}
    </>
  );
  let content: React.ReactNode;
  if (shot === 0) {
    // Simon dug into a ledge, feeding rope down the steep face
    const sx = 360;
    const sy = steepY(sx) - 30;
    const simon = cast("simon", abs, { x: sx, y: sy, mode: "sit", lean: -12, headlamp: 0.9, brow: -12, mouth: -0.2, headTilt: 14, light: 0.55, hands: [[60, -60], [90, -70]] });
    content = (
      <Camera keys={[{ f: 0, x: 420, y: sy - 160, z: 1.9 }, { f: LOWER_SHOT, x: 760, y: steepY(760) - 200, z: 1.05 }]}>
        <CamLayer depth={0.3}><AbsoluteFill style={{ translate: "0px 380px" }}><Mountains scroll={900} /></AbsoluteFill></CamLayer>
        <CamLayer>
          <Layer>
            {face}
            <path d={`M ${sx - 120} ${sy + 4} L ${sx + 120} ${sy + 4} L ${sx + 120} ${steepY(sx + 120)} Z`} fill="#121A2B" />
            <Terrain top={[[sx - 140, sy + 2], [sx + 110, sy + 2]]} seed="seat" bottom={sy + 30} band={18} />
            <ClimbRope pts={[hp(simon), [sx + 900, steepY(sx + 900) - 20]]} sag={10} flow={fr * 3} />
            <Pip pose={simon} />
          </Layer>
        </CamLayer>
      </Camera>
    );
  } else {
    // you, sliding down the steep face on the rope, past rocks
    const x = 300 + st * 7;
    const y = steepY(x);
    const pip = cast("pip", abs, { x, y, mode: "sit", brokenLeg: true, headlamp: 0.8, brow: 22, browRaise: 6, mouth: -0.8, eyeOpen: 0.5, light: 0.5, rotate: 31 });
    content = (
      <Camera keys={[{ f: LOWER_SHOT, x: 300, y: steepY(300) - 150, z: 1.5 }, { f: S.lower.dur, x: 300 + (S.lower.dur - LOWER_SHOT) * 7, y: steepY(300 + (S.lower.dur - LOWER_SHOT) * 7) - 150, z: 1.4 }]}>
        <CamLayer depth={0.3}><AbsoluteFill style={{ translate: "0px 380px" }}><Mountains scroll={1500} /></AbsoluteFill></CamLayer>
        <CamLayer>
          <Layer>
            {face}
            <ClimbRope pts={[[x - 700, steepY(x - 700) - 40], hp(pip)]} sag={8} flow={fr * 4} />
            <Pip pose={pip} />
            {[0, 8, 16, 24, 32, 40, 48, 56, 64].map((t) => <SnowPuff key={t} at={LOWER_SHOT + t} x={300 + t * 7 + 100} y={steepY(300 + t * 7 + 100)} size={0.7} seed={t} />)}
          </Layer>
        </CamLayer>
      </Camera>
    );
  }
  return (
    <AbsoluteFill>
      <Sky />
      {content}
      <Snowfall scroll={0} count={110} wind={5} />
      <Vignette />
    </AbsoluteFill>
  );
};

// ================================================================ CLIFF: swinging over the void, then Simon at the edge
const ANCHOR: Pt = [980, -420];
const ROPE_L = 1050;
const EDGE_X = 1240;
export const EdgeWorld: React.FC<{ simon: Partial<PipPose>; children?: React.ReactNode }> = ({ simon, children }) => (
  <>
    <CamLayer depth={0.5}>
      <Layer style={{ filter: "blur(3px)" }}>
        <Serac x={260} y={720} w={260} h={420} seed={101} dim={0.6} />
        <Serac x={-120} y={700} w={200} h={300} seed={102} dim={0.5} />
      </Layer>
    </CamLayer>
    <CamLayer>
      <Layer>
        <Terrain top={[[-700, 560], [700, 690], [EDGE_X, 712], [EDGE_X + 12, 1600]]} seed="edge" body="#121A2B" />
        <WallIcicles edge={[[EDGE_X + 8, 740], [EDGE_X + 10, 1500]]} side="left" seed={104} len={70} />
        <IceBlock x={430} y={662} s={0.8} seed={103} />
        <ClimbRope pts={[hp(simon), [EDGE_X, 708], [EDGE_X + 70, 1700]]} sag={0} />
        <Pip pose={simon} />
        {children}
      </Layer>
    </CamLayer>
  </>
);

export const CliffScene: React.FC = () => {
  const fr = useCurrentFrame();
  const abs = S.cliff.from + fr;
  if (fr >= CLIFF_CUT) {
    const simon = cast("simon", abs, { x: 700, y: 690, mode: "sit", lean: -14, headlamp: 0.9, headTilt: 14, brow: 18, browRaise: 6, mouth: -0.4, light: 0.5, hands: [[70, -60], [96, -66]] });
    return (
      <AbsoluteFill>
        <DarkSky />
        <Camera keys={[{ f: CLIFF_CUT, x: 820, y: 560, z: 1.6 }, { f: S.cliff.dur, x: 800, y: 560, z: 1.8 }]}>
          <EdgeWorld simon={simon} />
        </Camera>
        <Snowfall scroll={0} count={240} wind={12} />
        <Vignette />
      </AbsoluteFill>
    );
  }
  // pendulum swing on the rope (no spinning): body hangs along the rope
  const th = (Math.sin(fr / 22) * 9 * Math.PI) / 180;
  const hip: Pt = [ANCHOR[0] + Math.sin(th) * ROPE_L, ANCHOR[1] + Math.cos(th) * ROPE_L];
  const rot = (-th * 180) / Math.PI;
  const sc = 1.25;
  const phi = (rot * Math.PI) / 180;
  const origin: Pt = [hip[0] - 98 * sc * Math.sin(phi), hip[1] + 98 * sc * Math.cos(phi)];
  const pip = cast("pip", abs, { x: origin[0], y: origin[1], scale: sc, rotate: rot, mode: "hang", brokenLeg: true, headlamp: 0.8, brow: 26, browRaise: 12, mouth: -0.7, light: 0.45 });
  const keys: CamKey[] = [{ f: 0, x: hip[0], y: hip[1] - 140, z: 2.0 }, { f: 100, x: 960, y: 760, z: 0.82 }];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #060A14 0%, #03050A 100%)" }} />
      <Camera keys={keys}>
        <CamLayer depth={0.6}>
          <Layer style={{ filter: "blur(4px)" }}>
            {[300, 900, 1500].map((x, i) => <Serac key={i} x={x} y={1900} w={240} h={420} seed={110 + i} dim={0.35} />)}
          </Layer>
        </CamLayer>
        <CamLayer>
          <Layer>
            <IceWall edge={[[690, -600], [770, 120], [730, 620], [800, 1700]]} side="left" seed="cliff" glow={0.35} />
            <path d="M -400 -200 L 860 -200 L 900 -120 L -400 -100 Z" fill="#14304A" />
            <Icicles x1={560} x2={900} y={-118} len={120} seed={112} />
            <WallIcicles edge={[[770, 120], [730, 620], [800, 1700]]} side="left" seed={113} len={80} />
            <ClimbRope pts={[ANCHOR, hip]} sag={0} />
            <Pip pose={pip} />
          </Layer>
        </CamLayer>
      </Camera>
      <Snowfall scroll={0} count={230} wind={11} />
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

// ================================================================ CHOICE: Simon slipping, then one quick slash
export const ChoiceScene: React.FC = () => {
  const fr = useCurrentFrame();
  const abs = S.choice.from + fr;
  if (fr < CHOICE_SLASH) {
    const slide = interpolate(fr, [20, 28, 110, 120], [0, 16, 16, 38], { ...clamp, easing: ease });
    const agony = interpolate(fr, [0, 140], [0.4, 1], clamp);
    const simon = cast("simon", abs, {
      x: 700 + slide, y: 690 + slide * 0.04, mode: "sit", lean: -16, headlamp: 0.9, headTilt: 14, light: 0.5, hands: [[70, -60], [96, -66]],
      brow: 16 + agony * 10, browRaise: 6 + agony * 4, browWiggle: agony * Math.sin(fr * 0.5) * 3, mouth: -0.4 - agony * 0.5,
      eyeOpen: fr > 140 && fr % 50 > 30 ? 0.3 : undefined,
    });
    const chunks = [20, 110].flatMap((t0, j) =>
      [0, 1, 2].map((i) => {
        const t = fr - t0;
        if (t < 0 || t > 50) return null;
        return <rect key={`${j}${i}`} x={790 + slide + i * 22 + t * (1 + i)} y={700 + t * t * 0.5 + i * 6} width={18} height={14} rx={4} fill={COLORS.snow} />;
      }),
    );
    return (
      <AbsoluteFill>
        <DarkSky />
        <Camera keys={[{ f: 0, x: 760, y: 520, z: 1.9 }, { f: CHOICE_SLASH, x: 770, y: 500, z: 2.4 }]}>
          <EdgeWorld simon={simon}>{chunks}</EdgeWorld>
        </Camera>
        <Snowfall scroll={0} count={240} wind={12} />
        <Vignette strength={0.75} />
      </AbsoluteFill>
    );
  }
  // the slash: one bright arc, a flash, the rope flies apart
  const t = fr - CHOICE_SLASH;
  const arc = interpolate(t, [0, 5], [0, 1], clamp);
  const part = t >= 2 ? Math.min(1, (t - 2) / 10) : 0;
  return (
    <AbsoluteFill>
      <DarkSky />
      <Camera keys={[{ f: CHOICE_SLASH, x: 960, y: 560, z: 1.0 }, { f: S.choice.dur, x: 960, y: 560, z: 1.1 }]} hits={[CHOICE_SLASH + 2]} hitAmp={20}>
        <CamLayer>
          <Layer>
            <g transform={`translate(${-part * 60} ${part * 140}) rotate(${part * 14} 940 560)`}><ClimbRope pts={[[-300, 560], [940, 560]]} sag={0} width={44} /></g>
            <g transform={`translate(${part * 90} ${-part * 200}) rotate(${-part * 22} 990 560)`}><ClimbRope pts={[[990, 560], [2300, 560]]} sag={0} width={44} /></g>
            <path d="M 620 300 Q 960 520 1320 820" stroke="white" strokeWidth={18 * (1 - Math.abs(arc - 0.5) * 1.4)} strokeLinecap="round" fill="none"
              strokeDasharray="1200" strokeDashoffset={1200 * (1 - arc)} opacity={t < 9 ? 1 : 0} style={{ filter: "drop-shadow(0 0 18px white)" }} />
          </Layer>
        </CamLayer>
      </Camera>
      <Flash at={CHOICE_SLASH + 2} duration={6} strength={0.95} />
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};
