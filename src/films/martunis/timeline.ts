// 21 DAYS (full-screen v4 + TRIAL RULES): Martunis, Aceh, 26 December 2004. Script by the user (19 days -> 21 days and
// the noodles line cut: sources). A small boy in a red-and-green Portugal shirt in every shot. Shot captions (pops) above
// or below him, no word captions. A LOOP: "And on the day the sea came," cuts back to the swamp close-up.
import words from "../../../voice/martunis/words.json";
import { BaseSpec, buildTimeline, C, roll, SoundEvent } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "swamp" | "street" | "wave" | "stadium";
export type Spec = BaseSpec & { set: SetId };

const CAP = { popColor: "white" as const, popX: 120 };
// swamp world: water surface at y 760; the boy (scale 0.72) wades at x 960, his head at ~y 560
const OPEN = { set: "swamp" as const, act: "wade", grade: "cold", cam: C(975, 700, 6.4), to: C(985, 700, 6.8) };
export const SPECS: Spec[] = [
  { say: "You're 7", ...OPEN, ...CAP, pop: "AGE 7. ALONE.", popY: 300, popSize: 84 },
  { say: "How do you", set: "swamp", act: "wide", grade: "cold", cam: C(975, 700, 6.4), to: C(960, 500, 0.45), moveSecs: 0.9, ease: "out", ...CAP, pop: "HOW DO YOU SURVIVE?", popY: 1400, popSize: 70 },
  { say: "You're wearing", set: "street", act: "play", grade: "gold", cam: C(960, 620, 1.8), to: C(980, 620, 2.0), ...CAP, pop: "YOUR FAVOURITE SHIRT.", popY: 300, popSize: 68 },
  { say: "Then the sea", set: "street", act: "sea", grade: "cold", cam: C(960, 520, 1.3), to: C(960, 420, 1.1), rumble: { from: 0.6, amp: 7 }, ...CAP, pop: "THEN THE SEA.", popColor: "red", popY: 300, popSize: 80 },
  { say: "A wave", set: "wave", act: "swept", grade: "cold", cam: C(900, 700, 1.6), to: C(1300, 700, 1.6), rumble: { from: 0, amp: 4 }, ...CAP, pop: "FAR FROM HOME.", popY: 300, popSize: 80 },
  { say: "Day after", set: "swamp", act: "days", grade: "cold", cam: C(960, 600, 1.6), to: C(960, 600, 1.9), ...CAP, pop: "NO ONE COMES.", popY: 300, popSize: 80 },
  { say: "Day 21", set: "swamp", act: "lookup", grade: "warm", cam: C(960, 640, 2.4), to: C(960, 640, 2.6), ...CAP, pop: "DAY 21.", popColor: "amber", popY: 300, popSize: 110 },
  { say: "Someone spots", set: "swamp", act: "spot", grade: "warm", cam: C(1350, 560, 1.6), to: C(1350, 560, 1.8),
    insert: { at: 1.1, act: "lookup", cam: C(960, 600, 3.4), to: C(960, 600, 3.7) } },
  { say: "Your dad", set: "swamp", act: "dad", grade: "warm", cam: C(1100, 560, 1.3), to: C(1050, 560, 1.5), ...CAP, pop: "YOUR DAD IS ALIVE.", popColor: "amber", popY: 300, popSize: 74 },
  { say: "He comes", set: "swamp", act: "hug", grade: "gold", cam: C(1000, 600, 2.6), to: C(1000, 600, 2.9) },
  { say: "Months later", set: "stadium", act: "meet", grade: "gold", cam: C(980, 600, 1.7), to: C(980, 620, 2.1), ...CAP, pop: "MONTHS LATER…", popY: 300, popSize: 80 },
  { say: "You're Martunis", set: "stadium", act: "smile", grade: "gold", cam: C(900, 620, 3.6), to: C(900, 620, 3.8), ...CAP, pop: "MARTUNIS · 2004", popColor: "amber", popY: 300, popSize: 80 },
  { say: "And on the day", ...OPEN },
];

const tl = buildTimeline(words, SPECS, 0.25);
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`martunis: ${tl.missing} shots still use a placeholder spec`);

const S = (t: string) => tl.shot(t).from;
export const hud = (frame: number) => {
  if (frame < S("shirt") || frame >= S("dad")) return [];
  const d = Math.floor(roll(frame, [[S("shirt"), 1], [S("nocome"), 1], [S("day21"), 20], [S("day21") + 1, 21]]));
  return [{ label: "", value: `DAY ${d}`, hot: d > 1 }];
};
export const LABELS: { name: string; role: string; from: number; to: number }[] = [];

export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  ev.push({ name: "wade", frame: 0, dur: 2.8 });
  ev.push({ name: "heartbeat", frame: S("ask") + 20, dur: 1.4 });
  ev.push({ name: "thump", frame: S("shirt") + 20 });              // the ball
  ev.push({ name: "blast", frame: S("sea") + 50 });                // the roar of the sea
  ev.push({ name: "bigsplash", frame: S("wave") });
  ev.push({ name: "steps", frame: S("spot"), dur: 0.8 });
  ev.push({ name: "wade", frame: S("dad"), dur: 1.4 });
  ev.push({ name: "wade", frame: S("loop"), dur: 1.6 });
  return ev.sort((a, b) => a.frame - b.frame);
};
