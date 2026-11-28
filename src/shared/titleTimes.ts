// Timing of the end title card, in frames relative to the card's start. Pure, so the sound export can use it too.
export const LETTER_GAP = 5;
export const titleTimes = (word: string, D: number) => {
  const typeStart = 6;
  const typeEnd = typeStart + word.length * LETTER_GAP;
  const underlineStart = typeEnd + 4;
  const underlineEnd = underlineStart + Math.round(D * 0.18);
  const whiteAt = underlineEnd + 2;
  const accentAt = whiteAt + Math.round(D * 0.14);
  const fadeOutStart = D - Math.round(D * 0.15);
  return { typeStart, typeEnd, underlineStart, underlineEnd, whiteAt, accentAt, fadeOutStart };
};
