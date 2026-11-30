import React from "react";
import { FullFilm } from "../../shared/v4/FullFilm";
import { SETS } from "./sets";
import { CUTS, DURATION, hud, KEY_COLORS, LABELS, QUESTION_FRAME, SHOTS, WORDS } from "./timeline";

export const THERAFT_DURATION = DURATION;

// THE RAFT (full-screen v4): Poon Lim, script by the user. Upload title in films.json.
export const TheRaft: React.FC = () => (
  <FullFilm shots={SHOTS} cuts={CUTS} sets={SETS} words={WORDS} keyColors={KEY_COLORS} duration={DURATION} hud={hud} labels={LABELS}
    end={{ from: QUESTION_FRAME, question: "" }} audio="audio/raft-film.wav" />
);
