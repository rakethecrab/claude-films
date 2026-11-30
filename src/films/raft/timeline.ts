// THE RAFT (full-screen v4): Poon Lim, 1942-43. Script by the user (second person, "you"). One Spec per narrated
// sentence; `insert:` = a cut to a new detail inside a sentence. Moments are found BY NAME via the {tags} in
// voice/raft/script.json. Cameras are WORLD coordinates (the phone shows x cam±540/z, y cam±960/z).
// His name appears ONCE, at the end (the user's script).
import words from "../../../voice/raft/words.json";
import { BaseSpec, buildTimeline, C, f, roll, SoundEvent } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "sea" | "ship" | "planks";
export type Spec = BaseSpec & { set: SetId };

// sea: the surface at y 760, the raft x 760..1160, Poon Lim sits at x 960. planks: close-ups on the raft's deck.
export const SPECS: Spec[] = [
  // 0-1 COLD OPEN: a tiny raft on endless water, then him (day 133)
  { say: "You're alone", set: "sea", act: "open", grade: "gold", cam: C(960, 500, 0.45), to: C(960, 640, 0.75), moveAt: 0.8, moveSecs: 3.2, pop: "133 DAYS", popColor: "amber", popY: 440, popSize: 150 },
  { say: "How do you", set: "sea", act: "late", grade: "gold", cam: C(960, 560, 2.8), to: C(960, 560, 3.1) },
  // 2-5 THE SINKING (night): the ship, the torpedo, down in minutes
  { say: "November", set: "ship", act: "ship", grade: "night", cam: C(960, 500, 0.9), to: C(1000, 500, 1.0), pop: "NOV 1942", popColor: "white", popY: 440, popSize: 140 },
  { say: "You're a steward", set: "ship", act: "deck", grade: "night", cam: C(1180, 380, 2.6), to: C(1180, 380, 2.8) },
  { say: "A torpedo", set: "ship", act: "hit", grade: "red", cam: C(960, 520, 1.0), to: C(960, 520, 0.95), hit: 0.25, rumble: { from: 0.2, to: 0.6, amp: 9 } },
  { say: "The ship goes", set: "ship", act: "sink", grade: "red", cam: C(1000, 560, 1.1), to: C(1000, 620, 1.0) },
  // 6-10 THE RAFT: climbing on, then the supplies laid out one by one (close-ups on the planks)
  { say: "You swim", set: "sea", act: "climb", grade: "night", cam: C(940, 700, 2.2), to: C(950, 680, 2.4) },
  { say: "Tins", set: "planks", act: "items1", grade: "night", cam: C(820, 700, 2.4), to: C(820, 700, 2.6) },
  { say: "A jug", set: "planks", act: "items2", grade: "night", cam: C(1000, 680, 2.4), to: C(1000, 680, 2.6) },
  { say: "Some flares", set: "planks", act: "items3", grade: "night", cam: C(1170, 700, 2.4), to: C(1170, 700, 2.6) },
  { say: "A torch", set: "planks", act: "items4", grade: "night", cam: C(960, 680, 1.4), to: C(960, 680, 1.55) },
  // 11 the one silence: nobody else (wide, debris)
  { say: "Nobody", set: "sea", act: "empty", grade: "night", cam: C(960, 640, 0.8), to: C(960, 640, 0.9) },
  // 12-15 RATIONS (day): breaking a biscuit, tally marks, mouthfuls, the last tin
  { say: "You ration", set: "planks", act: "ration", grade: "cold", cam: C(960, 640, 2.6), to: C(960, 640, 2.8) },
  { say: "A few biscuits", set: "planks", act: "tally", grade: "cold", cam: C(780, 760, 2.4), to: C(820, 760, 2.4) },
  { say: "A few mouthfuls", set: "sea", act: "drink", grade: "cold", cam: C(960, 560, 2.6), to: C(960, 560, 2.8) },
  { say: "Then the food", set: "planks", act: "empty", grade: "cold", cam: C(860, 700, 2.8), to: C(860, 700, 3.0), pop: "LAST TIN", popColor: "red", popY: 440, popSize: 130 },
  // 16-18 HE ADAPTS: the wire hook (insert: a fish), rain in the life jacket
  { say: "You pull the wire", set: "planks", act: "wire", grade: "cold", cam: C(960, 620, 2.8), to: C(960, 620, 3.0),
    insert: { at: 1.7, act: "hook", cam: C(1000, 660, 3.6), to: C(1000, 660, 3.8) } },
  { say: "You catch a fish", set: "planks", act: "fish", grade: "cold", cam: C(1000, 700, 2.4), to: C(1000, 700, 2.6) },
  { say: "You catch rain", set: "sea", act: "rain", grade: "night", cam: C(960, 560, 2.2), to: C(960, 560, 2.5) },
  // 19-21 THE SHIP THAT DIDN'T STOP; weeks become months (time-lapse)
  { say: "A ship comes", set: "sea", act: "ship", grade: "cold", cam: C(1300, 560, 1.0), to: C(1300, 560, 1.1) },
  { say: "It doesn't", set: "sea", act: "away", grade: "red", cam: C(980, 560, 2.6), to: C(980, 560, 2.8) },
  { say: "Weeks", set: "sea", act: "lapse", cam: C(960, 520, 0.9), to: C(960, 560, 1.1) },
  // 22-24 THE SHARK (stylised)
  { say: "A shark", set: "sea", act: "shark", grade: "cold", cam: C(1050, 800, 1.4), to: C(1050, 800, 1.6), pop: "SHARK", popColor: "red", popY: 440, popSize: 150 },
  { say: "You fight", set: "sea", act: "fight", grade: "red", cam: C(980, 620, 2.0), to: C(980, 620, 2.2), rumble: { from: 0, amp: 6 } },
  { say: "You drink", set: "sea", act: "blood", grade: "red", cam: C(960, 560, 3.0), to: C(960, 560, 3.2) },
  // 25-27 PAYOFF: day 133, a fishing boat, hands pull him in
  { say: "Day 133", set: "sea", act: "boat", grade: "gold", cam: C(1300, 560, 1.0), to: C(1200, 560, 1.15), pop: "DAY 133", popColor: "amber", popY: 440, popSize: 160 },
  { say: "A fishing boat", set: "sea", act: "near", grade: "gold", cam: C(1180, 520, 1.6), to: C(1180, 520, 1.8) },
  { say: "They pull", set: "sea", act: "pull", grade: "gold", cam: C(1080, 520, 2.2), to: C(1080, 500, 2.4) },
  // 28-30 his name (once), the record, the question
  { say: "You're Poon Lim", set: "sea", act: "saved", grade: "gold", cam: C(1150, 480, 2.4), to: C(1150, 480, 2.6) },
  { say: "No one", set: "sea", act: "saved", grade: "gold", cam: C(1150, 500, 1.6), to: C(1100, 500, 0.5), moveSecs: 2.0 },
  { say: "Would you", set: "sea", act: "end", grade: "gold", cam: C(1150, 480, 2.4) },
];

const tl = buildTimeline(words, SPECS, 0.6);
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`raft: ${tl.missing} shots still use a placeholder spec`);

// ---- HUD: days adrift (rolls; fast through "weeks become months")
const S = (t: string) => tl.shot(t).from;
const PTS: [number, number][] = [[S("raft"), 1], [S("ration"), 3], [S("low"), 50], [S("wire"), 55], [S("ship"), 70], [S("weeks"), 75], [S("shark"), 115], [S("payoff") + f(0.3), 133]];
export const hud = (frame: number) => {
  if (frame < S("backstory")) return [{ label: "DAYS ADRIFT", value: "133", hot: true }];
  if (frame < S("raft") || frame >= S("name")) return [];
  return [{ label: "DAYS ADRIFT", value: String(Math.floor(roll(frame, PTS))), hot: frame >= S("low") }];
};
export const LABELS = [{ name: "POON LIM", role: "second steward, SS Benlomond", from: S("name"), to: tl.shot("name").to }];

export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["backstory", "raft", "ration", "weeks", "payoff"]) ev.push({ name: "swoosh", frame: S(t) - 8 });
  ev.push({ name: "blast", frame: S("torpedo") + f(0.25) });
  ev.push({ name: "bigsplash", frame: S("sinks") + f(0.8) });
  ev.push({ name: "bigsplash", frame: S("raft") });
  ev.push({ name: "snap", frame: S("shark") + f(0.4) });
  ev.push({ name: "chops2", frame: S("fight") + f(0.2), dur: 1.0 });
  ev.push({ name: "plane", frame: S("ship"), dur: 2.4 });
  ev.push({ name: "knock", frame: S("pulled") + f(0.3) });
  return ev.sort((a, b) => a.frame - b.frame);
};
export const QUESTION_FRAME = tl.shot("question").from;
