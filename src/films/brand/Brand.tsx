import React from "react";
import { AbsoluteFill } from "remotion";
import { basePose, Figure, Pose } from "../../shared/v2/Figure";
import { Pool } from "../../shared/v2/Set";
import { ACCENT, INTER, MONO } from "../../shared/v2/Frame";
import { TITLE_WHITE } from "../../shared/v3/Vertical";
import { rand } from "../../shared/wobble";
import { Tug } from "../airpocket/sets";
import { Earth, Moon, Stack } from "../mailbox/sets";

// Channel branding, drawn with the films' own pieces: Pip (teal beanie, glowing), the indigo night, the dashed amber
// ring (our annotation style), the sunken tugboat (AIR POCKET) and the Apollo 13 stack (THE MAILBOX).
const pip = (p: Partial<Pose>): Partial<Pose> => ({ ...basePose, who: "pip", t: 0, ...p });

const Stars: React.FC<{ w: number; h: number; n: number; seed?: number }> = ({ w, h, n, seed = 0 }) => (
  <>{new Array(n).fill(0).map((_, i) => <circle key={i} cx={rand(i + seed) * w} cy={rand(i + seed + 500) * h} r={rand(i + seed + 9) > 0.92 ? 2.6 : 1.3} fill="#E3E9FF" opacity={0.25 + rand(i + seed + 3) * 0.5} />)}</>
);

/** Dashed glowing ring like the in-video marks. */
const Ring: React.FC<{ x: number; y: number; r: number; color?: string; w?: number }> = ({ x, y, r, color = ACCENT.amber, w = 10 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={w * 3} style={{ filter: "blur(10px)" }} />
    <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${r * 0.22} ${r * 0.14}`} transform={`rotate(-12 ${x} ${y})`} />
  </g>
);

/** 800x800 profile picture: Pip's face and shoulders, glowing, inside the dashed amber ring (reads in a circle crop). */
export const Avatar: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 46%, #3B4668 0%, #2B3352 45%, #1A2238 100%)" }}>
    <svg width={800} height={800}>
      <Stars w={800} h={800} n={40} seed={7} />
      <Pool x={400} y={380} rx={380} ry={380} color="215,230,255" o={0.35} />
      <Ring x={400} y={400} r={340} w={14} />
      <g transform="translate(395 1290) scale(3.7)">
        <Figure pose={pip({ x: 0, y: 0, facing: 1, curve: 0.25, hipShift: 4, brow: -1, browArch: 1.5, mouth: 0.6, look: 0.2, hands: [[-40, -60], [40, -60]] })} />
      </g>
    </svg>
  </AbsoluteFill>
);

/** 2560x1440 banner. Everything important sits in YouTube's all-device safe area (centre 1546x423, y 508..931). */
export const Banner: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #121A2E 0%, #1A2238 40%, #22305A 62%, #1B2B47 100%)" }}>
    <svg width={2560} height={1440}>
      <Stars w={2560} h={760} n={180} seed={3} />
      {/* left: deep water with the capsized tug resting on the seabed, its air pocket glowing */}
      <rect x={0} y={930} width={2560} height={510} fill="#1E3656" />
      <rect x={0} y={930} width={2560} height={6} fill="rgba(190,220,255,0.55)" />
      <path d="M 0 1340 Q 320 1300 640 1340 T 1280 1340 T 1920 1340 T 2560 1340 L 2560 1440 L 0 1440 Z" fill="#3A4668" />
      <Tug x={360} y={1150} s={0.42} rot={180} lit={0} pocket={1} mast={false} />
      {new Array(10).fill(0).map((_, i) => <circle key={i} cx={300 + rand(i) * 100} cy={1100 - i * 16} r={3 + rand(i + 4) * 5} fill="none" stroke="rgba(220,236,255,0.5)" strokeWidth={2} />)}
      {/* the ledge Pip stands on */}
      <path d="M 1110 912 Q 1150 880 1280 878 Q 1410 880 1450 912 L 1470 940 L 1090 940 Z" fill="#3A4668" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
      {/* right: space, the Apollo stack with Earth and the Moon */}
      <Earth x={2260} y={260} r={110} />
      <Moon x={1900} y={160} r={46} />
      <Stack x={2080} y={560} s={0.5} rot={-8} />
      {/* centre: Pip, glowing, ringed in amber */}
      <Pool x={1280} y={700} rx={520} ry={420} color="215,230,255" o={0.3} />
      <Ring x={1280} y={722} r={200} w={10} />
      <g transform="translate(1280 880) scale(1.2)">
        <Figure pose={pip({ x: 0, y: 0, facing: 1, curve: 0.35, hipShift: 8, brow: -2, browArch: 1.5, mouth: 0.6 })} />
      </g>
    </svg>
    {/* tagline in the safe area, left and right of Pip */}
    <div style={{ position: "absolute", left: 507, top: 600, width: 520, textAlign: "right", fontFamily: MONO, fontWeight: 800, lineHeight: 1.1 }}>
      <div style={{ fontSize: 64, color: TITLE_WHITE }}>TRUE</div>
      <div style={{ fontSize: 64, color: TITLE_WHITE }}>SURVIVAL</div>
      <div style={{ fontSize: 64, color: TITLE_WHITE }}>STORIES.</div>
    </div>
    <div style={{ position: "absolute", left: 1533, top: 600, width: 520, textAlign: "left", fontFamily: MONO, fontWeight: 800, lineHeight: 1.1 }}>
      <div style={{ fontSize: 64, color: ACCENT.deepRed, textShadow: "0 0 20px rgba(208,32,46,0.55)" }}>AND YOU'RE</div>
      <div style={{ fontSize: 64, color: ACCENT.deepRed, textShadow: "0 0 20px rgba(208,32,46,0.55)" }}>IN EVERY</div>
      <div style={{ fontSize: 64, color: ACCENT.deepRed, textShadow: "0 0 20px rgba(208,32,46,0.55)" }}>ONE.</div>
    </div>
    <div style={{ position: "absolute", left: 507, width: 520, top: 818, textAlign: "right", fontFamily: INTER, fontWeight: 800, fontSize: 34, color: "rgba(236,239,245,0.85)" }}>
      New stories every week
    </div>
  </AbsoluteFill>
);
