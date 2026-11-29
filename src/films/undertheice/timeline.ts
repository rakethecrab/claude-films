// UNDER THE ICE v4 (full-screen, reference study 2). One Spec per narrated sentence; `insert:` cuts to a new detail
// inside a sentence. Moments are found BY NAME with the {tags} in voice/undertheice/script.json.
// Cameras are in WORLD coordinates; the phone shows world x cam±540/z, y cam±960/z (FullFilm).
// Pops are in PHONE pixels (x from the left, y from the top); keep them inside x 120..900, y 380..900.
import words from "../../../voice/undertheice/words.json";
import { BaseSpec, buildTimeline, C, f, roll, SoundEvent, step } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "stream" | "heli" | "hospital" | "explain" | "ward" | "reading";
export type Spec = BaseSpec & { set: SetId };

export const SPECS: Spec[] = [
  // 0 COLD OPEN: Anna under the ice, hands on it, the ice clearly above; then the reveal of the whole trap
  { say: "Her heart stopped", set: "stream", act: "hook", grade: "cold", cam: C(910, 450, 2.7), pop: "3+ HOURS", popColor: "white", popY: 420, popSize: 130,
    insert: { at: 1.5, cam: C(910, 450, 2.7), to: C(820, 420, 1.05), moveSecs: 0.9, ease: "out" } },
  // 1-2 BACKSTORY (warm evening light)
  { say: "May", set: "stream", act: "wide", grade: "warm", cam: C(760, 100, 0.85), pop: "1999", popColor: "white", popY: 420, popSize: 170 },
  { say: "Anna", set: "stream", act: "anna", grade: "warm", cam: C(520, 200, 3.2),
    insert: { at: 1.95, act: "friends", cam: C(560, 210, 2.4), to: C(860, 220, 2.0), moveSecs: 0.75 } },
  // 3 THE FALL: the crack under her skis, the drop, then trapped under the ice
  { say: "By a waterfall", set: "stream", act: "fall", grade: "warm", cam: C(580, 280, 2.0), hit: 1.25, rumble: { from: 0.75, to: 1.3, amp: 6 }, pop: "SLIPPED", popColor: "red", popY: 420,
    insert: { at: 3.2, act: "trapped", grade: "cold", cam: C(840, 470, 2.4), marks: [{ type: "arrow", from: [1150, 300], to: [990, 420], bend: -0.3, color: "red", at: 0.1 }, { type: "arrow", from: [1150, 680], to: [990, 545], bend: 0.3, color: "red", at: 0.25 }] } },
  // 4 THE SKIS: both friends straining above, Anna below
  { say: "Her friends grabbed", set: "stream", act: "skisAbove", grade: "cold", cam: C(590, 280, 3.0), marks: [{ type: "circle", x: 556, y: 300, r: 62, at: 0.55 }] },
  // 5 THE AIR POCKET (tight), then the cold spreading (wide)
  { say: "Under the ice", set: "stream", act: "pocket", grade: "cold", cam: C(948, 470, 4.6), pop: "AIR", popY: 420, popSize: 150,
    insert: { at: 2.45, act: "cold", cam: C(900, 600, 1.6), to: C(910, 580, 1.75) } },
  // 6-7 SHE FADES (a tilted medium); THE HEART STOPS (a tight red punch)
  { say: "After forty", set: "stream", act: "forty", grade: "cold", cam: C(880, 500, 1.9, -4), pop: "40 MIN", popColor: "white", popY: 420, popSize: 140 },
  { say: "Her heart stopped", set: "stream", act: "flat", grade: "red", cam: C(948, 485, 5.6), pop: "STOPPED", popColor: "red", popY: 420, popSize: 130 },
  // 8 THE RESCUE (night): the shovel bounces off; the second team cuts downstream and pulls her out
  { say: "Rescuers", set: "stream", act: "fail", grade: "night", cam: C(1020, 280, 1.9),
    insert: { at: 1.75, act: "cut", cam: C(1250, 340, 1.6), to: C(1360, 330, 1.8) } },
  { say: "Eighty", set: "stream", act: "out", grade: "night", cam: C(1390, 290, 1.5), pop: "80 MIN", popColor: "white", popY: 420, popSize: 140 },
  // 10 CPR, then the flight
  { say: "Her friends started", set: "stream", act: "cpr", grade: "night", cam: C(1360, 250, 3.3), pop: "CPR", popY: 420,
    insert: { at: 1.35, act: "fly", cam: C(960, 460, 0.95), to: C(930, 470, 1.15) } },
  // 11 THE HOSPITAL: Dr. Gilbert's own words (CNN 2009), then her face
  { say: "\"She's ice cold", set: "hospital", act: "gilbert", grade: "clinic", cam: C(920, 560, 2.7),
    insert: { at: 2.75, act: "dead", grade: "cold", cam: C(975, 600, 5.0) } },
  { say: "Her body was", set: "hospital", act: "temp", grade: "cold", cam: C(540, 345, 1.6), to: C(540, 345, 1.75) },
  { say: "But doctors", set: "hospital", act: "saying", grade: "clinic", cam: C(850, 560, 1.6), to: C(845, 470, 2.6), pop: "WARM", popY: 420, popSize: 150 },
  { say: "So they warmed", set: "hospital", act: "machine", grade: "clinic", cam: C(1230, 620, 1.5), marks: [{ type: "arrow", from: [1060, 330], to: [1300, 590], bend: -0.3, at: 0.35 }] },
  // 15-17 HOURS PASS; the one silence (only the flatline); the heartbeat ON the word "beat"
  { say: "Hours passed", set: "hospital", act: "staff", grade: "clinic", cam: C(950, 560, 1.35) },
  { say: "Still no pulse", set: "hospital", act: "watch", grade: "cold", cam: C(540, 345, 1.6),
    insert: { at: 0.95, act: "watch", cam: C(640, 540, 2.6), to: C(640, 530, 2.8), rumble: { from: 0.05, amp: 6 } } },
  { say: "At 22:15", set: "hospital", act: "beat", grade: "cold", cam: C(540, 345, 1.6), to: C(540, 345, 1.7), pop: "BEAT", popY: 420, popSize: 160,
    insert: { at: 1.72, act: "beatFace", grade: "gold", cam: C(975, 600, 4.2), to: C(975, 600, 4.5) } },
  // 18 WHY SHE LIVED: the explainer
  { say: "The cold had", set: "explain", act: "why", cam: C(960, 470, 0.95) },
  // 19 AFTER: awake, paralysed
  { say: "Ten days", set: "ward", act: "wake", grade: "clinic", cam: C(975, 560, 3.0), pop: "DAY 10", popColor: "white", popY: 420, popSize: 140,
    insert: { at: 1.4, act: "para", grade: "cold", cam: C(1000, 555, 4.4) } },
  // 20-21 PAYOFF + the question (callback to the hook)
  { say: "Today", set: "reading", act: "xray", grade: "gold", cam: C(860, 600, 2.0), to: C(880, 620, 2.4) },
  { say: "Would you", set: "reading", act: "end", grade: "gold", cam: C(905, 640, 2.8) },
];

const tl = buildTimeline(words, SPECS, 0.8);
export const { SENTS, WORDS, SHOTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`undertheice: ${tl.missing} shots still use a placeholder spec`);
// the CPR shot's insert is the helicopter (a new place inside the same sentence): that cut renders the "heli" set
export const CUTS = tl.CUTS.map((c) => (c.spec.act === "fly" ? { ...c, spec: { ...c.spec, set: "heli" as SetId } } : c));

// ---- story clock (frames)
const OPEN_END = tl.shot("backstory").from;
const IN = tl.shot("danger").from + f(1.9);   // under the ice after the drop
const POCKET = tl.start("wait");
const M40 = tl.start("forty");
const FLAT = tl.start("flat");
const M80 = tl.start("eighty");
const TEMP = tl.start("temp");
const WARM0 = tl.start("machine");
const BEAT = tl.shot("grab").from + f(1.72); // ON the word "beat"
const WAKE = tl.shot("wake").from;
const PAYOFF = tl.shot("payoff").from;
const WHY0 = tl.shot("why").from, WHY1 = tl.shot("why").to;

/** core body temperature at a frame (shared with the sets: the monitors show the same number) */
export const tempAt = (frame: number) => {
  if (frame >= WAKE) return 36.4;
  if (frame >= WARM0) return roll(frame, [[WARM0, 13.7], [BEAT, 15.2], [WAKE, 18]]); // slowly
  return roll(frame, [[IN, 37], [M40, 28], [FLAT, 26], [M80, 21], [TEMP, 13.7]]);
};
/** HUD: 1-2 emotional counters (reference: score the stakes, don't run a dashboard). */
const hm = (m: number) => `${Math.floor(m / 60)}H ${String(Math.floor(m % 60)).padStart(2, "0")}M`;
export const hud = (frame: number) => {
  if (frame < OPEN_END) return [{ label: "NO PULSE", value: "3+ HRS", hot: true }];
  if (frame < IN || frame >= PAYOFF || (frame >= WHY0 && frame < WHY1)) return []; // no HUD over the explainer
  const temp = { label: "BODY", value: `${tempAt(frame).toFixed(1)}°C`, hot: tempAt(frame) < 30 };
  if (frame < FLAT) return [{ label: "UNDER ICE", value: `${Math.floor(roll(frame, [[IN, 0], [POCKET, 2], [M40, 40], [FLAT, 42]]))} MIN` }, temp];
  if (frame < BEAT) {
    const s = step<string>([[FLAT, "x"]], frame);
    return [{ label: "NO PULSE", value: hm(roll(frame, [[FLAT, 0], [M80, 38], [TEMP, 110], [BEAT - f(0.2), 180]])), hot: true, changedAt: s.at }, temp];
  }
  return [{ label: "NO PULSE", value: "3+ HRS", changedAt: BEAT }, { label: "HEART", value: "BEATING", changedAt: BEAT }];
};

// ---- who is speaking / who this is
export const LABELS = [
  { name: "ANNA BÅGENHOLM", role: "29, doctor", from: SHOTS[2].from, to: SHOTS[2].from + f(1.7) },
  { name: "DR. MADS GILBERT", role: "his words (CNN, 2009)", from: tl.shot("gilbert").from, to: tl.shot("gilbert").from + f(2.7) },
];

// ---- sound events: whooshes on new places, the story sounds (crack, splash, shovel, cut, rotor, monitor)
const sec = (a: number, b: number) => (b - a) / 60;
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["backstory", "gilbert", "why", "payoff"]) ev.push({ name: "swoosh", frame: tl.shot(t).from - 8 });
  const fall = tl.shot("danger").from;
  ev.push({ name: "bigcrack", frame: fall + f(0.8) });
  ev.push({ name: "bigsplash", frame: fall + f(1.75) });
  ev.push({ name: "tick", frame: FLAT });
  const res = tl.shot("rescue").from;
  ev.push({ name: "chops2", frame: res + f(0.2), dur: 1.1 });                 // the snow shovel bouncing off
  ev.push({ name: "chops2", frame: res + f(2.45), dur: 0.8 });                // the pointed shovel breaking through
  const h0 = tl.shot("cpr").from + f(1.35), h1 = tl.shot("cpr").to;
  ev.push({ name: "rotor", frame: h0, dur: sec(h0, h1) });
  const w0 = SHOTS[16].from;                                                   // "Still no pulse." + the silence
  ev.push({ name: "flatline", frame: w0, dur: sec(w0, BEAT) - 0.02 });       // the silence: only the flatline
  ev.push({ name: "thump", frame: BEAT + 2 });
  ev.push({ name: "beeps", frame: BEAT, dur: sec(BEAT, tl.shot("wake").to) - 0.3, period: 0.95 });
  return ev.sort((a, b) => a.frame - b.frame);
};
export const QUESTION_FRAME = tl.shot("question").from;
