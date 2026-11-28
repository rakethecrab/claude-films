import React from "react";
import { ACCENT } from "../../shared/v2/Frame";
import { VerticalFilm } from "../../shared/v3/VerticalFilm";
import { TITLE_WHITE } from "../../shared/v3/Vertical";
import { SETS } from "./sets";
import { counters, DURATION, FLIP_FRAME, KEY_COLORS, SHOTS, WORDS } from "./timeline";

export const AIRPOCKET_DURATION = DURATION;

export const AirPocket: React.FC = () => (
  <VerticalFilm shots={SHOTS} sets={SETS} words={WORDS} keyColors={KEY_COLORS} duration={DURATION} counters={counters} audio="audio/airpocket-film.wav"
    header={[[{ text: "SUNK 30 METERS DOWN.", color: TITLE_WHITE }], [{ text: "YOU'RE STILL INSIDE.", color: ACCENT.deepRed }]]}
    headerAfter={{ frame: FLIP_FRAME, lines: [[{ text: "SUNK 30 METERS DOWN.", color: TITLE_WHITE }], [{ text: "AND YOU COME BACK.", color: ACCENT.amber }]] }} />
);
