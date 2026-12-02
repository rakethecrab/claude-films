// THE CELL (full-screen v4 + TRIAL RULES): Ludger Sylbaris, Saint-Pierre, Martinique, 8 May 1902. Script by the user.
// Dark skin + a bright red shirt in every shot (he stands out against grey stone and an orange sky). No word-by-word
// captions: each shot carries a 3-4 word caption (a pop) placed above or below him, never over him. A LOOP: "And that
// morning," cuts back to the bars shaking (the opening frame).
import words from "../../../voice/cell/words.json";
import { BaseSpec, buildTimeline, C, SoundEvent } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "cell" | "outside" | "ruins";
export type Spec = BaseSpec & { set: SetId };

// cell world: floor 840, he stands at x ~900 (head ~y 520); the door grate in front (depth 1.3); a small barred
// window behind him at (1180, 260) showing the mountain
const CAP = { popColor: "white" as const, popX: 120 };
const OPEN = { set: "cell" as const, act: "bars", grade: "warm", cam: C(960, 560, 3.8), to: C(960, 560, 4.0), rumble: { from: 0, amp: 7 } };
export const SPECS: Spec[] = [
  { say: "A volcano", ...OPEN, ...CAP, pop: "A VOLCANO. 30,000 PEOPLE.", popY: 300, popSize: 66 },
  { say: "You're locked", set: "cell", act: "slam", grade: "warm", cam: C(960, 560, 3.8), to: C(940, 520, 1.6), moveSecs: 0.3, ease: "out", ...CAP, pop: "LOCKED IN A CELL.", popY: 1380, popSize: 76 },
  { say: "How do you", set: "cell", act: "sweat", grade: "warm", cam: C(910, 540, 2.2), to: C(910, 520, 3.2), moveSecs: 1.4, ...CAP, pop: "HOW DO YOU SURVIVE?", popY: 300, popSize: 70 },
  { say: "Your cell", set: "cell", act: "wall", grade: "cold", cam: C(500, 400, 1.8), to: C(1180, 280, 2.2), moveSecs: 2.6, ...CAP, pop: "THICK STONE WALLS.", popY: 1380, popSize: 74 },
  { say: "Just before", set: "outside", act: "calm", grade: "warm", cam: C(960, 300, 0.9), to: C(960, 260, 1.0) },
  { say: "The mountain", set: "outside", act: "blast", grade: "red", cam: C(960, 100, 0.8), to: C(960, 60, 0.7), rumble: { from: 0, amp: 10 }, ...CAP, pop: "THE MOUNTAIN EXPLODES.", popColor: "red", popY: 1400, popSize: 66 },
  { say: "A cloud", set: "outside", act: "cloud", grade: "red", cam: C(1000, 500, 1.1), to: C(1000, 400, 0.6), moveSecs: 2.4, ...CAP, pop: "A CLOUD OF FIRE.", popColor: "red", popY: 1400, popSize: 74 },
  { say: "Heat blasts", set: "cell", act: "heat", grade: "red", cam: C(760, 600, 2.4), to: C(740, 600, 2.7), rumble: { from: 0, amp: 5 } },
  { say: "You hold", set: "cell", act: "hold", grade: "red", cam: C(700, 600, 3.2), to: C(700, 600, 3.5), ...CAP, pop: "HOLD YOUR BREATH.", popY: 300, popSize: 74 },
  { say: "Then, silence", set: "cell", act: "silence", grade: "cold", cam: C(700, 600, 2.6), to: C(700, 600, 2.8) },
  { say: "Four days", set: "ruins", act: "hear", grade: "cold", cam: C(1000, 520, 1.0), to: C(1060, 520, 1.15), ...CAP, pop: "DAY 4. SOMEONE SHOUTING.", popY: 300, popSize: 64,
    insert: { at: 1.6, act: "arm", cam: C(1300, 560, 2.6), to: C(1300, 560, 2.8) } },
  { say: "You're Ludger", set: "cell", act: "door", grade: "gold", cam: C(900, 560, 2.2), to: C(900, 560, 2.4), ...CAP, pop: "LUDGER SYLBARIS · 1902", popColor: "amber", popY: 300, popSize: 66 },
  { say: "And that morning", ...OPEN },
];

const tl = buildTimeline(words, SPECS, 0.25);
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`cell: ${tl.missing} shots still use a placeholder spec`);

const S = (t: string) => tl.shot(t).from;
// ---- HUD: the clock (from "How do you..."), the eruption just before 8 (USGS: 7:52), then DAY 4
export const hud = (frame: number) => {
  if (frame < S("ask") || frame >= S("loop")) return [];
  if (frame >= S("rescue")) return frame >= S("name") ? [] : [{ label: "", value: "DAY 4", hot: true, changedAt: S("rescue") }];
  if (frame >= S("explodes")) return [{ label: "", value: "7:52 AM", hot: true, changedAt: S("explodes") }];
  return [{ label: "", value: "7:50 AM" }];
};
export const LABELS: { name: string; role: string; from: number; to: number }[] = [];

export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  ev.push({ name: "chops", frame: 2, dur: 1.4 });                 // the bars rattling
  ev.push({ name: "clang", frame: S("locked") + 6 });             // the iron door slams
  ev.push({ name: "heartbeat", frame: S("ask") + 20, dur: 1.8 });
  ev.push({ name: "scrape", frame: S("walls") + 40 });
  ev.push({ name: "blast", frame: S("explodes") + 10 });
  ev.push({ name: "fallwhoosh", frame: S("cloud") });             // the roar of the cloud
  ev.push({ name: "pant", frame: S("heat") + 20, dur: 1.2 });
  ev.push({ name: "thump", frame: S("silence") + 70 });           // one cough
  ev.push({ name: "steps", frame: S("rescue") + 100, dur: 1.2 });
  ev.push({ name: "creak", frame: S("name") + 6 });               // the door creaks open
  ev.push({ name: "chops", frame: S("loop") + 4, dur: 1.0 });
  return ev.sort((a, b) => a.frame - b.frame);
};
