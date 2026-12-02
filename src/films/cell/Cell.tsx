import React from "react";
import { FullFilm } from "../../shared/v4/FullFilm";
import { SETS } from "./sets";
import { CUTS, DURATION, hud, KEY_COLORS, LABELS, SHOTS, WORDS } from "./timeline";

export const CELL_DURATION = DURATION;

// THE CELL (full-screen v4 + trial rules): Ludger Sylbaris, script by the user. A LOOP film: no end card, no fade.
export const Cell: React.FC = () => (
  <FullFilm shots={SHOTS} cuts={CUTS} sets={SETS} words={WORDS} keyColors={KEY_COLORS} duration={DURATION} hud={hud} labels={LABELS}
    audio="audio/cell-film.wav" loop wordCaptions={false} />
);
