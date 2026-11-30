import React from "react";
import { FullFilm } from "../../shared/v4/FullFilm";
import { SETS } from "./sets";
import { CUTS, DURATION, hud, KEY_COLORS, LABELS, SHOTS, WORDS } from "./timeline";

export const SAHARA_DURATION = DURATION;

// LOST IN THE SAHARA (full-screen v4): Mauro Prosperi, script by the user. A LOOP film: no end card, no fade.
export const Sahara: React.FC = () => (
  <FullFilm shots={SHOTS} cuts={CUTS} sets={SETS} words={WORDS} keyColors={KEY_COLORS} duration={DURATION} hud={hud} labels={LABELS}
    audio="audio/sahara-film.wav" loop />
);
