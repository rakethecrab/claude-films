import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { StepLabel } from "../../shared/Hud";
import { Letterbox } from "../../shared/Scenery";
import { BAR_H, COLORS, fontFamily } from "../../shared/theme";
import { TitleCard } from "../../shared/TitleCard";
import { ChoiceScene, CliffScene, FacesScene, FallScene, LowerScene, OpenScene, RidgeScene, SummitScene } from "./scenesA";
import { ArriveScene, CampScene, CrawlScene, CrevasseScene, DropScene, OutScene } from "./scenesB";
import { ARRIVE_COLLAPSE, CHOICE_LABEL, CHOICE_SLASH, CRAWL_DAYS, DURATION, FALL_BOOT, MILES, OUT_CUT, S, SceneId, SUMMIT_LABEL, TITLE_WORD } from "./timeline";

export const ROPE_DURATION = DURATION;

const SCENE_COMPONENTS: Partial<Record<SceneId, React.FC>> = {
  open: OpenScene, summit: SummitScene, ridge: RidgeScene, fall: FallScene, faces: FacesScene, lower: LowerScene,
  cliff: CliffScene, choice: ChoiceScene, drop: DropScene, crevasse: CrevasseScene, out: OutScene, camp: CampScene,
  crawl: CrawlScene, arrive: ArriveScene,
};

// ---- DAY counter: appears at the fall, ticks with a bounce whenever the day changes ----
const DAY_CHANGES = [
  { day: 1, at: S.fall.from + FALL_BOOT[1] + 4 },
  { day: 2, at: S.crevasse.from + 20 },
  ...CRAWL_DAYS.slice(1).map((d) => ({ day: d.day, at: S.crawl.from + d.at })),
];
const DayHud: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cur = [...DAY_CHANGES].reverse().find((d) => frame >= d.at);
  if (!cur || frame >= S.title.from) return null;
  const s = spring({ frame: frame - cur.at, fps, config: { damping: 8, stiffness: 200 } });
  const first = cur === DAY_CHANGES[0];
  return (
    <div style={{
      position: "absolute", top: BAR_H + 28, left: 44, fontFamily, fontWeight: 700, fontSize: 34, letterSpacing: 3,
      color: COLORS.text, padding: "6px 18px", border: "2px solid rgba(255,255,255,0.5)", borderRadius: 14,
      background: "rgba(0,0,0,0.35)", transformOrigin: "left center", scale: String(first ? s : 0.85 + 0.15 * s),
    }}>
      DAY {cur.day}
    </div>
  );
};

// ---- pop-on labels (game feel). No subtitles: the voice tells the story. ----
const LABELS: { text: string; from: number; to: number; top?: number }[] = [
  { text: "STEP 1: SUMMIT ✓", from: S.summit.from + SUMMIT_LABEL, to: S.fall.from },
  { text: "STEP 2: GET DOWN", from: S.cliff.from + 50, to: S.choice.from + CHOICE_SLASH },
  { text: "1 HOUR LATER", from: S.choice.from + CHOICE_LABEL, to: S.choice.from + CHOICE_SLASH, top: BAR_H + 160 },
  { text: "STEP 3: GET OUT ✓", from: S.out.from + OUT_CUT + 16, to: S.camp.from },
  ...MILES.map((m, i) => ({
    text: `MILES LEFT: ${m.miles}`,
    from: S.crawl.from + m.at,
    to: i < MILES.length - 1 ? S.crawl.from + MILES[i + 1].at : S.arrive.from + ARRIVE_COLLAPSE + 2,
  })),
  { text: "STEP 4: REACH CAMP ✓", from: S.arrive.from + ARRIVE_COLLAPSE + 2, to: S.title.from },
];

export const Rope: React.FC = () => {
  const frame = useCurrentFrame();
  // close-ups and the dark drop hide the HUD so they stay clean
  const hudHidden =
    frame < S.summit.from ||
    (frame >= S.choice.from + CHOICE_SLASH && frame < S.crevasse.from) ||
    (frame >= S.fall.from + FALL_BOOT[0] && frame < S.fall.from + FALL_BOOT[1]) ||
    frame >= S.title.from;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {(Object.keys(SCENE_COMPONENTS) as SceneId[]).map((id) => {
        const C = SCENE_COMPONENTS[id]!;
        return (
          <Sequence key={id} from={S[id].from} durationInFrames={S[id].dur} name={id}>
            <C />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ opacity: hudHidden ? 0 : interpolate(frame, [S.summit.from, S.summit.from + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        <DayHud />
        {LABELS.map((l, i) => (
          <Sequence key={i} from={l.from} durationInFrames={l.to - l.from} layout="none">
            <StepLabel text={l.text} from={0} top={l.top} />
          </Sequence>
        ))}
      </AbsoluteFill>
      <Sequence from={S.title.from} durationInFrames={S.title.dur}>
        <TitleCard word={TITLE_WORD} whiteLine="Joe Simpson & Simon Yates, Siula Grande, 1985." accentLine="Both made it home." duration={S.title.dur} />
      </Sequence>
      <Letterbox />
      {/* voice + music + SFX, mixed and mastered: npm run sound -- rope */}
      <Audio src={staticFile("audio/rope-film.wav")} />
    </AbsoluteFill>
  );
};
