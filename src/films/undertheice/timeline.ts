// UNDER THE ICE (vertical). One shot per narrated sentence, built by src/shared/v3/timeline.ts.
// Find moments BY NAME with the {tags} written in voice/undertheice/script.json: tl.start("tag"), tl.shot("tag").
import words from "../../../voice/undertheice/words.json";
import { BaseSpec, buildTimeline, C, f, roll, SoundEvent, step } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "stream" | "heli" | "hospital" | "ward" | "corridor";
export type Spec = BaseSpec & { set: SetId };

// one entry per narrated sentence, in order. Pops sit left (Shorts buttons are on the right), inside the safe area.
// Cuts only where the picture changes (a new place, or an INSERT of a new detail: the crack, the hands, the saw,
// the CPR). Otherwise the camera MOVES: shots in one scene chain one long move (each starts where the last ended).
export const SPECS: Spec[] = [
  // cold open: one push from the water to your face
  { say: "You're under", set: "stream", act: "hook", cam: C(760, 480, 1.5), to: C(860, 470, 1.8), ease: "in" },
  { say: "And your heart", set: "stream", act: "hookClose", cam: C(860, 470, 1.8), to: C(948, 475, 2.6), ease: "out", pop: "STOPPED", popColor: "red", popX: 420, popY: 660, popSize: 120 },
  // backstory: one move across the three skiers
  { say: "Norway", set: "stream", act: "wide", cam: C(860, 230, 1.0), to: C(760, 220, 1.2), whip: "up", ease: "in", pop: "1999", popColor: "white", popX: 520, popY: 120, popSize: 170 },
  { say: "You're Anna", set: "stream", act: "anna", cam: C(760, 220, 1.2), to: C(600, 210, 2.0) },
  { say: "Skiing", set: "stream", act: "friends", cam: C(600, 210, 2.0), to: C(840, 220, 1.35), marks: [{ type: "arrow", from: [1130, 40], to: [1010, 110], bend: -0.3, at: 0.6 }] },
  // the fall: close on the ice cracking under your skis, then wide as you go in
  { say: "By a waterfall", set: "stream", act: "fall", cam: C(600, 345, 3.0), to: C(610, 350, 3.5), rumble: { from: 0.1, to: 0.7, amp: 6 },
    insert: { at: 0.72, cam: C(600, 300, 1.7), to: C(630, 340, 1.9) }, pop: "FALL", popColor: "red", popX: 420, popY: 150 },
  // under the ice: follow the current
  { say: "Head first", set: "stream", act: "through", cam: C(640, 400, 1.7), to: C(760, 470, 1.6), whip: "down", ease: "in" },
  { say: "Stuck", set: "stream", act: "stuck", cam: C(760, 470, 1.6), to: C(840, 470, 1.75), ease: "out", marks: [{ type: "arrow", from: [1220, 300], to: [1000, 420], bend: -0.3, color: "red", at: 0.3 }, { type: "arrow", from: [1220, 660], to: [1000, 540], bend: 0.3, color: "red", at: 0.5 }] },
  // the skis: insert on the hands, then pull back down to you under the ice
  { say: "Your friends grab", set: "stream", act: "skis", cam: C(600, 320, 1.7), to: C(580, 310, 2.0), pop: "SKIS", popX: 340, popY: 150,
    insert: { at: 0.6, cam: C(560, 302, 3.4), to: C(560, 298, 3.8) } },
  { say: "But they can't", set: "stream", act: "hold", cam: C(560, 298, 3.8), to: C(720, 430, 1.35), pop: "OUT", popColor: "red", popX: 420, popY: 640 },
  // one long move under the ice: in to the air pocket, out to the cold, in to your face, out as your heart stops
  { say: "You find", set: "stream", act: "pocket", cam: C(720, 430, 1.35), to: C(940, 460, 2.3), pop: "AIR", popX: 420, popY: 150, marks: [{ type: "arrow", from: [1160, 600], to: [1000, 420], bend: 0.35, at: 0.5 }] },
  { say: "The water", set: "stream", act: "cold", cam: C(940, 460, 2.3), to: C(860, 520, 1.4) },
  { say: "Forty", set: "stream", act: "forty", cam: C(860, 520, 1.4), to: C(900, 480, 1.75), ease: "in", pop: "40 MIN", popColor: "white", popX: 420, popY: 640, popSize: 130 },
  { say: "You stop", set: "stream", act: "still", cam: C(900, 480, 1.75), to: C(948, 470, 2.6), ease: "linear" },
  { say: "Your heart stops", set: "stream", act: "flat", cam: C(948, 470, 2.6), to: C(870, 480, 1.7), ease: "out", marks: [{ type: "arrow", from: [620, 700], to: [780, 520], bend: 0.3, color: "red", at: 0.25 }] },
  // the rescue
  { say: "Rescuers", set: "stream", act: "rescue", cam: C(1000, 240, 1.05), to: C(1150, 250, 1.2), whip: "left" },
  { say: "It can't", set: "stream", act: "saw", cam: C(920, 330, 1.5), to: C(900, 335, 1.6), pop: "SAW", popColor: "red", popX: 420, popY: 620,
    insert: { at: 0.45, cam: C(880, 352, 3.2), to: C(870, 352, 3.6), marks: [{ type: "circle", x: 850, y: 362, r: 70, color: "red", at: 0.15 }] } },
  { say: "So they cut", set: "stream", act: "hole", cam: C(1240, 330, 1.5), to: C(1260, 350, 1.7), marks: [{ type: "arrow", from: [700, 120], to: [1240, 300], bend: -0.25, at: 0.3 }],
    insert: { at: 1.25, cam: C(1200, 440, 1.8), to: C(1320, 340, 1.9) } },
  { say: "Eighty", set: "stream", act: "out", cam: C(1320, 340, 1.9), to: C(1380, 300, 1.4), pop: "80 MIN", popColor: "white", popX: 520, popY: 140, popSize: 140 },
  { say: "Your friends start", set: "stream", act: "cpr", cam: C(1380, 300, 1.4), to: C(1380, 300, 1.55), pop: "CPR", popX: 420, popY: 140,
    insert: { at: 0.55, cam: C(1380, 322, 3.3), to: C(1385, 322, 3.7) } },
  // the flight
  { say: "An hour", set: "heli", act: "fly", cam: C(960, 470, 1.0), to: C(920, 480, 1.6), whip: "right", pop: "1 HOUR", popColor: "white", popX: 460, popY: 140, popSize: 120 },
  { say: "No heartbeat", set: "heli", act: "monitor", cam: C(960, 480, 1.2), to: C(900, 470, 1.6), pop: "NO PULSE", popColor: "red", popX: 560, popY: 120, popSize: 110 },
  { say: "The whole way", set: "heli", act: "fly", cam: C(920, 480, 1.7), to: C(960, 470, 1.15) },
  // the hospital
  { say: "Your body", set: "hospital", act: "temp", cam: C(540, 330, 2.4), to: C(540, 335, 2.9) },
  { say: "A machine", set: "hospital", act: "machine", cam: C(980, 600, 1.3), to: C(1250, 620, 1.6), whip: "left", ease: "in", marks: [{ type: "arrow", from: [1560, 420], to: [1330, 600], bend: 0.3, at: 0.3 }] },
  { say: "Slowly", set: "hospital", act: "slow", cam: C(1250, 620, 1.6), to: C(980, 600, 2.2), ease: "out" },
  { say: "Everyone", set: "hospital", act: "watch", cam: C(760, 500, 1.25), to: C(560, 360, 2.0), ease: "in" },
  { say: "Your heart beats", set: "hospital", act: "beat", cam: C(560, 360, 2.0), to: C(560, 345, 2.3), ease: "out", pop: "BEAT", popX: 1000, popY: 150, hit: 0.25, marks: [{ type: "circle", x: 640, y: 320, r: 110, at: 0.35 }] },
  // after
  { say: "Ten days", set: "ward", act: "wake", cam: C(820, 520, 1.5), to: C(960, 560, 2.1), whip: "right", ease: "in", pop: "DAY 10", popColor: "white", popX: 900, popY: 120, popSize: 120 },
  { say: "Paralysed", set: "ward", act: "para", cam: C(960, 560, 2.1), to: C(980, 560, 2.8), ease: "out", pop: "PARALYSED", popColor: "red", popX: 420, popY: 140, popSize: 110 },
  { say: "Five months", set: "corridor", act: "back", cam: C(760, 600, 1.4), to: C(940, 600, 1.6), whip: "left", ease: "in" },
  { say: "As a doctor", set: "corridor", act: "doctor", cam: C(940, 600, 1.6), to: C(950, 560, 2.4), ease: "out", pop: "DOCTOR", popX: 420, popY: 150, popSize: 130 },
];

// no automatic re-frame cuts (user): inserts and camera moves instead
const tl = buildTimeline(words, SPECS, 0.8);
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`undertheice: ${tl.missing} shots still use a placeholder spec`);
// the one silence ("Everyone watches the screen." ... "Your heart beats."): a subtle building shake
tl.shot("reach").spec.rumble = { from: (tl.end("reach") - tl.shot("reach").from) / 60 + 0.05, amp: 6 };

// ---- header flip: the title's punch line turns at the first heartbeat
export const FLIP_FRAME = tl.shot("grab").popAt;

// ---- story clock (frames)
const FLASHBACK = tl.shot("backstory").from;
const IN = tl.shot("danger").from + f(1.0);   // you go through the ice (after the crack)
const M40 = tl.start("forty");
const M80 = tl.start("eighty");
const FLAT = tl.start("flat");
const BEAT = tl.shot("grab").from + f(0.18);
const TEMP = tl.start("temp");
const WARM0 = tl.start("machine");
const WAKE = tl.shot("wake").from;
const POCKET = tl.start("wait");

/** core body temperature at a frame (shared with the sets: the hospital screens show the same number) */
export const tempAt = (frame: number) => {
  if (frame >= WAKE) return 36.4;
  if (frame >= WARM0) return roll(frame, [[WARM0, 13.7], [tl.start("reach"), 14.4], [BEAT, 15.2], [WAKE, 18]]); // slowly
  return roll(frame, [[IN, 37], [M40, 27], [M80, 21], [TEMP, 13.7]]);
};
export const heartAt = (frame: number) => (frame >= FLAT && frame < BEAT ? "STOPPED" : "BEATING");

// ---- counters: cold open shows the climax (40+ minutes in, heart stopped), then the flashback resets them
// no pulse: from the arrest to the first heartbeat, just over three hours (LiveScience; Wikipedia: pulled out 19:40,
// first heartbeat 22:15). It rolls fast through the rescue and the flight, and is the clock that runs the climax.
const hm = (m: number) => `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, "0")}`;
export const counters = (frame: number) => {
  const cold = frame < FLASHBACK;
  // the minutes start slowly (you find the pocket at once), forty by "Forty minutes", the heart stops just after
  const minsV = Math.floor(roll(frame, [[IN, 0], [POCKET, 2], [M40, 40], [FLAT, 42], [M80, 80]]));
  const mins = cold ? "80" : frame < IN ? "0" : String(minsV);
  const heart = step<string>([[0, "STOPPED"], [FLASHBACK, "BEATING"], [FLAT, "STOPPED"], [BEAT, "BEATING"]], frame);
  const noPulse = frame < FLAT ? 0 : roll(frame, [[FLAT, 0], [M80, 38], [tl.start("temp"), 110], [BEAT, 180]]);
  const temp = cold ? "?" : `${tempAt(frame).toFixed(1)}°C`;
  const items = [
    { label: "MIN UNDER ICE", value: mins, changedAt: undefined as number | undefined },
    { label: "BODY TEMP", value: temp, hot: !cold && tempAt(frame) < 20, changedAt: frame >= WAKE && frame < WAKE + 6 ? WAKE : undefined },
    { label: "HEART", value: heart.v, hot: heart.v === "STOPPED", changedAt: heart.at },
  ];
  if (!cold && frame >= FLAT) items.push({ label: "NO PULSE", value: frame >= BEAT ? `${hm(180)} H` : `${hm(noPulse)} H`, hot: frame < BEAT, changedAt: undefined });
  return items;
};

// ---- sound events: air whooshes into new places, story sounds where they help (the user asked for more):
// the crack, the splash, the saw, the shovel, the rotor, the monitor (flatline tone, then beeps once it beats)
const sec = (a: number, b: number) => (b - a) / 60;
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["backstory", "temp", "wake"]) ev.push({ name: "air", frame: tl.shot(t).from - 6 });
  const fall = tl.shot("danger").from;
  ev.push({ name: "crack", frame: fall + f(0.12) });
  ev.push({ name: "splash", frame: fall + f(1.05) });
  ev.push({ name: "tick", frame: FLAT });
  const saw = tl.shot("fail");
  ev.push({ name: "sawing", frame: saw.from + 4, dur: sec(saw.from, saw.to) - 0.1 });
  ev.push({ name: "chops", frame: tl.shot("hole").from + f(0.2), dur: 0.9 });
  const h0 = tl.shot("heli").from, h1 = tl.shot("whole").to;
  ev.push({ name: "rotor", frame: h0, dur: sec(h0, h1) });
  // flatline in the helicopter and through the silence in the theatre, cut dead when the heart beats
  const nb = tl.shot("nobeat");
  ev.push({ name: "flatline", frame: nb.from, dur: sec(nb.from, nb.to) });
  const w0 = tl.shot("reach").from;
  ev.push({ name: "flatline", frame: w0, dur: sec(w0, BEAT) - 0.02 });
  // the first heartbeat: a thump + the monitor starts beeping (same 0.95 s period the screen draws), through the ward
  ev.push({ name: "thump", frame: BEAT + 2 });
  ev.push({ name: "beeps", frame: BEAT, dur: sec(BEAT, tl.shot("para").to) - 0.3, period: 0.95 });
  return ev.sort((a, b) => a.frame - b.frame);
};

