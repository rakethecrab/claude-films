import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { INTER, KeywordPop } from "../v2/Frame";
import { BaseSpec, FPS, POP_HEX, Shot, Word } from "../v3/timeline";
import { SetProps, ShotView } from "../v3/VerticalFilm";

// FULL-SCREEN vertical film (v4, from reference study 2: the genre leader fills the whole phone). The stage keeps
// its 1920x1080 world coordinates; the phone (1080x1920) shows the world 1:1 around the camera point, so at zoom 1
// a shot sees world x cam±540, y cam±960. Sets must therefore be tall (draw y from about -1000 to 2000).
// On top: a per-shot COLOUR KEY (warm / cold / red / clinic / gold / night), big outlined captions, keyword pops in
// PHONE pixels, a small HUD (1-2 emotional counters), name labels for quoted people, and the end card (question + FOLLOW).
export const PW = 1080;
export const PH = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** The world, shown full-screen (1:1, the camera point at the phone centre). */
export const FullStage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: (PW - 1920) / 2, top: (PH - 1080) / 2, width: 1920, height: 1080 }}>{children}</div>
  </div>
);

/** Colour keys: each chapter of a film gets its own light (reference: calm -> threat -> aftermath). */
export const GRADES: Record<string, { tint: string; blend: React.CSSProperties["mixBlendMode"]; o: number; vig: number }> = {
  warm: { tint: "linear-gradient(180deg, #FF9A4A 0%, #FFC27A 55%, #7A4A8A 100%)", blend: "soft-light", o: 0.55, vig: 0.45 },
  cold: { tint: "linear-gradient(180deg, #2FA8D8 0%, #164A7A 100%)", blend: "soft-light", o: 0.5, vig: 0.55 },
  red: { tint: "linear-gradient(180deg, #FF3A3A 0%, #6A0A1A 100%)", blend: "soft-light", o: 0.62, vig: 0.62 },
  night: { tint: "linear-gradient(180deg, #3A4A9A 0%, #0A1030 100%)", blend: "soft-light", o: 0.5, vig: 0.6 },
  clinic: { tint: "linear-gradient(180deg, #8AF0D0 0%, #2A6A6A 100%)", blend: "soft-light", o: 0.35, vig: 0.45 },
  gold: { tint: "linear-gradient(180deg, #FFE7A8 0%, #FFB86A 100%)", blend: "soft-light", o: 0.55, vig: 0.35 },
};
const Grade: React.FC<{ g?: string }> = ({ g }) => {
  const k = GRADES[g ?? ""];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {k && <AbsoluteFill style={{ background: k.tint, mixBlendMode: k.blend, opacity: k.o }} />}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 45%, rgba(4,6,16,${k?.vig ?? 0.5}) 100%)` }} />
      {/* soft dark bands at the top (status bar) and behind the captions, for legibility */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 9%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.28) 66%, rgba(0,0,0,0.05) 78%, rgba(0,0,0,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};

export type FullWord = Word;
/** Big captions (≈1.8x the old size) with a black outline: 1-3 words, never across a sentence; a word appears
 *  ~2 frames before it is spoken. `*word*` amber, `^word^` red. */
export const FullCaptions: React.FC<{ words: Word[]; y?: number; size?: number; keyColors?: Record<string, string> }> = ({ words, y = 1160, size = 88, keyColors = {} }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const chunks: Word[][] = [];
  for (const w of words) {
    const last = chunks[chunks.length - 1];
    if (!last || last.length >= 3 || last[0].sent !== w.sent || /[,;:.!?"]$/.test(last[last.length - 1].w) || (last.map((x) => x.w).join(" ").length + w.w.length > 16)) chunks.push([w]);
    else last.push(w);
  }
  const lead = 2 / FPS;
  let idx = chunks.findIndex((c, i) => t >= c[0].s - lead && (i === chunks.length - 1 || t < chunks[i + 1][0].s - lead));
  const openHot = idx < 0 && chunks.length > 0 && t < chunks[0][0].s;
  if (openHot) idx = 0;
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const endT = chunk[chunk.length - 1].e + 0.3;
  const nextS = idx < chunks.length - 1 ? chunks[idx + 1][0].s - lead : Infinity;
  if (t > Math.min(endT, nextS)) return null;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, textAlign: "center", fontFamily: INTER, fontWeight: 900, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.02em" }}>
      {chunk.map((w, i) => {
        const u = openHot && i === 0 ? 1 : interpolate(t, [w.s - lead, w.s - lead + 4 / 60], [0, 1], clamp);
        if (u <= 0) return null;
        const col = w.hot ? "#FF5B4F" : w.key ? keyColors[w.sent] ?? "#FFC23F" : "#FFFFFF";
        return (
          <span key={i} style={{ opacity: 0.45 + 0.55 * u, display: "inline-block", translate: `0px ${(1 - u) * 10}px`, scale: String(0.92 + 0.08 * u), margin: "0 12px", color: col,
            WebkitTextStroke: "14px #0A0C14", paintOrder: "stroke fill", textShadow: "0 6px 18px rgba(0,0,0,0.55)" }}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

export type HudItem = { label: string; value: string; hot?: boolean; changedAt?: number };
/** 1-2 emotional counters, small, top-left inside the safe area (the right edge belongs to the Shorts buttons). */
export const Hud: React.FC<{ items: HudItem[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 120, top: 210 }}>
      {items.map((c, i) => {
        const flash = c.changedAt !== undefined && frame >= c.changedAt && frame < c.changedAt + 5;
        return (
          <div key={i} style={{ display: "inline-flex", alignItems: "baseline", gap: 14, marginBottom: 12, padding: "10px 22px", borderRadius: 18, background: "rgba(8,10,20,0.62)",
            border: `2px solid ${c.hot ? "rgba(255,91,79,0.75)" : "rgba(255,255,255,0.18)"}`, fontFamily: "JetBrains Mono", fontWeight: 800, whiteSpace: "pre", filter: flash ? "brightness(1.8)" : undefined }}>
            <span style={{ color: "#C4C9D4", fontSize: 40 }}>{c.label}</span>
            <span style={{ color: c.hot ? "#FF5B4F" : "#F0EAD5", fontSize: 62, textShadow: c.hot ? "0 0 14px rgba(255,91,79,0.6)" : undefined }}>{c.value}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Who is speaking (quoted lines): a lower-third name card above the captions. */
export const NameLabel: React.FC<{ name: string; role: string; from: number; to: number }> = ({ name, role, from, to }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const u = interpolate(frame, [from, from + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 120, top: 470, opacity: u, translate: `${(1 - u) * -30}px 0px` }}>
      <div style={{ display: "inline-block", padding: "10px 22px", background: "#F0EAD5", color: "#10131F", fontFamily: INTER, fontWeight: 900, fontSize: 54, letterSpacing: "-0.01em", borderRadius: 12 }}>{name}</div>
      <div style={{ marginTop: 8, fontFamily: INTER, fontWeight: 800, fontSize: 40, color: "#E8EEF8", textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>{role}</div>
    </div>
  );
};

/** The ending: the question to the viewer + a FOLLOW pill (generic, no logos). */
export const EndCard: React.FC<{ from: number; question: string }> = ({ from, question }) => {
  const frame = useCurrentFrame();
  if (frame < from) return null;
  const u = interpolate(frame, [from, from + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const v = interpolate(frame, [from + 14, from + 26], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  return (
    <>
      {question && <div style={{ position: "absolute", left: 120, right: 120, top: 300, textAlign: "center", opacity: u, fontFamily: INTER, fontWeight: 900, fontSize: 104, lineHeight: 1.0,
        letterSpacing: "-0.04em", color: "#FFC23F", WebkitTextStroke: "14px #0A0C14", paintOrder: "stroke fill", textShadow: "0 0 40px rgba(255,178,63,0.45)" }}>{question}</div>}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: v, scale: String(0.6 + 0.4 * v) }}>
        <span style={{ display: "inline-block", padding: "18px 48px", borderRadius: 60, background: "#FF3B4A", color: "#FFFFFF", fontFamily: INTER, fontWeight: 900, fontSize: 48, letterSpacing: "0.04em",
          boxShadow: "0 8px 30px rgba(255,59,74,0.5)" }}>+ FOLLOW</span>
      </div>
    </>
  );
};

export type FullPop = { at: number; until: number; text: string; color?: string; x?: number; y?: number; size?: number };
export const FullFilm: React.FC<{
  shots: Shot<BaseSpec>[]; cuts: Shot<BaseSpec>[]; sets: Record<string, React.FC<SetProps>>; words: Word[]; keyColors: Record<string, string>;
  duration: number; audio: string; hud: (frame: number) => HudItem[];
  labels?: { name: string; role: string; from: number; to: number }[]; end?: { from: number; question: string };
  /** a LOOP film (the last line runs into the first): no fade to black at the end */
  loop?: boolean;
  /** false = no word-by-word captions (the film carries its own short shot captions as pops) */
  wordCaptions?: boolean;
}> = ({ shots, cuts, sets, words, keyColors, duration, audio, hud, labels = [], end, loop, wordCaptions = true }) => {
  const frame = useCurrentFrame();
  const cur = cuts.find((c) => frame >= c.from && frame < c.to) ?? cuts[cuts.length - 1];
  const fadeOut = interpolate(frame, [duration - 14, duration - 1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FullStage>
        {cuts.map((sh) => (
          <Sequence key={`${sh.i}-${sh.from}`} from={sh.from} durationInFrames={sh.to - sh.from} name={`${sh.i} ${sh.spec.set}/${sh.spec.act}`}>
            <ShotView shot={sh} sets={sets} motion />
          </Sequence>
        ))}
      </FullStage>
      <Grade g={cur?.spec.grade} />
      {shots.filter((s) => s.spec.pop).map((s) => (
        // a pop clears at the next cut, including an insert inside the same sentence (it must not land on new content)
        <KeywordPop key={s.i} text={s.spec.pop!} at={s.i === 0 ? 0 : s.popAt} until={s.spec.insert && s.popAt < s.from + Math.round(s.spec.insert.at * FPS) ? s.from + Math.round(s.spec.insert.at * FPS) : s.to} size={s.spec.popSize ?? 140} x={s.spec.popX ?? 120} y={s.spec.popY ?? 330}
          color={POP_HEX[s.spec.popColor ?? "amber"]} />
      ))}
      <Hud items={hud(frame)} />
      {labels.map((l, i) => <NameLabel key={i} {...l} />)}
      {wordCaptions && <FullCaptions words={words} keyColors={keyColors} />}
      {end && <EndCard {...end} />}
      {!loop && <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />}
      <Audio src={staticFile(audio)} />
    </AbsoluteFill>
  );
};
