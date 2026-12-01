import React from "react";
import { AbsoluteFill } from "remotion";
import { Figure, Pose, skeleton, worldPoint } from "../../shared/v2/Figure";
import { rand } from "../../shared/wobble";
import { ease, fig, Fixed, Particles, path, SetProps, snap, W } from "../../shared/v4/kit";
import type { SetId } from "./timeline";

// ON THE RIDGE (full-screen v4 + TRIAL RULES): FIRST-PERSON. "You" are never seen from across the room: we see your
// gloved hand, your boots, your jacket, the faces leaning over you. Only the climbers' view (and the name card) shows
// Lincoln Hall (bare head, as he was found). World: the phone sees x cam±540/z, y cam±960/z.
const RIDGE = 300;
type P2 = [number, number];

/** a big gloved hand / forearm entering from off-screen (first-person), ending in a mitten at `tip` */
const Glove: React.FC<{ from: P2; tip: P2; c?: string; w?: number; bare?: boolean; bandage?: boolean }> = ({ from, tip, c = "#B8262E", w = 150, bare, bandage }) => {
  const mid: P2 = [(from[0] + tip[0]) / 2, (from[1] + tip[1]) / 2 - 30];
  return (
    <g>
      <path d={`M ${from[0]} ${from[1]} Q ${mid[0]} ${mid[1]} ${tip[0]} ${tip[1]}`} stroke={bare ? "#E2E3EA" : "#8A1A22"} strokeWidth={w + 14} fill="none" strokeLinecap="round" />
      <path d={`M ${from[0]} ${from[1]} Q ${mid[0]} ${mid[1]} ${tip[0]} ${tip[1]}`} stroke={bare ? "#F2F3F7" : c} strokeWidth={w} fill="none" strokeLinecap="round" />
      <ellipse cx={tip[0]} cy={tip[1]} rx={w * 0.62} ry={w * 0.55} fill={bare ? "#F2F3F7" : "#2A2A34"} />
      {bandage && [0, 1, 2].map((k) => <line key={k} x1={tip[0] - w * 0.6} y1={tip[1] - 30 + k * 30} x2={tip[0] + w * 0.6} y2={tip[1] - 40 + k * 30} stroke="#E9E2D2" strokeWidth={22} strokeLinecap="round" />)}
    </g>
  );
};
const Radio: React.FC<{ x: number; y: number; r?: number; led: boolean }> = ({ x, y, r = 0, led }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-70} y={-150} width={140} height={260} rx={18} fill="#2A2C34" stroke="#5A5E6A" strokeWidth={5} />
    <rect x={30} y={-260} width={18} height={120} rx={8} fill="#1A1C22" />
    {new Array(6).fill(0).map((_, i) => <line key={i} x1={-46} y1={-110 + i * 18} x2={46} y2={-110 + i * 18} stroke="#5A5E6A" strokeWidth={6} strokeLinecap="round" />)}
    <circle cx={-40} cy={-135} r={9} fill={led ? "#FF3A3A" : "#5A1A1A"} style={led ? { filter: "drop-shadow(0 0 10px #FF3A3A)" } : undefined} />
    <rect x={-46} y={20} width={92} height={60} rx={8} fill="#1A1C22" />
  </g>
);
const PrayerFlags: React.FC<{ T: number }> = ({ T }) => (
  <g>
    {[[-1, 0], [1, 1]].map(([s, k]) => (
      <g key={k}>
        <path d={`M 960 ${RIDGE - 160} Q ${960 + s * 300} ${RIDGE - 60} ${960 + s * 620} ${RIDGE + 40}`} stroke="#3A3A44" strokeWidth={3} fill="none" />
        {new Array(9).fill(0).map((_, i) => {
          const u = (i + 0.5) / 9;
          const x = 960 + s * 620 * u, y = RIDGE - 160 + (200 * u) - 100 * u * (1 - u) * 1.2;
          return <path key={i} d={`M ${x} ${y} l ${s * 28} 0 l ${-s * 10 + Math.sin(T * 6 + i) * 8} 40 Z`} fill={["#3A8AF2", "#F4F6FA", "#E5533D", "#5DBF6A", "#F2C230"][i % 5]} />;
        })}
      </g>
    ))}
    <rect x={954} y={RIDGE - 170} width={12} height={170} fill="#5A4A3A" />
  </g>
);

// ================================================================ YOUR VIEW (the ridge, the radio, your boots, the night)
const Pov: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const night = act === "night" ? ease(t, 0, 2.6, 0.2, 1) : act === "radio2" || act === "walkaway" ? 0.6 : 0;
  const warmSky = act === "flags" || act === "faces";
  const sky = warmSky ? ["#6A9AD8", "#FFE2B0"] : ["#1E2E58", "#9AB0D0"];
  const grey = act === "grey" || act === "face";
  const warp = act === "warp" ? Math.sin(T * 5) * (6 + t * 4) : 0;
  const shake = (a: number) => Math.sin(T * 31) * a + Math.sin(T * 17) * a * 0.6;
  const scene = (
    <>
      <rect x={-2000} y={-3000} width={6000} height={3300 + RIDGE} fill="url(#ev_sky)" />
      {/* the summit pyramid / the ridge dropping into cloud */}
      <path d={path([[-1600, RIDGE + 400], [400, RIDGE + 120], [960, RIDGE - 10], [1500, RIDGE + 160], [3600, RIDGE + 500], [3600, 4000], [-1600, 4000]])} fill="#E9EEF6" />
      <path d={path([[960, RIDGE - 10], [1500, RIDGE + 160], [3600, RIDGE + 500], [3600, 4000], [1300, 4000]])} fill="#C9D3E6" />
      {[0, 1, 2, 3].map((k) => <ellipse key={k} cx={((rand(k) * 3000 + T * 40) % 3000) - 600} cy={RIDGE + 260 + k * 50} rx={500} ry={60} fill="#F4F6FA" opacity={0.7} />)}
      {/* the slope near you */}
      <path d={`M -2000 900 Q 0 760 960 820 T 4000 860 L 4000 4000 L -2000 4000 Z`} fill="#F2F5FA" />
      {new Array(12).fill(0).map((_, i) => <path key={i} d={`M ${-200 + i * 220} ${1000 + (i % 3) * 120} q 60 -10 120 0`} stroke="#C9D3E6" strokeWidth={6} fill="none" />)}
    </>
  );
  // ---- the acts
  const radioShake = act === "radio" ? shake(6) : 0;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: night > 0.5 ? "#06081A" : "#1E2E58" }} /></Fixed>
      <W>
        <defs>
          <linearGradient id="ev_sky" gradientUnits="userSpaceOnUse" x1={0} y1={-3000} x2={0} y2={RIDGE + 300}>
            <stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} />
          </linearGradient>
        </defs>
        <g transform={warp ? `skewX(${warp}) translate(${warp * 8} 0)` : undefined}>{scene}</g>
        {act === "warp" && <g opacity={0.35} transform={`translate(${30 + Math.sin(T * 7) * 20} 10)`}>{scene}</g>}
        {act === "flags" && <PrayerFlags T={T} />}
        {/* night: the sky darkens, stars come out, snow drifts build at the edge */}
        {night > 0 && <rect x={-2000} y={-3000} width={6000} height={7000} fill={`rgba(4,8,26,${night * 0.75})`} />}
        {night > 0.3 && new Array(70).fill(0).map((_, i) => <circle key={i} cx={-200 + rand(i) * 2400} cy={-1200 + rand(i + 3) * 1600} r={2 + rand(i + 5) * 3} fill="#FFFFFF" opacity={(night - 0.3) * (0.5 + 0.5 * Math.sin(T * 3 + i))} />)}
        {act === "night" && <path d={`M -800 1400 Q 200 ${1300 - t * 120} 400 ${1500 - t * 60} L 400 3000 L -800 3000 Z`} fill="#E9EEF6" opacity={0.9} />}
        {act === "night" && <path d={`M 2700 1400 Q 1800 ${1300 - t * 110} 1550 ${1500 - t * 50} L 1550 3000 L 2700 3000 Z`} fill="#E9EEF6" opacity={0.9} />}
        {/* the hallucinations: shapes in the snow; a figure that appears and dissolves */}
        {act === "halluc" && new Array(7).fill(0).map((_, i) => <ellipse key={i} cx={500 + rand(i) * 1000} cy={600 + rand(i + 2) * 500} rx={60 + rand(i + 4) * 60} ry={90} fill="#3A3A5A" opacity={Math.max(0, Math.sin(T * 4 + i * 1.7)) * 0.5} />)}
        {(act === "halluc" || act === "ghost") && (
          <g opacity={act === "ghost" ? Math.max(0, Math.sin((t - 0.75) * 3)) * 0.8 : 0.15} style={{ filter: "blur(2px)" }}>
            <Figure pose={fig("guide", abs, { x: 1150, y: 760, curve: 0.3, look: -0.6, expr: "shock", scale: 1.1 })} />
          </g>
        )}
        {/* the drag: your own red jacket at the bottom of the view, hands grabbing it */}
        {(act === "drag" || act === "grab") && (
          <g>
            <path d={`M 300 1500 Q 960 1180 1620 1500 L 1700 2200 L 220 2200 Z`} fill="#C0283A" />
            <path d="M 960 1250 L 960 2200" stroke="#8A1A22" strokeWidth={10} />
            {act === "grab" && <Glove from={[400, -200]} tip={[820 + shake(10), 1240]} c="#E5A93B" w={130} />}
            {act === "grab" && <Glove from={[1500, -200]} tip={[1100 + shake(10), 1250]} c="#E5A93B" w={130} />}
          </g>
        )}
        {/* the radios */}
        {(act === "radio") && (
          <g transform={`translate(${radioShake} ${shake(4)})`}>
            <Glove from={[1500, 1700]} tip={[1010, 840]} w={170} />
            <Radio x={960} y={700} r={-8} led={Math.floor(T * 8) % 2 === 0} />
          </g>
        )}
        {act === "radio2" && (
          <g>
            <Glove from={[300, -300]} tip={[900, 520]} c="#E5A93B" w={160} />
            <Radio x={960} y={700} r={12} led={Math.floor(T * 3) % 2 === 0} />
          </g>
        )}
        {/* your boots, looking down */}
        {(act === "boots" || act === "blur") && [[-1, 820], [1, 1100]].map(([s, x], i) => (
          <g key={i}>
            <path d={`M ${x + s * 60} 2400 Q ${x + s * 40} 1900 ${x} 1640`} stroke="#3A3A44" strokeWidth={190} fill="none" strokeLinecap="round" />
            <ellipse cx={x} cy={1560} rx={120} ry={150} fill="#D8402E" stroke="#8A1A22" strokeWidth={8} />
            <ellipse cx={x} cy={1470} rx={90} ry={60} fill="#F2F5FA" opacity={0.8} />
          </g>
        ))}
        {/* their boots walking away (seen from the ground) */}
        {act === "walkaway" && [0, 1].map((k) => {
          const u = ease(t, 0, 1.8, 0, 1);
          return <g key={k} opacity={1 - u * 0.6}><Figure pose={fig("guide", abs + k * 40, { x: 860 + k * 220 + u * 60, y: 900 - u * 160, scale: 1.3 - u * 0.8, facing: k ? 1 : -1, stride: 20, phase: abs / 7 + k, armSwing: 10, lean: 10, seed: 80 + k })} /></g>;
        })}
        {act === "walkaway" && <path d="M -2000 980 L 4000 980 L 4000 3000 L -2000 3000 Z" fill="#E9EEF6" opacity={0.85} />}
        {/* their stunned faces (your view) */}
        {act === "faces" && [[660, 0], [880, 1], [1080, 3], [1280, 2]].map(([x, k]) => (
          <Figure key={k} pose={fig(k === 1 ? "climber" : k === 0 ? "ski1" : k === 3 ? "guide" : "ski2", abs + k * 30, { x, y: 900 + (k === 1 || k === 3 ? 40 : 0), scale: 1.8, lean: 22, curve: 0.2, expr: "shock", mouth: 0.4, look: 0, seed: 90 + k,
            hands: [[60, -200], [80, -180]] })} />
        ))}
        <Particles t={T} n={act === "night" ? 120 : 50} x0={-600} x1={2600} y0={-1500} y1={2400} kind="snow" size={5} seed={3} o={0.8} wind={act === "night" ? 400 : 120} />
      </W>
      {act === "blur" && <Fixed><AbsoluteFill style={{ background: `radial-gradient(ellipse ${60 - t * 10}% ${48 - t * 8}% at 50% 40%, rgba(0,0,0,0) 40%, rgba(8,12,30,0.85) 100%)` }} /></Fixed>}
      {grey && <Fixed><AbsoluteFill style={{ background: `rgba(96,98,106,${act === "grey" ? ease(t, 0, 0.8, 0.2, 0.78) : 0.82})` }} /></Fixed>}
      {grey && <W>
        {/* a face leaning in over you, its mouth moving with no sound */}
        {(
          <g transform={`translate(${act === "face" ? 750 : 770} ${act === "face" ? 130 : 140}) scale(${act === "face" ? 3.4 : 2.4 + t * 0.3})`}>
            <Figure pose={{ ...fig("guide", abs, { x: 0, y: 330, curve: 0.2, lean: 30, expr: "panic", look: 0.0, brow: 8, browArch: 0.4 }), mouthOpen: 0.3 + 0.4 * Math.abs(Math.sin(T * 7)) }} />
          </g>
        )}
      </W>}
      {(act === "warp" || act === "halluc" || act === "ghost") && <Fixed><AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 45% at 50% 40%, rgba(0,0,0,0) 50%, rgba(40,0,20,0.7) 100%)" }} /></Fixed>}
      {act === "flags" && <Fixed><AbsoluteFill style={{ background: "rgba(255,250,235,0.18)" }} /></Fixed>}
    </>
  );
};

// ================================================================ THE RIDGE (third person): Hall on the knife-edge, the guides, the night
/** his red down suit drawn over the figure (open = unzipped, as he was found) */
const Suit: React.FC<{ pose: Partial<Pose>; open?: boolean }> = ({ pose, open }) => {
  const sk = skeleton(pose);
  const sh = worldPoint(pose, sk.shoulder), hip = worldPoint(pose, sk.hip), nk = worldPoint(pose, sk.neck);
  if (open) return (
    <path d={`M ${sh[0] - 50} ${sh[1]} L ${hip[0] - 60} ${hip[1] + 20} L ${hip[0] - 20} ${hip[1] + 20} L ${sh[0] - 14} ${sh[1] + 10} Z M ${sh[0] + 50} ${sh[1]} L ${hip[0] + 60} ${hip[1] + 20} L ${hip[0] + 20} ${hip[1] + 20} L ${sh[0] + 14} ${sh[1] + 10} Z`} fill="#C0283A" />
  );
  return <path d={`M ${nk[0]} ${nk[1]} Q ${(nk[0] + hip[0]) / 2 + 10} ${(nk[1] + hip[1]) / 2} ${hip[0]} ${hip[1]}`} stroke="#C0283A" strokeWidth={50} strokeLinecap="round" fill="none" opacity={0.92} />;
};
const RIDGE_Y = 840;
const Ridge: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const night = act === "night" ? ease(t, 0, 2.6, 0.1, 1) : 0;
  const dusk = act === "drag" || act === "shake" || act === "drop" || act === "listen" || act === "walkaway" ? 1 : 0;
  const summit = act === "summit";
  const sunY = act === "drag" ? ease(t, 0, 2.2, 200, 520) : 520;
  // Hall
  let hall: Partial<Pose>;
  if (act === "summit") hall = fig("lincoln", abs, { x: 960, y: RIDGE_Y - 120, curve: 0.4, expr: "joy", mouth: 0.6, look: 0.4, hands: [[110, -380], [-90, -370]] });
  else if (act === "stagger") hall = fig("lincoln", abs, { x: 940 + Math.sin(T * 3) * 30, y: RIDGE_Y, curve: 0.5, lean: 14 + Math.sin(T * 2.4) * 10, rotate: Math.sin(T * 2) * 6, expr: "pain", look: 0.3, headTilt: 14, hands: [[30, -300], [60, -310]] });
  else if (act === "drag") hall = fig("lincoln", abs, { x: 900 + t * 60, y: RIDGE_Y, mode: "kneel", lean: -20, rotate: -10, expr: "pain", eyeOpen: 0.4, look: 0.2, headTilt: 20, hands: [[-80, -240], [120, -250]] });
  else if (act === "shake" || act === "drop") hall = fig("lincoln", abs, { x: 960, y: RIDGE_Y, mode: "sit", curve: 0.5, lean: act === "drop" ? ease(t, 0.2, 0.6, 20, 44) : 20, still: true, eyeOpen: act === "drop" ? ease(t, 0.2, 0.6, 0.4, 0) : 0.4, headTilt: act === "drop" ? ease(t, 0.2, 0.6, 14, 40) : 14, hands: [[40, -90], [70, -80]] });
  else hall = fig("lincoln", abs, { x: 960, y: RIDGE_Y, mode: "sit", curve: 0.5, lean: 30, still: true, eyeOpen: act === "slumped" ? 0.2 : 0, headTilt: 30, hands: [[40, -90], [70, -80]] });
  const g1 = fig("guide", abs + 20, act === "drag" ? { x: 760 + t * 60, y: RIDGE_Y, lean: -24, curve: 0.3, stride: 16, phase: abs / 8, facing: -1, expr: "grimace", look: 0.4, hands: [[-150, -240], [-170, -250]], seed: 81 }
    : act === "shake" ? { x: 1120, y: RIDGE_Y, mode: "kneel", facing: -1, lean: 26, expr: "panic", look: 0.8, hands: [[-140 + Math.sin(T * 14) * 14, -220], [-120 + Math.sin(T * 14) * 14, -200]], seed: 81 }
    : act === "listen" ? { x: 1100, y: RIDGE_Y, facing: -1, curve: 0.3, expr: "cry", look: 0.4, headTilt: 10, hands: t < 1.0 ? [[-60, -330], [60, -170]] : [[-40, -180], [60, -170]], seed: 81 }
    : act === "guides" ? { x: 1500, y: RIDGE_Y + 30, facing: -1, curve: 0.3, look: t % 2 < 1 ? 0.9 : -0.6, hands: [[-40, -330], [60, -170]], seed: 81 }
    : act === "walkaway" ? { x: 1300 + ease(t, 0, 1.9, 0, 500), y: RIDGE_Y + 60 + ease(t, 0, 1.9, 0, 120), scale: 0.8 - ease(t, 0, 1.9, 0, 0.3), stride: 22, phase: abs / 7, facing: 1, armSwing: 10, seed: 81 }
    : { x: 3000, y: RIDGE_Y, seed: 81 });
  const g2 = fig("guide", abs + 60, act === "drag" ? { x: 1100 + t * 60, y: RIDGE_Y, lean: -18, curve: 0.3, stride: 16, phase: abs / 8 + 1, facing: -1, expr: "grimace", look: 0.4, hands: [[-150, -230], [-120, -260]], seed: 83 }
    : act === "guides" ? { x: 1680, y: RIDGE_Y + 40, facing: -1, curve: 0.3, expr: "grimace", look: -0.8, hands: [[40, -170], [60, -160]], seed: 83 }
    : act === "walkaway" ? { x: 1450 + ease(t, 0, 1.9, 0, 500), y: RIDGE_Y + 70 + ease(t, 0, 1.9, 0, 120), scale: 0.8 - ease(t, 0, 1.9, 0, 0.3), stride: 22, phase: abs / 7 + 1, facing: 1, armSwing: 10, seed: 83 }
    : { x: 3200, y: RIDGE_Y, seed: 83 });
  const showG1 = ["drag", "shake", "listen", "guides", "walkaway"].includes(act), showG2 = ["drag", "guides", "walkaway"].includes(act);
  const hh = worldPoint(hall, skeleton(hall).head);
  const g1hand = worldPoint(g1, skeleton(g1).arms[0].hand);
  const skyTop = summit ? "#5A8AD8" : dusk ? "#3A3A78" : "#24366A";
  const skyBot = summit ? "#FFE2B0" : dusk ? "#FF9A6A" : "#9AB0D0";
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBot} 70%)` }} /></Fixed>
      <W depth={0.2}>
        {dusk > 0 && <circle cx={1500} cy={sunY} r={80} fill="#FFD8A0" style={{ filter: "drop-shadow(0 0 60px rgba(255,200,150,0.9))" }} />}
        {/* the sea of cloud far below, and other peaks */}
        <path d={path([[-3000, 1200], [-1600, 700], [-900, 1100], [200, 820], [800, 1200], [2600, 760], [3400, 1150], [5000, 900], [5000, 6000], [-3000, 6000]])} fill="#8A96C0" />
        {new Array(12).fill(0).map((_, i) => <ellipse key={i} cx={-2600 + i * 700 + ((T * 30) % 700)} cy={1500 + (i % 3) * 160} rx={700} ry={140} fill="#F4F6FA" opacity={0.85} />)}
        <rect x={-4000} y={1650} width={10000} height={6000} fill="#EEF2F8" />
      </W>
      <W>
        {/* the summit pyramid (left) and the knife-edge ridge */}
        <path d={path([[-900, RIDGE_Y + 80], [-200, -300], [300, RIDGE_Y - 20]])} fill="#E9EEF6" />
        <path d={path([[-2600, RIDGE_Y + 900], [-400, RIDGE_Y + 60], [960, RIDGE_Y], [2400, RIDGE_Y + 70], [4400, RIDGE_Y + 1000], [4400, RIDGE_Y + 3200], [-2600, RIDGE_Y + 3200]])} fill="#F2F5FA" />
        <path d={path([[960, RIDGE_Y], [2400, RIDGE_Y + 70], [4400, RIDGE_Y + 1000], [4400, RIDGE_Y + 3200], [1400, RIDGE_Y + 3200]])} fill="#C9D3E6" />
        {summit && <PrayerFlags T={T} />}
        {/* the radio in the snow beside him */}
        {(act === "slumped" || act === "night") && (
          <g transform={`translate(1110 ${RIDGE_Y - 4}) rotate(-70) scale(0.35)`}><Radio x={0} y={0} led={Math.floor(T * 8) % 2 === 0} /></g>
        )}
        {act === "slumped" && [0, 1, 2].map((k) => <path key={k} d={`M ${1150 + k * 26} ${RIDGE_Y - 60 - k * 18} q 16 14 0 30`} stroke="#F4F6FA" strokeWidth={5} fill="none" opacity={Math.max(0, Math.sin(T * 14 + k))} />)}
        {showG2 && <Figure pose={g2} />}
        {act !== "povradio" && <Suit pose={hall} />}
        {act !== "povradio" && <Figure pose={hall} />}
        {showG1 && <Figure pose={g1} />}
        {(act === "guides" || act === "listen") && <g transform={`translate(${g1hand[0]} ${g1hand[1]}) rotate(-10) scale(0.32)`}><Radio x={0} y={0} led={Math.floor(T * 6) % 2 === 0} /></g>}
        {/* night: snow builds on his shoulders */}
        {act === "night" && <ellipse cx={hh[0] - 10} cy={hh[1] + 60} rx={70} ry={14 + t * 6} fill="#F4F6FA" />}
        {act === "night" && <ellipse cx={hh[0]} cy={hh[1] - 30} rx={28} ry={6 + t * 4} fill="#F4F6FA" />}
        {night > 0 && <rect x={-4000} y={-4000} width={10000} height={10000} fill={`rgba(4,8,26,${night * 0.72})`} />}
        {night > 0.3 && new Array(80).fill(0).map((_, i) => <circle key={i} cx={-200 + rand(i) * 2400} cy={-1400 + rand(i + 3) * 1800} r={2 + rand(i + 5) * 3} fill="#FFFFFF" opacity={(night - 0.3) * (0.5 + 0.5 * Math.sin(T * 3 + i))} />)}
        <Particles t={T} n={act === "night" ? 120 : 50} x0={-1400} x1={3400} y0={-2000} y1={RIDGE_Y + 600} kind="snow" size={5} seed={3} o={0.8} wind={act === "night" ? 420 : 120} />
        {/* 👁 your own gloved hand, the radio crackling */}
        {act === "povradio" && (
          <g transform={`translate(${Math.sin(T * 31) * 6} ${Math.sin(T * 23) * 4})`}>
            <Glove from={[1500, 1700]} tip={[1010, 840]} w={170} />
            <Radio x={960} y={700} r={-8} led={Math.floor(T * 8) % 2 === 0} />
            {[0, 1, 2].map((k) => <path key={k} d={`M ${1060 + k * 34} ${520 - k * 24} q 22 20 0 44`} stroke="#F4F6FA" strokeWidth={7} fill="none" opacity={Math.max(0, Math.sin(T * 14 + k))} />)}
          </g>
        )}
      </W>
      <W depth={1.5} blur={10}><Particles t={T} n={12} x0={-800} x1={2800} y0={-1600} y1={2400} kind="snow" size={14} seed={9} o={0.5} wind={200} /></W>
    </>
  );
};

// ================================================================ HOME: the phone rings on the kitchen table
const Kitchen: React.FC<SetProps> = ({ t, abs }) => {
  const T = abs / 60;
  const ringing = t < 2.2;
  const jig = ringing ? Math.sin(T * 60) * 4 : 0;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "#3A2A2A" }} /></Fixed>
      <W>
        <rect x={-1000} y={-1100} width={3900} height={2000} fill="#7A5A48" />
        <rect x={1250} y={-80} width={380} height={460} fill="#FFE2A8" opacity={0.55} />
        <rect x={-1000} y={780} width={3900} height={1600} fill="#8A6A48" />
        <rect x={-1000} y={760} width={3900} height={30} fill="#A8865E" />
        <circle cx={960} cy={500} r={520} fill="rgba(255,214,150,0.2)" />
        {/* a cup, a note, and the phone */}
        <rect x={520} y={640} width={90} height={110} rx={12} fill="#E9EFF8" />
        <rect x={1300} y={700} width={160} height={70} fill="#F4EEDD" transform="rotate(-8 1380 735)" />
        <g transform={`translate(${960 + jig} 700) rotate(${jig})`}>
          <path d="M -150 60 L -120 -40 L 120 -40 L 150 60 Z" fill="#C0283A" />
          <path d="M -170 -60 Q 0 -140 170 -60 L 150 -30 Q 0 -100 -150 -30 Z" fill="#8A1A22" />
          <circle cx={0} cy={10} r={44} fill="#F4F6FA" /><circle cx={0} cy={10} r={14} fill="#8A1A22" />
        </g>
        {ringing && [0, 1, 2].map((k) => <path key={k} d={`M ${960 - 200 - k * 40} ${600 - k * 30} q -30 60 0 120 M ${960 + 200 + k * 40} ${600 - k * 30} q 30 60 0 120`} stroke="#FFE7A8" strokeWidth={6} fill="none" opacity={0.6 - k * 0.15} />)}
        <Particles t={T} n={20} x0={300} x1={1700} y0={-300} y1={780} kind="dust" size={4} seed={7} o={0.8} />
      </W>
    </>
  );
};

// ================================================================ THEIR VIEW: headlamps at sunrise, a shape on the ridge
const Climbers: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  const dawn = act === "dawn" || act === "spot";
  const lin: Partial<Pose> = fig("lincoln", abs, { x: 1180, y: 600, mode: "sit", curve: 0.3, lean: -4, look: act === "ots" ? 0.1 : 0.2, eyeOpen: 0.8, brow: 3, headTilt: act === "ots" ? -22 : -4, mouth: act === "ots" ? 0.3 : 0,
    hands: [[60, -100], [90, -96]], still: false });
  const sk = skeleton(lin);
  const sh = worldPoint(lin, sk.shoulder), hip = worldPoint(lin, sk.hip);
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #2A3468 0%, #E99A6A 55%, #FFD8A0 70%)" }} /></Fixed>
      <W depth={0.3}>
        <circle cx={1500} cy={520} r={70} fill="#FFE7B8" style={{ filter: "drop-shadow(0 0 60px rgba(255,220,160,0.9))" }} opacity={dawn ? ease(t, 0, 2, 0.4, 1) : 1} />
        <path d={path([[-1600, 700], [-200, 520], [600, 640], [1600, 500], [3400, 700], [3400, 2600], [-1600, 2600]])} fill="#8A86A8" />
      </W>
      <W>
        {/* the ridge he sits on */}
        <path d={path([[-1600, 900], [600, 620], [1180, 600], [1700, 640], [3400, 900], [3400, 3000], [-1600, 3000]])} fill="#E9EEF6" />
        <path d={path([[1180, 600], [1700, 640], [3400, 900], [3400, 3000], [1500, 3000]])} fill="#C9D3E6" />
        <g style={act === "spot" && t < 1.3 ? { filter: "brightness(0.15)" } : undefined}>
          {/* his suit, open to the wind */}
          <path d={`M ${sh[0] - 50} ${sh[1]} L ${hip[0] - 60} ${hip[1] + 20} L ${hip[0] - 20} ${hip[1] + 20} L ${sh[0] - 14} ${sh[1] + 10} Z M ${sh[0] + 50} ${sh[1]} L ${hip[0] + 60} ${hip[1] + 20} L ${hip[0] + 20} ${hip[1] + 20} L ${sh[0] + 14} ${sh[1] + 10} Z`} fill="#C0283A" />
          <path d={`M ${hip[0] - 70} ${hip[1]} L ${hip[0] + 120} ${hip[1] + 10} L ${hip[0] + 130} ${hip[1] + 40} L ${hip[0] - 70} ${hip[1] + 40} Z`} fill="#C0283A" />
          <Figure pose={lin} />
        </g>
        {/* the four climbers with headlamps, climbing at dawn; one stops and points */}
        {dawn && [0, 1, 2, 3].map((k) => {
          const p = fig(k === 3 ? "guide" : k === 1 ? "climber" : k === 0 ? "ski1" : "ski2", abs + k * 25, { x: 360 + k * 150, y: 1000 + k * 40, scale: 0.8, curve: 0.3, lean: 14,
            stride: act === "spot" && k === 0 ? 0 : 16, phase: abs / 8 + k, facing: 1, seed: 110 + k,
            hands: act === "spot" && k === 0 && t > 0.6 ? [[150, -300], [40, -170]] : undefined, headlamp: 1 });
          return <Figure key={k} pose={p} />;
        })}
        {/* over the shoulder: two of them, from behind, standing over him */}
        {act === "ots" && [[760, 0], [1560, 1]].map(([x, k]) => <ellipse key={k} cx={x} cy={360} rx={200} ry={420} fill="#2A2E48" opacity={0.92} />)}
        {act === "ots" && [[760, 0], [1560, 1]].map(([x, k]) => <circle key={`h${k}`} cx={x} cy={-60} r={120} fill="#2A2E48" opacity={0.95} />)}
        <Particles t={T} n={40} x0={-400} x1={2400} y0={-600} y1={1400} kind="snow" size={4} seed={8} o={0.6} wind={60} />
      </W>
    </>
  );
};

// ================================================================ DOWN: they turn from the summit; your bandaged hands; sunrise
const Down: React.FC<SetProps> = ({ act, t, abs }) => {
  const T = abs / 60;
  if (act === "hands") {
    return (
      <>
        <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #E9C8A0 0%, #F4EEDD 100%)" }} /></Fixed>
        <W>
          <Glove from={[300, 1900]} tip={[800, 700 + Math.sin(T * 1.5) * 10]} w={170} bare bandage />
          <Glove from={[1620, 1900]} tip={[1120, 720 + Math.sin(T * 1.5 + 1) * 10]} w={170} bare bandage />
        </W>
      </>
    );
  }
  const wide = act === "wide";
  const carry = act === "carry";
  const team = [0, 1, 2].map((k) => fig(k === 1 ? "climber" : k === 0 ? "ski1" : "ski2", abs + k * 30, { x: (carry ? 760 : 700) + k * 220 + (carry ? t * 40 : 0), y: 820, curve: 0.3, lean: 12,
    facing: carry ? 1 : -1, stride: carry ? 22 : 0, phase: abs / 8 + k, expr: act === "turn" && t > 0.5 ? "grimace" : undefined, look: 0.6, seed: 95 + k,
    hands: carry && k !== 1 ? [[80, -200], [110, -190]] : undefined }));
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #4A6AB8 0%, #FFC89A 60%, #FFE7C0 75%)" }} /></Fixed>
      <W depth={0.3}>
        <circle cx={1300} cy={560} r={90} fill="#FFF2C8" style={{ filter: "drop-shadow(0 0 80px rgba(255,230,170,1))" }} />
        <path d={path([[-1600, 760], [-200, 560], [700, 680], [1700, 520], [3400, 720], [3400, 2600], [-1600, 2600]])} fill="#9A9AC0" />
      </W>
      <W>
        {/* the summit behind them, the ridge down */}
        <path d={path([[-1600, 1100], [300, 820], [700, 820], [1100, -100], [1500, 820], [3400, 1100], [3400, 3000], [-1600, 3000]])} fill="#F2F5FA" />
        <path d={path([[1100, -100], [1500, 820], [3400, 1100], [3400, 3000], [1300, 3000]])} fill="#D6DEEC" />
        {!wide && team.map((p, i) => <Figure key={i} pose={p} />)}
        {carry && <Figure pose={fig("lincoln", abs, { x: 1000 + t * 40, y: 800, curve: 0.3, lean: 20, expr: "pain", eyeOpen: 0.6, look: 0.6, stride: 10, phase: abs / 8 })} />}
        {wide && [0, 1, 2, 3].map((k) => <Figure key={k} pose={fig("climber", abs + k * 20, { x: 820 + k * 60, y: 900, scale: 0.35, stride: 14, phase: abs / 8 + k, seed: 100 + k })} />)}
        <Particles t={T} n={30} x0={-400} x1={2400} y0={-800} y1={1400} kind="dust" size={4} seed={9} o={0.7} />
      </W>
    </>
  );
};

// ================================================================ HIS NAME (the only time he is shown up close)
const Portrait: React.FC<SetProps> = ({ abs }) => {
  const T = abs / 60;
  return (
    <>
      <Fixed><AbsoluteFill style={{ background: "linear-gradient(180deg, #5A4A6A 0%, #E9B88A 100%)" }} /></Fixed>
      <W depth={0.4}><path d={path([[-1600, 760], [400, 520], [1000, 300], [1600, 560], [3400, 760], [3400, 2600], [-1600, 2600]])} fill="#C9C0D8" /></W>
      <W>
        <circle cx={960} cy={560} r={420} fill="rgba(255,224,170,0.25)" />
        <Figure pose={fig("lincoln", abs, { x: 960, y: 840, curve: 0.4, expr: "joy", mouth: 0.6, look: 0.4, hands: [[50, -150], [80, -140]] })} />
        <Particles t={T} n={30} x0={300} x1={1700} y0={-400} y1={840} kind="dust" size={5} seed={10} o={0.8} />
      </W>
    </>
  );
};

export const SETS: Record<SetId, React.FC<SetProps>> = { pov: Pov, ridge: Ridge, kitchen: Kitchen, climbers: Climbers, down: Down, portrait: Portrait };
void snap;
