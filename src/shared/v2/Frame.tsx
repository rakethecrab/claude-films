import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// The FRAME (v2): a cinematic panel between thick black bars. The top bar carries a static mono setup/punchline
// header (the hook); the bottom bar carries live mono counters. Inside the panel: word-by-word captions synced to
// the voice, big glowing keyword pops, a strong vignette and a soft edge fade.
export const INTER = "Inter";
export const MONO = "JetBrains Mono";
for (const w of ["800", "900"]) loadFont({ family: INTER, url: staticFile(`fonts/Inter-${w}.woff2`), weight: w });
loadFont({ family: MONO, url: staticFile("fonts/JetBrainsMono-800.woff2"), weight: "800" });

export const BAR_TOP = 150;
export const BAR_BOT = 110;
export const PANEL_Y0 = BAR_TOP;
export const PANEL_Y1 = 1080 - BAR_BOT;
export const ACCENT = { amber: "#FFB23F", red: "#FF5B4F", grey: "#9DA2AC", cream: "#F0EAD5", value: "#E8EEF8", deepRed: "#D0202E" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Vignette + haze + soft fades at the panel's edges. Put above the world, below the text. */
export const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "rgba(120,135,180,0.06)", mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 72% 70% at 50% 52%, rgba(0,0,0,0) 45%, rgba(4,6,16,0.6) 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: PANEL_Y0, height: PANEL_Y1 - PANEL_Y0,
      background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 10%, rgba(0,0,0,0) 80%, rgba(0,0,0,0.6) 94%, rgba(0,2,8,0.92) 100%)" }} />
  </AbsoluteFill>
);

export type HeaderPart = { text: string; color: string };
/** Static mono header in the top bar. Swap `lines` only at a story-turn (the punchline). */
export const Bars: React.FC<{ header: HeaderPart[][]; counters: { label: string; value: string; hot?: boolean; changedAt?: number }[] }> = ({ header, counters }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: BAR_TOP, background: "#000", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
        {header.map((line, i) => (
          <div key={i} style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, letterSpacing: "0.02em", lineHeight: "52px", whiteSpace: "pre" }}>
            {line.map((p, j) => <span key={j} style={{ color: p.color }}>{p.text}</span>)}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: BAR_BOT, background: "#000", display: "flex", alignItems: "center", justifyContent: "center", gap: 90 }}>
        {counters.map((c, i) => {
          const flash = c.changedAt !== undefined && frame >= c.changedAt && frame < c.changedAt + 4;
          return (
            <div key={i} style={{ fontFamily: MONO, fontWeight: 800, fontSize: 32, letterSpacing: "0.04em", whiteSpace: "pre" }}>
              <span style={{ color: ACCENT.grey }}>{c.label}: </span>
              <span style={{ color: c.hot ? ACCENT.red : ACCENT.value, filter: flash ? "brightness(2.2)" : undefined, textShadow: c.hot ? "0 0 14px rgba(255,91,79,0.6)" : undefined }}>{c.value}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export type Word = { w: string; s: number; e: number; key: boolean; hot?: boolean; sent: string };
/** Word-by-word captions: 1-3 word chunks, each word appears ~2 frames before it's spoken (blur-in), the chunk
 *  clears at the next chunk / the end of its sentence. Keywords are tinted amber. */
export const Captions: React.FC<{ words: Word[]; top?: number; size?: number; keyColors?: Record<string, string> }> = ({ words, top = PANEL_Y1 - 118, size = 58, keyColors = {} }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // chunk: up to 3 words, never across a sentence
  const chunks: Word[][] = [];
  for (const w of words) {
    const last = chunks[chunks.length - 1];
    if (!last || last.length >= 3 || last[0].sent !== w.sent || /[,;:]$/.test(last[last.length - 1].w)) chunks.push([w]);
    else last.push(w);
  }
  const lead = 2 / fps;
  let idx = chunks.findIndex((c, i) => t >= c[0].s - lead && (i === chunks.length - 1 || t < chunks[i + 1][0].s - lead));
  const openHot = idx < 0 && chunks.length > 0 && t < chunks[0][0].s; // a word on screen from the very first frame
  if (openHot) idx = 0;
  if (idx < 0) return null;
  const chunk = chunks[idx];
  const endT = chunk[chunk.length - 1].e + 0.25;
  const nextS = idx < chunks.length - 1 ? chunks[idx + 1][0].s - lead : Infinity;
  if (t > Math.min(endT, nextS)) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: INTER, fontWeight: 800, fontSize: size, letterSpacing: "-0.02em", color: "#FFFFFF" }}>
      {chunk.map((w, i) => {
        const u = openHot && i === 0 ? 1 : interpolate(t, [w.s - lead, w.s - lead + 4 / 60], [0, 1], clamp);
        if (u <= 0) return null;
        return (
          <span key={i} style={{ opacity: u, filter: `blur(${(1 - u) * 6}px)`, display: "inline-block", translate: `0px ${(1 - u) * 6}px`, marginRight: 16,
            color: w.hot ? ACCENT.red : w.key ? keyColors[w.sent] ?? ACCENT.amber : "#FFFFFF", textShadow: "0 3px 12px rgba(0,0,0,0.55)" }}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

/** Big glowing keyword: blurs in over ~0.13 s (no bounce), holds until its shot ends. */
export const KeywordPop: React.FC<{ text: string; at: number; until: number; color?: string; size?: number; y?: number; x?: number }> = ({ text, at, until, color = ACCENT.amber, size = 150, y = PANEL_Y0 + 110, x }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame >= until) return null;
  const u = interpolate(frame, [at, at + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const rgb = color === ACCENT.red ? "255,91,79" : color === "#FFFFFF" ? "220,230,255" : "255,178,63";
  return (
    <div style={{ position: "absolute", left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, textAlign: x === undefined ? "center" : "left",
      fontFamily: INTER, fontWeight: 900, fontSize: size, letterSpacing: "-0.05em", lineHeight: 1, color, textTransform: "uppercase",
      opacity: u, filter: `blur(${(1 - u) * 14}px)`, scale: String(1.12 - 0.12 * u),
      textShadow: `0 0 8px rgba(${rgb},0.9), 0 0 24px rgba(${rgb},0.5), 0 0 60px rgba(${rgb},0.25)` }}>
      {text}
    </div>
  );
};
