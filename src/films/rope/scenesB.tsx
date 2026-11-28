import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Camera, CamKey, CamLayer } from "../../shared/Camera";
import { SnowPuff } from "../../shared/Fx";
import { Cracks, ICE, IceBlock, IceCeiling, IceCluster, IceMound, IceShards, Icicles, Rock, Serac, WallIcicles } from "../../shared/Ice";
import { Flash } from "../../shared/Impact";
import { harness, Pip, PipPose, ROPE_RED, SKIN } from "../../shared/Pip";
import { ClimbRope, IceWall, Lantern, Layer, Tent, Terrain } from "../../shared/Props";
import { Moon, Mountains, Sky, Snowfall, Vignette } from "../../shared/Scenery";
import { COLORS } from "../../shared/theme";
import { rand, subdivide, wobblePath } from "../../shared/wobble";
import { Black, cast, clamp, ease, toward } from "./common";
import { eyeOpen } from "./timeline";
import { BigMoon } from "./scenesA";
import {
  ARRIVE_CLOSE, ARRIVE_COLLAPSE, ARRIVE_LIGHTS, CRAWL_SHOT, CRAWL_SHOTS, CREV_DOWN, CREV_TIE, DROP_LAND, DROP_TOPDOWN, OUT_CUT, S,
} from "./timeline";

type Pt = [number, number];
const ITEM = { ropeItem: true } as const;
const FLOOR = 860;
const hp = (pose: Partial<PipPose>): Pt => harness(pose);

// ================================================================ DROP: falling past the ice, then the view from above
export const DropScene: React.FC = () => {
  const fr = useCurrentFrame();
  const abs = S.drop.from + fr;
  if (fr < DROP_TOPDOWN) {
    const t = fr;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #0A1222, #020308)" }} />
        <Camera keys={[{ f: 0, x: 960, y: 520, z: 1.25 }, { f: DROP_TOPDOWN, x: 960, y: 540, z: 1.4 }]}>
          <CamLayer>
            <Layer>
              <g transform={`translate(0 ${-t * 55})`}>
                <IceWall edge={[[560, -200], [640, 800], [600, 1700], [680, 3200]]} side="left" seed="dropwall" glow={0.35} />
                <IceWall edge={[[1400, -200], [1330, 900], [1380, 1800], [1320, 3200]]} side="right" seed="dropwallR" glow={0.3} />
              </g>
              {new Array(24).fill(0).map((_, i) => {
                const x = 620 + rand(i) * 700;
                const y = ((rand(i + 30) * 1400 - t * 80) % 1400 + 1400) % 1400 - 200;
                return <line key={i} x1={x} y1={y} x2={x} y2={y + 160 + rand(i + 2) * 200} stroke="white" strokeOpacity={0.35} strokeWidth={3 + rand(i) * 3} strokeLinecap="round" />;
              })}
              <g transform={`rotate(${t * 11} 960 470)`}>
                <Pip pose={cast("pip", abs, { x: 960, y: 600, mode: "hang", brokenLeg: true, ...ITEM, brow: 26, browRaise: 14, mouth: -0.8, light: 0.45, headlamp: 0.6, hands: [[-40, -260], [60, -250]] })} />
              </g>
            </Layer>
          </CamLayer>
        </Camera>
        <Vignette strength={0.8} />
      </AbsoluteFill>
    );
  }
  // looking straight down into the crevasse: a tiny figure shrinking into the dark
  const t = fr - DROP_TOPDOWN;
  const fall = interpolate(fr, [DROP_TOPDOWN, DROP_LAND], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const s = interpolate(fall, [0, 1], [0.9, 0.05]);
  const opening: Pt[] = [[540, 520], [700, 430], [960, 400], [1250, 420], [1420, 500], [1330, 640], [1040, 690], [760, 670]];
  const ring = (k: number): Pt[] => opening.map(([x, y]) => [960 + (x - 960) * k, 540 + (y - 540) * k * 0.9] as Pt);
  return (
    <AbsoluteFill>
      <Camera keys={[{ f: DROP_TOPDOWN, x: 960, y: 540, z: 1.0 }, { f: S.drop.dur, x: 960, y: 545, z: 1.3 }]} hits={[DROP_LAND]} hitAmp={6}>
        <CamLayer>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #C9D4E6 0%, #8D9DB8 70%, #5C6A85 100%)" }} />
          <Layer>
            {new Array(40).fill(0).map((_, i) => (
              <ellipse key={i} cx={rand(i) * 2200 - 140} cy={rand(i + 50) * 1300 - 100} rx={60 + rand(i + 9) * 140} ry={14 + rand(i + 3) * 30} fill="white" opacity={0.25} />
            ))}
            <Cracks x={200} y={300} len={260} seed={301} />
            <Cracks x={1450} y={760} len={300} seed={302} />
            {[1, 0.78, 0.58, 0.4, 0.24].map((k, i) => (
              <path key={i} d={wobblePath(subdivide(ring(k), 40), fr, "ring" + i, 1.5)} fill={[ICE.lit, ICE.mid, ICE.dark, ICE.deep, "#050A12"][i]} />
            ))}
            <path d={wobblePath(subdivide(ring(0.12), 30), fr, "ringC", 1)} fill="#000" />
            <path d={wobblePath(subdivide(opening, 40), fr, "lip", 1.5)} fill="none" stroke="white" strokeWidth={10} strokeOpacity={0.85} />
            <g transform={`translate(${960 + (1 - fall) * 60} ${540 - (1 - fall) * 30}) scale(${s}) rotate(${t * 9})`}>
              {/* top-down stickman: head, jacket, splayed limbs, trailing rope */}
              <path d="M 0 0 L 0 -150" stroke={ROPE_RED} strokeWidth={6} />
              <path d="M -10 30 L -60 90 M 10 30 L 50 100 M -12 -20 L -70 -50 M 12 -20 L 72 -40" stroke="#5E6880" strokeWidth={9} strokeLinecap="round" />
              <rect x={-20} y={-30} width={40} height={70} rx={18} fill="#3FC1B4" />
              <circle cx={0} cy={-50} r={30} fill={SKIN} />
            </g>
          </Layer>
        </CamLayer>
      </Camera>
      <Snowfall scroll={0} count={40} wind={1} />
      <Flash at={DROP_LAND} duration={4} strength={0.25} />
      <Vignette strength={0.6} />
      {fr >= DROP_LAND + 4 && <Black opacity={interpolate(fr, [DROP_LAND + 4, S.drop.dur], [0.4, 1], clamp)} />}
    </AbsoluteFill>
  );
};

// ================================================================ CREVASSE: icicle roof, ledge, then the tight squeeze down
const CeilingWithHole: React.FC = () => (
  <>
    <IceCeiling edge={[[-500, 150], [200, 240], [600, 200], [880, 120]]} seed={11} icicles={90} />
    <IceCeiling edge={[[1080, 120], [1300, 210], [1700, 250], [2500, 170]]} seed={12} icicles={90} />
  </>
);
const Shaft: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <g opacity={opacity}>
    <defs>
      <linearGradient id="shaft" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="rgba(205,225,255,0.6)" />
        <stop offset="100%" stopColor="rgba(205,225,255,0.04)" />
      </linearGradient>
      <filter id="shaftBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter>
    </defs>
    <ellipse cx={980} cy={110} rx={90} ry={16} fill="#DDE8FF" />
    <polygon points="900,110 1060,110 1220,740 760,740" fill="url(#shaft)" filter="url(#shaftBlur)" />
  </g>
);

const slotX = (y: number) => 980 + Math.sin((y - 300) / 110) * 70;
export const CrevasseScene: React.FC = () => {
  const fr = useCurrentFrame();
  const abs = S.crevasse.from + fr;
  if (fr < CREV_DOWN) {
    const tying = fr >= CREV_TIE[0] && fr < CREV_TIE[1];
    const tied = fr >= CREV_TIE[0] + 30;
    const w = (fr - CREV_TIE[0]) * 0.32;
    const hands: [number, number][] | undefined = tying
      ? [[108 + Math.cos(w) * 16, -62 + Math.sin(w) * 14], [124 - Math.cos(w * 1.1) * 14, -56 - Math.sin(w * 1.1) * 12]]
      : fr >= CREV_TIE[1] ? [[70, -40], [96, -50]] : undefined;
    const pip = cast("pip", abs, {
      x: 1090, y: 728, mode: "sit", brokenLeg: true, ...ITEM, headlamp: 0.5, light: 0.85, rim: "#DDE8FF", rimStrength: 0.7, lightAngle: -80, hands,
      headTilt: fr < CREV_TIE[0] ? toward(fr, 6, 0, -18) : toward(fr, CREV_TIE[0], -18, 16), brow: fr < CREV_TIE[0] ? 16 : toward(fr, CREV_TIE[0] + 20, 16, -8),
      browRaise: fr < CREV_TIE[0] ? 6 : 0, mouth: fr < CREV_TIE[0] ? -0.5 : -0.15,
    });
    const knot: Pt = [1090 + 116, 728 - 58];
    const keys: CamKey[] = [{ f: 0, x: 960, y: 470, z: 0.95 }, { f: CREV_TIE[0], x: 1130, y: 600, z: 1.55 }, { f: CREV_DOWN, x: 1170, y: 640, z: 1.8 }];
    const cvL: Pt[] = [[560, 160], [520, 620], [470, 1600]];
    const cvR: Pt[] = [[1440, 200], [1520, 640], [1580, 1600]];
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #0D1B2E 0%, #050A14 60%, #010205 100%)" }} />
        <Camera keys={keys}>
          <CamLayer>
            <Layer>
              <Shaft />
              <IceWall edge={cvL} side="left" seed="cvL" glow={0.55} />
              <IceWall edge={cvR} side="right" seed="cvR" glow={0.55} />
              <WallIcicles edge={cvL} side="left" seed={41} len={70} />
              <WallIcicles edge={cvR} side="right" seed={42} len={70} />
              <CeilingWithHole />
              <path d={wobblePath([...subdivide([[500, 728], [900, 736], [1300, 730]], 40, false), [1300, 800], [500, 800]], fr, "ledge", 1.3)} fill={ICE.dark} />
              <path d={wobblePath([...subdivide([[500, 728], [900, 736], [1300, 730]], 40, false), [1300, 746], [500, 746]], fr, "ledgeS", 1)} fill="#DCE8F5" />
              <Icicles x1={520} x2={1290} y={798} len={40} seed={43} density={0.8} />
              <ellipse cx={1380} cy={736} rx={70} ry={14} fill="#000" />
              <IceShards x1={600} x2={1000} y={732} seed={44} count={6} />
              {/* ice screw in the ledge */}
              <rect x={1252} y={704} width={10} height={28} rx={2} fill="#9AA4B5" />
              <circle cx={1257} cy={704} r={7} fill="none" stroke="#C9D1DE" strokeWidth={3} />
              {fr >= CREV_TIE[0] && (
                <>
                  <path d={`M 1257 708 Q ${(1257 + knot[0]) / 2} ${knot[1] + 30} ${knot[0]} ${knot[1]}`} stroke={ROPE_RED} strokeWidth={5} fill="none" />
                  <circle cx={knot[0]} cy={knot[1]} r={tied ? 7 : 12} fill="none" stroke={ROPE_RED} strokeWidth={5} strokeDasharray={tied ? undefined : "20 10"} strokeDashoffset={-fr * 3} />
                  <path d={`M ${knot[0]} ${knot[1]} Q ${knot[0] - 40} ${knot[1] + 40} ${1090} ${728 - 98}`} stroke={ROPE_RED} strokeWidth={5} fill="none" />
                </>
              )}
              <Pip pose={pip} />
            </Layer>
          </CamLayer>
        </Camera>
        <Vignette strength={0.7} />
      </AbsoluteFill>
    );
  }
  // the squeeze: lowering down a tight, twisting slot, swinging past ice teeth
  const t = fr - CREV_DOWN;
  const len = S.crevasse.dur - CREV_DOWN;
  const py = interpolate(t, [0, len], [380, 1060], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const px = slotX(py);
  const pip = cast("pip", abs, { x: px, y: py, mode: "hang", brokenLeg: true, ...ITEM, headlamp: 0.8, light: 0.6, rim: "#DDE8FF", rimStrength: 0.6, brow: -8, mouth: -0.3, headTilt: 12, rotate: Math.cos((py - 300) / 110) * 8 });
  const wallL: Pt[] = [];
  const wallR: Pt[] = [];
  for (let y = -200; y <= 1800; y += 60) {
    wallL.push([slotX(y) - 190 - (Math.round(y / 60) % 3 === 0 ? 50 : 0), y]);
    wallR.push([slotX(y) + 190 + (Math.round(y / 60) % 4 === 1 ? 60 : 0), y]);
  }
  const keys: CamKey[] = [0, 0.5, 1].map((u) => {
    const fy = interpolate(u, [0, 1], [380, 1060], { easing: Easing.inOut(Easing.sin) });
    return { f: CREV_DOWN + u * len, x: slotX(fy), y: fy - 170, z: 1.55 };
  });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#03070F" }} />
      <Camera keys={keys}>
        <CamLayer>
          <Layer>
            <ClimbRope pts={[[slotX(-300), -300], hp(pip)]} sag={0} />
            <Pip pose={pip} />
            <IceWall edge={wallL} side="left" seed="slotL" glow={0.6} />
            <IceWall edge={wallR} side="right" seed="slotR" glow={0.6} />
            <WallIcicles edge={wallL} side="left" seed={60} len={80} every={60} />
            <WallIcicles edge={wallR} side="right" seed={61} len={80} every={60} />
            <IceCeiling edge={[[slotX(-150) - 400, -60], [slotX(-150), -20], [slotX(-150) + 400, -70]]} seed={13} icicles={100} />
          </Layer>
        </CamLayer>
      </Camera>
      <Vignette strength={0.8} />
    </AbsoluteFill>
  );
};

// ================================================================ OUT: a low tunnel toward the light, then the open glacier
export const OutScene: React.FC = () => {
  const fr = useCurrentFrame();
  const abs = S.out.from + fr;
  if (fr < OUT_CUT) {
    const x = interpolate(fr, [0, OUT_CUT], [560, 1000], clamp);
    const pip = cast("pip", abs, { x, y: FLOOR, mode: "crawl", brokenLeg: true, ...ITEM, phase: x / 26, armSwing: 24, light: interpolate(x, [560, 1000], [0.35, 0.85]), lightAngle: -10, rim: "#DDE8FF", rimStrength: 0.8, brow: 10, browRaise: 8, mouth: 0, headTilt: 6 });
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ background: "linear-gradient(90deg, #02040A 0%, #0B1626 55%, #3B6390 100%)" }} />
        <Camera keys={[{ f: 0, x: 680, y: 740, z: 1.55 }, { f: OUT_CUT, x: 1060, y: 740, z: 1.45 }]}>
          <CamLayer>
            <Layer>
              <defs>
                <radialGradient id="exitGlow">
                  <stop offset="0%" stopColor="rgba(225,238,255,0.95)" />
                  <stop offset="40%" stopColor="rgba(160,200,240,0.3)" />
                  <stop offset="100%" stopColor="rgba(160,200,240,0)" />
                </radialGradient>
              </defs>
              <circle cx={1560} cy={780} r={560} fill="url(#exitGlow)" />
              <Terrain top={[[-600, FLOOR + 2], [2400, FLOOR - 6]]} seed="tunnelfloor" body="#0E1726" />
              <IceShards x1={300} x2={1500} y={FLOOR} seed={51} count={12} />
              <IceCeiling edge={[[-600, 600], [400, 640], [900, 620], [1350, 650], [1500, 560], [2400, 420]]} seed={14} icicles={70} />
              <Pip pose={pip} />
            </Layer>
          </CamLayer>
        </Camera>
        <Vignette strength={0.7} />
      </AbsoluteFill>
    );
  }
  const t = fr - OUT_CUT;
  const HX = 760; // centre of the hole
  let pose: Partial<PipPose>;
  if (t < 18) {
    // hands on the rim, hauling up
    const y = interpolate(t, [0, 18], [FLOOR + 250, FLOOR + 150], { ...clamp, easing: ease });
    pose = { x: HX, y, mode: "hang", hands: [[-46, FLOOR - 4 - y], [44, FLOOR - 4 - y]], brow: -14, mouth: -0.6, headTilt: -10 };
  } else if (t < 32) {
    // heave over the lip
    const u = interpolate(t, [18, 32], [0, 1], { ...clamp, easing: ease });
    pose = { x: HX + 20 + u * 40, y: FLOOR + 60 * (1 - u), mode: "crawl", rotate: -55 * (1 - u), phase: 0, armSwing: 0, brow: -12, mouth: -0.5 };
  } else {
    const x = interpolate(t, [32, S.out.dur - OUT_CUT], [HX + 60, HX + 260], clamp);
    pose = { x, y: FLOOR, mode: "crawl", phase: x / 26, armSwing: 24, brow: -6, browRaise: 4, mouth: 0.3, headTilt: -8 };
  }
  const pip = cast("pip", abs, { brokenLeg: true, ...ITEM, light: 0.6, ...pose });
  const lipL: Pt[] = [[-700, FLOOR], [HX - 110, FLOOR - 2], [HX - 100, FLOOR + 12], [HX - 120, FLOOR + 600]];
  const lipR: Pt[] = [[HX + 100, FLOOR + 600], [HX + 96, FLOOR + 14], [HX + 110, FLOOR - 2], [2600, FLOOR]];
  return (
    <AbsoluteFill>
      <Sky />
      <Camera keys={[{ f: OUT_CUT, x: 790, y: 800, z: 1.9 }, { f: OUT_CUT + 30, x: 840, y: 760, z: 1.55 }, { f: S.out.dur, x: 960, y: 650, z: 1.12 }]}>
        <CamLayer depth={0.1}><Moon x={1450} y={200} /></CamLayer>
        <CamLayer depth={0.35}><Mountains scroll={0} /></CamLayer>
        <CamLayer>
          <Layer>
            <Serac x={300} y={FLOOR} w={220} h={330} seed={121} />
            <Serac x={1640} y={FLOOR} w={260} h={380} seed={122} />
            {/* the hole: a shaft of blue ice dropping into the dark */}
            <defs>
              <linearGradient id="holeIn" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3A6589" />
                <stop offset="35%" stopColor="#14283E" />
                <stop offset="100%" stopColor="#010205" />
              </linearGradient>
            </defs>
            <rect x={HX - 130} y={FLOOR - 4} width={260} height={700} fill="url(#holeIn)" />
            <Pip pose={pip} />
            <IceWall edge={[[HX - 104, FLOOR + 6], [HX - 92, FLOOR + 200], [HX - 110, FLOOR + 600]]} side="left" seed="holeL" glow={0.7} />
            <IceWall edge={[[HX + 98, FLOOR + 6], [HX + 86, FLOOR + 220], [HX + 104, FLOOR + 600]]} side="right" seed="holeR" glow={0.7} />
            <Terrain top={lipL} seed="lipL" />
            <Terrain top={lipR} seed="lipR" />
            <WallIcicles edge={[[HX - 100, FLOOR + 20], [HX - 96, FLOOR + 160]]} side="left" seed={125} len={36} every={30} />
            <WallIcicles edge={[[HX + 96, FLOOR + 24], [HX + 92, FLOOR + 160]]} side="right" seed={126} len={36} every={30} />
            {/* snow cornices hanging over the lips, cracks radiating out */}
            <ellipse cx={HX - 112} cy={FLOOR + 4} rx={30} ry={12} fill={COLORS.snow} />
            <ellipse cx={HX + 108} cy={FLOOR + 4} rx={26} ry={11} fill={COLORS.snow} />
            <Cracks x={HX - 330} y={FLOOR} len={200} seed={127} />
            <Cracks x={HX + 130} y={FLOOR} len={180} seed={128} />
            <IceShards x1={HX - 260} x2={HX - 140} y={FLOOR} seed={129} count={5} />
            <IceShards x1={HX + 130} x2={HX + 240} y={FLOOR} seed={130} count={4} />
            <IceBlock x={480} y={FLOOR} s={0.7} seed={123} />
            <IceMound x={1320} y={FLOOR} w={200} h={60} seed={124} />
            <SnowPuff at={OUT_CUT + 18} x={HX + 40} y={FLOOR} size={0.9} seed={7} />
          </Layer>
        </CamLayer>
      </Camera>
      <Snowfall scroll={0} count={70} wind={1} />
      <Vignette />
    </AbsoluteFill>
  );
};

// ================================================================ CAMP: Simon is sure you're dead
const CampWorld: React.FC<{ tent?: number; children?: React.ReactNode }> = ({ tent = 0.6, children }) => (
  <>
    <CamLayer depth={0.1}><Moon x={1650} y={170} /></CamLayer>
    <CamLayer depth={0.35}><AbsoluteFill style={{ translate: "0px 40px" }}><Mountains scroll={500} /></AbsoluteFill></CamLayer>
    <CamLayer>
      <Layer>
        <Serac x={200} y={FLOOR + 6} w={200} h={300} seed={131} dim={0.8} />
        <Terrain top={[[-700, FLOOR], [2600, FLOOR]]} seed="camp" />
        <IceBlock x={320} y={FLOOR} s={0.7} seed={132} />
        <Rock x={640} y={FLOOR} s={0.6} seed={133} />
        <IceCluster x={1860} y={FLOOR} s={0.8} seed={134} />
        <Tent x={1560} y={FLOOR + 2} inner={tent} />
        <Lantern x={1280} y={FLOOR} />
        {children}
      </Layer>
    </CamLayer>
  </>
);
export const CampScene: React.FC = () => {
  const fr = useCurrentFrame();
  const abs = S.camp.from + fr;
  return (
    <AbsoluteFill>
      <Sky />
      <Camera keys={[{ f: 0, x: 1150, y: 700, z: 1.05 }, { f: S.camp.dur, x: 1060, y: 680, z: 1.85 }]}>
        <CampWorld>
          <Pip pose={cast("simon", abs, { x: 1040, y: FLOOR, mode: "sit", squash: interpolate(fr, [0, 4, 10], [0.85, 1.04, 1], clamp), headTilt: 24, brow: 20, browRaise: 2, mouth: -0.6, eyeOpen: 0.5, light: 0.85, lightAngle: -10, rim: "#FFE2A8", rimStrength: 0.7, hands: [[60, -40], [80, -50]] })} />
        </CampWorld>
      </Camera>
      <Snowfall scroll={0} count={60} wind={1} />
      <Vignette />
    </AbsoluteFill>
  );
};

// ================================================================ CRAWL MONTAGE: 2 s per shot, the world slides past
type TimeOfDay = (typeof CRAWL_SHOTS)[number];
const DECOR = new Array(18).fill(0).map((_, i) => ({ x: i * 380 + rand(i + 300) * 160, kind: i % 4, s: 0.6 + rand(i + 310) * 0.6 }));

/** Sky for a time of day, animated across the shot (u 0..1): night stays night (moon arcs), dawn brightens from
 *  night to a pale white morning with the sun rising, day is bright and white. Light stays cold and white: we are
 *  high in the mountains. */
const daylight = (time: TimeOfDay, u: number) => (time === "day" ? 1 : time === "dawn" ? interpolate(u, [0, 1], [0.05, 0.85]) : 0);
const mix = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, "0")).join("");
};
const CrawlSky: React.FC<{ time: TimeOfDay; u: number }> = ({ time, u }) => {
  const L = daylight(time, u);
  const top = mix("#05070E", "#9FB3CC", L);
  const mid = mix("#0E1528", "#CBD7E5", L);
  const hor = mix("#1D2A47", time === "dawn" ? "#F1E6E2" : "#EEF3F8", L);
  return <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${mid} 55%, ${hor} 85%)` }} />;
};
const SunOrMoon: React.FC<{ time: TimeOfDay; u: number }> = ({ time, u }) => {
  if (time === "night") return <BigMoon x={300 + u * 1300} y={520 - Math.sin(u * Math.PI) * 330} r={44} />;
  const x = time === "dawn" ? 380 + u * 220 : 600 + u * 700;
  const y = time === "dawn" ? 760 - u * 300 : 230 - Math.sin(u * Math.PI) * 40;
  return (
    <g>
      <defs>
        <radialGradient id="sunGlow">
          <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
          <stop offset="20%" stopColor="rgba(255,255,255,0.45)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={340} fill="url(#sunGlow)" />
      <circle cx={x} cy={y} r={48} fill="#FFFFFF" />
    </g>
  );
};

const Glacier: React.FC<{ scroll: number; time: TimeOfDay; u: number; boulders?: boolean; children?: React.ReactNode }> = ({ scroll, time, u, boulders, children }) => {
  const L = daylight(time, u);
  return (
    <>
      <CamLayer depth={0.1}><Layer>{time === "night" && <SunOrMoon time={time} u={u} />}</Layer></CamLayer>
      <CamLayer depth={0.2}><Layer>{time !== "night" && <SunOrMoon time={time} u={u} />}</Layer></CamLayer>
      <CamLayer depth={0.35} style={{ filter: `brightness(${1 + L * 1.1}) saturate(${1 - L * 0.5})` }}><Mountains scroll={scroll} /></CamLayer>
      <CamLayer depth={0.35}><AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(240,245,250,0) 30%, rgba(240,245,250,${L * 0.35}) 75%)` }} /></CamLayer>
      <CamLayer depth={0.7} style={{ filter: `blur(1px) brightness(${1 + L * 0.8})` }}>
        <Layer>
          {DECOR.map((d, i) => {
            const x = ((d.x - scroll * 0.7) % 6840 + 6840) % 6840 - 800;
            return d.kind === 0 ? <Serac key={i} x={x} y={FLOOR - 40} w={170 * d.s} h={290 * d.s} seed={400 + i} dim={0.75} /> : null;
          })}
        </Layer>
      </CamLayer>
      <CamLayer style={{ filter: `brightness(${1 + L * 0.55})` }}>
        <Layer>
          <Terrain top={[[-700, FLOOR], [2600, FLOOR]]} seed="glac" />
          {DECOR.map((d, i) => {
            const x = ((d.x * 1.3 - scroll) % 8890 + 8890) % 8890 - 900;
            if (boulders) return i % 2 ? <Rock key={i} x={x} y={FLOOR} s={0.7 + d.s * 0.6} seed={420 + i} /> : <IceCluster key={i} x={x} y={FLOOR} s={0.6} seed={440 + i} />;
            return d.kind === 1 ? <IceBlock key={i} x={x} y={FLOOR} s={d.s} seed={420 + i} /> : d.kind === 2 ? <IceMound key={i} x={x} y={FLOOR} w={160 * d.s} h={50 * d.s} seed={430 + i} /> : <Cracks key={i} x={x} y={FLOOR} len={180} seed={430 + i} />;
          })}
          {children}
        </Layer>
      </CamLayer>
    </>
  );
};

export const CrawlScene: React.FC = () => {
  const fr = useCurrentFrame();
  const abs = S.crawl.from + fr;
  const shot = Math.min(CRAWL_SHOTS.length - 1, Math.floor(fr / CRAWL_SHOT));
  const time = CRAWL_SHOTS[shot];
  const f0 = shot * CRAWL_SHOT;
  const len = shot === CRAWL_SHOTS.length - 1 ? S.crawl.dur - f0 : CRAWL_SHOT;
  const u = (fr - f0) / len;
  const L = daylight(time, u);
  const scroll = (fr - f0) * 3 + shot * 1700;
  const tired = interpolate(fr, [0, S.crawl.dur], [10, 22], clamp);
  const pip = cast("pip", abs, {
    x: 900, y: FLOOR, mode: "crawl", phase: scroll / 26, armSwing: 24, brokenLeg: true, ...ITEM,
    light: 0.5 + L * 0.45, lightAngle: time === "night" ? -40 : -120, rim: L > 0.4 ? "#FFFFFF" : "#CFE3FF", rimStrength: 0.5 + L * 0.3,
    brow: tired, browRaise: 4, mouth: -0.5, eyeOpen: eyeOpen("pip", abs) * 0.8,
  });
  // a different framing for every shot keeps the montage alive
  const framings: CamKey[][] = [
    [{ f: f0, x: 880, y: 740, z: 1.35 }, { f: f0 + len, x: 900, y: 740, z: 1.45 }],
    [{ f: f0, x: 960, y: 560, z: 1.0 }, { f: f0 + len, x: 960, y: 580, z: 1.06 }],
    [{ f: f0, x: 1000, y: 770, z: 2.0 }, { f: f0 + len, x: 960, y: 740, z: 1.6 }],
    [{ f: f0, x: 860, y: 800, z: 1.2 }, { f: f0 + len, x: 900, y: 790, z: 1.3 }],
    [{ f: f0, x: 900, y: 700, z: 1.15 }, { f: f0 + len, x: 920, y: 720, z: 1.4 }],
  ];
  return (
    <AbsoluteFill>
      <CrawlSky time={time} u={u} />
      <Camera keys={framings[shot]}>
        <Glacier scroll={scroll} time={time} u={u} boulders={shot === 3}>
          <Pip pose={shot === 1 ? { ...pip, scale: 0.5 } : pip} />
        </Glacier>
      </Camera>
      <AbsoluteFill style={{ opacity: 1 - L * 0.6 }}>
        <Snowfall scroll={scroll} count={50} wind={1.5} />
      </AbsoluteFill>
      <Vignette strength={0.6 - L * 0.35} />
    </AbsoluteFill>
  );
};

// ================================================================ ARRIVE
export const ArriveScene: React.FC = () => {
  const fr = useCurrentFrame();
  const abs = S.arrive.from + fr;
  if (fr >= ARRIVE_CLOSE) {
    const t = fr - ARRIVE_CLOSE;
    return (
      <AbsoluteFill>
        <Sky />
        <Camera keys={[{ f: ARRIVE_CLOSE, x: 985, y: 600, z: 2.3 }, { f: S.arrive.dur, x: 985, y: 600, z: 2.6 }]}>
          <CampWorld tent={1}>
            <Pip pose={cast("simon", abs, {
              x: 1000, y: FLOOR, facing: -1, headlamp: 0.5, light: 0.9, lightAngle: -10, rim: "#FFE2A8", rimStrength: 0.8,
              brow: toward(t, 20, 2, 12), browRaise: toward(t, 20, 20, 6), mouth: toward(t, 28, -0.2, 0.6), headTilt: toward(t, 20, -8, 6),
              eyeOpen: t >= 18 && t < 22 ? 0.1 : 1,
            })} />
          </CampWorld>
        </Camera>
        <Snowfall scroll={0} count={40} wind={1} />
        <Vignette strength={0.7} />
      </AbsoluteFill>
    );
  }
  const crawlX = interpolate(fr, [0, ARRIVE_COLLAPSE], [500, 860], clamp);
  const collapsed = fr >= ARRIVE_COLLAPSE;
  const lights = fr >= ARRIVE_LIGHTS;
  const run = (from: number, to: number) => {
    const x = interpolate(fr, [ARRIVE_LIGHTS + 8, ARRIVE_CLOSE - 6], [from, to], { ...clamp, easing: Easing.out(Easing.quad) });
    return { x, moving: fr >= ARRIVE_LIGHTS + 8 && fr < ARRIVE_CLOSE - 8 };
  };
  const sim = run(1520, 1050);
  const keys: CamKey[] = lights
    ? [{ f: ARRIVE_LIGHTS, x: 1150, y: 700, z: 1.0 }, { f: ARRIVE_CLOSE, x: 1000, y: 720, z: 1.2 }]
    : [{ f: 0, x: 640, y: 760, z: 1.5 }, { f: ARRIVE_COLLAPSE, x: 900, y: 770, z: 1.3 }];
  return (
    <AbsoluteFill>
      <Sky />
      <Camera keys={keys}>
        <CampWorld tent={lights ? 1 : 0.6}>
          <Pip pose={cast("pip", abs, {
            x: crawlX, y: FLOOR, mode: collapsed ? "lie" : "crawl", brokenLeg: true, ...ITEM, phase: crawlX / 26, armSwing: 24,
            squash: interpolate(fr, [ARRIVE_COLLAPSE, ARRIVE_COLLAPSE + 3, ARRIVE_COLLAPSE + 8], [1, 0.85, 1], clamp),
            brow: 22, mouth: -0.6, eyeOpen: collapsed ? 0.25 : 0.6, light: interpolate(crawlX, [500, 860], [0.4, 0.75]), lightAngle: -10, rim: "#FFE2A8", rimStrength: 0.5,
          })} />
          {lights && (
            <>
              <Pip pose={cast("simon", abs, { x: sim.x, y: FLOOR, facing: -1, headlamp: 1, stride: sim.moving ? 50 : 0, lift: 26, armSwing: 34, phase: sim.x / 50, lean: sim.moving ? 12 : 0, brow: 4, browRaise: 20, mouth: -0.2, light: 0.85 })} />
            </>
          )}
        </CampWorld>
      </Camera>
      <Snowfall scroll={0} count={60} wind={1} />
      <Vignette />
    </AbsoluteFill>
  );
};
