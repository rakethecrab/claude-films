// ROPE: single source of truth for timing. The picture (scenes*.tsx, Rope.tsx) and the sound (npm run sound -- rope)
// both read this file. Voiceover line lengths come from voice/rope/timings.json (voice/tts.py).
import { LETTER_GAP, titleTimes } from "../../shared/titleTimes";
import vo from "../../../voice/rope/timings.json";

export const FPS = 30;
const f = (s: number) => Math.round(s * FPS);

export type SceneId =
  | "open" | "summit" | "ridge" | "fall" | "faces" | "lower" | "cliff" | "choice"
  | "drop" | "crevasse" | "out" | "camp" | "crawl" | "arrive" | "title";

// [scene, minimum seconds, voiceover line, voiceover start (s into the scene)]
// A scene is never shorter than its line + AIR. Keep it tight: attention is everything.
const AIR = 0.35;
const PLAN: [SceneId, number, string | null, number][] = [
  ["open", 3.4, "s01", 0.25],
  ["summit", 7.0, "s02", 0.4],
  ["ridge", 3.0, "s03", 0.3],
  ["fall", 4.6, "s04", 0.9],
  ["faces", 4.0, "s05", 0.2],
  ["lower", 4.2, "s06", 0.3],
  ["cliff", 6.6, "s07", 0.4],
  ["choice", 6.8, "s08", 0.3],
  ["drop", 3.4, "s09", 1.3],
  ["crevasse", 9.6, "s10", 0.5],
  ["out", 3.6, "s11", 0.4],
  ["camp", 3.8, "s12", 0.3],
  ["crawl", 10.0, "s13", 0.6],
  ["arrive", 6.6, "s14", 0.4],
  ["title", 12, null, 0],
];

export type Scene = { id: SceneId; from: number; dur: number; vo: string | null; voFrom: number; voDur: number };
export const SCENES: Scene[] = [];
{
  let at = 0;
  for (const [id, secs, line, voAt] of PLAN) {
    const voDur = line ? f((vo.lines as Record<string, { seconds: number }>)[line].seconds) : 0;
    const dur = Math.max(f(secs), line ? f(voAt + AIR) + voDur : 0);
    SCENES.push({ id, from: at, dur, vo: line, voFrom: at + f(voAt), voDur });
    at += dur;
  }
}
export const S = Object.fromEntries(SCENES.map((s) => [s.id, s])) as Record<SceneId, Scene>;
export const DURATION = SCENES[SCENES.length - 1].from + SCENES[SCENES.length - 1].dur;

// ---- shot changes and key moments (frames relative to their scene) ----
export const OPEN_KNIFE = 55;
export const SUMMIT_CUT = 205;
export const SUMMIT_LABEL = 212;
export const RIDGE_V = 5; // px/frame the world scrolls while they walk
export const FALL_BREAK = 4;
export const FALL_IMPACT = 22;
export const FALL_BOOT = [34, 58] as const;
export const FACES_DECIDE = 88;
export const LOWER_SHOT = 60;
export const CLIFF_CUT = 170;
export const CHOICE_LABEL = 30;
export const CHOICE_SLASH = 200;
export const DROP_TOPDOWN = 40;
export const DROP_LAND = 92;
export const CREV_DOWN = 200;
export const OUT_CUT = 50;
export const CREV_TIE = [40, 190] as const; // Pip ties the rope to an ice screw while the narrator talks
export const CRAWL_SHOT = 60;
export const ARRIVE_COLLAPSE = 70;
export const ARRIVE_LIGHTS = 78;
export const ARRIVE_CLOSE = 128;

export const TITLE_WORD = "ROPE";
export const TITLE = titleTimes(TITLE_WORD, S.title.dur);

// ---- blinks for each character (seeded, irregular 0.5-2.3 s, 4 frames) ----
const rnd = (s: number) => {
  const x = Math.sin(s * 91.345 + 7.13) * 43758.5453;
  return x - Math.floor(x);
};
const blinkList = (seed: number) => {
  const out: number[] = [];
  for (let fr = 10 + Math.floor(rnd(seed) * 20), i = 0; fr < DURATION; i++) {
    out.push(fr);
    fr += 15 + Math.floor(rnd(seed * 13 + i) * 54);
  }
  return out;
};
const BLINKS = { pip: blinkList(1), simon: blinkList(2), richard: blinkList(3) };
const SHAPE = [0.5, 0.1, 0.1, 0.5];
export const eyeOpen = (who: keyof typeof BLINKS, frame: number) => {
  for (const b of BLINKS[who]) if (frame >= b && frame < b + 4) return SHAPE[frame - b];
  return 1;
};

// ---- crawl montage: 5 shots of 2 s; days tick and miles count down ----
// time of day per shot: the sky goes day -> night -> dawn -> night -> dawn, so you SEE days pass
export const CRAWL_SHOTS = ["day", "night", "dawn", "night", "dawn"] as const;
export const CRAWL_DAYS = [
  { day: 2, at: 0 },
  { day: 3, at: 120 },
  { day: 4, at: 240 },
];
export const MILES = [5, 4, 3, 2, 1].map((m, i) => ({ miles: m, at: 8 + i * 60 }));
export const LOWER_SHOTS = ["belay", "slide"] as const;

// ---- sound events (frames absolute) ----
export type SoundEvent = { name: string; frame: number; x?: number; dur?: number; id?: string };
const at = (id: SceneId, fr: number) => S[id].from + fr;
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [];
  for (const s of SCENES) if (s.vo) ev.push({ name: "vo", id: s.vo, frame: s.voFrom });
  // open
  ev.push({ name: "creak", frame: at("open", 2), x: 960 }, { name: "knife", frame: at("open", OPEN_KNIFE), x: 1200 });
  // summit
  ev.push({ name: "pop", frame: at("summit", SUMMIT_LABEL), x: 300 });
  // ridge: planted feet, phase = scroll/44 -> a foot lands every PI/(RIDGE_V/44) frames
  const w = RIDGE_V / 44;
  for (let k = 0; k < 6; k++) {
    const fp = Math.round((Math.PI / 2 + k * Math.PI) / w);
    if (fp < S.ridge.dur) ev.push({ name: "step", frame: at("ridge", fp), x: 1100 });
    const fs = Math.round((Math.PI / 2 + k * Math.PI - 1.3) / w);
    if (fs >= 0 && fs < S.ridge.dur) ev.push({ name: "step", frame: at("ridge", fs), x: 760 });
  }
  // fall
  ev.push({ name: "crumble", frame: at("fall", FALL_BREAK), x: 1100 });
  ev.push({ name: "hit", frame: at("fall", FALL_IMPACT), x: 1100 });
  ev.push({ name: "bone", frame: at("fall", FALL_BOOT[0]), x: 960 });
  ev.push({ name: "pop", frame: at("fall", FALL_BOOT[1] + 4), x: 200 });
  // faces
  ev.push({ name: "whoosh", frame: at("faces", FACES_DECIDE - 4), x: 700 });
  // lower
  ev.push({ name: "ropezip", frame: at("lower", 4), x: 960 }, { name: "ropezip", frame: at("lower", LOWER_SHOT + 4), x: 960 });
  ev.push({ name: "slip", frame: at("lower", LOWER_SHOT + 20), x: 1200 }, { name: "crumble", frame: at("lower", LOWER_SHOT + 34), x: 1300 });
  // cliff
  ev.push({ name: "slip", frame: at("cliff", 2), x: 960 }, { name: "creak", frame: at("cliff", 40), x: 960 }, { name: "pop", frame: at("cliff", 50), x: 300 });
  // choice
  ev.push({ name: "crumble", frame: at("choice", 20), x: 760 }, { name: "pop", frame: at("choice", CHOICE_LABEL), x: 300 }, { name: "crumble", frame: at("choice", 110), x: 760 });
  ev.push({ name: "slash", frame: at("choice", CHOICE_SLASH), x: 960 }, { name: "snap", frame: at("choice", CHOICE_SLASH + 2), x: 960 });
  // drop
  ev.push({ name: "fallwhoosh", frame: at("drop", 0), x: 960 });
  ev.push({ name: "farthud", frame: at("drop", DROP_LAND), x: 960 });
  // crevasse
  ev.push({ name: "pop", frame: at("crevasse", 20), x: 200 });
  ev.push({ name: "drip", frame: at("crevasse", 20), x: 700 }, { name: "drip", frame: at("crevasse", 150), x: 1250 });
  for (let k = 0; k < 5; k++) ev.push({ name: "ropezip", frame: at("crevasse", CREV_TIE[0] + 8 + k * 20), x: 1150 });
  ev.push({ name: "ropezip", frame: at("crevasse", CREV_DOWN + 6), x: 960 }, { name: "scrape", frame: at("crevasse", CREV_DOWN + 45), x: 900 });
  // out
  for (let k = 0; k < 3; k++) ev.push({ name: "drag", frame: at("out", 6 + k * 16), x: 800 + k * 120 });
  ev.push({ name: "crumble", frame: at("out", OUT_CUT + 6), x: 760 }, { name: "drag", frame: at("out", OUT_CUT + 26), x: 800 }, { name: "flop", frame: at("out", OUT_CUT + 40), x: 860 });
  ev.push({ name: "pop", frame: at("out", OUT_CUT + 16), x: 300 });
  // camp
  ev.push({ name: "flop", frame: at("camp", 4), x: 900 });
  // crawl montage
  for (let k = 0; k < 12; k++) ev.push({ name: "drag", frame: at("crawl", 6 + k * 24), x: 960 });
  for (const d of CRAWL_DAYS.slice(1)) ev.push({ name: "pop", frame: at("crawl", d.at), x: 200 });
  for (const m of MILES) ev.push({ name: "pop", frame: at("crawl", m.at), x: 300 });
  // arrive
  for (let k = 0; k < 3; k++) ev.push({ name: "drag", frame: at("arrive", 4 + k * 22), x: 600 + k * 80 });
  ev.push({ name: "flop", frame: at("arrive", ARRIVE_COLLAPSE), x: 900 });
  ev.push({ name: "click", frame: at("arrive", ARRIVE_LIGHTS), x: 1400 });
  for (let k = 0; k < 6; k++) ev.push({ name: "step_run", frame: at("arrive", ARRIVE_LIGHTS + 10 + k * 7), x: 1400 - k * 60 });
  ev.push({ name: "pop", frame: at("arrive", ARRIVE_COLLAPSE + 2), x: 300 });
  // title
  TITLE_WORD.split("").forEach((_, i) => ev.push({ name: "type", frame: at("title", TITLE.typeStart + i * LETTER_GAP), x: 960 }));
  ev.push({ name: "chime", frame: at("title", TITLE.accentAt), x: 960 });
  return ev;
};
