import React from "react";
import { FullFilm } from "../../shared/v4/FullFilm";
import { SETS } from "./sets";
import { CUTS, DURATION, hud, KEY_COLORS, LABELS, QUESTION_FRAME, SHOTS, WORDS } from "./timeline";

export const UNDERTHEICE_DURATION = DURATION;

// UNDER THE ICE v4: full-screen (reference study 2). Title for the upload (films.json): the paradox, spoken as line 1.
export const UnderTheIce: React.FC = () => (
  <FullFilm shots={SHOTS} cuts={CUTS} sets={SETS} words={WORDS} keyColors={KEY_COLORS} duration={DURATION} hud={hud} labels={LABELS}
    end={{ from: QUESTION_FRAME, question: "" }} audio="audio/undertheice-film.wav" />
);
