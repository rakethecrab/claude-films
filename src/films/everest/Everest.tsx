import React from "react";
import { FullFilm } from "../../shared/v4/FullFilm";
import { SETS } from "./sets";
import { CUTS, DURATION, hud, KEY_COLORS, LABELS, SHOTS, WORDS } from "./timeline";

export const EVEREST_DURATION = DURATION;

// ON THE RIDGE (full-screen v4 + trial rules): Lincoln Hall, script by the user. A LOOP film: no end card, no fade.
export const Everest: React.FC = () => (
  <FullFilm shots={SHOTS} cuts={CUTS} sets={SETS} words={WORDS} keyColors={KEY_COLORS} duration={DURATION} hud={hud} labels={LABELS}
    audio="audio/everest-film.wav" loop />
);
