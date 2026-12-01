// ON THE RIDGE (full-screen v4 + TRIAL RULES, see RULES-TRIAL.md): Lincoln Hall, Everest, May 2006. Script by the
// user. FIRST-PERSON: the screen shows what "you" see (your gloved hand, your boots, the faces leaning in), the first
// frame is the most intense one, something changes every 1-2 s, and sound design carries the first 45 s (music only
// arrives at the rescue). A LOOP: "And the night before," cuts back to the radio ("...you're dead").
import words from "../../../voice/everest/words.json";
import { BaseSpec, buildTimeline, C, f, SoundEvent } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "pov" | "ridge" | "kitchen" | "climbers" | "down" | "portrait";
export type Spec = BaseSpec & { set: SetId };

// REMAKE (user's shot list): third person on the ridge; first person (👁) only for the radio in his hand (0:01), the
// hallucinations, the climbers standing over him, and the loop cut. Ridge world: Hall sits at (960, 840), the radio at
// (1110, 836), the guides to the right; the summit pyramid to the left; the cloud sea far below (for the pull-back).
const OPEN = { set: "ridge" as const, act: "slumped", grade: "cold", cam: C(980, 700, 2.0), to: C(1110, 800, 3.6), moveSecs: 0.35, ease: "out" as const, rumble: { from: 0, amp: 5 } };
export const SPECS: Spec[] = [
  // 0-3 COLD OPEN: slumped on the ridge, the radio crackling (snap zoom); YOUR radio, then the guides radioing down;
  // a fast pull-back to the knife-edge; a slow push back in
  { say: "You're dead", ...OPEN, pop: "DEAD", popColor: "red", popY: 440, popSize: 170 },
  { say: "That's what", set: "ridge", act: "povradio", grade: "cold", cam: C(960, 760, 1.9), to: C(960, 720, 2.3), rumble: { from: 0, amp: 6 },
    insert: { at: 0.85, act: "guides", cam: C(1500, 600, 2.0), to: C(1480, 600, 2.2) } },
  { say: "You're still", set: "ridge", act: "slumped", grade: "cold", cam: C(960, 760, 1.6), to: C(960, 900, 0.3), moveSecs: 1.1, ease: "out", pop: "8,700 M", popColor: "white", popY: 440, popSize: 160 },
  { say: "How do you", set: "ridge", act: "slumped", grade: "cold", cam: C(960, 900, 0.3), to: C(960, 760, 0.75), moveSecs: 1.6 },
  // 4-6 the summit (one second, arms raised), staggering, holding his head; 👁 the hallucinations
  { say: "You've just", set: "ridge", act: "summit", grade: "gold", cam: C(960, 560, 1.6), to: C(960, 560, 1.8), pop: "MAY 2006", popColor: "white", popY: 440, popSize: 130,
    insert: { at: 0.95, act: "stagger", grade: "red", cam: C(940, 600, 2.0), to: C(940, 600, 2.3), rumble: { from: 0, amp: 4 } } },
  { say: "Now your brain", set: "ridge", act: "stagger", grade: "red", cam: C(940, 560, 2.6), to: C(940, 560, 3.2), rumble: { from: 0, amp: 6 } },
  { say: "You see things", set: "pov", act: "halluc", grade: "night", cam: C(960, 420, 1.2), to: C(1000, 420, 1.4),
    insert: { at: 0.75, act: "ghost", cam: C(1150, 480, 2.0), to: C(1150, 480, 2.3) } },
  // 7-11 the guides haul him (the sun lowering), shake him, his head drops, the radio, they walk away
  { say: "Your guides", set: "ridge", act: "drag", grade: "warm", cam: C(960, 640, 1.5), to: C(1000, 640, 1.6),
    insert: { at: 1.0, act: "drag", cam: C(1100, 560, 0.9), to: C(1100, 560, 0.95) } },
  { say: "You stop moving", set: "ridge", act: "shake", grade: "night", cam: C(1020, 660, 2.6), to: C(1020, 660, 2.8), rumble: { from: 0, amp: 3 } },
  { say: "You stop answering", set: "ridge", act: "drop", grade: "night", cam: C(960, 640, 3.2), to: C(960, 660, 3.5) },
  { say: "The radio says", set: "ridge", act: "listen", grade: "night", cam: C(1080, 520, 3.0), to: C(1080, 520, 3.2) },
  { say: "Their footsteps", set: "ridge", act: "walkaway", grade: "night", cam: C(1200, 760, 1.0), to: C(1250, 760, 1.1) },
  // 12-14 night (time-lapse, the camera locked on him)
  { say: "Night", set: "ridge", act: "night", grade: "night", cam: C(980, 700, 1.8), to: C(980, 700, 1.9) },
  { say: "Wind", set: "ridge", act: "night", merge: true, cam: C(980, 700, 1.9) },
  { say: "No one", set: "ridge", act: "night", grade: "night", cam: C(980, 700, 2.4), to: C(980, 700, 2.9), rumble: { from: 0, amp: 4 } },
  // 15 home (warm): the phone
  { say: "Down in the valley", set: "kitchen", act: "phone", grade: "warm", cam: C(960, 640, 1.5), to: C(960, 680, 2.4), moveSecs: 2.6 },
  // 16-21 dawn: four headlamps climbing; one points; zoom to the shape; three hard close-ups; sitting upright
  { say: "Sunrise", set: "climbers", act: "dawn", grade: "gold", cam: C(820, 620, 0.9), to: C(840, 600, 1.0) },
  { say: "Four climbers", set: "climbers", act: "spot", grade: "gold", cam: C(700, 800, 1.3), to: C(1180, 470, 2.4), moveAt: 1.3, moveSecs: 1.4 },
  { say: "No hat", set: "climbers", act: "close", grade: "cold", cam: C(1190, 500, 4.2), hit: 0.05 },
  { say: "No gloves", set: "climbers", act: "close", grade: "cold", cam: C(1250, 470, 3.8), hit: 0.05 },
  { say: "Jacket open", set: "climbers", act: "close", grade: "cold", cam: C(1180, 420, 3.2), to: C(1180, 420, 3.4), hit: 0.05 },
  { say: "Sitting up", set: "climbers", act: "close", grade: "gold", cam: C(1180, 440, 1.9), hit: 0.05 },
  // 22 👁 his view: the four standing over him, stunned; 23 over the shoulder: he looks up at them, calm (the quote)
  { say: "You look", set: "pov", act: "faces", grade: "gold", cam: C(960, 560, 1.4), to: C(960, 540, 1.6) },
  { say: "\"I imagine", set: "climbers", act: "ots", grade: "gold", cam: C(1160, 360, 1.5), to: C(1180, 400, 2.1), moveSecs: 2.4 },
  // 24-26 they give up the summit and carry him down; bandaged hands; a sunrise wide
  { say: "They give up", set: "down", act: "turn", grade: "gold", cam: C(960, 520, 1.3), to: C(960, 540, 1.5),
    insert: { at: 1.0, act: "carry", cam: C(960, 600, 1.0), to: C(1000, 640, 1.15) } },
  { say: "You lose", set: "down", act: "hands", grade: "warm", cam: C(960, 640, 1.6), to: C(960, 640, 1.8) },
  { say: "You keep", set: "down", act: "wide", grade: "gold", cam: C(960, 300, 0.9), to: C(960, 300, 0.75) },
  // 27-28 his name (once), and the LOOP back to the opening frame
  { say: "You're Lincoln", set: "portrait", act: "portrait", grade: "warm", cam: C(960, 600, 2.2), to: C(960, 600, 2.4) },
  { say: "And the night", ...OPEN, rumble: { from: 0.3, amp: 5 } },
];

const tl = buildTimeline(words, SPECS, 0.25);
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`everest: ${tl.missing} shots still use a placeholder spec`);

const S = (t: string) => tl.shot(t).from;
export const hud = (frame: number) => {
  if (frame < S("radio") || frame >= S("before")) return [{ label: "RADIO REPORT", value: "DEAD", hot: true }];
  if (frame < S("sunrise") && frame >= S("still") && frame < S("family")) return [{ label: "ALTITUDE", value: "8,700 M", hot: frame >= S("leave") }];
  return [];
};
export const LABELS = [{ name: "LINCOLN HALL", role: "Everest, May 2006", from: S("name"), to: tl.shot("name").to }];

// ---- sound design (RULES-TRIAL 4): static, wind, a heartbeat, the ringing, voices, the drag, one click, footsteps,
// the phone, crampons, three hits, the silence before the quote; music arrives only at the rescue
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  ev.push({ name: "static", frame: 0, dur: 0.9 });
  ev.push({ name: "static", frame: S("radio") + 30, dur: 0.6 });
  ev.push({ name: "heartbeat", frame: S("ask"), dur: (S("drag") - S("ask")) / 60 });
  ev.push({ name: "ring", frame: S("brain"), dur: 2.6 });
  ev.push({ name: "murmur", frame: S("see"), dur: 1.8 });
  ev.push({ name: "creak", frame: S("drag") + 10 });
  ev.push({ name: "pant", frame: S("drag"), dur: 2.0 });
  ev.push({ name: "static", frame: S("leave"), dur: 0.35 });
  ev.push({ name: "steps", frame: S("fade"), dur: 1.6 });
  ev.push({ name: "phone", frame: S("family") + 10, dur: 2.1 });
  ev.push({ name: "steps", frame: S("four"), dur: 2.4 });
  for (const t of ["nohat", "nogloves", "jacket"]) ev.push({ name: "hitlow", frame: S(t) + 3 });
  ev.push({ name: "static", frame: S("before") + 6, dur: 1.0 });
  return ev.sort((a, b) => a.frame - b.frame);
};
export const T_MOMENTS = { quote: S("quote") };
void f;
