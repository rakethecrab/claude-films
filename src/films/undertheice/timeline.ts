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
  { say: "And your heart", set: "stream", act: "hookClose", cam: C(930, 540, 2.6), pop: "STOPPED", popColor: "red", popX: 420, popY: 660, popSize: 120 },
  { say: "Norway", set: "stream", act: "wide", cam: C(860, 230, 1.0), whip: "up", pop: "1999", popColor: "white", popX: 520, popY: 120, popSize: 170 },
  { say: "You're Anna", set: "stream", act: "anna", cam: C(600, 210, 2.1) },
  { say: "Skiing", set: "stream", act: "friends", cam: C(760, 220, 1.4), whip: "right", marks: [{ type: "arrow", from: [1130, 40], to: [1010, 110], bend: -0.3, at: 0.3 }] },
  { say: "By a waterfall", set: "stream", act: "fall", cam: C(600, 330, 2.0), pop: "FALL", popColor: "red", popX: 420, popY: 150, hit: 0.55 },
  { say: "Head first", set: "stream", act: "through", cam: C(700, 440, 1.6), whip: "down" },
  { say: "Stuck", set: "stream", act: "stuck", cam: C(840, 470, 1.6), marks: [{ type: "arrow", from: [1220, 300], to: [1000, 420], bend: -0.3, color: "red", at: 0.3 }, { type: "arrow", from: [1220, 660], to: [1000, 540], bend: 0.3, color: "red", at: 0.5 }] },
  { say: "Your friends grab", set: "stream", act: "skis", cam: C(640, 330, 1.5), pop: "SKIS", popX: 340, popY: 150, marks: [{ type: "circle", x: 560, y: 300, r: 70, at: 0.35 }, { type: "arrow", from: [380, 560], to: [690, 500], bend: 0.3, at: 0.6 }] },
  { say: "But they can't", set: "stream", act: "hold", cam: C(580, 280, 2.5), pop: "OUT", popColor: "red", popX: 420, popY: 640 },
  { say: "You find", set: "stream", act: "pocket", cam: C(930, 470, 2.4), whip: "down", pop: "AIR", popX: 420, popY: 150, marks: [{ type: "arrow", from: [1160, 600], to: [1000, 420], bend: 0.35, at: 0.4 }] },
  { say: "The water", set: "stream", act: "cold", cam: C(860, 520, 1.3) },
  { say: "Forty", set: "stream", act: "forty", cam: C(900, 470, 1.9), pop: "40 MIN", popColor: "white", popX: 420, popY: 640, popSize: 130 },
  { say: "You stop", set: "stream", act: "still", cam: C(930, 470, 2.6) },
  { say: "Your heart stops", set: "stream", act: "flat", cam: C(860, 480, 1.7), marks: [{ type: "arrow", from: [620, 700], to: [780, 520], bend: 0.3, color: "red", at: 0.25 }] },
  { say: "Rescuers", set: "stream", act: "rescue", cam: C(1060, 240, 1.05), whip: "left" },
  { say: "It can't", set: "stream", act: "saw", cam: C(920, 340, 1.5), pop: "SAW", popColor: "red", popX: 420, popY: 140, marks: [{ type: "circle", x: 850, y: 342, r: 90, color: "red", at: 0.6 }] },
  { say: "So they cut", set: "stream", act: "hole", cam: C(1150, 380, 1.3), marks: [{ type: "arrow", from: [700, 120], to: [1240, 300], bend: -0.25, at: 0.3 }] },
  { say: "Eighty", set: "stream", act: "out", cam: C(1380, 300, 1.5), pop: "80 MIN", popColor: "white", popX: 520, popY: 140, popSize: 140 },
  { say: "Your friends start", set: "stream", act: "cpr", cam: C(1400, 280, 1.9), pop: "CPR", popX: 420, popY: 140 },
  { say: "An hour", set: "heli", act: "fly", cam: C(920, 470, 1.6), whip: "right", pop: "1 HOUR", popColor: "white", popX: 460, popY: 140, popSize: 120 },
  { say: "No heartbeat", set: "heli", act: "monitor", cam: C(960, 480, 1.25), pop: "NO PULSE", popColor: "red", popX: 560, popY: 120, popSize: 110 },
  { say: "The whole way", set: "heli", act: "fly", cam: C(860, 500, 2.4) },
  { say: "Your body", set: "hospital", act: "temp", cam: C(540, 330, 2.6) },
  { say: "A machine", set: "hospital", act: "machine", cam: C(980, 600, 1.3), whip: "left", marks: [{ type: "arrow", from: [1560, 420], to: [1330, 600], bend: 0.3, at: 0.3 }] },
  { say: "Slowly", set: "hospital", act: "slow", cam: C(880, 580, 1.8) },
  { say: "Everyone", set: "hospital", act: "watch", cam: C(700, 500, 1.25) },
  { say: "Your heart beats", set: "hospital", act: "beat", cam: C(560, 380, 2.0), pop: "BEAT", popX: 1000, popY: 150, hit: 0.25, marks: [{ type: "circle", x: 640, y: 320, r: 110, at: 0.35 }] },
  { say: "Ten days", set: "ward", act: "wake", cam: C(840, 520, 1.6), whip: "right", pop: "DAY 10", popColor: "white", popX: 900, popY: 120, popSize: 120 },
  { say: "Paralysed", set: "ward", act: "para", cam: C(960, 560, 2.6), pop: "PARALYSED", popColor: "red", popX: 420, popY: 140, popSize: 110 },
  { say: "Five months", set: "corridor", act: "back", cam: C(900, 600, 1.6), whip: "left" },
  { say: "As a doctor", set: "corridor", act: "doctor", cam: C(950, 560, 2.3), pop: "DOCTOR", popX: 420, popY: 150, popSize: 130 },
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

// ---- sound events: whooshes into big new places, ticks on counter changes, 3 story accents (<= 12/min)
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["backstory", "heli", "temp", "wake"]) ev.push({ name: "air", frame: tl.shot(t).from - 6 });
  ev.push({ name: "crack", frame: tl.shot("danger").from + f(0.5) });
  ev.push({ name: "splash", frame: tl.shot("through").from + 2 });
  ev.push({ name: "tick", frame: FLAT });
  ev.push({ name: "scrape", frame: tl.shot("fail").from + f(0.1) });
  ev.push({ name: "thump", frame: BEAT + 2 });
  // soft pressure swell through the silence, cut dead on the payoff line
  const riserFrom = tl.end("reach") + f(0.05);
  ev.push({ name: "riser", frame: riserFrom, dur: (tl.start("grab") - riserFrom) / 60 });
  return ev.sort((a, b) => a.frame - b.frame);
};
