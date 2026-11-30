// LOST IN THE SAHARA (full-screen v4): Mauro Prosperi, 1994. Script by the user (second person, "you"); a LOOP:
// the last line ("But the first time, you spent...") cuts straight back to the opening frame, so the replay reads
// "...you spent 9 days lost in the Sahara". One Spec per narrated sentence. His name appears ONCE, at the end.
import words from "../../../voice/sahara/words.json";
import { BaseSpec, buildTimeline, C, f, roll, SoundEvent } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "dunes" | "race" | "shrine" | "oasis" | "camp" | "map";
export type Spec = BaseSpec & { set: SetId };

const OPEN = { set: "dunes" as const, act: "open", grade: "warm", cam: C(960, 760, 3.0), to: C(960, 760, 3.2) };
export const SPECS: Spec[] = [
  // 0-2 COLD OPEN: cracked lips, the bottle, endless dunes (day 9); the same frame closes the loop
  { say: "9 days", ...OPEN, pop: "DAY 9", popColor: "red", popY: 440, popSize: 160 },
  { say: "Nobody", set: "dunes", act: "wide", grade: "warm", cam: C(960, 560, 1.2), to: C(960, 500, 0.6), moveSecs: 1.3 },
  { say: "How do you", set: "dunes", act: "open", grade: "warm", cam: C(960, 740, 3.6), to: C(960, 740, 3.9) },
  // 3-4 THE RACE and the sandstorm
  { say: "The sandstorm", set: "race", act: "race", grade: "warm", cam: C(960, 600, 1.6), to: C(1000, 600, 1.4), pop: "SAHARA 1994", popColor: "white", popY: 440, popSize: 120 },
  { say: "You can't", set: "race", act: "storm", grade: "red", cam: C(960, 520, 2.8), to: C(960, 520, 3.0), rumble: { from: 0, amp: 5 } },
  // 5-6 it settles: the markers are gone, so is everyone
  { say: "When it stops", set: "dunes", act: "settle", grade: "warm", cam: C(960, 560, 1.4), to: C(960, 560, 1.6), pop: "GONE", popColor: "red", popY: 440, popSize: 150 },
  { say: "So is", set: "dunes", act: "alone", grade: "warm", cam: C(700, 600, 1.0), to: C(1300, 600, 1.0) },
  // 7-8 the water, the bottle (then a quick cut away to the horizon)
  { say: "Your water", set: "dunes", act: "bottle", grade: "warm", cam: C(1000, 520, 3.2), to: C(1000, 520, 3.4) },
  { say: "You pee", set: "dunes", act: "away", grade: "warm", cam: C(960, 300, 1.0), to: C(960, 280, 1.1) },
  // 9-13 THE SHRINE: shade, the bats, the dark meal (silhouette)
  { say: "You find", set: "shrine", act: "out", grade: "warm", cam: C(1000, 560, 1.3), to: C(980, 560, 1.6) },
  { say: "Shade", set: "shrine", act: "out", merge: true, cam: C(980, 560, 1.6) },
  { say: "And bats", set: "shrine", act: "bats", grade: "night", cam: C(960, 300, 1.8), to: C(960, 260, 2.1) },
  { say: "You eat", set: "shrine", act: "eat", grade: "night", cam: C(960, 600, 2.2), to: C(960, 600, 2.4) },
  { say: "You drink", set: "shrine", act: "eat", grade: "red", cam: C(980, 520, 3.4), to: C(980, 520, 3.6) },
  // 14-15 the search plane that doesn't see him
  { say: "A search plane", set: "dunes", act: "plane", grade: "warm", cam: C(1000, 400, 1.2), to: C(1000, 400, 1.3) },
  { say: "It doesn't", set: "dunes", act: "nosee", grade: "red", cam: C(960, 560, 2.6), to: C(960, 560, 2.8) },
  // 16-17 walking at dawn and dusk (time-lapse), hiding at noon
  { say: "You walk", set: "dunes", act: "lapse", cam: C(800, 600, 1.4), to: C(1200, 600, 1.4) },
  { say: "At noon", set: "dunes", act: "noon", grade: "red", cam: C(1000, 560, 1.8), to: C(1000, 580, 2.1) },
  // 18-19 the puddle at the dry oasis
  { say: "Then, a puddle", set: "oasis", act: "puddle", grade: "warm", cam: C(960, 600, 1.2), to: C(960, 620, 1.5) },
  { say: "You drink slowly", set: "oasis", act: "drink", grade: "warm", cam: C(980, 720, 3.0), to: C(980, 720, 3.2) },
  // 20-23 goats, a child, the nomads' camp, milk
  { say: "Then, goats", set: "camp", act: "goats", grade: "gold", cam: C(1200, 560, 1.6), to: C(1150, 560, 1.7) },
  { say: "A child", set: "camp", act: "child", grade: "gold", cam: C(1350, 640, 3.0), to: C(1350, 640, 3.2) },
  { say: "A camp", set: "camp", act: "camp", grade: "gold", cam: C(960, 520, 1.0), to: C(960, 520, 1.1) },
  { say: "They give", set: "camp", act: "milk", grade: "gold", cam: C(1000, 560, 2.4), to: C(1000, 560, 2.6) },
  // 24-25 PAYOFF: the map, the dotted line wanders over the border
  { say: "You're not", set: "map", act: "map", cam: C(960, 400, 0.75), to: C(960, 400, 0.8) },
  { say: "You've walked", set: "map", act: "algeria", cam: C(960, 400, 0.8), to: C(1060, 380, 1.0), pop: "~290 KM", popColor: "amber", popY: 440, popSize: 140 },
  // 26-28 his name (once), the race again, and the LOOP back to the opening frame
  { say: "You're Mauro", set: "race", act: "finish", grade: "gold", cam: C(960, 560, 2.4), to: C(960, 560, 2.6) },
  { say: "Years later", set: "race", act: "again", grade: "gold", cam: C(900, 600, 1.4), to: C(1100, 600, 1.4) },
  { say: "But the first", ...OPEN, cam: C(960, 760, 2.8), to: C(960, 760, 3.0) },
];

const tl = buildTimeline(words, SPECS, 0.25);
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`sahara: ${tl.missing} shots still use a placeholder spec`);

const S = (t: string) => tl.shot(t).from;
// ---- HUD: days lost (rolls); the opening and the loop shot show day 9 (they are the same frame)
const PTS: [number, number][] = [[S("stops"), 1], [S("water"), 3], [S("shrine"), 4], [S("plane"), 5], [S("walk"), 6], [S("puddle"), 8], [S("goats"), 9]];
export const hud = (frame: number) => {
  if (frame < S("storm") || frame >= S("loop")) return [{ label: "DAYS LOST", value: "9", hot: true }];
  if (frame < S("stops") || frame >= S("payoff")) return [];
  return [{ label: "DAYS LOST", value: String(Math.floor(roll(frame, PTS))), hot: frame >= S("water") }];
};
export const LABELS = [{ name: "MAURO PROSPERI", role: "Marathon des Sables, 1994", from: S("name"), to: tl.shot("name").to }];

export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["storm", "shrine", "puddle", "goats", "payoff", "name"]) ev.push({ name: "swoosh", frame: S(t) - 8 });
  ev.push({ name: "fallwhoosh", frame: S("storm") + f(0.6) });
  ev.push({ name: "plane", frame: S("plane"), dur: 2.6 });
  ev.push({ name: "pour", frame: S("water") + f(0.4), dur: 0.8 });
  ev.push({ name: "chime", frame: S("algeria") + f(0.9) });
  return ev.sort((a, b) => a.frame - b.frame);
};
