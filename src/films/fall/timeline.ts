// THE FALL (full-screen v4): Juliane Koepcke, Peru 1971. Script by the user (second person, "you"). One Spec per
// narrated sentence; `insert:` = a cut to a new detail inside a sentence. Moments are found BY NAME via the {tags}
// in voice/fall/script.json. Cameras are WORLD coordinates (the phone shows x cam±540/z, y cam±960/z).
// Her name appears ONCE, at the end (the user's script).
import words from "../../../voice/fall/words.json";
import { BaseSpec, buildTimeline, C, f, SoundEvent } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "sky" | "cabin" | "floor" | "memory" | "stream" | "canopy" | "river" | "count" | "station";
export type Spec = BaseSpec & { set: SetId };

export const SPECS: Spec[] = [
  // 0-2 COLD OPEN: falling through the clouds (insert: the canopy rushing up), then the silent crash site
  { say: "You fall", set: "sky", act: "fall", grade: "night", cam: C(960, 560, 1.7), to: C(960, 600, 2.0), pop: "3 KM", popColor: "white", popY: 440, popSize: 160,
    insert: { at: 1.7, act: "pov", cam: C(960, 600, 1.0), to: C(960, 600, 1.15) } },
  { say: "Nobody", set: "floor", act: "alone", grade: "cold", cam: C(1000, 520, 1.1), to: C(1000, 540, 1.25) },
  { say: "How do you", set: "floor", act: "alone", grade: "cold", cam: C(900, 640, 2.4), to: C(900, 640, 2.7) },
  // 3-5 THE FLIGHT: Christmas Eve, 17, the lightning (the plane breaks apart on "breaks")
  { say: "Peru", set: "cabin", act: "cabin", grade: "warm", cam: C(1000, 560, 1.4), to: C(960, 560, 1.6), pop: "24 DEC 1971", popColor: "white", popY: 440, popSize: 120 },
  { say: "You're 17", set: "cabin", act: "cabin", grade: "warm", cam: C(880, 560, 3.2), to: C(880, 560, 3.4), pop: "17", popColor: "amber", popY: 440, popSize: 170 },
  { say: "Lightning", set: "cabin", act: "storm", grade: "red", cam: C(900, 560, 1.7), to: C(900, 560, 1.5), hit: 1.5, rumble: { from: 1.4, amp: 8 } },
  // 6-10 THE JUNGLE FLOOR: waking strapped in (insert: the lap belt), the injuries in close-up, the empty seat
  { say: "You wake", set: "floor", act: "wake", grade: "cold", cam: C(900, 620, 2.0), to: C(900, 620, 2.2),
    insert: { at: 1.7, cam: C(860, 760, 3.6), to: C(860, 760, 3.8) } },
  { say: "Broken", set: "floor", act: "bone", grade: "cold", cam: C(840, 600, 3.6), to: C(840, 600, 3.8) },
  { say: "A deep cut", set: "floor", act: "cut", grade: "cold", cam: C(900, 700, 3.4), to: C(900, 700, 3.6) },
  { say: "One sandal", set: "floor", act: "sandal", grade: "cold", cam: C(990, 720, 3.0), to: C(990, 720, 3.2) },
  { say: "The seat next", set: "floor", act: "empty", grade: "night", cam: C(1080, 600, 1.8), to: C(1080, 620, 2.6), moveSecs: 1.6 },
  // 11-13 THE FLASHBACK (warm): her father at a stream, then follow it downstream to people
  { say: "Your father", set: "memory", act: "father", grade: "gold", cam: C(950, 620, 2.0), to: C(950, 620, 2.2) },
  { say: "Follow it", set: "memory", act: "father", grade: "gold", cam: C(1100, 600, 1.6), to: C(2000, 560, 1.4), moveSecs: 2.3 },
  { say: "It leads", set: "memory", act: "father", grade: "gold", merge: true, cam: C(2000, 560, 1.4) },
  // 14-17 THE WALK: wading, the planes she can't reach, the maggots (stylised)
  { say: "So you walk", set: "stream", act: "wade", grade: "cold", cam: C(900, 640, 1.8), to: C(1000, 640, 1.8) },
  { say: "Planes fly", set: "canopy", act: "look", grade: "cold", cam: C(960, 600, 1.0), to: C(960, 600, 1.1) },
  { say: "They can't", set: "stream", act: "lookup", grade: "cold", cam: C(960, 520, 2.6), to: C(960, 520, 2.9) },
  { say: "Your wound", set: "stream", act: "arm", grade: "red", cam: C(960, 600, 1.5), to: C(960, 600, 1.7), pop: "MAGGOTS", popColor: "red", popY: 440, popSize: 140 },
  // 18-22 DAY 9: the boat, the fuel, pouring it in, the owners come back
  { say: "Day 9", set: "river", act: "boat", grade: "warm", cam: C(1100, 720, 1.25), to: C(1100, 720, 1.5), pop: "DAY 9", popColor: "amber", popY: 440, popSize: 160 },
  { say: "A boat", set: "river", act: "boat", merge: true, cam: C(1100, 720, 1.5) },
  { say: "You pour", set: "river", act: "pour", grade: "warm", cam: C(960, 560, 1.5), to: C(960, 560, 1.65) },
  { say: "The maggots", set: "river", act: "crawl", grade: "warm", cam: C(960, 600, 1.8), to: C(960, 600, 2.0) },
  { say: "Then, the boat", set: "river", act: "owners", grade: "warm", cam: C(1000, 580, 1.6), to: C(1000, 560, 1.9) },
  // 23-24 PAYOFF: 92 seats -> 1
  { say: "92 people", set: "count", act: "all", cam: C(900, 300, 1.1), to: C(900, 300, 1.2), pop: "92", popColor: "white", popY: 440, popSize: 170 },
  { say: "One walked", set: "count", act: "one", cam: C(900, 300, 1.2), to: C(1120, 480, 2.8), moveSecs: 0.8, pop: "1", popColor: "amber", popY: 440, popSize: 170 },
  // 25-27 TODAY: her name (the only time), the research station, the rainforest, the question
  { say: "You're Juliane", set: "station", act: "today", grade: "gold", cam: C(960, 620, 2.0), to: C(960, 620, 2.3) },
  { say: "Today you run", set: "station", act: "today", grade: "gold", cam: C(960, 600, 1.4), to: C(960, 450, 0.75), moveSecs: 2.4 },
  { say: "Would you", set: "station", act: "end", grade: "gold", cam: C(960, 620, 2.4) },
];

const tl = buildTimeline(words, SPECS, 0.6);
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`fall: ${tl.missing} shots still use a placeholder spec`);

/** seconds from the start of the tagged sentence's shot to a word in it */
export const wt = (tag: string, word: string) => {
  const sh = tl.shot(tag);
  const s = SENTS[tl.idx(tag)];
  const w = WORDS.find((x) => x.sent === s.id && x.w.replace(/[".,!?:]/g, "").toLowerCase() === word);
  if (!w) throw new Error(`fall: no word "${word}" in {${tag}}`);
  return w.s - sh.from / 60;
};
const wf = (tag: string, word: string) => tl.shot(tag).from + f(wt(tag, word));

// ---- HUD: the altitude in the cold open (rolls to 0), then the days alone
const WAKE = tl.shot("wake").from, FATHER0 = tl.shot("father").from, STREAM = tl.shot("stream").from, PAYOFF = tl.shot("payoff").from;
const FALL_END = tl.shot("tease").from;
const days: [number, number][] = [[WAKE, 1], [STREAM, 2], [tl.shot("planes").from, 4], [tl.shot("maggots").from, 6], [tl.shot("day9").from, 9]];
export const hud = (frame: number) => {
  if (frame < FALL_END) {
    const u = Math.min(1, frame / FALL_END);
    const m = Math.max(0, Math.round((3000 * (1 - u * u)) / 10) * 10);
    return [{ label: "ALTITUDE", value: `${m.toLocaleString("en-US")} M`, hot: true }];
  }
  if (frame < WAKE || frame >= PAYOFF || (frame >= FATHER0 && frame < STREAM)) return [];
  let d = days[0];
  for (const x of days) if (frame >= x[0]) d = x;
  return [{ label: "DAYS ALONE", value: String(d[1]), hot: d[1] >= 6, changedAt: d[0] }];
};

// ---- the name card: once, at the end (the user's script)
export const LABELS = [
  { name: "JULIANE KOEPCKE", role: "sole survivor, LANSA Flight 508", from: tl.shot("name").from, to: tl.shot("name").to },
];

// ---- sound events
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["backstory", "father", "stream", "planes", "day9", "payoff", "name"]) ev.push({ name: "swoosh", frame: tl.shot(t).from - 8 });
  ev.push({ name: "fallwhoosh", frame: 0 });
  ev.push({ name: "bigcrack", frame: wf("storm", "lightning") });
  ev.push({ name: "blast", frame: wf("storm", "breaks") });
  ev.push({ name: "plane", frame: tl.shot("planes").from, dur: 2.6 });
  ev.push({ name: "wade", frame: STREAM, dur: (tl.shot("planes").from - STREAM) / 60 });
  ev.push({ name: "pour", frame: tl.shot("pour").from + 6, dur: 1.2 });
  ev.push({ name: "knock", frame: tl.shot("owners").from + f(0.5) });
  return ev.sort((a, b) => a.frame - b.frame);
};
export const QUESTION_FRAME = tl.shot("question").from;
export const T_MOMENTS = {
  flash: wt("storm", "lightning"), breaks: wt("storm", "breaks"), one: 0.15,
};
