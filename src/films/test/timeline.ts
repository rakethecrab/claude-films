// Single source of truth for the test film's timing.
// The picture (TestFilm.tsx) AND the sound (scripts/export-timeline.mjs -> audio/) both read this file,
// so any timing change here moves picture and sound together. Re-run `npm run sound -- test` after edits.
import { Easing, interpolate } from "remotion";
import { LETTER_GAP, titleTimes } from "../../shared/titleTimes";

export const FPS = 30;
export const DURATION = 300;

export const CLOSEUP_START = 80;
export const CLOSEUP_END = 98;
export const LIGHT_ON = 84;
export const LABEL_POP = 108;
export const RUN_START = 125;
export const HIT = 185;
export const STAND_UP = 205;
export const TITLE_START = 222;
export const TITLE_WORD = "SNOW";
export const SNOWMOBILE_START_X = 2150;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---- Pip's position: constant walk, smooth deceleration, then a short run-up ----
const WALK_V = 13.5;
const WALK_CONST = 56;
const WALK_DECEL = 20;
const walkX = (f: number) => {
  if (f <= WALK_CONST) return -150 + WALK_V * f;
  const t = Math.min(f - WALK_CONST, WALK_DECEL);
  return -150 + WALK_V * WALK_CONST + WALK_V * t - (WALK_V * t * t) / (2 * WALK_DECEL);
};
export const STOP_X = walkX(1000);
export const RUN_X = 800;

export const pipX = (f: number) => {
  if (f < RUN_START) return walkX(f);
  if (f < HIT) {
    return interpolate(f, [RUN_START, RUN_START + 15], [STOP_X, RUN_X], { ...clamp, easing: Easing.inOut(Easing.quad) });
  }
  // knocked back by the hit
  return interpolate(f, [HIT, HIT + 10], [RUN_X, RUN_X - 150], { ...clamp, easing: Easing.out(Easing.cubic) });
};

/** How far the world has scrolled left (px) while Pip runs. */
export const worldScroll = (f: number) =>
  interpolate(f, [RUN_START, HIT], [0, SNOWMOBILE_START_X - (RUN_X + 40)], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
export const snowmobileX = (f: number) => SNOWMOBILE_START_X - worldScroll(f);

export const lightOn = (f: number) =>
  interpolate(f, [LIGHT_ON, LIGHT_ON + 1, LIGHT_ON + 2, LIGHT_ON + 3, LIGHT_ON + 5], [0, 0.8, 0.2, 1, 1], clamp);

// ---- Planted feet: the leg cycle advances exactly as fast as the ground moves under him ----
const groundSpeed = (f: number) =>
  f >= HIT ? 0 : Math.abs(pipX(f + 0.5) - pipX(f - 0.5)) + (worldScroll(f + 0.5) - worldScroll(f - 0.5));
/** Half a stride (px). Leg phase speed = ground speed / this, so feet never skate. */
export const strideAt = (f: number) => (f < RUN_START ? 44 : 64);
export const movingAt = (f: number) => Math.min(1, groundSpeed(f) / 3);

export const PHASE: number[] = [];
for (let f = 0, acc = 0; f <= DURATION; f++) {
  PHASE.push(acc);
  acc += groundSpeed(f) / strideAt(f);
}

export type Step = { frame: number; x: number; run: boolean };
export const STEPS: Step[] = [];
for (let f = 1; f < HIT; f++) {
  const k0 = Math.floor((PHASE[f - 1] - Math.PI / 2) / Math.PI);
  const k1 = Math.floor((PHASE[f] - Math.PI / 2) / Math.PI);
  if (k1 > k0 && movingAt(f) > 0.3) STEPS.push({ frame: f, x: pipX(f), run: f >= RUN_START });
}

// ---- Blinks: irregular gaps of 0.5-2.3 s, 4-frame half/shut/shut/half, plus one on each expression change ----
const rnd = (s: number) => {
  const x = Math.sin(s * 91.345 + 7.13) * 43758.5453;
  return x - Math.floor(x);
};
export const BLINKS: number[] = [];
for (let f = 18, i = 0; f < TITLE_START; i++) {
  BLINKS.push(f);
  f += 15 + Math.floor(rnd(i) * 54);
}
BLINKS.push(RUN_START - 2, STAND_UP + 13);
const BLINK_SHAPE = [0.5, 0.1, 0.1, 0.5];
export const eyeOpenAt = (f: number) => {
  for (const b of BLINKS) if (f >= b && f < b + 4) return BLINK_SHAPE[f - b];
  return 1;
};

// ---- Camera: every hold creeps in, impacts kick (flip sign every frame, decay over 7 frames) ----
export const kickAt = (f: number) => {
  const t = f - HIT;
  if (t < 0 || t >= 7) return { x: 0, y: 0, roll: 0 };
  const s = (t % 2 === 0 ? 1 : -1) * (1 - t / 7);
  return { x: s * 18, y: -s * 8, roll: s * 0.6 };
};

// ---- Sound events (exported to audio/ by scripts/export-timeline.mjs) ----
export type SoundEvent = { name: string; frame: number; x?: number; vel?: number; dur?: number };
export const TITLE = titleTimes(TITLE_WORD, DURATION - TITLE_START);
export const soundEvents = (): SoundEvent[] => [
  ...STEPS.map((s) => ({ name: s.run ? "step_run" : "step", frame: s.frame, x: s.x })),
  { name: "pop", frame: 3, x: 200 },
  { name: "click", frame: LIGHT_ON, x: 960 },
  { name: "hum", frame: LIGHT_ON, dur: HIT + 40 - LIGHT_ON, x: 1500 },
  { name: "hop", frame: 100, x: STOP_X },
  { name: "pop", frame: LABEL_POP, x: 300 },
  { name: "whoosh", frame: RUN_START - 4, x: RUN_X },
  { name: "hit", frame: HIT, x: RUN_X + 40 },
  { name: "flop", frame: HIT + 10, x: RUN_X - 330 },
  { name: "stars", frame: HIT + 6, x: RUN_X - 150 },
  { name: "boing", frame: STAND_UP, x: RUN_X - 150 },
  { name: "pop", frame: STAND_UP + 1, x: 300 },
  ...TITLE_WORD.split("").map((_, i) => ({ name: "type", frame: TITLE_START + TITLE.typeStart + i * LETTER_GAP, x: 960 })),
  { name: "chime", frame: TITLE_START + TITLE.accentAt, x: 960 },
];
