import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Comic Neue (SIL Open Font License) is bundled in public/fonts so rendering works offline.
export const fontFamily = "Comic Neue";
for (const weight of ["400", "700"]) {
  loadFont({ family: fontFamily, url: staticFile(`fonts/ComicNeue-${weight}.woff2`), weight });
}

export const COLORS = {
  skyTop: "#070A12",
  skyBottom: "#121A2C",
  ground: "#0C111C",
  snow: "#F2F5FA",
  outline: "#8A8F9C",
  pip: "#4FD1C5",
  pipBack: "#3AA79D",
  ink: "#10141F",
  accent: "#FFB23F",
  moon: "#F4F1E6",
  headlight: "#FFEBB8",
  text: "#FFFFFF",
};

export const FLOOR_Y = 860;
export const BAR_H = 60;
export const WIDTH = 1920;
export const HEIGHT = 1080;
