import React from "react";
import { ACCENT } from "../../shared/v2/Frame";
import { VerticalFilm } from "../../shared/v3/VerticalFilm";
import { TITLE_WHITE } from "../../shared/v3/Vertical";
import { SETS } from "./sets";
import { counters, CUTS, DURATION, FLIP_FRAME, KEY_COLORS, SHOTS, WORDS } from "./timeline";

export const __CONST___DURATION = DURATION;

// title: EXACTLY 2 short lines (<= 18 / <= 16 chars): line 1 near-white, line 2 the punch in DEEP RED. Optional flip at FLIP_FRAME.
const LINE1 = "__LINE1__";
const LINE2 = "__LINE2__";
export const __COMP__: React.FC = () => (
  <VerticalFilm shots={SHOTS} cuts={CUTS} motion sets={SETS} words={WORDS} keyColors={KEY_COLORS} duration={DURATION} counters={counters} audio="audio/__FILM__-film.wav"
    header={[[{ text: LINE1, color: TITLE_WHITE }], [{ text: LINE2, color: ACCENT.deepRed }]]}
    headerAfter={{ frame: FLIP_FRAME, lines: [[{ text: LINE1, color: TITLE_WHITE }], [{ text: "__LINE2_AFTER__", color: ACCENT.amber }]] }} />
);
