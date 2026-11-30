import React from "react";
import { FullFilm } from "../../shared/v4/FullFilm";
import { SETS } from "./sets";
import { CUTS, DURATION, hud, KEY_COLORS, LABELS, QUESTION_FRAME, SHOTS, WORDS } from "./timeline";

export const LASTAIR_DURATION = DURATION;

// LAST BREATH (full-screen v4): Chris Lemons. Upload title in films.json.
export const LastAir: React.FC = () => (
  <FullFilm shots={SHOTS} cuts={CUTS} sets={SETS} words={WORDS} keyColors={KEY_COLORS} duration={DURATION} hud={hud} labels={LABELS}
    end={{ from: QUESTION_FRAME, question: "" }} audio="audio/lastair-film.wav" />
);
