import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Figure } from "../../shared/v2/Figure";

// v2 reference sheet: the one figure in every pose; Pip (teal beanie) and Simon (purple hood).
export const FigureSheet: React.FC = () => {
  const t = useCurrentFrame();
  const r1 = 470;
  const r2 = 960;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1A2238 0%, #2B3352 45%, #3B4668 75%, #445276 100%)" }}>
      <svg width={1920} height={1080} style={{ overflow: "visible" }}>
        <rect x={0} y={r1} width={1920} height={14} fill="#C9D3E6" />
        <rect x={0} y={r2} width={1920} height={14} fill="#C9D3E6" />
        <Figure pose={{ x: 150, y: r1, t }} />
        <Figure pose={{ x: 360, y: r1, t, who: "simon", stride: 40, lift: 16, armSwing: 22, phase: 1.2, brow: -10, browArch: 0.4 }} />
        <Figure pose={{ x: 580, y: r1, t, stride: 58, lift: 40, armSwing: 42, phase: 2.2, lean: 12, brow: 18, mouthOpen: 0.6 }} />
        <Figure pose={{ x: 790, y: r1, t, headlamp: 1, mouth: 0.9, brow: -4, hands: [[-30, -300], [40, -305]] }} />
        <Figure pose={{ x: 1060, y: r1, t, mode: "sit", brokenLeg: true, brow: 22, mouth: -0.8, ropeItem: true }} />
        <Figure pose={{ x: 1350, y: r1 - 20, t, mode: "hang", brokenLeg: true, brow: 24, mouthOpen: 0.4 }} />
        <Figure pose={{ x: 1620, y: r1, t, who: "simon", mode: "sit", brow: -12, headlamp: 0.8, lean: -10 }} />
        <Figure pose={{ x: 200, y: r2, t, mode: "crawl", phase: 0.4, armSwing: 26, brokenLeg: true, brow: 14, ropeItem: true }} />
        <Figure pose={{ x: 620, y: r2, t, mode: "lie", brow: 22, eyeOpen: 0.3 }} />
        <Figure pose={{ x: 1000, y: r2, t, who: "simon", mode: "kneel", brow: 10, mouth: 0.6 }} />
        <Figure pose={{ x: 1450, y: r2, t, scale: 1.8, who: "simon", brow: 12, mouth: 0.5, headlamp: 0.6, look: 1 }} />
      </svg>
    </AbsoluteFill>
  );
};
