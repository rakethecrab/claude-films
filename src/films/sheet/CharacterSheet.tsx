import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pip, PALETTES } from "../../shared/Pip";
import { Terrain } from "../../shared/Props";

// Reference sheet: the one stickman in every pose and every jacket. Render a still to check proportions.
export const CharacterSheet: React.FC = () => {
  const f = useCurrentFrame();
  const row1 = 470;
  const row2 = 960;
  return (
    <AbsoluteFill style={{ background: "#0B1020" }}>
      <svg width={1920} height={1080}>
        <Terrain top={[[-60, row1], [1980, row1]]} seed="r1" band={14} bottom={row1 + 60} />
        <Terrain top={[[-60, row2], [1980, row2]]} seed="r2" band={14} />
        <Pip pose={{ x: 160, y: row1, palette: PALETTES.pip, t: f, light: 0.8 }} />
        <Pip pose={{ x: 400, y: row1, palette: PALETTES.simon, t: f, light: 0.8, stride: 44, lift: 14, armSwing: 20, phase: 1.2, brow: -10 }} />
        <Pip pose={{ x: 640, y: row1, palette: PALETTES.richard, t: f, light: 0.8, stride: 60, lift: 40, armSwing: 40, phase: 2.2, lean: 12, brow: 20, browRaise: 10, mouth: -0.6 }} />
        <Pip pose={{ x: 880, y: row1, t: f, light: 0.8, headlamp: 1, mouth: 0.9, browRaise: 6 }} />
        <Pip pose={{ x: 1150, y: row1, t: f, light: 0.8, mode: "sit", brokenLeg: true, brow: 22, mouth: -0.8, ropeItem: true }} />
        <Pip pose={{ x: 1450, y: row1 - 20, t: f, light: 0.8, mode: "hang", brokenLeg: true, brow: 26, browRaise: 10, mouth: -0.6 }} />
        <Pip pose={{ x: 1700, y: row1, t: f, light: 0.8, mode: "sit", palette: PALETTES.simon, brow: -10, headlamp: 0.8 }} />
        <Pip pose={{ x: 250, y: row2, t: f, light: 0.8, mode: "crawl", phase: 0.4, armSwing: 26, brokenLeg: true, brow: 14, ropeItem: true }} />
        <Pip pose={{ x: 650, y: row2, t: f, light: 0.8, mode: "crawl", phase: 2.4, armSwing: 26, brow: 14 }} />
        <Pip pose={{ x: 1050, y: row2, t: f, light: 0.8, mode: "lie", brow: 22, eyeOpen: 0.3 }} />
        <Pip pose={{ x: 1500, y: row2, t: f, light: 0.8, scale: 1.6, palette: PALETTES.simon, brow: 12, browRaise: 6, mouth: 0.5, headlamp: 0.5 }} />
      </svg>
    </AbsoluteFill>
  );
};
