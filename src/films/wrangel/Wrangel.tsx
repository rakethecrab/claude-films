import React from "react";
import { FullFilm } from "../../shared/v4/FullFilm";
import { SETS } from "./sets";
import { CUTS, DURATION, hud, KEY_COLORS, LABELS, SHOTS, WORDS } from "./timeline";

export const WRANGEL_DURATION = DURATION;

// ALONE ON WRANGEL ISLAND (full-screen v4): Ada Blackjack, script by the user. A LOOP film: no end card, no fade.
export const Wrangel: React.FC = () => (
  <FullFilm shots={SHOTS} cuts={CUTS} sets={SETS} words={WORDS} keyColors={KEY_COLORS} duration={DURATION} hud={hud} labels={LABELS}
    audio="audio/wrangel-film.wav" loop />
);
