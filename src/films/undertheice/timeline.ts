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
  // 0 COLD OPEN: her face in the air pocket, then the reveal of the whole trap
  { say: "Her heart stopped", set: "stream", act: "hook", grade: "cold", cam: C(948, 470, 4.4), pop: "3+ HOURS", popColor: "white", popY: 420, popSize: 130,
    insert: { at: 1.55, cam: C(948, 470, 4.4), to: C(820, 420, 1.05), moveSecs: 0.9, ease: "out" } },
  // 1-2 BACKSTORY (warm evening light)
  { say: "May", set: "stream", act: "wide", grade: "warm", cam: C(760, 100, 0.85), pop: "1999", popColor: "white", popY: 420, popSize: 170 },
  { say: "Anna", set: "stream", act: "anna", grade: "warm", cam: C(520, 200, 3.2),
    insert: { at: 1.72, act: "friends", cam: C(560, 200, 2.6), to: C(860, 210, 2.4), moveSecs: 0.75 } },
  // 3 THE FALL: the crack, the drop, then trapped under the ice
  { say: "By a waterfall", set: "stream", act: "fall", grade: "warm", cam: C(580, 280, 2.0), hit: 1.0, rumble: { from: 0.5, to: 1.05, amp: 6 }, pop: "SLIPPED", popColor: "red", popY: 420,
    insert: { at: 2.62, act: "trapped", grade: "cold", cam: C(840, 470, 2.4), marks: [{ type: "arrow", from: [1150, 300], to: [990, 420], bend: -0.3, color: "red", at: 0.15 }, { type: "arrow", from: [1150, 680], to: [990, 545], bend: 0.3, color: "red", at: 0.3 }] } },
  // 4 THE SKIS: both friends straining above, Anna below
  { say: "Her friends grabbed", set: "stream", act: "skisAbove", grade: "cold", cam: C(590, 280, 3.0), marks: [{ type: "circle", x: 556, y: 300, r: 62, at: 0.55 }] },
  // 5 THE AIR POCKET, then the cold spreading
  { say: "Under the ice", set: "stream", act: "pocket", grade: "cold", cam: C(948, 470, 4.8), pop: "AIR", popY: 420, popSize: 150,
    insert: { at: 2.45, act: "cold", cam: C(860, 560, 1.4), to: C(880, 540, 1.55) } },
  // 6-7 SHE FADES; THE HEART STOPS
  { say: "After forty", set: "stream", act: "forty", grade: "cold", cam: C(930, 480, 3.0, -3), pop: "40 MIN", popColor: "white", popY: 420, popSize: 140 },
  { say: "Her heart stopped", set: "stream", act: "flat", grade: "red", cam: C(948, 470, 5.6), pop: "STOPPED", popColor: "red", popY: 420, popSize: 130 },
  // 8 THE RESCUE (night): the shovel bounces off; the second team cuts downstream and pulls her out
  { say: "Rescuers", set: "stream", act: "fail", grade: "night", cam: C(1020, 280, 1.9), pop: "DOWNSTREAM", popY: 420, popSize: 110,
    insert: { at: 1.45, act: "cut", cam: C(1250, 340, 1.6), to: C(1360, 330, 1.8) } },
  { say: "Eighty", set: "stream", act: "out", grade: "night", cam: C(1390, 290, 1.5), pop: "80 MIN", popColor: "white", popY: 420, popSize: 140 },
  // 10 CPR, then the flight
  { say: "Her friends started", set: "stream", act: "cpr", grade: "night", cam: C(1360, 250, 3.3), pop: "CPR", popY: 420,
    insert: { at: 1.55, act: "fly", cam: C(960, 470, 1.2), to: C(900, 480, 1.6) } },
  // 11 THE HOSPITAL: Dr. Gilbert's words (his own, CNN 2009), then her face
  { say: "\"She's ice cold", set: "hospital", act: "gilbert", grade: "clinic", cam: C(880, 560, 2.7),
    insert: { at: 2.45, act: "dead", grade: "cold", cam: C(975, 600, 5.0) } },
  { say: "Her body was", set: "hospital", act: "temp", grade: "cold", cam: C(540, 345, 2.0), to: C(540, 345, 2.15) },
  { say: "But doctors", set: "hospital", act: "saying", grade: "clinic", cam: C(850, 560, 1.6), to: C(845, 470, 2.6), ease: "inout", pop: "WARM", popY: 420, popSize: 150 },
  { say: "So they warmed", set: "hospital", act: "machine", grade: "clinic", cam: C(1120, 620, 1.5), marks: [{ type: "arrow", from: [1500, 380], to: [1330, 600], bend: 0.3, at: 0.35 }] },
  // 15 WHY SHE LIVED: the explainer
  { say: "The cold had", set: "explain", act: "why", cam: C(960, 470, 0.95) },
  // 16-17 THE LONG WAIT, the one silence, the heartbeat
  { say: "Over a hundred", set: "hospital", act: "staff", grade: "clinic", cam: C(960, 430, 0.95), pop: "100+ STAFF", popColor: "white", popY: 420, popSize: 120,
    insert: { at: 1.9, act: "watch", grade: "cold", cam: C(540, 345, 1.95), to: C(540, 345, 2.1), rumble: { from: 0.1, amp: 6 } } },
  { say: "At 22:15", set: "hospital", act: "beat", grade: "gold", cam: C(540, 345, 2.1), to: C(540, 345, 2.2), hit: 0.35, pop: "22:15", popColor: "white", popY: 420, popSize: 150 },
  // 18 AFTER: awake, paralysed
  { say: "Ten days", set: "ward", act: "wake", grade: "clinic", cam: C(960, 560, 2.0), pop: "DAY 10", popColor: "white", popY: 420, popSize: 140,
    insert: { at: 1.4, act: "para", grade: "cold", cam: C(1000, 555, 4.4) } },
  // 19-20 PAYOFF + the question
  { say: "Today", set: "reading", act: "xray", grade: "gold", cam: C(760, 430, 1.2), to: C(830, 480, 1.6) },
  { say: "Would you", set: "reading", act: "end", grade: "gold", cam: C(915, 540, 3.4) },
];

const tl = buildTimeline(words, SPECS, 0.8);
export const { SENTS, WORDS, SHOTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`undertheice: ${tl.missing} shots still use a placeholder spec`);
// the CPR shot's insert is the helicopter (a new place inside the same sentence): that cut renders the "heli" set
export const CUTS = tl.CUTS.map((c) => (c.spec.act === "fly" ? { ...c, spec: { ...c.spec, set: "heli" as SetId } } : c));

// ---- story clock (frames)
const OPEN_END = tl.shot("backstory").from;
const IN = tl.shot("danger").from + f(1.5);   // under the ice after the drop
const POCKET = tl.start("wait");
const M40 = tl.start("forty");
const FLAT = tl.start("flat");
const M80 = tl.start("eighty");
const TEMP = tl.start("temp");
const WARM0 = tl.start("machine");
const BEAT = tl.shot("grab").from + f(0.32);
const WAKE = tl.shot("wake").from;
const PAYOFF = tl.shot("payoff").from;
const WHY0 = tl.shot("why").from, WHY1 = tl.shot("why").to;

/** core body temperature at a frame (shared with the sets: the monitors show the same number) */
export const tempAt = (frame: number) => {
  if (frame >= WAKE) return 36.4;
  if (frame >= WARM0) return roll(frame, [[WARM0, 13.7], [BEAT, 15.2], [WAKE, 18]]); // slowly
  return roll(frame, [[IN, 37], [M40, 28], [FLAT, 26], [M80, 21], [TEMP, 13.7]]);
};
const hm = (m: number) => `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, "0")}`;
/** HUD: 1-2 emotional counters (reference: score the stakes, don't run a dashboard). */
export const hud = (frame: number) => {
  if (frame < OPEN_END) return [{ label: "NO PULSE", value: "3+ HRS", hot: true }];
  if (frame < IN || frame >= PAYOFF || (frame >= WHY0 && frame < WHY1)) return []; // no HUD over the explainer
  const temp = { label: "BODY", value: `${tempAt(frame).toFixed(1)}°C`, hot: tempAt(frame) < 30 };
  if (frame < FLAT) return [{ label: "UNDER ICE", value: `${Math.floor(roll(frame, [[IN, 0], [POCKET, 2], [M40, 40], [FLAT, 42]]))} MIN` }, temp];
  if (frame < BEAT) {
    const s = step<string>([[FLAT, "x"]], frame);
    return [{ label: "NO PULSE", value: hm(roll(frame, [[FLAT, 0], [M80, 38], [TEMP, 110], [BEAT, 180]])), hot: true, changedAt: s.at }, temp];
  }
  return [{ label: "NO PULSE", value: "3+ HRS" }, { label: "HEART", value: "BEATING", changedAt: BEAT }];
};

// ---- who is speaking / who this is
export const LABELS = [
  { name: "ANNA BÅGENHOLM", role: "29, doctor", from: SHOTS[2].from, to: SHOTS[2].from + f(1.7) },
  { name: "DR. MADS GILBERT", role: "head of emergency medicine", from: tl.shot("gilbert").from, to: tl.shot("gilbert").from + f(2.45) },
];

// ---- sound events: whooshes on new places, the story sounds (crack, splash, shovel, cut, rotor, monitor)
const sec = (a: number, b: number) => (b - a) / 60;
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["backstory", "gilbert", "why", "wake", "payoff"]) ev.push({ name: "swoosh", frame: tl.shot(t).from - 8 });
  const fall = tl.shot("danger").from;
  ev.push({ name: "bigcrack", frame: fall + f(0.55) });
  ev.push({ name: "bigsplash", frame: fall + f(1.45) });
  ev.push({ name: "tick", frame: FLAT });
  const res = tl.shot("rescue").from;
  ev.push({ name: "chops2", frame: res + f(0.2), dur: 1.1 });                 // the snow shovel bouncing off
  ev.push({ name: "chops2", frame: res + f(1.55), dur: 0.8 });                // the pointed shovel breaking through
  const h0 = tl.shot("cpr").from + f(1.55), h1 = tl.shot("cpr").to;
  ev.push({ name: "rotor", frame: h0, dur: sec(h0, h1) });
  const w0 = tl.shot("reach").from + f(1.9);
  ev.push({ name: "flatline", frame: w0, dur: sec(w0, BEAT) - 0.02 });       // the silence: only the flatline
  ev.push({ name: "thump", frame: BEAT + 2 });
  ev.push({ name: "beeps", frame: BEAT, dur: sec(BEAT, tl.shot("wake").to) - 0.3, period: 0.95 });
  return ev.sort((a, b) => a.frame - b.frame);
};
export const QUESTION_FRAME = tl.shot("question").from;
