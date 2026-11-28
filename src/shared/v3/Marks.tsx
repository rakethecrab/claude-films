import React, { useId } from "react";
import { Easing, interpolate } from "remotion";
import { CamLayer } from "../Camera";
import { Layer } from "../v2/Set";
import { PopColor, ShotMark } from "./timeline";

// Hand-drawn style annotations (our own take on the explainer look): a glowing DASHED CIRCLE that rings an object
// and slowly turns, and a DASHED CURVED ARROW that draws itself from A to B. World coordinates: they live in the
// set and move with the camera. They appear at `at` seconds into the shot (default 0.35 s).
const HEX: Record<PopColor, string> = { amber: "#FFB23F", red: "#FF5B4F", white: "#FFFFFF" };
const RGB: Record<PopColor, string> = { amber: "255,178,63", red: "255,91,79", white: "235,240,255" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Circle: React.FC<{ m: Extract<ShotMark, { type: "circle" }>; t: number }> = ({ m, t }) => {
  const c = m.color ?? "amber";
  const at = m.at ?? 0.35;
  const u = interpolate(t, [at, at + 0.3], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  if (u <= 0) return null;
  const draw = interpolate(t, [at, at + 0.35], [0, 1], clamp);
  const C = 2 * Math.PI * m.r;
  return (
    <g transform={`translate(${m.x} ${m.y}) rotate(${-90 + t * 40}) scale(${0.7 + 0.3 * u})`} opacity={Math.min(1, u * 1.4)}>
      <circle r={m.r} fill="none" stroke={`rgba(${RGB[c]},0.35)`} strokeWidth={22} strokeDasharray={`${C * draw} ${C}`} style={{ filter: "blur(6px)" }} />
      <circle r={m.r} fill="none" stroke={HEX[c]} strokeWidth={8} strokeLinecap="round" strokeDasharray="26 18" strokeDashoffset={-t * 30} opacity={Math.min(1, 0.4 + draw)} />
    </g>
  );
};

const Arrow: React.FC<{ m: Extract<ShotMark, { type: "arrow" }>; t: number }> = ({ m, t }) => {
  const id = useId().replace(/:/g, "");
  const c = m.color ?? "red";
  const at = m.at ?? 0.35;
  const draw = interpolate(t, [at, at + 0.45], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  if (draw <= 0) return null;
  const [x0, y0] = m.from;
  const [x1, y1] = m.to;
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const bend = m.bend ?? 0.25;
  const cx = (x0 + x1) / 2 - (dy / len) * len * bend;
  const cy = (y0 + y1) / 2 + (dx / len) * len * bend;
  const d = `M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`;
  // arrowhead along the end tangent
  const tx = x1 - cx, ty = y1 - cy;
  const tl = Math.hypot(tx, ty) || 1;
  const ux = tx / tl, uy = ty / tl;
  const head = 34;
  const p1 = `${x1 - ux * head - uy * head * 0.6},${y1 - uy * head + ux * head * 0.6}`;
  const p2 = `${x1 - ux * head + uy * head * 0.6},${y1 - uy * head - ux * head * 0.6}`;
  return (
    <g>
      <defs>
        <mask id={id}>
          <path d={d} stroke="#fff" strokeWidth={40} fill="none" pathLength={1} strokeDasharray={`${draw} 1`} />
        </mask>
      </defs>
      <path d={d} stroke={`rgba(${RGB[c]},0.35)`} strokeWidth={22} fill="none" mask={`url(#${id})`} style={{ filter: "blur(6px)" }} />
      <path d={d} stroke={HEX[c]} strokeWidth={8} strokeLinecap="round" strokeDasharray="24 16" fill="none" mask={`url(#${id})`} />
      {draw > 0.95 && <polygon points={`${x1},${y1} ${p1} ${p2}`} fill={HEX[c]} />}
    </g>
  );
};

export const Marks: React.FC<{ marks: ShotMark[]; t: number }> = ({ marks, t }) => (
  <CamLayer depth={1}>
    <Layer>
      {marks.map((m, i) => (m.type === "circle" ? <Circle key={i} m={m} t={t} /> : <Arrow key={i} m={m} t={t} />))}
    </Layer>
  </CamLayer>
);
