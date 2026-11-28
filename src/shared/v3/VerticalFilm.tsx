import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Camera, CamKey, camAt } from "../Camera";
import { Captions, INTER, KeywordPop } from "../v2/Frame";
import { BaseSpec, FPS, POP_HEX, Shot, Word } from "./timeline";
import { Counter, Counters, Header, HeadLine, Panel, PanelGrade } from "./Vertical";
import { Marks } from "./Marks";

// The whole vertical film from its parts: one Sequence per shot (locked camera, optional move/hit), the in-panel
// grade, keyword pops, word-by-word captions, the 2-line header (flips once), the counters and the soundtrack.
export type SetProps = { act: string; t: number; abs: number; dur: number };

const WHIP = 10; // frames
const ShotView: React.FC<{ shot: Shot<BaseSpec>; sets: Record<string, React.FC<SetProps>>; motion: boolean }> = ({ shot, sets, motion }) => {
  const fr = useCurrentFrame();
  const { spec } = shot;
  const SetC = sets[spec.set];
  if (!SetC) throw new Error(`unknown set "${spec.set}" in shot ${shot.i}`);
  const len = shot.to - shot.from;
  const t = fr / FPS + (shot.tOffset ?? 0);
  // camera: an explicit move (spec.to) wins; otherwise, with motion on, the camera is never still: a slow push-in
  // with a small drift across the whole cut, plus an optional whip-pan in from one side.
  let keys: CamKey[];
  // an explicit move: with motion on it spans the whole cut by default, so consecutive shots can chain one long
  // camera move (shot B starts where shot A's `to` ended) instead of cutting to re-frame the same thing
  if (spec.to) {
    const ease = { in: Easing.in(Easing.quad), out: Easing.out(Easing.quad), linear: (u: number) => u, inout: undefined }[spec.ease ?? "inout"];
    keys = [{ f: 0, ...spec.cam }, { f: Math.max(2, Math.round(spec.moveSecs !== undefined ? spec.moveSecs * FPS : motion ? len : FPS)), ...spec.to, ease }];
    if (spec.whip && motion) {
      const off = { left: [-420, 0], right: [420, 0], up: [0, -300], down: [0, 300] }[spec.whip];
      keys = [{ f: 0, x: spec.cam.x + off[0] / spec.cam.z, y: spec.cam.y + off[1] / spec.cam.z, z: spec.cam.z }, { f: WHIP, ...spec.cam }, { ...keys[1], f: Math.max(WHIP + 2, keys[1].f) }];
    }
  }
  else if (motion) {
    const dir = shot.i % 2 ? 1 : -1;
    const end = { x: spec.cam.x + dir * 40, y: spec.cam.y - 10, z: spec.cam.z * 1.09 };
    keys = [{ f: 0, ...spec.cam }, { f: Math.max(2, len), ...end }];
    if (spec.whip) {
      const off = { left: [-420, 0], right: [420, 0], up: [0, -300], down: [0, 300] }[spec.whip];
      keys = [{ f: 0, x: spec.cam.x + off[0] / spec.cam.z, y: spec.cam.y + off[1] / spec.cam.z, z: spec.cam.z }, { f: WHIP, ...spec.cam }, { f: Math.max(WHIP + 2, len), ...end }];
    }
  } else keys = [{ f: 0, ...spec.cam }];
  const hits = spec.hit !== undefined ? [Math.round(spec.hit * FPS)] : [];
  // motion blur from the camera's on-screen velocity (directional, via an SVG blur on the whole picture)
  let blurX = 0, blurY = 0;
  if (motion) {
    const a = camAt(keys, Math.max(0, fr - 1), 0), b = camAt(keys, fr, 0);
    blurX = Math.min(14, Math.abs(b.x - a.x) * b.z * 0.45 + Math.abs(b.z - a.z) * 300);
    blurY = Math.min(14, Math.abs(b.y - a.y) * b.z * 0.45 + Math.abs(b.z - a.z) * 300);
  }
  const fid = `mb${shot.i}_${shot.from}`;
  // building rumble: deterministic shake whose strength ramps up across the window
  let shake = "";
  if (spec.rumble) {
    const sentStart = shot.from - (shot.tOffset ?? 0) * FPS;
    const end = spec.rumble.to ?? ((shot.popUntil ?? shot.to) - sentStart) / FPS;
    const k = Math.max(0, Math.min(1, (t - spec.rumble.from) / Math.max(0.01, end - spec.rumble.from)));
    const amp = spec.rumble.amp * k * k;
    const x = amp * (Math.sin(t * 61) * 0.6 + Math.sin(t * 37 + 1) * 0.4);
    const y = amp * (Math.sin(t * 53 + 2) * 0.6 + Math.sin(t * 29) * 0.4);
    shake = `translate(${x}px, ${y}px) rotate(${amp * 0.02 * Math.sin(t * 43)}deg)`;
  }
  const blurOn = blurX > 0.4 || blurY > 0.4;
  return (
    <AbsoluteFill style={{ overflow: "visible", transform: shake || undefined, filter: blurOn ? `url(#${fid})` : undefined }}>
      {blurOn && (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={fid} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${blurX.toFixed(2)} ${blurY.toFixed(2)}`} /></filter>
        </svg>
      )}
      <Camera keys={keys} creep={0} settleAt={[]} hits={hits} hitAmp={10}>
        <SetC act={spec.act} t={t} abs={shot.from + fr} dur={(shot.to - shot.from) / FPS} />
        {spec.marks && <Marks marks={spec.marks} t={t} />}
      </Camera>
    </AbsoluteFill>
  );
};

export const VerticalFilm: React.FC<{
  shots: Shot<BaseSpec>[]; sets: Record<string, React.FC<SetProps>>; words: Word[]; keyColors: Record<string, string>;
  duration: number; header: HeadLine[]; headerAfter?: { frame: number; lines: HeadLine[] };
  counters: (frame: number) => Counter[]; audio: string;
  /** what is on screen when cuts are split (buildTimeline CUTS); defaults to `shots` */
  cuts?: Shot<BaseSpec>[];
  /** constant camera movement + whip-pans + motion blur (the channel default for new films) */
  motion?: boolean;
  /** optional unspoken end note (e.g. a comment prompt), shown from `from` to the end, at the top of the picture */
  endNote?: { from: number; lines: { text: string; color: string }[] };
}> = ({ shots, cuts, motion = false, sets, words, keyColors, duration, header, headerAfter, counters, audio, endNote }) => {
  const onScreen = cuts ?? shots;
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [duration - 24, duration - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Header lines={headerAfter && frame >= headerAfter.frame ? headerAfter.lines : header} />
      <Panel>
        {onScreen.map((sh) => (
          <Sequence key={`${sh.i}-${sh.from}`} from={sh.from} durationInFrames={sh.to - sh.from} name={`${sh.i} ${sh.spec.set}/${sh.spec.act}`}>
            <ShotView shot={sh} sets={sets} motion={motion} />
          </Sequence>
        ))}
        <PanelGrade />
        {shots.filter((s) => s.spec.pop).map((s) => (
          <KeywordPop key={s.i} text={s.spec.pop!} at={s.popAt} until={s.popUntil ?? s.to} size={s.spec.popSize ?? 150} x={s.spec.popX} y={s.spec.popY ?? 120}
            color={POP_HEX[s.spec.popColor ?? "amber"]} />
        ))}
        <Captions words={words} top={930} size={80} keyColors={keyColors} />
        {endNote && frame >= endNote.from && (
          <div style={{ position: "absolute", left: 0, width: 1920, top: 60, textAlign: "center", fontFamily: INTER, fontWeight: 900, fontSize: 70, lineHeight: 1.12, letterSpacing: "-0.02em",
            opacity: interpolate(frame, [endNote.from, endNote.from + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            {endNote.lines.map((l, i) => <div key={i} style={{ color: l.color, textShadow: "0 3px 14px rgba(0,0,0,0.6)" }}>{l.text}</div>)}
          </div>
        )}
      </Panel>
      <Counters items={counters(frame)} />
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />
      <Audio src={staticFile(audio)} />
    </AbsoluteFill>
  );
};
