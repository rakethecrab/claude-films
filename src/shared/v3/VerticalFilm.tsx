import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Camera, CamKey } from "../Camera";
import { Captions, INTER, KeywordPop } from "../v2/Frame";
import { BaseSpec, FPS, POP_HEX, Shot, Word } from "./timeline";
import { Counter, Counters, Header, HeadLine, Panel, PanelGrade } from "./Vertical";
import { Marks } from "./Marks";

// The whole vertical film from its parts: one Sequence per shot (locked camera, optional move/hit), the in-panel
// grade, keyword pops, word-by-word captions, the 2-line header (flips once), the counters and the soundtrack.
export type SetProps = { act: string; t: number; abs: number; dur: number };

const ShotView: React.FC<{ shot: Shot<BaseSpec>; sets: Record<string, React.FC<SetProps>> }> = ({ shot, sets }) => {
  const fr = useCurrentFrame();
  const { spec } = shot;
  const SetC = sets[spec.set];
  if (!SetC) throw new Error(`unknown set "${spec.set}" in shot ${shot.i}`);
  const keys: CamKey[] = spec.to ? [{ f: 0, ...spec.cam }, { f: Math.round((spec.moveSecs ?? 1) * FPS), ...spec.to }] : [{ f: 0, ...spec.cam }];
  const hits = spec.hit !== undefined ? [Math.round(spec.hit * FPS)] : [];
  // building rumble: deterministic shake whose strength ramps up across the window
  const t = fr / FPS;
  let shake = "";
  if (spec.rumble) {
    const end = spec.rumble.to ?? (shot.to - shot.from) / FPS;
    const k = Math.max(0, Math.min(1, (t - spec.rumble.from) / Math.max(0.01, end - spec.rumble.from)));
    const a = spec.rumble.amp * k * k;
    const x = a * (Math.sin(t * 61) * 0.6 + Math.sin(t * 37 + 1) * 0.4);
    const y = a * (Math.sin(t * 53 + 2) * 0.6 + Math.sin(t * 29) * 0.4);
    shake = `translate(${x}px, ${y}px) rotate(${a * 0.02 * Math.sin(t * 43)}deg)`;
  }
  return (
    <AbsoluteFill style={{ overflow: "visible", transform: shake || undefined }}>
      <Camera keys={keys} creep={0} settleAt={[]} hits={hits} hitAmp={10}>
        <SetC act={spec.act} t={fr / FPS} abs={shot.from + fr} dur={(shot.to - shot.from) / FPS} />
        {spec.marks && <Marks marks={spec.marks} t={fr / FPS} />}
      </Camera>
    </AbsoluteFill>
  );
};

export const VerticalFilm: React.FC<{
  shots: Shot<BaseSpec>[]; sets: Record<string, React.FC<SetProps>>; words: Word[]; keyColors: Record<string, string>;
  duration: number; header: HeadLine[]; headerAfter?: { frame: number; lines: HeadLine[] };
  counters: (frame: number) => Counter[]; audio: string;
  /** optional unspoken end note (e.g. a comment prompt), shown from `from` to the end, at the top of the picture */
  endNote?: { from: number; lines: { text: string; color: string }[] };
}> = ({ shots, sets, words, keyColors, duration, header, headerAfter, counters, audio, endNote }) => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [duration - 24, duration - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Header lines={headerAfter && frame >= headerAfter.frame ? headerAfter.lines : header} />
      <Panel>
        {shots.map((sh) => (
          <Sequence key={sh.i} from={sh.from} durationInFrames={sh.to - sh.from} name={`${sh.i} ${sh.spec.set}/${sh.spec.act}`}>
            <ShotView shot={sh} sets={sets} />
          </Sequence>
        ))}
        <PanelGrade />
        {shots.filter((s) => s.spec.pop).map((s) => (
          <KeywordPop key={s.i} text={s.spec.pop!} at={s.popAt} until={s.to} size={s.spec.popSize ?? 150} x={s.spec.popX} y={s.spec.popY ?? 120}
            color={POP_HEX[s.spec.popColor ?? "amber"]} />
        ))}
        <Captions words={words} top={1110} size={76} keyColors={keyColors} />
        {endNote && frame >= endNote.from && (
          <div style={{ position: "absolute", left: 285, width: 1350, top: -140, textAlign: "center", fontFamily: INTER, fontWeight: 900, fontSize: 70, lineHeight: 1.12, letterSpacing: "-0.02em",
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
