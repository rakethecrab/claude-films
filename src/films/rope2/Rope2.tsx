import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Camera, CamKey } from "../../shared/Camera";
import { ACCENT, Bars, Captions, Grade, KeywordPop } from "../../shared/v2/Frame";
import { SETS } from "./sets";
import { counters, CUT_FRAME, DURATION, FPS, SHOTS, Shot, WORDS } from "./timeline";

export const ROPE2_DURATION = DURATION;

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const fr = useCurrentFrame();
  const { spec } = shot;
  const len = shot.to - shot.from;
  const C = SETS[spec.set];
  const keys: CamKey[] = spec.to
    ? [{ f: 0, ...spec.cam }, { f: Math.round((spec.moveSecs ?? 1) * FPS), ...spec.to }]
    : [{ f: 0, ...spec.cam }];
  const hits = spec.hit !== undefined ? [Math.round(spec.hit * FPS)] : [];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Camera keys={keys} creep={0} settleAt={[0]} settleAmp={0.04} settleFrames={25} hits={hits} hitAmp={10}>
        <C act={spec.act} t={fr / FPS} abs={shot.from + fr} dur={len / FPS} />
      </Camera>
    </AbsoluteFill>
  );
};

const HUD: React.FC = () => {
  const frame = useCurrentFrame();
  const cut = frame >= CUT_FRAME + 6;
  const header = [
    [{ text: "THE ROPE BETWEEN YOU AND SIMON:", color: ACCENT.grey }],
    cut ? [{ text: "CUT.", color: ACCENT.red }] : [{ text: "THE ONLY THING KEEPING YOU ALIVE.", color: ACCENT.cream }],
  ];
  return <Bars header={header} counters={counters(frame)} />;
};

export const Rope2: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [DURATION - 18, DURATION - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((sh) => (
        <Sequence key={sh.i} from={sh.from} durationInFrames={sh.to - sh.from} name={`${sh.i} ${sh.spec.set}/${sh.spec.act}`}>
          <ShotView shot={sh} />
        </Sequence>
      ))}
      <Grade />
      {SHOTS.filter((s) => s.spec.pop).map((s) => (
        <KeywordPop key={s.i} text={s.spec.pop!} at={s.popAt} until={s.to} size={s.spec.popSize ?? 140} x={s.spec.popX}
          color={s.spec.popColor === "red" ? ACCENT.red : s.spec.popColor === "white" ? "#FFFFFF" : ACCENT.amber} />
      ))}
      <Captions words={WORDS} />
      <HUD />
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />
      <Audio src={staticFile("audio/rope2-film.wav")} />
    </AbsoluteFill>
  );
};
