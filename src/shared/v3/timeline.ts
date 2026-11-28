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
  pop?: string; popColor?: PopColor; popSize?: number; popX?: number; popY?: number; hit?: number;
  /** optional safety check: the sentence must start with these words (catches a shot list that drifted) */
  say?: string;
  /** a building camera shake (seconds into the shot; ramps from 0 at `from` to `amp` px at `to`, default the shot end) */
  rumble?: { from: number; to?: number; amp: number };
  /** hand-drawn annotations in WORLD coordinates (they move with the camera): dashed circles and curved arrows */
  marks?: ShotMark[];
};
export type Sentence = { id: string; beat: number; s: number; e: number; text: string; tag?: string };
export type Word = { w: string; s: number; e: number; key: boolean; hot?: boolean; sent: string; beat: number };
export type WordsJson = { duration: number; sentences: Sentence[]; words: Word[] };
export type Shot<S> = { i: number; spec: S; from: number; to: number; popAt: number };
export const POP_HEX: Record<PopColor, string> = { red: "#FF5B4F", white: "#FFFFFF", amber: "#FFB23F" };

export function buildTimeline<S extends BaseSpec>(words: WordsJson, specs: S[], tail = 0.8) {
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
  const idx = (tag: string) => {
    const i = SENTS.findIndex((s) => s.tag === tag);
    if (i < 0) throw new Error(`no line tagged {${tag}} in script.json`);
    return i;
  };
  return {
    SENTS, WORDS, SHOTS, KEY_COLORS, DURATION, missing: SENTS.length - specs.length,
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
