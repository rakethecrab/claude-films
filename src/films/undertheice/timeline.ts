// UNDER THE ICE (vertical). One shot per narrated sentence, built by src/shared/v3/timeline.ts.
// Find moments BY NAME with the {tags} written in voice/undertheice/script.json: tl.start("tag"), tl.shot("tag").
import words from "../../../voice/undertheice/words.json";
import { BaseSpec, buildTimeline, C, f, roll, SoundEvent, step } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "stream" | "heli" | "hospital" | "ward" | "corridor";
export type Spec = BaseSpec & { set: SetId };

// one entry per narrated sentence, in order. Pops sit left (Shorts buttons are on the right), inside the safe area.
export const SPECS: Spec[] = [
  { say: "You're under", set: "stream", act: "hook", cam: C(900, 470, 1.5) },
  { say: "And your heart", set: "stream", act: "hookClose", cam: C(930, 540, 2.6), pop: "STOPPED", popColor: "red", popX: 560, popY: 150, popSize: 130 },
  { say: "Norway", set: "stream", act: "wide", cam: C(860, 230, 1.0), whip: "up", pop: "1999", popColor: "white", popX: 520, popY: 120, popSize: 170 },
  { say: "You're Anna", set: "stream", act: "anna", cam: C(600, 210, 2.1) },
  { say: "Skiing", set: "stream", act: "friends", cam: C(760, 220, 1.4), whip: "right", marks: [{ type: "arrow", from: [1130, 40], to: [1010, 110], bend: -0.3, at: 0.3 }] },
  { say: "By a waterfall", set: "stream", act: "fall", cam: C(560, 260, 1.5), pop: "FALL", popColor: "red", popX: 420, popY: 150, hit: 0.55 },
  { say: "Head first", set: "stream", act: "through", cam: C(700, 440, 1.6), whip: "down" },
  { say: "Stuck", set: "stream", act: "stuck", cam: C(840, 470, 1.6), marks: [{ type: "arrow", from: [1220, 300], to: [990, 440], bend: -0.3, color: "red", at: 0.3 }, { type: "arrow", from: [1220, 640], to: [990, 520], bend: 0.3, color: "red", at: 0.5 }] },
  { say: "Your friends grab", set: "stream", act: "skis", cam: C(600, 300, 1.6), pop: "SKIS", popX: 340, popY: 150, marks: [{ type: "circle", x: 560, y: 300, r: 70, at: 0.35 }] },
  { say: "They don't", set: "stream", act: "hold", cam: C(580, 280, 2.5) },
  { say: "You find", set: "stream", act: "pocket", cam: C(930, 470, 2.4), whip: "down", pop: "AIR", popX: 560, popY: 150, marks: [{ type: "circle", x: 948, y: 440, r: 80, at: 0.4 }] },
  { say: "The water", set: "stream", act: "cold", cam: C(860, 520, 1.3) },
  { say: "Forty", set: "stream", act: "forty", cam: C(900, 470, 1.9), pop: "40 MIN", popColor: "white", popX: 560, popY: 150, popSize: 140 },
  { say: "You stop", set: "stream", act: "still", cam: C(930, 470, 2.6) },
  { say: "Your heart stops", set: "stream", act: "flat", cam: C(860, 480, 1.7), marks: [{ type: "circle", x: 860, y: 480, r: 80, color: "red", at: 0.25 }] },
  { say: "Rescuers", set: "stream", act: "rescue", cam: C(1060, 240, 1.05), whip: "left" },
  { say: "Their saw", set: "stream", act: "saw", cam: C(920, 340, 1.5), pop: "SAW", popColor: "red", popX: 420, popY: 140, marks: [{ type: "circle", x: 850, y: 342, r: 90, color: "red", at: 0.6 }] },
  { say: "So they cut", set: "stream", act: "hole", cam: C(1150, 380, 1.15), marks: [{ type: "arrow", from: [700, 120], to: [1240, 300], bend: -0.25, at: 0.3 }] },
  { say: "Eighty", set: "stream", act: "out", cam: C(1360, 300, 1.5), pop: "80 MIN", popColor: "white", popX: 560, popY: 140, popSize: 140 },
  { say: "Your friends start", set: "stream", act: "cpr", cam: C(1380, 280, 1.9), pop: "CPR", popX: 420, popY: 140 },
  { say: "An hour", set: "heli", act: "fly", cam: C(960, 470, 1.15), whip: "right" },
  { say: "No heartbeat", set: "heli", act: "monitor", cam: C(960, 480, 1.25), pop: "NO PULSE", popColor: "red", popX: 560, popY: 120, popSize: 110 },
  { say: "Your body", set: "hospital", act: "temp", cam: C(540, 330, 2.6) },
  { say: "A machine", set: "hospital", act: "machine", cam: C(1020, 560, 1.1), whip: "left", marks: [{ type: "arrow", from: [1500, 340], to: [1180, 620], bend: 0.3, at: 0.3 }] },
  { say: "Slowly", set: "hospital", act: "slow", cam: C(960, 600, 2.4) },
  { say: "Everyone", set: "hospital", act: "watch", cam: C(760, 420, 1.25) },
  { say: "Your heart beats", set: "hospital", act: "beat", cam: C(560, 380, 2.0), pop: "BEAT", popX: 1000, popY: 150, hit: 0.25, marks: [{ type: "circle", x: 640, y: 320, r: 110, at: 0.35 }] },
  { say: "Ten days", set: "ward", act: "wake", cam: C(940, 520, 1.6), whip: "right", pop: "DAY 10", popColor: "white", popX: 420, popY: 140, popSize: 130 },
  { say: "Five months", set: "corridor", act: "back", cam: C(940, 560, 1.15), whip: "left" },
  { say: "As a doctor", set: "corridor", act: "doctor", cam: C(960, 600, 2.1), pop: "DOCTOR", popX: 480, popY: 150, popSize: 130 },
];

// faster cuts (channel rule): any sentence longer than 1.6 s gets a second, re-framed cut
const tl = buildTimeline(words, SPECS, 0.8, { splitLongerThan: 1.6 });
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`undertheice: ${tl.missing} shots still use a placeholder spec`);
// the one silence ("Everyone watches the screen." ... "Your heart beats."): a subtle building shake
tl.shot("reach").spec.rumble = { from: (tl.end("reach") - tl.shot("reach").from) / 60 + 0.05, amp: 6 };

// ---- header flip: the title's punch line turns at the first heartbeat
export const FLIP_FRAME = tl.shot("grab").popAt;

// ---- story clock (frames)
const FLASHBACK = tl.shot("backstory").from;
const IN = tl.shot("danger").from + f(0.6);   // you go through the ice
const M40 = tl.start("forty");
const M80 = tl.start("eighty");
const FLAT = tl.start("flat");
const BEAT = tl.shot("grab").from + f(0.18);
const TEMP = tl.start("temp");
const WARM0 = tl.start("machine");
const WAKE = tl.shot("wake").from;

/** core body temperature at a frame (shared with the sets: the hospital screens show the same number) */
export const tempAt = (frame: number) => {
  if (frame >= WAKE) return 36.4;
  if (frame >= WARM0) return roll(frame, [[WARM0, 13.7], [BEAT, 19.5], [WAKE, 24]]);
  return roll(frame, [[IN, 37], [M40, 27], [M80, 21], [TEMP, 13.7]]);
};
export const heartAt = (frame: number) => (frame >= FLAT && frame < BEAT ? "STOPPED" : "BEATING");

// ---- counters: cold open shows the climax (40+ minutes in, heart stopped), then the flashback resets them
export const counters = (frame: number) => {
  const cold = frame < FLASHBACK;
  const mins = cold ? "40" : frame < IN ? "0" : String(Math.floor(roll(frame, [[IN, 0], [M40, 40], [M80, 80]])));
  const heart = step<string>([[0, "STOPPED"], [FLASHBACK, "BEATING"], [FLAT, "STOPPED"], [BEAT, "BEATING"]], frame);
  const temp = cold ? "?" : `${tempAt(frame).toFixed(1)}°C`;
  return [
    { label: "MIN UNDER ICE", value: mins, changedAt: undefined },
    { label: "BODY TEMP", value: temp, hot: !cold && tempAt(frame) < 20, changedAt: frame >= WAKE && frame < WAKE + 6 ? WAKE : undefined },
    { label: "HEART", value: heart.v, hot: heart.v === "STOPPED", changedAt: heart.at },
  ];
};

// ---- sound events: whooshes into big new places, ticks on counter changes, 3 story accents (<= 12/min)
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["backstory", "heli", "temp", "wake"]) ev.push({ name: "air", frame: tl.shot(t).from - 6 });
  ev.push({ name: "crack", frame: tl.shot("danger").from + f(0.5) });
  ev.push({ name: "splash", frame: tl.shot("through").from + 2 });
  ev.push({ name: "tick", frame: FLAT });
  ev.push({ name: "scrape", frame: tl.shot("fail").from + f(0.1) });
  ev.push({ name: "thump", frame: BEAT + 2 });
  ev.push({ name: "tick", frame: BEAT });
  // soft pressure swell through the silence, cut dead on the payoff line
  const riserFrom = tl.end("reach") + f(0.05);
  ev.push({ name: "riser", frame: riserFrom, dur: (tl.start("grab") - riserFrom) / 60 });
  return ev.sort((a, b) => a.frame - b.frame);
};
