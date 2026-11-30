import React from "react";
import { FullFilm } from "../../shared/v4/FullFilm";
import { SETS } from "./sets";
import { CUTS, DURATION, hud, KEY_COLORS, LABELS, QUESTION_FRAME, SHOTS, WORDS } from "./timeline";

export const THEFALL_DURATION = DURATION;

// THE FALL (full-screen v4): Juliane Koepcke, script by the user. Upload title in films.json.
export const TheFall: React.FC = () => (
  <FullFilm shots={SHOTS} cuts={CUTS} sets={SETS} words={WORDS} keyColors={KEY_COLORS} duration={DURATION} hud={hud} labels={LABELS}
    end={{ from: QUESTION_FRAME, question: "" }} audio="audio/fall-film.wav" />
);
