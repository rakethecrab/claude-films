// 40 DAYS (full-screen v4 + TRIAL RULES): Lesly, 13, the Colombian Amazon, May-June 2023. Script by the user. Third
// person, first person (👁) only for the two small hands grabbing yours; a change every 1-2 s; sound design first, music
// only when they are found. A LOOP: "And on day one," cuts back to the leaves snapping (the opening frame).
import words from "../../../voice/amazon/words.json";
import { BaseSpec, buildTimeline, C, roll, SoundEvent } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "jungle" | "sky" | "pov";
export type Spec = BaseSpec & { set: SetId };

// jungle world: floor at 840; Lesly pushes through leaves at x ~960; the plane's tail at x ~1700 behind them
const OPEN = { set: "jungle" as const, act: "push", grade: "warm", cam: C(960, 600, 1.6), to: C(980, 520, 3.0), moveAt: 1.4, moveSecs: 0.35, ease: "out" as const, rumble: { from: 0, amp: 4 } };
export const SPECS: Spec[] = [
  { say: "You're 13", ...OPEN, pop: "13", popColor: "amber", popY: 440, popSize: 170 },
  { say: "How do you", set: "sky", act: "pullup", grade: "warm", cam: C(960, 700, 1.4), to: C(960, 500, 0.35), moveSecs: 1.2, ease: "out" },
  { say: "Your brother", set: "pov", act: "hands", grade: "warm", cam: C(960, 900, 1.5), to: C(960, 520, 1.3), moveAt: 1.1, moveSecs: 0.8 },
  { say: "The plane", set: "jungle", act: "behind", grade: "cold", cam: C(1200, 560, 1.0), to: C(1250, 560, 1.1), pop: "COLOMBIA 2023", popColor: "white", popY: 440, popSize: 110 },
  { say: "You take the flour", set: "jungle", act: "flour", grade: "warm", cam: C(960, 720, 3.0), to: C(960, 720, 3.2) },
  { say: "A little", set: "jungle", act: "portions", grade: "warm", cam: C(960, 790, 3.2), to: C(960, 790, 3.4) },
  { say: "Your family", set: "jungle", act: "fruit", grade: "warm", cam: C(960, 420, 2.0), to: C(960, 420, 2.2),
    insert: { at: 1.1, act: "eat", cam: C(1000, 620, 1.9), to: C(1000, 620, 2.1) } },
  { say: "Helicopters", set: "sky", act: "heli", grade: "cold", cam: C(960, 400, 1.1), to: C(960, 400, 1.2), rumble: { from: 0, amp: 7 } },
  { say: "From the sky", set: "jungle", act: "freeze", grade: "warm", cam: C(1000, 600, 1.5), to: C(1000, 600, 1.6), pop: "STAY WHERE YOU ARE", popColor: "amber", popY: 440, popSize: 90,
    insert: { at: 1.5, act: "listen", cam: C(960, 500, 3.6), to: C(960, 500, 3.9) } },
  { say: "Day 40", set: "jungle", act: "wait", grade: "night", cam: C(960, 600, 1.8), to: C(960, 600, 2.0), pop: "DAY 40", popColor: "amber", popY: 440, popSize: 160 },
  { say: "Searchers", set: "jungle", act: "found", grade: "warm", cam: C(1250, 520, 2.6), to: C(1250, 520, 2.9) },
  { say: "All four", set: "jungle", act: "alive", grade: "gold", cam: C(1050, 560, 1.0), to: C(1050, 560, 1.15) },
  { say: "You're Lesly", set: "jungle", act: "name", grade: "gold", cam: C(960, 560, 2.4), to: C(960, 560, 2.6) },
  { say: "And on day one", ...OPEN },
];

const tl = buildTimeline(words, SPECS, 0.25);
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`amazon: ${tl.missing} shots still use a placeholder spec`);

const S = (t: string) => tl.shot(t).from;
export const hud = (frame: number) => {
  if (frame >= S("alive") && frame < S("loop")) return [];
  if (frame < S("hands") || frame >= S("loop")) return [{ label: "DAYS LOST", value: "1", hot: true }];
  const d = Math.floor(roll(frame, [[S("hands"), 1], [S("flour"), 3], [S("fruit"), 12], [S("heli"), 25], [S("day40"), 40]]));
  return [{ label: "DAYS LOST", value: String(d), hot: true }];
};
export const LABELS = [{ name: "LESLY", role: "13, the eldest of four", from: S("name"), to: tl.shot("name").to }];

export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  ev.push({ name: "rustle", frame: 0, dur: 2.6 });
  ev.push({ name: "heartbeat", frame: S("ask") + 40, dur: 1.6 });
  ev.push({ name: "steps", frame: S("hands"), dur: 1.8 });
  ev.push({ name: "creak", frame: S("plane") + 10 });
  ev.push({ name: "pour", frame: S("flour") + 20, dur: 1.0 });
  ev.push({ name: "rotor", frame: S("heli"), dur: (S("day40") - S("heli")) / 60 });
  ev.push({ name: "murmur", frame: S("voice") + 30, dur: 2.0 });
  ev.push({ name: "rustle", frame: S("searchers") + 20, dur: 1.2 });
  ev.push({ name: "rustle", frame: S("loop"), dur: 1.4 });
  return ev.sort((a, b) => a.frame - b.frame);
};
