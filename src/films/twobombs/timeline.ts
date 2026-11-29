// THE SECOND BOMB (full-screen v4). One Spec per narrated sentence; `insert:` = a cut to a new detail inside a
// sentence. Moments are found BY NAME via the {tags} in voice/twobombs/script.json. Cameras are WORLD coordinates
// (the phone shows x cam±540/z, y cam±960/z); pops are PHONE pixels.
// Retention rules: the hook may reveal the trap; nothing after it re-tells it; a new question every 5-6 s.
import words from "../../../voice/twobombs/words.json";
import { BaseSpec, buildTimeline, C, f, SoundEvent } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "office" | "street" | "shelter" | "train" | "explain" | "ruins" | "sickbed" | "today";
export type Spec = BaseSpec & { set: SetId };

export const SPECS: Spec[] = [
  // 0 COLD OPEN (the mystery): a bandaged man and his boss in Nagasaki, the window starts to glow... cut
  { say: "He survived", set: "office", act: "open", grade: "clinic", cam: C(940, 560, 2.0), pop: "2 BOMBS", popColor: "white", popY: 420, popSize: 150,
    insert: { at: 1.45, cam: C(790, 540, 3.4), to: C(790, 540, 3.7) } },
  // 1-3 HIROSHIMA, the morning: who, going home, the forgotten stamp
  { say: "In 1945", set: "street", act: "street", grade: "warm", cam: C(820, 380, 0.9), pop: "1945", popColor: "white", popY: 420, popSize: 170,
    insert: { at: 1.55, cam: C(880, 560, 2.4), to: C(1200, 560, 2.4) } },
  { say: "That day", set: "street", act: "home", grade: "warm", cam: C(910, 560, 3.2), to: C(910, 555, 3.5) },
  { say: "But he'd forgotten", set: "street", act: "stamp", grade: "warm", cam: C(900, 600, 3.0),
    insert: { at: 1.72, act: "back", cam: C(760, 480, 1.3) } },
  // 4-6 THE FLASH; after; the night
  { say: "At 8:15", set: "street", act: "flash", grade: "warm", cam: C(900, 420, 1.0), pop: "8:15", popColor: "white", popY: 420, popSize: 160, hit: 1.6, rumble: { from: 0.8, to: 1.6, amp: 6 } },
  { say: "Three kilometres", set: "street", act: "burns", grade: "red", cam: C(1000, 300, 0.9),
    insert: { at: 1.62, cam: C(960, 620, 3.0), to: C(960, 620, 3.2) } },
  { say: "He spent the night", set: "shelter", act: "night", grade: "night", cam: C(950, 600, 1.7) },
  // 7 THE TRAIN... to Nagasaki
  { say: "Then, wrapped", set: "train", act: "ride", grade: "warm", cam: C(880, 500, 2.2), to: C(880, 500, 2.4),
    insert: { at: 2.75, act: "sign", cam: C(580, 240, 1.6) } },
  // 8-10 AUGUST 9: the boss doesn't believe him; the one silence; the same white light
  { say: "On August ninth", set: "office", act: "work", grade: "clinic", cam: C(940, 560, 1.5),
    insert: { at: 2.4, cam: C(790, 540, 2.6) } },
  { say: "\"I think", set: "office", act: "boss", grade: "clinic", cam: C(1110, 520, 3.0), to: C(1110, 520, 3.4), moveAt: 1.6, moveSecs: 0.85, rumble: { from: 1.65, amp: 6 } },
  { say: "Then, the same", set: "office", act: "light", grade: "warm", cam: C(940, 560, 1.4), hit: 0.97, pop: "AGAIN", popColor: "red", popY: 420, popSize: 160 },
  // 11 his own words, in the ruined office
  { say: "\"I thought", set: "office", act: "after", grade: "red", cam: C(1120, 600, 2.0), to: C(1110, 600, 2.2) },
  // 12 WHY HE LIVED (explainer)
  { say: "Again, he was", set: "explain", act: "why", cam: C(960, 160, 1.1) },
  // 13-15 HOME: the ruins, his family, the cost
  { say: "He ran home", set: "ruins", act: "run", grade: "red", cam: C(620, 520, 1.5), to: C(900, 520, 1.5) },
  { say: "His wife and son", set: "ruins", act: "alive", grade: "warm", cam: C(960, 560, 2.1), to: C(960, 560, 2.4) },
  { say: "For weeks", set: "sickbed", act: "sick", grade: "night", cam: C(1010, 620, 2.0), to: C(1000, 620, 2.3) },
  // 16-18 PAYOFF: 2009, "not mad" (callback), the question
  { say: "In 2009", set: "today", act: "today", grade: "gold", cam: C(900, 560, 1.5), to: C(905, 545, 2.4), pop: "2009", popColor: "white", popY: 420, popSize: 170 },
  { say: "Not mad", set: "today", act: "today", grade: "gold", cam: C(905, 545, 2.4), merge: true },
  { say: "Would you", set: "today", act: "end", grade: "gold", cam: C(905, 560, 3.0) },
];

const tl = buildTimeline(words, SPECS, 0.6);
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`twobombs: ${tl.missing} shots still use a placeholder spec`);

// ---- story clock (frames)
const OPEN_END = tl.shot("backstory").from;
const FLASH = tl.shot("flash").from + f(1.6);
const WORK = tl.shot("work").from;
const SECOND = tl.shot("grab").from + f(0.97);
const RUN = tl.shot("run").from;
const PAYOFF = tl.shot("payoff").from;
const WHY0 = tl.shot("why").from, WHY1 = tl.shot("why").to;
/** HUD: the date and the count (the film's spine). */
export const hud = (frame: number) => {
  if (frame < OPEN_END) return [{ label: "AUG 9", value: "1945" }, { label: "BOMBS SURVIVED", value: "1", hot: true }];
  if (frame >= PAYOFF || (frame >= WHY0 && frame < WHY1) || frame >= RUN) return [];
  const date = frame < WORK ? "AUG 6" : "AUG 9";
  const n = frame < FLASH ? "0" : frame < SECOND ? "1" : "2";
  return [{ label: date, value: "1945", changedAt: frame >= WORK && frame < WORK + 6 ? WORK : undefined },
    { label: "BOMBS SURVIVED", value: n, hot: n !== "0", changedAt: frame >= SECOND ? SECOND : frame >= FLASH ? FLASH : undefined }];
};

// ---- name cards (real people)
export const LABELS = [
  { name: "TSUTOMU YAMAGUCHI", role: "29, ship engineer", from: tl.shot("backstory").from + f(1.55), to: tl.shot("backstory").from + f(4.6) },
  { name: "HIS BOSS", role: "as Yamaguchi remembered it", from: tl.shot("reach").from, to: tl.shot("reach").from + f(1.6) },
  { name: "TSUTOMU YAMAGUCHI", role: "his words (The Independent, 2009)", from: tl.shot("quote").from, to: tl.shot("quote").to },
];

// ---- sound events: swooshes on new places, the two blasts (on the WHITE), the ringing ears, the train, glass
const sec = (a: number, b: number) => (b - a) / 60;
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["backstory", "shelter", "train", "why", "payoff"]) ev.push({ name: "swoosh", frame: tl.shot(t).from - 8 });
  ev.push({ name: "blast", frame: FLASH });
  ev.push({ name: "ring", frame: tl.shot("burns").from, dur: 2.6 });
  const tr = tl.shot("train");
  ev.push({ name: "trainclack", frame: tr.from, dur: sec(tr.from, tr.to) });
  ev.push({ name: "blast", frame: SECOND });
  ev.push({ name: "bigcrack", frame: SECOND + f(0.15) });
  return ev.sort((a, b) => a.frame - b.frame);
};
export const QUESTION_FRAME = tl.shot("question").from;
