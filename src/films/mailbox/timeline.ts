// MAILBOX (vertical). One shot per narrated sentence, built by src/shared/v3/timeline.ts.
// Find moments BY NAME with the {tags} written in voice/mailbox/script.json: tl.start("tag"), tl.shot("tag").
import words from "../../../voice/mailbox/words.json";
import { BaseSpec, buildTimeline, C, f, roll, SoundEvent, step } from "../../shared/v3/timeline";

export { FPS } from "../../shared/v3/timeline";
export type SetId = "space" | "launch" | "lm" | "gauge" | "filters" | "mailbox" | "houston" | "ocean";
export type Spec = BaseSpec & { set: SetId };

// one entry per narrated sentence, in order (30). `say` guards the lines most likely to drift.
export const SPECS: Spec[] = [
  { set: "space", act: "crisis", cam: C(1060, 560, 0.8), to: C(1000, 540, 1.2), moveSecs: 1.6, say: "Two hundred" },
  { set: "lm", act: "hook", cam: C(960, 700, 2.4), pop: "POISON", popColor: "red", popX: 340, popY: 930, marks: [{ type: "arrow", from: [760, 860], to: [918, 712], bend: 0.3, color: "red", at: 0.5 }] },
  { set: "mailbox", act: "tape", cam: C(960, 600, 1.0), pop: "TAPE", popY: -120, say: "And the fix" },
  { set: "launch", act: "liftoff", cam: C(975, 150, 0.8), pop: "1970", popColor: "white", popSize: 200, popX: 1100, popY: 150, say: "April" },
  { set: "lm", act: "intro", cam: C(960, 700, 2.2) },
  { set: "space", act: "calm", cam: C(1060, 560, 0.85), pop: "APOLLO 13", popColor: "white", popSize: 130, popX: 340, popY: -120, say: "Apollo" },
  { set: "space", act: "bang", cam: C(1060, 560, 0.9), pop: "BANG", popColor: "red", popX: 340, popY: -120, hit: 0.22, say: "Then, a bang", marks: [{ type: "circle", x: 915, y: 530, r: 140, at: 0.6 }] },
  { set: "space", act: "vent", cam: C(1000, 540, 1.4), marks: [{ type: "arrow", from: [560, 170], to: [860, 440], bend: -0.3, color: "red", at: 0.3 }] },
  { set: "lm", act: "radio", cam: C(960, 690, 2.3), say: "Houston, we" },
  { set: "lm", act: "crawl", cam: C(1000, 300, 1.2) },
  { set: "lm", act: "crowded", cam: C(960, 720, 1.9), pop: "2", popColor: "red", popSize: 260, popX: 340, popY: 880, say: "Built for two" },
  { set: "lm", act: "dark", cam: C(960, 700, 1.5) },
  { set: "lm", act: "cold", cam: C(960, 720, 2.1), pop: "COLD", popColor: "white", popX: 340, popY: 930 },
  { set: "lm", act: "water", cam: C(1080, 700, 2.2), say: "Water", marks: [{ type: "circle", x: 922, y: 762, r: 62, at: 0.3 }] },
  { set: "gauge", act: "rise", cam: C(960, 520, 1.0), pop: "RISING", popColor: "red", popX: 340, popY: -120, say: "And with every breath", marks: [{ type: "circle", x: 1200, y: 460, r: 115, color: "red", at: 1.0 }] },
  { set: "gauge", act: "danger", cam: C(960, 520, 1.3) },
  { set: "filters", act: "spare", cam: C(960, 540, 1.0) },
  { set: "filters", act: "square", cam: C(900, 540, 1.3), pop: "SQUARE", popX: 340, popY: -120 },
  { set: "filters", act: "round", cam: C(1060, 540, 1.1), pop: "ROUND", popColor: "red", popY: -140, say: "And the slot", marks: [{ type: "arrow", from: [700, 160], to: [1060, 360], bend: -0.3, color: "red", at: 0.15 }] },
  { set: "houston", act: "room", cam: C(960, 520, 1.0), say: "Houston builds", marks: [{ type: "circle", x: 1330, y: -55, r: 190, color: "red", at: 0.4 }] },
  { set: "houston", act: "bags", cam: C(700, 690, 1.9), say: "Bags" },
  { set: "houston", act: "cardboard", cam: C(930, 690, 1.9) },
  { set: "houston", act: "tape", cam: C(1160, 690, 1.9), pop: "TAPE", popX: 340, popY: 100 },
  { set: "lm", act: "build", cam: C(880, 700, 1.8) },
  { set: "mailbox", act: "reveal", cam: C(1000, 560, 1.8), to: C(1000, 560, 1.0), moveSecs: 0.9, pop: "MAILBOX", popSize: 150, popY: -120, say: "It looks like" },
  { set: "lm", act: "switch", cam: C(1060, 680, 1.7), say: "You switch", rumble: { from: 1.15, amp: 6 }, marks: [{ type: "circle", x: 1149, y: 645, r: 70, at: 0.15 }] },
  { set: "gauge", act: "fall", cam: C(960, 520, 1.0), pop: "CLEAR", popY: -120 },
  { set: "space", act: "reentry", cam: C(960, 420, 1.0), say: "Days later" },
  { set: "ocean", act: "chutes", cam: C(960, 100, 0.8), pop: "3", popSize: 260, popX: 340, popY: 700, say: "Three parachutes" },
  { set: "ocean", act: "home", cam: C(1100, 700, 1.3) },
];

const tl = buildTimeline(words, SPECS, 1.5);
export const { SENTS, WORDS, SHOTS, KEY_COLORS, DURATION } = tl;

// ---- header flips on "Three parachutes."; the unspoken end note appears after the last word
export const FLIP_FRAME = tl.start("payoff");
export const END_NOTE_FRAME = tl.end("home") + 6;

// ---- counters. Cold open = the worst moment (CO2 in danger, the cabin at 38 F); the flashback resets them.
// HOURS TO SPLASHDOWN: the explosion came ~56 h into the flight, splashdown at ~143 h (NASA), so ~87 h, rolling to 0
// as the capsule hits the water; it turns red while the CO2 is in danger. CABIN 38 F is NASA's figure for the coldest
// point (SP-4029); CO2 is shown as a state (no invented numbers).
const FLASH = tl.shot("backstory").from;
const BANG = tl.shot("danger").popAt;
const COLD_AT = tl.start("dark") + f(1.8);
export const counters = (frame: number) => {
  const cold = frame < FLASH;
  const co2 = step<string>([[0, "DANGER"], [FLASH, "SAFE"], [tl.start("co2"), "RISING"], [tl.start("round"), "DANGER"], [tl.start("grab"), "FALLING"], [tl.start("reentry"), "SAFE"]], frame);
  const hours = frame < BANG ? (cold ? "?" : "—") : String(Math.max(0, Math.ceil(roll(frame, [[BANG, 87], [tl.shot("home").from, 0]]))));
  const cabin = step<string>([[0, "38°F"], [FLASH, "NORMAL"], [tl.start("dark") + f(0.6), "COLD"], [COLD_AT, "38°F"], [tl.shot("home").from, "NORMAL"]], frame);
  return [
    { label: "HOURS TO SPLASHDOWN", value: hours, hot: co2.v === "DANGER" && !cold, changedAt: frame >= BANG && frame < BANG + 6 ? BANG : undefined },
    { label: "CO₂", value: co2.v, hot: co2.v === "DANGER" || co2.v === "RISING", changedAt: co2.at },
    { label: "CABIN", value: cabin.v, changedAt: cabin.at },
  ];
};

// ---- sound events (<= 12/min): air whooshes into the big new places, ticks on the CO2 and cabin changes, three accents
// (the bang, the switch, the splashdown).
export const soundEvents = (): SoundEvent[] => {
  const ev: SoundEvent[] = [{ name: "vo_full", frame: 0 }];
  for (const t of ["backstory", "houston", "reentry", "payoff"]) ev.push({ name: "air", frame: tl.shot(t).from - 6 });
  for (const t of ["co2", "round", "grab"]) ev.push({ name: "tick", frame: tl.start(t) });
  ev.push({ name: "tick", frame: COLD_AT });
  ev.push({ name: "clang", frame: BANG });
  ev.push({ name: "click", frame: tl.shot("reach").from + f(0.5) });
  // the pressure riser fills the silence after "You switch it on." and cuts dead on the payoff line
  const riserFrom = tl.end("reach") + f(0.05);
  ev.push({ name: "riser", frame: riserFrom, dur: (tl.start("grab") - riserFrom) / 60 });
  ev.push({ name: "splash", frame: tl.shot("home").from });
  return ev.sort((a, b) => a.frame - b.frame);
};
