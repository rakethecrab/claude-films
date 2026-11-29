// Shared shot-list builder for vertical films. The narration's word timings (voice/<film>/words.json) drive
// everything: one shot per sentence, the cut lands 4 frames before the first word, keyword pops sit on the key
// word, caption keywords take their pop's colour. Lines tagged "{name}" in script.json are found BY NAME
// (tl.idx("flip"), tl.start("flip"), tl.shot("flip")), so script edits never break counters, music or sound cues.
export const FPS = 60;
export const f = (s: number) => Math.round(s * FPS);
export type Cam = { x: number; y: number; z: number; r?: number };
/** camera: look at world (x, y) with zoom z; optional roll r in degrees (a tilted, tense angle) */
export const C = (x: number, y: number, z: number, r?: number): Cam => (r === undefined ? { x, y, z } : { x, y, z, r });
export type PopColor = "amber" | "red" | "white";
export type ShotMark =
  | { type: "circle"; x: number; y: number; r: number; color?: PopColor; at?: number }
  | { type: "arrow"; from: [number, number]; to: [number, number]; bend?: number; color?: PopColor; at?: number };
export type BaseSpec = {
  set: string; act: string; cam: Cam; to?: Cam; moveSecs?: number;
  pop?: string; popColor?: PopColor; popSize?: number; popX?: number; popY?: number; hit?: number;
  /** optional safety check: the sentence must start with these words (catches a shot list that drifted) */
  say?: string;
  /** whip-pan into this shot: a fast slide from that side with motion blur (about 1 cut in 3) */
  whip?: "left" | "right" | "up" | "down";
  /** full-screen films: the colour key of this shot (warm, cold, red, clinic, gold, night) */
  grade?: string;
  /** start the `to:` move this many seconds into the shot (hold, then move), e.g. a pan from one subject to the next */
  moveAt?: number;
  /** no cut: this sentence continues the previous shot (for very short lines; a shot should last >= 0.9 s) */
  merge?: boolean;
  /** easing of the `to:` move. Chain a long move over several sentences with "in" → "linear" → "out" (default in-out) */
  ease?: "in" | "out" | "linear" | "inout";
  /** a building camera shake (seconds into the shot; ramps from 0 at `from` to `amp` px at `to`, default the shot end) */
  rumble?: { from: number; to?: number; amp: number };
  /** hand-drawn annotations in WORLD coordinates (they move with the camera): dashed circles and curved arrows */
  marks?: ShotMark[];
  /** an INSERT: a second cut inside this sentence that shows something new (a close-up of the crack, the hands, the
   * monitor), `at` seconds after the cut. Same set; optional own act, camera move, marks, shake. Use instead of
   * splitLongerThan (user: never cut just to re-frame the same thing; move the camera instead). */
  insert?: { at: number; cam: Cam; to?: Cam; moveSecs?: number; ease?: BaseSpec["ease"]; act?: string; grade?: string; marks?: ShotMark[]; whip?: BaseSpec["whip"]; rumble?: BaseSpec["rumble"] };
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
    if (sh.spec.merge && CUTS.length) { CUTS[CUTS.length - 1].to = sh.to; CUTS[CUTS.length - 1].popUntil = sh.to; return; }
    const ins = sh.spec.insert;
    if (ins) {
      const at = Math.min(sh.to - 6, sh.from + Math.round(ins.at * FPS));
      CUTS.push({ ...sh, to: at, popUntil: sh.to });
      CUTS.push({ ...sh, spec: { ...sh.spec, act: ins.act ?? sh.spec.act, grade: ins.grade ?? sh.spec.grade, cam: ins.cam, to: ins.to, moveSecs: ins.moveSecs, ease: ins.ease, whip: ins.whip, rumble: ins.rumble, hit: undefined, marks: ins.marks, insert: undefined },
        from: at, tOffset: (at - sh.from) / FPS, popUntil: sh.to, popAt: sh.popAt });
      return;
    }
    if (!opts.splitLongerThan || len <= opts.splitLongerThan || sh.spec.to) { CUTS.push({ ...sh, popUntil: sh.to }); return; }
    const mid = sh.from + Math.round((sh.to - sh.from) / 2);
    const c = sh.spec.cam;
    const tight = k % 2 === 0;
    const cam2: Cam = { x: c.x + (tight ? 60 : -60), y: c.y + (tight ? -20 : 10), z: c.z * (tight ? 1.32 : 0.8) };
    CUTS.push({ ...sh, to: mid, popUntil: sh.to });
    CUTS.push({ ...sh, spec: { ...sh.spec, cam: cam2, hit: undefined, marks: undefined }, from: mid, tOffset: (mid - sh.from) / FPS, popUntil: sh.to, popAt: sh.popAt });
  });
  const idx = (tag: string) => {
    const i = SENTS.findIndex((s) => s.tag === tag);
    if (i < 0) throw new Error(`no line tagged {${tag}} in script.json`);
    return i;
  };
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
export type SoundEvent = { name: string; frame: number; x?: number; id?: string; dur?: number; period?: number };
