// __TITLE__ (vertical). One shot per narrated sentence, built by src/shared/v3/timeline.ts.
// Find moments BY NAME with the {tags} written in voice/__FILM__/script.json: tl.start("tag"), tl.shot("tag").
import words from "../../../voice/__FILM__/words.json";
import { BaseSpec, buildTimeline, C, f, roll, SoundEvent, step } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "stage";
export type Spec = BaseSpec & { set: SetId };

// one entry per narrated sentence, in order. While drafting, missing entries repeat the last one.
// Use `whip: "left" | "right" | "up" | "down"` on about 1 cut in 3 (fast whip-pan in, with motion blur).
// FRAMING: most cuts are wide/medium (zoom 0.8-1.4) and show WHO, WHERE and WHAT is happening (the character AND
// the thing they react to in the same frame). Face close-ups (zoom > 1.8) only for 1-2 emotional beats per scene;
// never two close-ups in a row. Inserts (an object filling the frame) only right after a wide that set it up.
// Add `say: "First words"` to any entry to make the build fail if the shot list drifts from the script.
export const SPECS: Spec[] = [
  { set: "stage", act: "hook", cam: C(960, 540, 1.6) },
];

// faster cuts (channel rule): any sentence longer than 1.6 s gets a second, re-framed cut
const tl = buildTimeline(words, SPECS, 0.8, { splitLongerThan: 1.6 });
export const { SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION } = tl;
if (tl.missing > 0) console.warn(`__FILM__: ${tl.missing} shots still use a placeholder spec`);

// ---- header flip (optional): the frame where line 2 changes, e.g. tl.start("payoff")
export const FLIP_FRAME = DURATION + 1;

// ---- counters: keep them in sync with the narration; clocks ROLL (see roll/step in the shared builder)
export const counters = (frame: number) => {
  const t = frame / 60;
  void f; void roll; void step;
  return [
    { label: "SECONDS", value: String(Math.floor(t)) },
  ];
};

// ---- sound events: whooshes into big new places, ticks on counter changes, 1-3 story accents (<= 12/min)
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  return ev.sort((a, b) => a.frame - b.frame);
};
