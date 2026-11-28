import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { DizzyStars, SnowPuff } from "../../shared/Fx";
import { DayCounter, Narrator, StepLabel } from "../../shared/Hud";
import { Flash, SpeedLines } from "../../shared/Impact";
import { Pip, PipPose } from "../../shared/Pip";
import { Foreground, Letterbox, Moon, Mountains, Sky, Snowfall, SnowFloor, Trees, Vignette } from "../../shared/Scenery";
import { beamProbe, Snowmobile } from "../../shared/Snowmobile";
import { FLOOR_Y, HEIGHT, WIDTH } from "../../shared/theme";
import { TitleCard } from "../../shared/TitleCard";
import {
  CLOSEUP_END, CLOSEUP_START, DURATION, eyeOpenAt, HIT, kickAt, LABEL_POP, lightOn, movingAt, PHASE, pipX,
  RUN_START, RUN_X, snowmobileX, STAND_UP, STEPS, STOP_X, strideAt, TITLE_START, worldScroll,
} from "./timeline";

export const TEST_DURATION = DURATION;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const HEADLIGHT_REACH = 1600;

const pipPose = (f: number, fps: number): Partial<PipPose> => {
  const x = pipX(f);
  const prox = lightOn(f) * Math.max(0, 1 - (snowmobileX(f) - x) / HEADLIGHT_REACH);
  const lighting: Partial<PipPose> = {
    light: 0.4 + prox * 0.6,
    lightAngle: interpolate(prox, [0, 1], [-45, -8]),
    rim: prox > 0.15 ? "#FFE2A8" : "#CFE3FF",
    rimStrength: 0.35 + prox * 0.6,
  };
  const base: Partial<PipPose> = { x, y: FLOOR_Y, phase: PHASE[f], eyeOpen: eyeOpenAt(f), t: f, ...lighting };
  const moving = movingAt(f);

  if (f < RUN_START) {
    // Walking in, cold and gloomy. Then the light: surprise hop.
    const surprised = f >= CLOSEUP_END ? spring({ frame: f - CLOSEUP_END - 2, fps, config: { damping: 10 } }) : 0;
    const hop = f >= 100 && f < 110 ? Math.sin(((f - 100) / 10) * Math.PI) * 30 : 0;
    return {
      ...base,
      y: FLOOR_Y - hop,
      stride: strideAt(f) * moving,
      lift: 18 * moving,
      armSwing: 22 * moving,
      lean: 3 * moving,
      squash: interpolate(f, [100, 102, 106, 110, 113, 117], [1, 0.82, 1.12, 0.88, 1.04, 1], clamp),
      brow: interpolate(surprised, [0, 1], [14 + Math.sin(f * 1.7) * 2, 2]),
      browRaise: surprised * 14,
      mouth: interpolate(surprised, [0, 1], [-0.5, -0.15]),
      headTilt: interpolate(surprised, [0, 1], [6, -8]),
      eyeOpen: surprised > 0.2 && f < RUN_START - 2 ? 1 : eyeOpenAt(f),
    };
  }

  if (f < HIT) {
    // Running toward the light, determined.
    return {
      ...base,
      stride: strideAt(f) * moving,
      lift: 40 * moving,
      armSwing: 42 * moving,
      lean: 13 * moving,
      squash: 1 + Math.sin(PHASE[f] * 2) * 0.04 * moving,
      brow: -16,
      mouth: 0,
      headTilt: 5,
    };
  }

  // Hit! Knocked flat, dizzy, then springs back up happy.
  const knock = interpolate(f, [HIT, HIT + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const up = interpolate(f, [STAND_UP, STAND_UP + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const dizzy = f < STAND_UP;
  return {
    ...base,
    rotate: -84 * knock * (1 - up),
    squash: interpolate(f, [HIT, HIT + 2, HIT + 6, HIT + 10, HIT + 12, HIT + 15, STAND_UP + 12, STAND_UP + 15, STAND_UP + 19], [0.7, 0.75, 1, 1, 0.85, 1, 1, 0.86, 1], clamp),
    brow: dizzy ? 24 : -8,
    browRaise: dizzy ? 8 : 2,
    browWiggle: dizzy ? Math.sin(f * 0.6) * 16 : 0,
    mouth: dizzy ? -0.8 : 0.9,
    headTilt: dizzy ? Math.sin(f * 0.3) * 6 : -4,
    eyeOpen: dizzy ? 0.45 : eyeOpenAt(f),
    light: 1,
    rimStrength: 0.9,
  };
};

// ---- Wide shot (two takes: before and after the close-up) ----
const World: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scroll = worldScroll(frame);
  const shotStart = frame < CLOSEUP_START ? 0 : CLOSEUP_END;
  // Every hold creeps in a little; push harder on emotional beats.
  const push =
    1 +
    (frame - shotStart) * 0.0007 +
    interpolate(frame, [100, 122], [0, 0.04], { ...clamp, easing: Easing.inOut(Easing.quad) }) * (frame >= CLOSEUP_END ? 1 : 0) +
    interpolate(frame, [HIT + 8, STAND_UP + 10], [0, 0.06], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const kick = kickAt(frame);
  const snowX = snowmobileX(frame);
  const L = lightOn(frame);
  return (
    <AbsoluteFill
      style={{
        scale: String(push),
        transformOrigin: "760px 720px",
        translate: `${kick.x}px ${kick.y}px`,
        rotate: `${kick.roll}deg`,
      }}
    >
      <Sky scroll={scroll} />
      <Moon x={1520} y={230} />
      <Mountains scroll={scroll} />
      <Trees scroll={scroll} />
      <SnowFloor scroll={scroll} />
      <Snowmobile x={snowX} lightOn={L} />
      <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", overflow: "visible" }}>
        <Pip pose={pipPose(frame, fps)} />
        {STEPS.filter((s) => s.run).map((s) => (
          <SnowPuff key={s.frame} at={s.frame} x={s.x - 10 - (scroll - worldScroll(s.frame))} y={FLOOR_Y} size={0.7} seed={s.frame} />
        ))}
        <SnowPuff at={110} x={STOP_X} y={FLOOR_Y} size={0.6} seed={3} />
        <SnowPuff at={HIT} x={RUN_X + 40} y={FLOOR_Y - 40} size={2.4} dir={-1} seed={9} />
        <SnowPuff at={HIT + 10} x={RUN_X - 330} y={FLOOR_Y} size={1.5} seed={11} />
        <SnowPuff at={STAND_UP + 12} x={RUN_X - 150} y={FLOOR_Y} size={0.8} seed={13} />
      </svg>
      <DizzyStars x={RUN_X - 370} y={FLOOR_Y - 110} from={HIT + 8} to={STAND_UP} />
      <Snowfall scroll={scroll} light={beamProbe(snowX, L)} />
      <SpeedLines x={RUN_X + 30} y={FLOOR_Y - 120} at={HIT} />
      <Foreground scroll={scroll} />
    </AbsoluteFill>
  );
};

// ---- Hard cut to a close-up of the headlight flicking on ----
const HeadlightCloseUp: React.FC = () => {
  const frame = useCurrentFrame();
  const f = frame + CLOSEUP_START;
  const push = interpolate(frame, [0, CLOSEUP_END - CLOSEUP_START], [2.6, 2.78]);
  const L = lightOn(f);
  return (
    <AbsoluteFill>
      <Sky />
      <AbsoluteFill style={{ scale: String(push), transformOrigin: "912px 798px", translate: "48px -258px" }}>
        <SnowFloor scroll={0} />
        <Snowmobile x={900} lightOn={L} />
      </AbsoluteFill>
      <Snowfall scroll={0} count={60} light={(x, y) => (x < 960 && Math.abs(y - 540) < (960 - x) * 0.45 + 40 ? L * 0.9 : 0)} />
    </AbsoluteFill>
  );
};

export const TestFilm: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <World />
      <Sequence from={CLOSEUP_START} durationInFrames={CLOSEUP_END - CLOSEUP_START}>
        <HeadlightCloseUp />
      </Sequence>
      <Vignette />
      <Flash at={HIT} />

      {/* HUD */}
      <Sequence durationInFrames={TITLE_START}>
        <DayCounter day={1} from={3} />
        <Sequence from={LABEL_POP} durationInFrames={STAND_UP + 1 - LABEL_POP} layout="none">
          <StepLabel text="STEP 1: REACH THE LIGHT" from={0} />
        </Sequence>
        <Sequence from={STAND_UP + 1} layout="none">
          <StepLabel text="STEP 1: DONE!" from={0} />
        </Sequence>
        <Narrator text="Night one. The snow never stops." from={6} to={72} />
        <Narrator text="Then, far away... a light." from={84} to={122} />
        <Narrator text="Run, Pip. Run!" from={128} to={180} />
        <Narrator text="Ouch. Still worth it." from={190} to={220} />
      </Sequence>

      <Sequence from={TITLE_START}>
        <TitleCard word="SNOW" whiteLine="A little test film." accentLine="Day 1 survived." duration={DURATION - TITLE_START} />
      </Sequence>
      <Letterbox />

      {/* One finished soundtrack (music + SFX, mixed and mastered): audio/build.py test */}
      <Audio src={staticFile("audio/test-film.wav")} />
    </AbsoluteFill>
  );
};
