import React from "react";
import { FullFilm } from "../../shared/v4/FullFilm";
import { SETS } from "./sets";
import { CUTS, DURATION, hud, KEY_COLORS, LABELS, SHOTS, WORDS } from "./timeline";

export const MARTUNIS_DURATION = DURATION;

// 21 DAYS (full-screen v4 + trial rules): Martunis, script by the user. A LOOP film: no end card, no fade.
export const Martunis: React.FC = () => (
  <FullFilm shots={SHOTS} cuts={CUTS} sets={SETS} words={WORDS} keyColors={KEY_COLORS} duration={DURATION} hud={hud} labels={LABELS}
    audio="audio/martunis-film.wav" loop wordCaptions={false} />
);
