// ROPE (v2 style): the narration's word timings drive everything. One shot per sentence, the cut lands 4 frames
// before the first word; keyword pops and captions sit on the words; counters change on their sentence.
import words from "../../../voice/rope2/words.json";

export const FPS = 60;
export const f = (s: number) => Math.round(s * FPS);
export type SetId =
  | "summit" | "wall" | "ridge" | "leg" | "simon" | "slope" | "hands" | "cliff" | "edge" | "slash" | "fall" | "topdown"
  | "crevasse" | "slot" | "tunnel" | "exit" | "camp" | "glacier" | "bottle";
export type Cam = { x: number; y: number; z: number };
export type Spec = { set: SetId; act: string; cam: Cam; to?: Cam; moveSecs?: number; pop?: string; popColor?: "amber" | "red" | "white"; popSize?: number; popX?: number; cut?: boolean; hit?: number };

const C = (x: number, y: number, z: number): Cam => ({ x, y, z });
// one entry per narrated sentence (see voice/rope2/words.json)
export const SPECS: Spec[] = [
  { set: "cliff", act: "hook", cam: C(1010, 430, 1.5) },                                   // This rope is the only thing...
  { set: "summit", act: "cheer", cam: C(980, 600, 1.0) },                                  // Hold that thought.
  { set: "wall", act: "still", cam: C(960, 560, 1.0) },                                    // Peru.
  { set: "summit", act: "cheer", cam: C(1000, 560, 1.55), pop: "1985", popColor: "white", popSize: 240, popX: 130 },
  { set: "summit", act: "pipClose", cam: C(1105, 500, 3.0) },                              // You're twenty-five.
  { set: "summit", act: "simonClose", cam: C(905, 500, 3.0) },                             // Simon is twenty-one.
  { set: "summit", act: "cheer", cam: C(1000, 560, 1.6), pop: "NOBODY", popX: 130 },                  // ...nobody has ever done.
  { set: "wall", act: "still", cam: C(960, 600, 1.15) },                                   // The west face of Siula Grande.
  { set: "wall", act: "still", cam: C(1080, 250, 2.6), to: C(960, 560, 1.0), moveSecs: 0.9, pop: "21,000 FT", popColor: "white" },
  { set: "summit", act: "shrug", cam: C(1010, 560, 1.7) },                                 // Hard part's over, right?
  { set: "ridge", act: "walk", cam: C(940, 620, 1.05), pop: "WRONG.", popColor: "red", popX: 130 },
  { set: "ridge", act: "walk", cam: C(1050, 600, 1.7) },                                   // The hard part is getting down.
  { set: "ridge", act: "break", cam: C(1000, 680, 1.25), hit: 0.55 },                      // ...the ice snaps.
  { set: "ridge", act: "land", cam: C(1120, 820, 1.7), hit: 0.02 },                        // You land hard.
  { set: "leg", act: "still", cam: C(960, 560, 1.0), pop: "BROKEN", popColor: "red" },     // Your right leg breaks.
  { set: "ridge", act: "after", cam: C(1000, 700, 0.95) },                                 // ...a death sentence.
  { set: "simon", act: "think", cam: C(960, 540, 1.0) },                                   // Simon has every reason to leave.
  { set: "simon", act: "decide", cam: C(960, 520, 1.15), pop: "HE DOESN'T." },
  { set: "slope", act: "belay", cam: C(640, 560, 0.95) },                                   // He lowers you down the mountain.
  { set: "hands", act: "still", cam: C(960, 560, 1.0) },                                   // One rope length at a time.
  { set: "slope", act: "slide", cam: C(840, 640, 1.5) },                                   // Again.
  { set: "slope", act: "slide2", cam: C(1180, 860, 1.3) },                                 // And again.
  { set: "slope", act: "edge", cam: C(1380, 940, 1.3) },                                 // Then the slope just ends.
  { set: "cliff", act: "over", cam: C(1000, 450, 1.25), pop: "CLIFF", popColor: "red", hit: 0.42 },
  { set: "cliff", act: "hang", cam: C(960, 650, 0.85) },                                   // ...hanging in the dark.
  { set: "cliff", act: "struggle", cam: C(1010, 600, 2.1) },                               // You can't climb up.
  { set: "edge", act: "watch", cam: C(820, 560, 1.6) },                                    // And Simon can't see you.
  { set: "edge", act: "hold", cam: C(780, 540, 1.9), pop: "1 HOUR", popColor: "white" },
  { set: "edge", act: "hold", cam: C(760, 470, 2.6) },                                     // Simon is still holding on.
  { set: "edge", act: "slide", cam: C(840, 580, 1.8) },                                    // But he's sliding too.
  { set: "edge", act: "both", cam: C(1040, 760, 0.82) },                                   // If he waits, you both fall.
  { set: "simon", act: "eyesClosed", cam: C(960, 520, 1.2) },                              // So he makes a choice.
  { set: "slash", act: "cut", cam: C(960, 560, 1.0), pop: "CUT", popColor: "red", hit: 0.1 },
  { set: "fall", act: "fall", cam: C(960, 520, 1.25) },                                    // You fall.
  { set: "topdown", act: "drop", cam: C(960, 560, 1.0), to: C(960, 560, 1.3), moveSecs: 1.3, pop: "CREVASSE", popColor: "white" },
  { set: "crevasse", act: "land", cam: C(960, 520, 1.0), hit: 0.05 },                      // You land on a ledge.
  { set: "crevasse", act: "up", cam: C(1100, 580, 2.0) },                                   // Above you, no way out.
  { set: "crevasse", act: "dark", cam: C(1220, 760, 1.5) },                                // Below you, darkness.
  { set: "crevasse", act: "tie", cam: C(1150, 610, 1.9) },                                 // So you do the bravest thing...
  { set: "slot", act: "down", cam: C(980, 420, 1.5), pop: "DOWN" },                        // You go down.
  { set: "tunnel", act: "crawl", cam: C(900, 740, 1.5), pop: "LIGHT", popColor: "white" },
  { set: "exit", act: "climb", cam: C(820, 760, 1.6) },                                    // A way out.
  { set: "camp", act: "simonSad", cam: C(1100, 640, 1.0), to: C(1060, 640, 1.25), moveSecs: 1.9 },
  { set: "simon", act: "sad", cam: C(960, 520, 1.2), pop: "DEAD", popColor: "red" },       // He thinks you're dead.
  { set: "glacier", act: "far", cam: C(960, 560, 1.0), pop: "5 MILES" },                   // Camp is five miles away.
  { set: "glacier", act: "face", cam: C(1060, 720, 2.6) },                                 // You have no food.
  { set: "bottle", act: "still", cam: C(960, 560, 1.0) },                                  // Almost no water.
  { set: "glacier", act: "leg", cam: C(760, 800, 2.3) },                                   // And one good leg.
  { set: "glacier", act: "crawl", cam: C(900, 700, 1.4) },                                 // So you crawl.
  { set: "glacier", act: "day", cam: C(960, 600, 1.05), pop: "DAY 2", popColor: "white" },
  { set: "glacier", act: "night", cam: C(960, 620, 1.15), pop: "DAY 3", popColor: "white" },
  { set: "glacier", act: "boulders", cam: C(880, 760, 1.6) },                              // One rock at a time.
  { set: "glacier", act: "dawn", cam: C(960, 600, 1.05), pop: "DAY 4", popColor: "white" },
  { set: "camp", act: "arrive", cam: C(900, 720, 1.3) },                                   // And then, you reach camp.
  { set: "camp", act: "runs", cam: C(1100, 700, 1.05) },                                   // A few hours before Simon...
  { set: "camp", act: "reunion", cam: C(980, 700, 1.9), pop: "HOME" },                     // Both of you made it home.
];

export const SENTS = words.sentences;
export const WORDS = words.words.map((w) => ({ ...w, w: w.w.replace(/[*]/g, "") }));
if (SPECS.length !== SENTS.length) throw new Error(`SPECS (${SPECS.length}) must match sentences (${SENTS.length})`);
export const DURATION = f(words.duration + 0.6);

export type Shot = { i: number; spec: Spec; from: number; to: number; popAt: number };
export const SHOTS: Shot[] = [];
SENTS.forEach((s, i) => {
  const spec = SPECS[i];
  if (spec.cut === false && SHOTS.length) return;
  const from = i === 0 ? 0 : Math.max(0, f(s.s) - 4);
  // keyword pop on the sentence's flagged word (or its first word)
  const kw = WORDS.find((w) => w.sent === s.id && w.key) ?? WORDS.find((w) => w.sent === s.id);
  SHOTS.push({ i, spec, from, to: DURATION, popAt: f(kw ? kw.s : s.s) - 2 });
});
SHOTS.forEach((sh, k) => (sh.to = k < SHOTS.length - 1 ? SHOTS[k + 1].from : DURATION));
const sentStart = (i: number) => f(SENTS[i].s);

// ---- header (static; the punch line flips once, on the cut) ----
export const CUT_SENT = 32;
export const CUT_FRAME = sentStart(CUT_SENT);

// ---- counters (change on their sentence) ----
const step = <T,>(changes: [number, T][], frame: number): { v: T; at?: number } => {
  let cur = changes[0];
  for (const c of changes) if (frame >= c[0]) cur = c;
  return { v: cur[1], at: cur[0] > 0 ? cur[0] : undefined };
};
export const counters = (frame: number) => {
  const day = step<string>([[0, "1"], [sentStart(49), "2"], [sentStart(50), "3"], [sentStart(52), "4"]], frame);
  const rope = step<string>([[0, "ATTACHED"], [sentStart(CUT_SENT) + 6, "CUT"]], frame);
  const miles = step<string>([[0, "—"], [sentStart(44), "5"], [sentStart(48), "4"], [sentStart(50), "3"], [sentStart(51), "2"], [sentStart(52), "1"], [sentStart(53), "0"]], frame);
  return [
    { label: "DAY", value: day.v, changedAt: day.at },
    { label: "ROPE", value: rope.v, hot: rope.v === "CUT", changedAt: rope.at },
    { label: "MILES TO CAMP", value: miles.v, changedAt: miles.at },
  ];
};

// ---- sound events (frames absolute, at 60 fps). Sparse: air whooshes on scene changes, ticks on counters,
// three story accents. Text pops are silent. ----
export type SoundEvent = { name: string; frame: number; x?: number; id?: string };
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  let prevSet = "";
  for (const sh of SHOTS) {
    if (sh.spec.set !== prevSet && sh.i > 0 && ["summit", "ridge", "slope", "edge", "crevasse", "camp", "glacier", "topdown"].includes(sh.spec.set) && sh.spec.set !== "simon")
      ev.push({ name: "air", frame: sh.from - 6 });
    prevSet = sh.spec.set;
  }
  for (const i of [44, 48, 49, 50, 51, 52, 53]) ev.push({ name: "tick", frame: sentStart(i) });
  ev.push({ name: "tick", frame: sentStart(CUT_SENT) + 6 });
  ev.push({ name: "crack", frame: SHOTS.find((s) => s.i === 12)!.from + f(0.55) });
  ev.push({ name: "snap2", frame: SHOTS.find((s) => s.i === CUT_SENT)!.from + f(0.1) });
  ev.push({ name: "thump", frame: SHOTS.find((s) => s.i === 35)!.from + f(0.05) });
  return ev.sort((a, b) => a.frame - b.frame);
};
