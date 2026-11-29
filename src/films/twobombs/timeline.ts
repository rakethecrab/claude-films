// THE SECOND BOMB (full-screen v4). One Spec per narrated sentence; `insert:` = a cut to a new detail inside a
// sentence. Moments are found BY NAME via the {tags} in voice/twobombs/script.json. Cameras are WORLD coordinates
// (the phone shows x cam±540/z, y cam±960/z); pops are PHONE pixels.
// Retention rules: the hook may reveal the trap; nothing after it re-tells it; a new question every 5-6 s.
import words from "../../../voice/twobombs/words.json";
import { BaseSpec, buildTimeline, C, f, roll, SoundEvent } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "office" | "street" | "shelter" | "train" | "explain" | "ruins" | "sickbed" | "today";
export type Spec = BaseSpec & { set: SetId };

export const SPECS: Spec[] = [
  // 0-1 COLD OPEN (the mystery): the window in Nagasaki already glowing, both men turn to it... cut; the boss's doubt
  { say: "He survived", set: "office", act: "open", grade: "clinic", cam: C(940, 620, 2.0), pop: "2 BOMBS", popColor: "white", popY: 440, popSize: 150,
    insert: { at: 1.45, cam: C(790, 600, 3.4), to: C(790, 600, 3.7) } },
  { say: "And his boss", set: "office", act: "doubt", grade: "clinic", cam: C(1110, 600, 3.0), to: C(1110, 600, 3.3) },
  // 2-4 HIROSHIMA, the morning: who, going home (his family in a thought), the forgotten stamp that turned him back
  { say: "Engineer", set: "street", act: "street", grade: "warm", cam: C(880, 640, 2.2), to: C(1150, 640, 2.2) },
  { say: "He was going", set: "street", act: "home", grade: "warm", cam: C(1000, 600, 2.4), to: C(1000, 595, 2.6) },
  { say: "But he'd forgotten", set: "street", act: "stamp", grade: "warm", cam: C(900, 640, 2.6),
    insert: { at: 1.6, act: "back", cam: C(760, 600, 1.6) } },
  // 5-6 THE FLASH (on the word "white"); after
  { say: "At 8:15", set: "street", act: "flash", grade: "warm", cam: C(900, 660, 1.6), pop: "8:15", popColor: "white", popY: 440, popSize: 160, hit: 1.78, rumble: { from: 1.0, to: 1.78, amp: 6 } },
  { say: "Three kilometres", set: "street", act: "burns", grade: "red", cam: C(1000, 300, 0.9),
    insert: { at: 1.55, cam: C(960, 700, 3.0), to: C(960, 700, 3.2) } },
  // 7 THE TRAIN... to Nagasaki
  { say: "Burned and", set: "train", act: "ride", grade: "warm", cam: C(880, 560, 2.2), to: C(880, 560, 2.4),
    insert: { at: 1.9, act: "sign", cam: C(580, 240, 1.6) } },
  // 8-10 AUGUST 9: the boss; the one silence; the same white light
  { say: "On August ninth", set: "office", act: "work", grade: "clinic", cam: C(940, 620, 1.8),
    insert: { at: 1.85, cam: C(790, 600, 2.6) } },
  { say: "\"I think", set: "office", act: "boss", grade: "clinic", cam: C(1110, 590, 3.0), to: C(1110, 590, 3.4), moveAt: 1.2, moveSecs: 0.9, rumble: { from: 1.3, amp: 6 } },
  { say: "Then, the same", set: "office", act: "light", grade: "warm", cam: C(940, 620, 1.6), hit: 1.0, pop: "AGAIN", popColor: "red", popY: 440, popSize: 160 },
  // 11 his own words, in the ruined office
  { say: "\"I thought", set: "office", act: "after", grade: "red", cam: C(1160, 700, 2.0), to: C(1150, 700, 2.2) },
  // 12 WHY HE LIVED (explainer), with an insert on the stairwell
  { say: "This time", set: "explain", act: "why", cam: C(900, 160, 1.15),
    insert: { at: 2.0, cam: C(1170, 120, 2.6) } },
  // 13-15 HOME: the ruins, his family, the cost
  { say: "He ran home", set: "ruins", act: "run", grade: "red", cam: C(620, 560, 1.6), to: C(860, 560, 1.6) },
  { say: "His wife and son", set: "ruins", act: "alive", grade: "warm", cam: C(960, 620, 2.1), to: C(960, 620, 2.4) },
  { say: "For weeks", set: "sickbed", act: "sick", grade: "night", cam: C(970, 580, 2.0), to: C(965, 580, 2.25) },
  // 16-18 PAYOFF: 2009; "not mad" (callback, its own close-up); the question
  { say: "In 2009", set: "today", act: "today", grade: "gold", cam: C(900, 620, 1.5), to: C(920, 610, 2.0) },
  { say: "Not mad", set: "today", act: "end", grade: "gold", cam: C(905, 650, 3.2), pop: "NOT MAD.", popY: 440, popSize: 150 },
  { say: "Would you", set: "today", act: "end", grade: "gold", cam: C(880, 640, 2.2) },
];

const tl = buildTimeline(words, SPECS, 0.6);
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`twobombs: ${tl.missing} shots still use a placeholder spec`);

// ---- story clock (frames)
const OPEN_END = tl.shot("backstory").from;
const FLASH = tl.shot("flash").from + f(1.78);   // ON the word "white"
const SECOND = tl.shot("grab").from + f(1.0);    // ON the word "white"
const PAYOFF = tl.shot("payoff").from;
const WHY0 = tl.shot("why").from, WHY1 = tl.shot("why").to;
const hrs = (fr: number) => Math.floor(roll(fr, [[FLASH, 0], [SECOND, 75]]));   // Aug 6 8:15 -> Aug 9 11:02 = ~75 h
/** HUD: a rolling clock since Hiroshima, and the count (the film's spine). */
export const hud = (frame: number) => {
  if (frame < OPEN_END) return [{ label: "BOMBS SURVIVED", value: "?", hot: true }];
  if (frame >= PAYOFF || (frame >= WHY0 && frame < WHY1)) return [];
  if (frame < FLASH) return [{ label: "BOMBS SURVIVED", value: "0" }];
  if (frame < SECOND) return [{ label: "SINCE HIROSHIMA", value: `${hrs(frame)} H`, hot: true }, { label: "BOMBS SURVIVED", value: "1", hot: true, changedAt: FLASH }];
  return [{ label: "SINCE HIROSHIMA", value: "75 H" }, { label: "BOMBS SURVIVED", value: "2", hot: true, changedAt: SECOND }];
};

// ---- name cards (real people)
export const LABELS = [
  { name: "TSUTOMU YAMAGUCHI", role: "29, ship engineer", from: tl.shot("backstory").from, to: tl.shot("backstory").to },
  { name: "HIS BOSS", role: "as Yamaguchi remembered it", from: tl.shot("reach").from, to: tl.shot("reach").from + f(1.6) },
  { name: "TSUTOMU YAMAGUCHI", role: "his words (The Independent, 2009)", from: tl.shot("quote").from, to: tl.shot("quote").to },
];

// ---- sound events: swooshes on new places, the two blasts (on the WHITE), the ringing ears, the train, glass
const sec = (a: number, b: number) => (b - a) / 60;
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["backstory", "train", "why", "payoff"]) ev.push({ name: "swoosh", frame: tl.shot(t).from - 8 });
  ev.push({ name: "blast", frame: FLASH });
  ev.push({ name: "ring", frame: tl.shot("burns").from, dur: 2.6 });
  const tr = tl.shot("train");
  ev.push({ name: "trainclack", frame: tr.from, dur: sec(tr.from, tr.to) });
  ev.push({ name: "blast", frame: SECOND });
  ev.push({ name: "bigcrack", frame: SECOND + f(0.15) });
  return ev.sort((a, b) => a.frame - b.frame);
};
export const QUESTION_FRAME = tl.shot("question").from;
