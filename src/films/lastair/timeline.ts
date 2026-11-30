// LAST BREATH (full-screen v4): Chris Lemons, North Sea, 2012. One Spec per narrated sentence; `insert:` = a cut to
// a new detail inside a sentence. Moments are found BY NAME via the {tags} in voice/lastair/script.json. Cameras are
// WORLD coordinates (the phone shows x cam±540/z, y cam±960/z); pops are PHONE pixels.
// Retention rules: the hook reveals the trap (5 min of air, 30+ down there); after it, a new stake every 5-6 s:
// the ship drifts, the snap, one small tank, no lights, Morag, empty, the crew can't come back, "not moving", too late.
import words from "../../../voice/lastair/words.json";
import { BaseSpec, buildTimeline, C, f, roll, SoundEvent } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "sea" | "bridge" | "home" | "bell" | "explain" | "deck" | "wedding";
export type Spec = BaseSpec & { set: SetId };

// the seabed: Lemons works at x ~900 by the manifold (top at y 520), the bell hangs above at x ~1000
export const SPECS: Spec[] = [
  // 0-1 COLD OPEN (the mystery): a still yellow helmet on top of the structure in one torch beam; the cut line end
  { say: "His air line", set: "sea", act: "open", grade: "cold", cam: C(990, 520, 2.4), to: C(990, 520, 2.7), pop: "SNAPPED", popColor: "red", popY: 440, popSize: 140,
    insert: { at: 1.1, cam: C(850, 400, 2.6), to: C(850, 390, 2.8) } },
  { say: "He had five", set: "sea", act: "open", grade: "cold", cam: C(990, 540, 3.4), to: C(990, 540, 3.7), pop: "30+ MIN", popColor: "red", popY: 440, popSize: 150 },
  // 2 SETUP (one sentence): from the ship at night, tilt down the line to the seabed, 90 m below
  { say: "In 2012", set: "sea", act: "work", grade: "night", cam: C(1000, -2350, 1.5), to: C(930, 560, 1.9), moveAt: 1.0, moveSecs: 3.2, pop: "90 M DOWN", popColor: "white", popY: 290, popSize: 130 },
  // 3 the ship's computer fails (the alarm on the bridge windows), insert: the line drags him off his feet
  { say: "Then the ship's", set: "sea", act: "drift", grade: "night", cam: C(1150, -2250, 1.0), to: C(1300, -2250, 1.05), pop: "FAILED", popColor: "red", popY: 440, popSize: 140,
    insert: { at: 2.05, act: "drag", grade: "cold", cam: C(1000, 560, 1.7), to: C(1150, 540, 1.9), rumble: { from: 0, amp: 5 } } },
  // 4 the snag and the snap (close on the outcrop)
  { say: "It caught", set: "sea", act: "snap", grade: "cold", cam: C(1260, 700, 2.6), to: C(1260, 700, 2.9), hit: 1.43, rumble: { from: 1.4, to: 1.7, amp: 6 } },
  // 5 the one small tank (close on his hand at the valve)
  { say: "His only air", set: "sea", act: "tank", grade: "cold", cam: C(930, 650, 3.2), to: C(935, 640, 3.5),
    marks: [{ type: "circle", x: 885, y: 690, r: 60, color: "amber", at: 1.5 }] },
  // 6-7 he climbs back on top, looking up for the bell: only darkness (a slow pull-out)
  { say: "He climbed", set: "sea", act: "climb", grade: "night", cam: C(980, 460, 2.2), to: C(1000, 300, 1.7), moveAt: 1.0, moveSecs: 1.7 },
  { say: "There was only", set: "sea", act: "black", grade: "night", cam: C(1000, 330, 1.25), to: C(1000, 330, 1.35), pop: "DARK", popColor: "white", popY: 440, popSize: 150 },
  // 8 HOME (a new place): Morag, warm, unaware
  { say: "He thought", set: "home", act: "home", grade: "warm", cam: C(960, 860, 2.0), to: C(940, 860, 2.3) },
  // 9 his words (close-up)
  { say: "\"I'm sorry", set: "sea", act: "quote", grade: "cold", cam: C(950, 400, 4.0), to: C(950, 400, 4.3) },
  // 10 empty: the bubbles stop, he goes still (red)
  { say: "Then the tank", set: "sea", act: "empty", grade: "red", cam: C(990, 450, 2.6), to: C(990, 460, 2.2), pop: "EMPTY", popColor: "red", popY: 440, popSize: 150 },
  // 11 THE BRIDGE: the crew can't go back; insert on the positioning screen
  { say: "Up top", set: "bridge", act: "wait", grade: "red", cam: C(900, 600, 1.8), to: C(940, 600, 2.0),
    insert: { at: 1.7, act: "screen", cam: C(1240, 420, 3.0), to: C(1240, 420, 3.2) } },
  // 12 the robot's camera finds him
  { say: "When an underwater", set: "sea", act: "rov", grade: "cold", cam: C(990, 520, 2.2), to: C(990, 520, 2.8) },
  // 13 Dave Yuasa goes back down and drags him to the bell (a follow up the water)
  { say: "Diver Dave", set: "sea", act: "dave", grade: "cold", cam: C(1040, 300, 1.7), to: C(1040, -20, 1.7), moveAt: 1.6, moveSecs: 1.6 },
  // 14 THE BELL: they think they are too late
  { say: "They thought", set: "bell", act: "late", grade: "clinic", cam: C(1130, 820, 2.3), to: C(1130, 820, 2.6) },
  // 15-16 the one silence, two breaths (insert on the faces), he wakes up
  { say: "Then Duncan", set: "bell", act: "breaths", grade: "clinic", cam: C(1110, 830, 2.0), pop: "2 BREATHS", popColor: "white", popY: 440, popSize: 130,
    insert: { at: 1.2, cam: C(1140, 800, 3.4), to: C(1140, 800, 3.7) } },
  { say: "And Chris", set: "bell", act: "wake", grade: "warm", cam: C(1100, 810, 3.2), to: C(1100, 810, 2.9), hit: 0.95 },
  // 17-18 WHY HE LIVED (explainer)
  { say: "Doctors think", set: "explain", act: "why", cam: C(900, 300, 1.15), to: C(900, 300, 1.25) },
  { say: "But no one", set: "explain", act: "why", merge: true, cam: C(900, 300, 1.15) },
  // 19-21 PAYOFF: diving again (gold daylight), married Morag (the callback), the question
  { say: "Three weeks", set: "deck", act: "again", grade: "gold", cam: C(960, 680, 1.8), to: C(960, 680, 2.1), pop: "3 WEEKS", popColor: "amber", popY: 440, popSize: 140 },
  { say: "And that April", set: "wedding", act: "wed", grade: "gold", cam: C(960, 700, 1.8), to: C(960, 700, 2.3) },
  { say: "Would you", set: "wedding", act: "end", grade: "gold", cam: C(960, 700, 2.6) },
];

const tl = buildTimeline(words, SPECS, 0.6);
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`lastair: ${tl.missing} shots still use a placeholder spec`);

/** seconds from the start of the tagged sentence's shot to a word in it (sets use this so actions land ON words) */
export const wt = (tag: string, word: string) => {
  const sh = tl.shot(tag);
  const s = SENTS[tl.idx(tag)];
  const w = WORDS.find((x) => x.sent === s.id && x.w.replace(/[".,!?]/g, "").toLowerCase() === word);
  if (!w) throw new Error(`lastair: no word "${word}" in {${tag}}`);
  return w.s - sh.from / 60;
};
/** absolute frame of a word */
const wf = (tag: string, word: string) => tl.shot(tag).from + f(wt(tag, word));

// ---- story clock (frames)
const OPEN_END = tl.shot("backstory").from;
const SNAP = wf("snap", "snapped");
const EMPTY = wf("empty", "empty");
const BREATHS = wf("grab", "breaths");
const WHY0 = tl.shot("why").from;
const mmss = (min: number) => `${Math.floor(min)}:${String(Math.floor((min % 1) * 60)).padStart(2, "0")}`;
// air: 5 min after the snap (compressed), then without air ~29 min until the two breaths (sources: 29-40 min)
const alone = (fr: number) => roll(fr, [[SNAP, 0], [EMPTY, 5], [BREATHS, 34]]);
/** HUD: the air left (rolls down), then the time without air (rolls up). */
export const hud = (frame: number) => {
  if (frame < OPEN_END) return [{ label: "AIR LEFT", value: "0:00", hot: true }];
  if (frame >= WHY0) return [];
  if (frame < SNAP) return [{ label: "DEPTH", value: "90 M" }];
  if (frame < EMPTY) return [{ label: "AIR LEFT", value: mmss(Math.max(0, 5 - alone(frame))), hot: true, changedAt: SNAP }];
  const a = Math.min(alone(frame), 34) - 5;
  return [{ label: "WITHOUT AIR", value: frame >= BREATHS ? "29 MIN" : mmss(a), hot: true, changedAt: EMPTY }];
};

// ---- name cards (real people)
export const LABELS = [
  { name: "CHRIS LEMONS", role: "saturation diver", from: tl.shot("backstory").from + f(2.6), to: tl.shot("backstory").to },
  { name: "MORAG MARTIN", role: "his fiancée", from: tl.shot("morag").from, to: tl.shot("morag").to },
  { name: "CHRIS LEMONS", role: "his words (Reader's Digest)", from: tl.shot("quote").from, to: tl.shot("quote").to },
  { name: "DAVE YUASA", role: "diver", from: tl.shot("dave").from + f(0.3), to: tl.shot("dave").to - f(0.6) },
  { name: "DUNCAN ALLCOCK", role: "in the diving bell", from: tl.shot("grab").from, to: tl.shot("grab").from + f(1.2) },
];

// ---- sound events: swooshes on new places, the alarm, the snap, his breathing on the tank (faster, then gone),
// the ROV's sonar, the gasp when he wakes
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["morag", "wait", "reach", "payoff", "married"]) ev.push({ name: "swoosh", frame: tl.shot(t).from - 8 });
  ev.push({ name: "alarm", frame: wf("drift", "failed"), dur: 2.2 });
  ev.push({ name: "alarm", frame: tl.shot("wait").from, dur: 1.4 });
  ev.push({ name: "cablesnap", frame: SNAP });
  ev.push({ name: "breaths", frame: tl.shot("tank").from, dur: (EMPTY - tl.shot("tank").from) / 60 });
  ev.push({ name: "sonar", frame: tl.shot("robot").from + 6 });
  ev.push({ name: "sonar", frame: wf("robot", "found") });
  ev.push({ name: "gasp", frame: wf("wake", "up") - 6 });
  return ev.sort((a, b) => a.frame - b.frame);
};
export const QUESTION_FRAME = tl.shot("question").from;
export const T_MOMENTS = {
  snap: wt("snap", "snapped"), failed: wt("drift", "failed"), dragIns: 2.05, darkness: wt("black", "darkness"), empty: wt("empty", "empty"),
  found: wt("robot", "found"), raced: wt("dave", "raced"), dragged: wt("dave", "dragged"), two: wt("grab", "two"), up: wt("wake", "up"),
  cold: wt("why", "freezing"), brain: wt("why", "brain"), oxy: wt("why", "oxygen-rich"), body: wt("why", "body"),
};
