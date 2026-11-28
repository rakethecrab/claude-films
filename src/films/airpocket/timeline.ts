// AIR POCKET (the approved standard). The narration drives everything: one shot per sentence (shared builder in
// src/shared/v3/timeline.ts). Counters, sound cues and music find their moments by the {tags} in script.json.
import words from "../../../voice/airpocket/words.json";
import { BaseSpec, buildTimeline, C, f, roll, SoundEvent, step } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "map" | "sea" | "galley" | "bunk" | "flood" | "pocket" | "seabed" | "corridor" | "hands" | "chamber" | "dawn";
export type Spec = BaseSpec & { set: SetId };

// one entry per narrated sentence, in order (see voice/airpocket/words.json)
export const SPECS: Spec[] = [
  { set: "pocket", act: "hook", cam: C(760, 520, 2.6), to: C(860, 470, 1.35), moveSecs: 0.8 },          // The sea floor.
  { set: "seabed", act: "descend", cam: C(960, -1300, 1.0), to: C(900, 640, 1.0), moveSecs: 0.95, pop: "30 M", popColor: "white", popSize: 220, popX: 340 },
  { set: "pocket", act: "breathe", cam: C(770, 530, 2.3) },                                             // And you're breathing.
  { set: "pocket", act: "hook", cam: C(820, 500, 1.6), pop: "HOW?", popX: 340, popY: 200 },             // How?
  { set: "map", act: "map", cam: C(960, 540, 1.0), pop: "2013", popColor: "white", popSize: 200, popX: 340, popY: 600 },
  { set: "galley", act: "close", cam: C(940, 580, 1.4) },                                                // You're the cook on a tugboat.
  { set: "sea", act: "wide", cam: C(990, 560, 1.12), pop: "12", popColor: "white", popSize: 240, popX: 340, popY: 110 },
  { set: "bunk", act: "wake", cam: C(980, 560, 1.15) },                                                  // Five in the morning.
  { set: "sea", act: "huge", cam: C(960, 560, 0.85), pop: "HUGE" },                                      // The waves are huge.
  { set: "sea", act: "lean", cam: C(960, 580, 1.15) },                                                   // The boat leans.
  { set: "sea", act: "flip", cam: C(960, 620, 1.0), pop: "FLIPS", popColor: "red", hit: 0.5 },          // And flips.
  { set: "flood", act: "floods", cam: C(960, 560, 1.05) },                                               // Water floods in.
  { set: "flood", act: "swept", cam: C(800, 560, 1.0), to: C(1250, 560, 1.0), moveSecs: 1.4 },          // It sweeps you into a tiny toilet.
  { set: "seabed", act: "sink", cam: C(960, 540, 0.85), pop: "BOTTOM", popColor: "red", popY: 140, hit: 0.9, marks: [{ type: "arrow", from: [1500, 180], to: [1180, 560], bend: -0.25, color: "red", at: 0.2 }] },
  { set: "pocket", act: "dark", cam: C(790, 500, 1.5) },                                                 // Pitch black.
  { set: "pocket", act: "head", cam: C(770, 530, 1.9) },                                                 // Your head is above the water.
  { set: "pocket", act: "barely", cam: C(770, 560, 2.7), pop: "BARELY", popColor: "red", popX: 1040, popY: 170, popSize: 130 },
  { set: "seabed", act: "pocketglow", cam: C(900, 700, 1.45), marks: [{ type: "circle", x: 810, y: 748, r: 95, at: 0.4 }] },                                          // Air is trapped in the corner.
  { set: "pocket", act: "bubble", cam: C(700, 500, 2.0), pop: "BUBBLE", popX: 340, popY: 170, marks: [{ type: "arrow", from: [470, 330], to: [700, 500], bend: 0.3, at: 0.25 }] },         // A bubble.
  { set: "pocket", act: "callout", cam: C(800, 520, 1.7) },                                              // You call out.
  { set: "pocket", act: "nobody", cam: C(800, 500, 1.6), pop: "NOBODY", popColor: "red", popX: 340, popY: 170 },
  { set: "pocket", act: "mattress", cam: C(860, 520, 1.25) },                                            // So you wait.
  { set: "pocket", act: "h10", cam: C(880, 530, 1.5), pop: "HOUR 10", popColor: "white", popY: 150, popX: 340, popSize: 120 },
  { set: "pocket", act: "h24", cam: C(980, 530, 1.4), pop: "HOUR 24", popColor: "white", popY: 150, popX: 340, popSize: 120 },
  { set: "pocket", act: "rising", cam: C(1000, 560, 1.75) },                                             // The water keeps rising.
  { set: "pocket", act: "h48", cam: C(900, 520, 2.1), pop: "HOUR 48", popColor: "white", popY: 150, popX: 340, popSize: 120 },
  { set: "pocket", act: "breath", cam: C(900, 500, 2.5), pop: "AIR", popColor: "red", popX: 340, popY: 160 },
  { set: "pocket", act: "h60", cam: C(880, 500, 2.8), pop: "HOUR 60", popColor: "white", popY: 150, popX: 340, popSize: 120 },
  { set: "pocket", act: "light", cam: C(1100, 560, 1.1), pop: "LIGHT", popX: 340, popY: 160, marks: [{ type: "circle", x: 1520, y: 870, r: 85, at: 0.45 }] },          // A light.
  { set: "corridor", act: "arrive", cam: C(980, 560, 1.4) },                                             // A diver.
  { set: "corridor", act: "close", cam: C(1100, 590, 2.3), pop: "BODIES", popColor: "red", popY: 140, popSize: 130 },
  { set: "hands", act: "reach", cam: C(1050, 560, 1.0) },                                                // He reaches for what he thinks is a body. [silence]
  { set: "hands", act: "grab", cam: C(990, 600, 1.35), pop: "BACK", popColor: "amber", popX: 340, popY: 120, hit: 0.2, marks: [{ type: "circle", x: 1000, y: 660, r: 170, at: 0.3 }] },
  { set: "chamber", act: "sit", cam: C(1000, 560, 1.0), pop: "60 MORE", popColor: "white", popY: 150, popSize: 130 },
  { set: "seabed", act: "up2", cam: C(1100, -320, 0.44), pop: "KILL", popColor: "red", popX: 340, popY: 380 },
  { set: "seabed", act: "empty", cam: C(960, 640, 0.9) },                                                // Twelve went down with that boat.
  { set: "dawn", act: "wide", cam: C(960, 560, 1.0), pop: "ONE", popX: 1160, popY: 200, popSize: 200 }, // One came back.
  { set: "dawn", act: "close", cam: C(900, 560, 2.2) },                                                  // You.
];

const tl = buildTimeline(words, SPECS, 0.8);
export const { SENTS, WORDS, SHOTS, KEY_COLORS, DURATION } = tl;
// the silent beat after "He reaches for what he thinks is a body.": a subtle building shake (channel rule)
tl.shot("reach").spec.rumble = { from: (tl.end("reach") - tl.shot("reach").from) / 60 + 0.05, amp: 6 };

// ---- header: static, the punch line flips once ("One came back.") ----
export const FLIP_FRAME = tl.start("one");

// ---- counters. Cold open (we're already at the bottom), then the flashback resets them. The hours ROLL from the
// moment the boat hits the seabed; the chamber gets its own clock while the depth climbs back slowly. ----
const FLASHBACK = tl.shot("flashback").from;
export const BOTTOM_AT = tl.shot("bottom").from + f(0.9);
const CHAMBER0 = tl.shot("chamber").from;
const CHAMBER1 = tl.shot("gone").from;
export const counters = (frame: number) => {
  const cold = frame < FLASHBACK;
  const hourMarks = ["h10", "h24", "h48", "h60"].map(tl.start);
  const hoursV = frame < BOTTOM_AT ? 0 : Math.floor(roll(frame, [[BOTTOM_AT, 0], [hourMarks[0], 10], [hourMarks[1], 24], [hourMarks[2], 48], [hourMarks[3], 60]]));
  const lastHourMark = [...hourMarks].reverse().find((m) => frame >= m);
  const depthV = cold || frame >= BOTTOM_AT ? (frame >= CHAMBER0 ? Math.round(roll(frame, [[CHAMBER0, 30], [CHAMBER1, 0]])) : 30) : 0;
  const crew = step<string>([[0, "?"], [FLASHBACK, "12"], [tl.start("callout"), "?"], [tl.start("one"), "1"]], frame);
  const items = [
    { label: "HOURS UNDERWATER", value: cold ? "?" : String(hoursV), changedAt: lastHourMark },
    { label: "DEPTH", value: `${depthV} M`, changedAt: frame >= BOTTOM_AT && frame < BOTTOM_AT + 6 ? BOTTOM_AT : undefined },
    { label: "CREW ALIVE", value: crew.v, hot: crew.v === "?", changedAt: crew.at },
  ];
  if (frame >= CHAMBER0) items.push({ label: "HOURS IN CHAMBER", value: String(Math.floor(roll(frame, [[CHAMBER0, 0], [CHAMBER1, 60]]))), changedAt: undefined });
  return items;
};

// ---- sound events (frames absolute, 60 fps), kept sparse (<= 10/min): air whooshes into the big new places, a heavy
// metallic tick on each hour mark, three story accents (capsize splash, hull hits the seabed, the grab). ----
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["huge", "diver", "chamber", "one"]) ev.push({ name: "air", frame: tl.shot(t).from - 6 });
  for (const t of ["h10", "h24", "h48", "h60"]) ev.push({ name: "hourtick", frame: tl.start(t) });
  ev.push({ name: "splash", frame: tl.shot("flip").from + f(0.45) });
  ev.push({ name: "clang", frame: BOTTOM_AT });
  ev.push({ name: "thump", frame: tl.shot("grab").popAt + 2 });
  // soft pressure swell through the silence, cut dead on the payoff line
  const riserFrom = tl.end("reach") + f(0.05);
  ev.push({ name: "riser", frame: riserFrom, dur: (tl.start("grab") - riserFrom) / 60 });
  return ev.sort((a, b) => a.frame - b.frame);
};
