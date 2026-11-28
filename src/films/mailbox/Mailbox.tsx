import React from "react";
import { ACCENT } from "../../shared/v2/Frame";
import { VerticalFilm } from "../../shared/v3/VerticalFilm";
import { TITLE_WHITE } from "../../shared/v3/Vertical";
import { SETS } from "./sets";
import { counters, DURATION, END_NOTE_FRAME, FLIP_FRAME, KEY_COLORS, SHOTS, WORDS } from "./timeline";

export const MAILBOX_DURATION = DURATION;

// title: EXACTLY 2 short lines (<= 24 / <= 20 chars): line 1 near-white, line 2 the punch in DEEP RED. Optional flip at FLIP_FRAME.
const LINE1 = "200,000 MILES FROM HOME.";
const LINE2 = "YOUR AIR IS POISON.";
export const Mailbox: React.FC = () => (
  <VerticalFilm shots={SHOTS} sets={SETS} words={WORDS} keyColors={KEY_COLORS} duration={DURATION} counters={counters} audio="audio/mailbox-film.wav"
    header={[[{ text: LINE1, color: TITLE_WHITE }], [{ text: LINE2, color: ACCENT.deepRed }]]}
    endNote={{ from: END_NOTE_FRAME, lines: [{ text: "NASA FIXED IT WITH DUCT TAPE.", color: "#FFFFFF" }, { text: "WHAT WOULD YOU GRAB?", color: ACCENT.amber }] }}
    headerAfter={{ frame: FLIP_FRAME, lines: [[{ text: LINE1, color: TITLE_WHITE }], [{ text: "AND YOU MAKE IT HOME.", color: ACCENT.amber }]] }} />
);
