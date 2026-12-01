// Shared shot-list builder for vertical films. The narration's word timings (voice/<film>/words.json) drive
// everything: one shot per sentence, the cut lands 4 frames before the first word, keyword pops sit on the key
// word, caption keywords take their pop's colour. Lines tagged "{name}" in script.json are found BY NAME
// (tl.idx("flip"), tl.start("flip"), tl.shot("flip")), so script edits never break counters, music or sound cues.
export const FPS = 60;
export const f = (s: number) => Math.round(s * FPS);
export type Cam = { x: number; y: number; z: number };
export const C = (x: number, y: number, z: number): Cam => ({ x, y, z });
export type PopColor = "amber" | "red" | "white";
export type ShotMark =
  | { type: "circle"; x: number; y: number; r: number; color?: PopColor; at?: number }
  | { type: "arrow"; from: [number, number]; to: [number, number]; bend?: number; color?: PopColor; at?: number };
export type BaseSpec = {
  set: string; act: string; cam: Cam; to?: Cam; moveSecs?: number;
  /** seconds into the shot before the explicit move (`to`) starts (e.g. hold the medium, then snap-zoom) */
  moveAt?: number;
  pop?: string; popColor?: PopColor; popSize?: number; popX?: number; popY?: number; hit?: number;
  /** optional safety check: the sentence must start with these words (catches a shot list that drifted) */
  say?: string;
  /** whip-pan into this shot: a fast slide from that side with motion blur (about 1 cut in 3) */
  whip?: "left" | "right" | "up" | "down";
  /** a building camera shake (seconds into the shot; ramps from 0 at `from` to `amp` px at `to`, default the shot end) */
  rumble?: { from: number; to?: number; amp: number };
  /** hand-drawn annotations in WORLD coordinates (they move with the camera): dashed circles and curved arrows */
  marks?: ShotMark[];
};
export type Sentence = { id: string; beat: number; s: number; e: number; text: string; tag?: string };
export type Word = { w: string; s: number; e: number; key: boolean; hot?: boolean; sent: string; beat: number };
export type WordsJson = { duration: number; sentences: Sentence[]; words: Word[] };
export type Shot<S> = { i: number; spec: S; from: number; to: number; popAt: number; tOffset?: number; popUntil?: number };
export const POP_HEX: Record<PopColor, string> = { red: "#FF5B4F", white: "#FFFFFF", amber: "#FFB23F" };

export type BuildOpts = {
  /** faster cuts: any sentence longer than this (seconds) gets a second, re-framed shot of the same moment */
  splitLongerThan?: number;
};
export function buildTimeline<S extends BaseSpec>(words: WordsJson, specs: S[], tail = 0.8, opts: BuildOpts = {}) {
  const SENTS = words.sentences;
  const WORDS = words.words.map((w) => ({ ...w, w: w.w.replace(/[*^]/g, "") }));
  if (specs.length > SENTS.length) throw new Error(`SPECS has ${specs.length} entries but the script has ${SENTS.length} sentences`);
  // a draft shot list may be shorter: missing shots repeat the last spec (fill them in before the final render)
  const full = SENTS.map((_, i) => specs[i] ?? specs[specs.length - 1]);
  full.forEach((sp, i) => {
    if (sp.say && !SENTS[i].text.toLowerCase().startsWith(sp.say.toLowerCase()))
      throw new Error(`shot ${i} expects "${sp.say}..." but sentence ${i} is "${SENTS[i].text}"`);
  });
  const KEY_COLORS: Record<string, string> = {};
  SENTS.forEach((st, i) => { const c = full[i].popColor; if (c) KEY_COLORS[st.id] = POP_HEX[c]; });
  const DURATION = f(words.duration + tail);
  const SHOTS: Shot<S>[] = SENTS.map((s, i) => {
    const kw = WORDS.find((w) => w.sent === s.id && w.key) ?? WORDS.find((w) => w.sent === s.id);
    return { i, spec: full[i], from: i === 0 ? 0 : Math.max(0, f(s.s) - 4), to: DURATION, popAt: f(kw ? kw.s : s.s) - 2 };
  });
  SHOTS.forEach((sh, k) => (sh.to = k < SHOTS.length - 1 ? SHOTS[k + 1].from : DURATION));
  // CUTS = what is actually on screen. With splitLongerThan, a long sentence is cut in two: the second half is the
  // same set and action (animation time continues via tOffset), re-framed (alternately tighter / wider, nudged
  // sideways) so the picture changes about every second. Pops stay up until the sentence's last cut.
  const CUTS: Shot<S>[] = [];
  SHOTS.forEach((sh, k) => {
    const len = (sh.to - sh.from) / FPS;
    if (!opts.splitLongerThan || len <= opts.splitLongerThan || sh.spec.to) { CUTS.push({ ...sh, popUntil: sh.to }); return; }
    const mid = sh.from + Math.round((sh.to - sh.from) / 2);
    const c = sh.spec.cam;
    // the extra cut must help the viewer read the scene: a close shot is followed by a WIDER one that shows where
    // we are and what is happening; only an already-wide shot may push in, and never into a face close-up.
    const wide = c.z >= 1.3 || k % 2 === 0;
    const cam2: Cam = wide
      ? { x: c.x + (k % 2 ? -50 : 50), y: c.y + 30, z: Math.max(0.75, Math.min(c.z * 0.7, 1.1)) }
      : { x: c.x + (k % 2 ? 40 : -40), y: c.y - 15, z: Math.min(c.z * 1.2, 1.3) };
    CUTS.push({ ...sh, to: mid, popUntil: sh.to });
    CUTS.push({ ...sh, spec: { ...sh.spec, cam: cam2, hit: undefined, marks: undefined }, from: mid, tOffset: (mid - sh.from) / FPS, popUntil: sh.to, popAt: sh.popAt });
  });
  const idx = (tag: string) => {
    const i = SENTS.findIndex((s) => s.tag === tag);
    if (i < 0) throw new Error(`no line tagged {${tag}} in script.json`);
    return i;
  };
  // framing check: most cuts must show the situation, not just a face
  const close = CUTS.filter((c) => c.spec.cam.z > 1.8).length;
  if (CUTS.length > 6 && close / CUTS.length > 0.25)
    console.warn(`framing: ${close}/${CUTS.length} cuts are close-ups (zoom > 1.8); keep it under 25 % so viewers can tell what is happening`);
  return {
    SENTS, WORDS, SHOTS, CUTS, KEY_COLORS, DURATION, missing: SENTS.length - specs.length,
    idx,
    /** frame where the tagged sentence's first word starts */
    start: (tag: string) => f(SENTS[idx(tag)].s),
    /** frame where the tagged sentence's last word ends */
    end: (tag: string) => f(SENTS[idx(tag)].e),
    shot: (tag: string) => SHOTS[idx(tag)],
  };
}

/** stepwise value: [[frame, value], ...] -> current value + when it changed (for the 1-frame flash) */
export const step = <T,>(changes: [number, T][], frame: number): { v: T; at?: number } => {
  let cur = changes[0];
  for (const c of changes) if (frame >= c[0]) cur = c;
  return { v: cur[1], at: cur[0] > 0 ? cur[0] : undefined };
};
/** rolling value: linear between [[frame, value], ...] anchors (clocks that count continuously) */
export const roll = (frame: number, pts: [number, number][]) => {
  if (frame <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (frame <= pts[i][0]) return pts[i - 1][1] + ((frame - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])) * (pts[i][1] - pts[i - 1][1]);
  return pts[pts.length - 1][1];
};
export type SoundEvent = { name: string; frame: number; x?: number; id?: string; dur?: number };
