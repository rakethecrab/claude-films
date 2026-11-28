import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, fontFamily } from "./theme";
import { LETTER_GAP, titleTimes } from "./titleTimes";
import { Snowfall } from "./Scenery";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * End title card. Frames here are relative to the card's start.
 * One word types on letter by letter, wavy accent underline draws in,
 * then one white line, one short accent line, then fade to black.
 */
export const TitleCard: React.FC<{
  word: string;
  whiteLine: string;
  accentLine: string;
  /** Length of the card in frames (360 = 12s in a real film). */
  duration: number;
}> = ({ word, whiteLine, accentLine, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const D = duration;
  const letters = word.split("");
  const { typeStart, underlineStart, underlineEnd, whiteAt, accentAt, fadeOutStart } = titleTimes(word, D);

  const draw = interpolate(frame, [underlineStart, underlineEnd], [1, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const wave = (() => {
    const w = 120 * letters.length + 80;
    let d = `M ${-w / 2} 0`;
    for (let x = -w / 2; x <= w / 2; x += 8) {
      d += ` L ${x} ${Math.sin(x / 22 + frame / 6) * 9}`;
    }
    return { d, w };
  })();

  const fadeIn = (at: number) => interpolate(frame, [at, at + 12], [0, 1], clamp);
  const allOut = interpolate(frame, [fadeOutStart, D - 2], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #0E1424 0%, #030409 70%)" }}>
      <AbsoluteFill style={{ opacity: allOut * 0.5 }}>
        <Snowfall scroll={0} count={50} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: allOut,
          alignItems: "center",
          justifyContent: "center",
          fontFamily,
          flexDirection: "column",
        }}
      >
        <div style={{ display: "flex", fontSize: 220, fontWeight: 700, color: COLORS.text, height: 250 }}>
          {letters.map((ch, i) => {
            const at = typeStart + i * LETTER_GAP;
            if (frame < at) return null;
            const s = spring({ frame: frame - at, fps, config: { damping: 8, stiffness: 240 } });
            return (
              <span key={i} style={{ display: "inline-block", scale: String(s), translate: `0px ${(1 - s) * 30 + Math.sin((frame + i * 9) / 14) * 3}px`, textShadow: "0 0 40px rgba(200,220,255,0.35)" }}>
                {ch}
              </span>
            );
          })}
        </div>
        <svg width={wave.w + 40} height={60} viewBox={`${-wave.w / 2 - 20} -30 ${wave.w + 40} 60`}>
          <path
            d={wave.d}
            stroke={COLORS.accent}
            strokeWidth={12}
            strokeLinecap="round"
            fill="none"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={draw}
            style={{ filter: "drop-shadow(0 0 12px rgba(255,178,63,0.6))" }}
          />
        </svg>
        <div style={{ marginTop: 40, fontSize: 46, color: COLORS.text, opacity: fadeIn(whiteAt) }}>{whiteLine}</div>
        <div style={{ marginTop: 14, fontSize: 38, fontWeight: 700, color: COLORS.accent, opacity: fadeIn(accentAt) }}>
          {accentLine}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
