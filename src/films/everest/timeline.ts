// ON THE RIDGE (full-screen v4 + TRIAL RULES, see RULES-TRIAL.md): Lincoln Hall, Everest, May 2006. Script by the
// user. FIRST-PERSON: the screen shows what "you" see (your gloved hand, your boots, the faces leaning in), the first
// frame is the most intense one, something changes every 1-2 s, and sound design carries the first 45 s (music only
// arrives at the rescue). A LOOP: "And the night before," cuts back to the radio ("...you're dead").
import words from "../../../voice/everest/words.json";
import { BaseSpec, buildTimeline, C, f, SoundEvent } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "pov" | "kitchen" | "climbers" | "down" | "portrait";
export type Spec = BaseSpec & { set: SetId };

// pov world: the ridge/horizon at y ~300, the snow slope below, your boots at y ~1500, the radio at (960, 700)
const RADIO = { set: "pov" as const, act: "radio", grade: "cold", cam: C(960, 760, 1.7), to: C(960, 700, 2.8), moveSecs: 0.35, ease: "out" as const, rumble: { from: 0, amp: 7 } };
export const SPECS: Spec[] = [
  // 0-3 COLD OPEN: the radio (static), your own frozen boots, tilt up to the ridge, the edges blur
  { say: "You're dead", ...RADIO, pop: "DEAD", popColor: "red", popY: 440, popSize: 170 },
  { say: "That's what", set: "pov", act: "boots", grade: "cold", cam: C(960, 1560, 1.5), to: C(960, 1520, 1.7), whip: "up" },
  { say: "You're still", set: "pov", act: "boots", grade: "cold", cam: C(960, 1450, 1.4), to: C(960, 320, 1.1), moveSecs: 2.6, pop: "8,700 M", popColor: "white", popY: 440, popSize: 160 },
  { say: "How do you", set: "pov", act: "blur", grade: "cold", cam: C(960, 340, 1.1), to: C(960, 300, 1.7), moveSecs: 1.6 },
  // 4-6 the summit (a flash of prayer flags), the brain swelling (warp), hallucinations (flicker)
  { say: "You've just", set: "pov", act: "flags", grade: "gold", cam: C(960, 300, 1.5), to: C(960, 280, 1.8), pop: "MAY 2006", popColor: "white", popY: 440, popSize: 130,
    insert: { at: 0.85, act: "warp", grade: "red", cam: C(960, 320, 1.3), to: C(960, 320, 1.6) } },
  { say: "Now your brain", set: "pov", act: "warp", grade: "red", cam: C(960, 360, 1.4), to: C(960, 360, 2.0), rumble: { from: 0, amp: 5 } },
  { say: "You see things", set: "pov", act: "halluc", grade: "night", cam: C(960, 420, 1.2), to: C(1000, 420, 1.4),
    insert: { at: 0.75, act: "ghost", cam: C(1150, 480, 2.0), to: C(1150, 480, 2.3) } },
  // 7-9 dragged down (the sky and snow swap places; hands grab your jacket), grey, a face leans in
  { say: "Your guides", set: "pov", act: "drag", grade: "cold", cam: C(960, 300, 1.2, -28), to: C(960, 900, 1.3, 24), moveSecs: 1.0, rumble: { from: 0, amp: 9 },
    insert: { at: 1.0, act: "grab", cam: C(960, 700, 1.6, 8), to: C(960, 700, 1.8, -6), rumble: { from: 0, amp: 7 } } },
  { say: "You stop moving", set: "pov", act: "grey", cam: C(960, 640, 1.6), to: C(960, 620, 2.0) },
  { say: "You stop answering", set: "pov", act: "face", cam: C(960, 560, 2.4), to: C(960, 560, 2.8) },
  // 10-14 the radio in someone else's hand; footsteps walking away; night, wind (time-lapse)
  { say: "The radio says", set: "pov", act: "radio2", grade: "night", cam: C(960, 700, 2.2), to: C(960, 700, 2.5) },
  { say: "Their footsteps", set: "pov", act: "walkaway", grade: "night", cam: C(960, 820, 1.4), to: C(960, 760, 1.7) },
  { say: "Night", set: "pov", act: "night", grade: "night", cam: C(960, 300, 0.9), to: C(960, 300, 1.2), moveSecs: 2.4 },
  { say: "Wind", set: "pov", act: "night", merge: true, cam: C(960, 300, 1.2) },
  { say: "No one", set: "pov", act: "night", grade: "night", cam: C(960, 360, 1.3), to: C(960, 380, 1.6), rumble: { from: 0, amp: 4 } },
  // 15 the kitchen at home (warm): the phone rings
  { say: "Down in the valley", set: "kitchen", act: "phone", grade: "warm", cam: C(960, 640, 1.5), to: C(960, 680, 2.4), moveSecs: 2.6 },
  // 16-21 THEIR VIEW at sunrise: headlamps, a shape on the ridge, three hard cuts, the whole figure sitting up
  { say: "Sunrise", set: "climbers", act: "dawn", grade: "gold", cam: C(960, 420, 1.0), to: C(960, 400, 1.15) },
  { say: "Four climbers", set: "climbers", act: "spot", grade: "gold", cam: C(1000, 420, 1.0), to: C(1180, 470, 2.4), moveAt: 1.2, moveSecs: 1.6 },
  { say: "No hat", set: "climbers", act: "close", grade: "cold", cam: C(1190, 500, 4.2), hit: 0.05 },
  { say: "No gloves", set: "climbers", act: "close", grade: "cold", cam: C(1250, 470, 3.8), hit: 0.05 },
  { say: "Jacket open", set: "climbers", act: "close", grade: "cold", cam: C(1180, 420, 3.2), to: C(1180, 420, 3.4), hit: 0.05 },
  { say: "Sitting up", set: "climbers", act: "close", grade: "gold", cam: C(1180, 440, 1.9), hit: 0.05 },
  // 22-23 YOUR VIEW: their stunned faces; the quote (a slow push)
  { say: "You look", set: "pov", act: "faces", grade: "gold", cam: C(960, 560, 1.4), to: C(960, 540, 1.6) },
  { say: "\"I imagine", set: "pov", act: "faces", grade: "gold", cam: C(960, 520, 1.6), to: C(960, 500, 2.3), moveSecs: 2.4 },
  // 24-26 they turn their backs on the summit; your bandaged hands; a sunrise wide
  { say: "They give up", set: "down", act: "turn", grade: "gold", cam: C(960, 520, 1.3), to: C(960, 540, 1.5),
    insert: { at: 1.0, act: "carry", cam: C(960, 600, 1.0), to: C(1000, 640, 1.15) } },
  { say: "You lose", set: "down", act: "hands", grade: "warm", cam: C(960, 640, 1.6), to: C(960, 640, 1.8) },
  { say: "You keep", set: "down", act: "wide", grade: "gold", cam: C(960, 300, 0.9), to: C(960, 300, 0.75) },
  // 27-28 his name (once), and the LOOP back to the radio
  { say: "You're Lincoln", set: "portrait", act: "portrait", grade: "warm", cam: C(960, 600, 2.2), to: C(960, 600, 2.4) },
  { say: "And the night", ...RADIO, rumble: { from: 0.4, amp: 7 } },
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
