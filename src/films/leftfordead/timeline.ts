// LEFT FOR DEAD (vertical): Lincoln Hall, Everest, 25-26 May 2006. One shot per narrated sentence (shared builder in
// src/shared/v3/timeline.ts), long sentences split into two cuts. Lines are found BY NAME ({tags} in script.json).
// Sources: Wikipedia "Lincoln Hall (climber)"; Dan Mazur, AAJ 2007; Myles Osborne dispatch (everestnews, 28 May 2006);
// The Guardian obituary (2012); LA Times obituary (2012); NBC "Miracle on Mount Everest" (2006).
import words from "../../../voice/leftfordead/words.json";
import { BaseSpec, buildTimeline, C, f, roll, Shot, SoundEvent, step } from "../../shared/v3/timeline";
import { FOUND_HIP, GLOVES_AT, HAT_AT, HALL_X, PHONE, TINY } from "./layout";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "ridge" | "mountain" | "summit" | "kitchen" | "camp" | "pov";
export type Spec = BaseSpec & { set: SetId };

const HOOK_CAM = C(980, 640, 1.25);
// one entry per narrated sentence (29). Mostly wide/medium; the three quick inserts (hat, hands, suit) are the
// user's shot plan. First person only for: the radio in his hand (right after "You're dead."), the hallucination,
// and the four climbers staring at him.
export const SPECS: Spec[] = [
  { set: "ridge", act: "hook", cam: HOOK_CAM, to: C(930, 705, 2.6), moveAt: 0.22, moveSecs: 0.22, say: "You're dead" },
  { set: "ridge", act: "team", cam: C(760, 640, 1.05), whip: "left", say: "That's what" },
  { set: "mountain", act: "still", cam: C(TINY[0], TINY[1], 3.4), to: C(960, 560, 0.95), moveAt: 0.12, moveSecs: 1.0, pop: "8,700 M", popColor: "white", popSize: 170, popX: 380, popY: 520,
    marks: [{ type: "circle", x: TINY[0], y: TINY[1] - 6, r: 46, at: 1.4 }] },
  { set: "ridge", act: "how", cam: C(980, 650, 1.35), say: "How do you" },
  { set: "summit", act: "summit", cam: C(960, 560, 1.0), whip: "up", pop: "MAY 2006", popColor: "white", popSize: 130, popX: 360, popY: 150 },
  { set: "ridge", act: "brain", cam: C(1060, 600, 1.3), pop: "SWELLING", popColor: "red", popSize: 120, popX: 400, popY: 150,
    marks: [{ type: "arrow", from: [690, 360], to: [1020, 510], bend: 0.3, color: "red", at: 0.35 }] },
  { set: "pov", act: "see", cam: C(960, 540, 1.0) },
  { set: "ridge", act: "drag", cam: C(1110, 620, 1.0), whip: "left", pop: "HOURS", popX: 360, popY: 150, say: "Your guides" },
  { set: "ridge", act: "stop", cam: C(950, 660, 1.3) },
  { set: "ridge", act: "answer", cam: C(965, 640, 1.9) },
  { set: "ridge", act: "leave", cam: C(880, 600, 1.5), pop: "LEAVE HIM", popColor: "red", popSize: 120, popX: 400, popY: 150, say: "The radio" },
  { set: "ridge", act: "fade", cam: C(880, 700, 1.0) },
  { set: "ridge", act: "night", cam: C(980, 620, 1.1), to: C(980, 620, 1.1), say: "Night" },
  { set: "ridge", act: "wind", cam: C(1000, 660, 1.45), to: C(1000, 660, 1.45) },
  { set: "ridge", act: "nobody", cam: C(900, 560, 0.8), to: C(900, 560, 0.8) },
  { set: "kitchen", act: "family", cam: C(1000, 520, 1.0), whip: "right", marks: [{ type: "circle", x: PHONE[0], y: PHONE[1] - 10, r: 160, color: "red", at: 0.4 }], say: "Back home" },
  { set: "ridge", act: "sunrise", cam: C(1100, 560, 0.9), whip: "up", say: "Sunrise" },
  { set: "ridge", act: "four", cam: C(400, 690, 1.35), to: C(880, 660, 1.45), moveAt: 1.1, moveSecs: 0.8,
    marks: [{ type: "circle", x: HALL_X - 20, y: 700, r: 120, at: 2.0 }] },
  { set: "ridge", act: "nohat", cam: C(940, 720, 1.6), whip: "left", marks: [{ type: "circle", x: HAT_AT[0], y: HAT_AT[1] - 20, r: 62, at: 0.2 }], hit: 0.05, say: "No hat" },
  { set: "ridge", act: "nogloves", cam: C(1010, 690, 1.75), marks: [{ type: "circle", x: GLOVES_AT[0], y: GLOVES_AT[1] - 12, r: 72, color: "red", at: 0.2 }], hit: 0.05 },
  { set: "ridge", act: "open", cam: C(1000, FOUND_HIP[1] - 50, 1.7), hit: 0.05 },
  { set: "ridge", act: "sitting", cam: C(1000, 640, 1.15), whip: "right", pop: "ALIVE", popX: 360, popY: 150, hit: 0.05, say: "Sitting" },
  { set: "pov", act: "look", cam: C(960, 560, 1.0), say: "You look" },
  { set: "ridge", act: "quote", cam: C(820, 650, 1.1), say: "I imagine" },
  { set: "ridge", act: "turn", cam: C(640, 620, 1.0), whip: "left", say: "They give up" },
  { set: "camp", act: "fingers", cam: C(980, 640, 1.3), whip: "up", marks: [{ type: "circle", x: 985, y: 700, r: 95, color: "red", at: 0.35 }] },
  { set: "mountain", act: "life", cam: C(900, 420, 1.35) },
  { set: "ridge", act: "portrait", cam: C(990, 600, 2.0), pop: "LINCOLN HALL", popColor: "white", popSize: 130, popY: 110, say: "You're Lincoln" },
  { set: "ridge", act: "loop", cam: HOOK_CAM, to: HOOK_CAM, say: "And the night" },
];

const tl = buildTimeline(words, SPECS, 0.4, { splitLongerThan: 1.6 });
export const { SENTS, WORDS, SHOTS, KEY_COLORS, DURATION } = tl;
/** length of a tagged sentence's shot in seconds (sets use it to time story actions, e.g. the phone stops) */
export const sentLen = (tag: string) => (tl.shot(tag).to - tl.shot(tag).from) / 60;

// the first-person insert the user asked for: right after "You're dead." (and the snap zoom on the radio), we see
// the radio crackling in HIS hand, until the cut to the guides.
const POV_AT = f(0.8);
// the one silent beat: after "You look at them and say:" (a barely-there shake, no music, no riser: user's plan)
const LOOK = tl.idx("look");
const rumble = { from: (tl.end("look") - tl.shot("look").from) / 60 + 0.05, amp: 5 };
export const CUTS: Shot<Spec>[] = tl.CUTS.flatMap((c) => c.i === 0
  ? [{ ...c, to: POV_AT }, { ...c, spec: { set: "pov", act: "radio", cam: C(960, 560, 1.0) } as Spec, from: POV_AT, tOffset: POV_AT / 60 }]
  : c.i === LOOK ? [{ ...c, spec: { ...c.spec, rumble } }] : [c]);

// ---- header flips once he is found alive
export const FLIP_FRAME = tl.start("sitting");

// ---- counters. Cold open = the night he was left (STATUS: DEAD). The summit resets them; the "dead" call comes on
// the radio; HOURS ALONE rolls through the night (left ~19:30, found ~07:30: about 12 h, Mazur/AAJ); the altitude
// falls to advanced base camp (21,000 ft = 6,400 m, Mazur) on the way down. The loop line restores the cold open.
const SUMMIT = tl.shot("summit").from;
const LEFT = tl.start("fade");
const FOUND_AT = tl.start("four");
const LOOP = tl.shot("loop").from;
export const counters = (frame: number) => {
  const cold = frame < SUMMIT || frame >= LOOP;
  const status = cold ? { v: "DEAD", at: frame >= LOOP ? LOOP : undefined } : step<string>([[SUMMIT, "ALIVE"], [tl.start("leave") + f(0.5), "DEAD"], [tl.start("sitting"), "ALIVE"]], frame);
  const alt = cold ? 8700 : frame < tl.shot("brain").from ? 8848 : Math.round(roll(frame, [[tl.shot("brain").from, 8848], [LEFT, 8700], [tl.shot("turn").from, 8700], [tl.shot("fingers").from, 6400]]) / 10) * 10;
  const hours = cold ? 0 : frame < LEFT ? 0 : Math.floor(roll(frame, [[LEFT, 0], [FOUND_AT, 12]]));
  return [
    { label: "ALTITUDE", value: `${alt.toLocaleString("en-US")} M` },
    { label: "HOURS ALONE", value: String(hours), hot: frame >= LEFT && frame < tl.start("sitting") && !cold },
    { label: "STATUS", value: status.v, hot: status.v === "DEAD", changedAt: status.at },
  ];
};

// ---- sound events (<= 12/min). Most of this film's sound design (radio static, wind, heartbeat, the phone, the
// late warm music) lives in audio/leftfordead/music.py, as the user's shot plan asks. Here: a hit on each of the
// three quick inserts + the snap to him sitting up, and the summit whoosh.
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["nohat", "nogloves", "open", "sitting"]) ev.push({ name: "thump", frame: tl.shot(t).from + 2 });
  ev.push({ name: "air", frame: tl.shot("summit").from - 6 });
  ev.push({ name: "air", frame: tl.shot("family").from - 6 });
  return ev.sort((a, b) => a.frame - b.frame);
};
