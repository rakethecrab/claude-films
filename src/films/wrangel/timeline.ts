// ALONE ON WRANGEL ISLAND (full-screen v4): Ada Blackjack, 1923. Script by the user (second person, "you"); a LOOP:
// "But first..." cuts straight back to the opening frame ("...the other 4 are gone"). One Spec per narrated sentence.
// Her name appears ONCE, at the end.
import words from "../../../voice/wrangel/words.json";
import { BaseSpec, buildTimeline, C, roll, SoundEvent } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "island" | "tent" | "ice" | "close" | "home";
export type Spec = BaseSpec & { set: SetId };

const OPEN = { set: "island" as const, act: "tracks", grade: "cold", cam: C(960, 560, 1.0), to: C(1000, 560, 1.1) };
export const SPECS: Spec[] = [
  // 0-2 COLD OPEN: four sets of footprints fading, one small figure, a bear on the ridge
  { say: "The other", ...OPEN, pop: "4 GONE", popColor: "red", popY: 440, popSize: 150 },
  { say: "You're alone", set: "island", act: "ridge", grade: "cold", cam: C(1000, 560, 1.3), to: C(1200, 520, 1.6), moveSecs: 2.4 },
  { say: "How do you", set: "island", act: "face", grade: "cold", cam: C(900, 660, 3.0), to: C(900, 660, 3.3) },
  // 3-5 THE TENT: Knight dies of scurvy; the wall of boxes
  { say: "The last man", set: "tent", act: "bag", grade: "night", cam: C(960, 640, 1.6), to: C(960, 660, 1.9), pop: "WRANGEL 1923", popColor: "white", popY: 440, popSize: 110 },
  { say: "You can't", set: "tent", act: "cry", grade: "night", cam: C(760, 600, 3.0), to: C(760, 600, 3.2) },
  { say: "So you build", set: "tent", act: "boxes", grade: "night", cam: C(1000, 680, 1.9), to: C(1000, 680, 2.1) },
  // 6-7 FLASHBACK (cold): three men walk out across the sea ice
  { say: "Months ago", set: "ice", act: "walk", grade: "cold", cam: C(960, 560, 1.2), to: C(1100, 520, 1.6), moveSecs: 3.0 },
  { say: "They never", set: "ice", act: "gone", grade: "cold", cam: C(1300, 560, 1.4), to: C(1300, 560, 1.5) },
  // 8-9 a seamstress who has never hunted
  { say: "You were hired", set: "close", act: "needle", grade: "warm", cam: C(960, 600, 2.0), to: C(960, 600, 2.2) },
  { say: "You've never", set: "close", act: "rifle", grade: "cold", cam: C(960, 600, 1.8), to: C(960, 600, 2.0) },
  // 10-13 she learns: aiming, a miss then a hit, a fox in a snare, birds
  { say: "So you learn", set: "island", act: "aim", grade: "cold", cam: C(900, 650, 2.6), to: C(900, 650, 2.8) },
  { say: "You teach", set: "island", act: "shoot", grade: "cold", cam: C(1100, 600, 1.4), to: C(1100, 600, 1.5) },
  { say: "You set traps", set: "island", act: "trap", grade: "cold", cam: C(1350, 760, 2.6), to: C(1350, 760, 2.8) },
  { say: "You shoot birds", set: "island", act: "birds", grade: "cold", cam: C(960, 300, 1.2), to: C(960, 280, 1.3) },
  // 14 THE BEAR (hold your breath)
  { say: "A polar bear", set: "island", act: "bear", grade: "night", cam: C(820, 600, 1.5), to: C(820, 600, 1.8), pop: "BEAR", popColor: "red", popY: 440, popSize: 150 },
  // 15-16 the platform on the stores; the diary
  { say: "You build a platform", set: "island", act: "platform", grade: "cold", cam: C(1250, 560, 1.7), to: C(1250, 300, 1.4), moveAt: 1.2, moveSecs: 1.6 },
  { say: "You write", set: "close", act: "diary", grade: "warm", cam: C(960, 600, 2.0), to: C(960, 600, 2.2) },
  // 17-19 summer: the ice breaks up (time-lapse); then a ship
  { say: "Summer", set: "island", act: "melt", cam: C(960, 300, 0.8), to: C(960, 300, 0.9) },
  { say: "The ice", set: "island", act: "melt", cam: C(1200, 420, 1.8), to: C(1200, 420, 2.0) },
  { say: "Then, a ship", set: "island", act: "ship", grade: "gold", cam: C(1300, 340, 1.1), to: C(1300, 340, 1.25) },
  // 20-22 her name (once), her son, home
  { say: "You're Ada", set: "home", act: "portrait", grade: "warm", cam: C(900, 600, 2.4), to: C(900, 600, 2.6) },
  { say: "You came here", set: "home", act: "son", grade: "warm", cam: C(1000, 620, 1.7), to: C(1000, 620, 1.9) },
  { say: "You go home", set: "home", act: "hug", grade: "gold", cam: C(1000, 600, 2.4), to: C(1000, 600, 2.6) },
  // 23 the LOOP: back to the opening frame
  { say: "But first", ...OPEN },
];

const tl = buildTimeline(words, SPECS, 0.25);
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`wrangel: ${tl.missing} shots still use a placeholder spec`);

const S = (t: string) => tl.shot(t).from;
// ---- HUD: alone since Knight died (23 June) until the Donaldson (19-20 August): ~57 days; the flashback is hidden
export const hud = (frame: number) => {
  if (frame < S("last") || frame >= S("loop")) return [{ label: "PEOPLE ON THE ISLAND", value: "1", hot: true }];
  if ((frame >= S("left") && frame < S("sew")) || frame >= S("name")) return [];
  const d = Math.floor(roll(frame, [[S("wall"), 0], [S("bear"), 5], [S("summer"), 40], [S("ship"), 57]]));
  return [{ label: "DAYS ALONE", value: String(d), hot: d > 0 }];
};
export const LABELS = [{ name: "ADA BLACKJACK", role: "Wrangel Island, 1921-1923", from: S("name"), to: tl.shot("name").to }];

export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["last", "left", "sew", "learn", "summer", "name"]) ev.push({ name: "swoosh", frame: S(t) - 8 });
  ev.push({ name: "knock", frame: S("wall") + 30 });
  ev.push({ name: "bone", frame: S("shoot") + 40 });
  ev.push({ name: "bone", frame: S("shoot") + 75 });
  ev.push({ name: "bigcrack", frame: S("ice") + 10 });
  ev.push({ name: "chime", frame: S("ship") + 20 });
  return ev.sort((a, b) => a.frame - b.frame);
};
