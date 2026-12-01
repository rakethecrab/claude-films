// Shared positions for LEFT FOR DEAD (used by both the sets and the shot list, so cameras and marks always land on
// the right spot). Stage space 1920x1080. The north-east ridge rises from left (down, where the guides leave and the
// rescuers come from) to right (towards the summit). Hall sits at HALL_X all night.
import { basePose, Pose, skeleton, worldPoint } from "../../shared/v2/Figure";
import { yOn } from "../../shared/v2/Set";

type Pt = [number, number];
export const RIDGE: Pt[] = [[-1600, 1060], [-800, 960], [0, 880], [500, 832], [900, 792], [1300, 752], [1700, 702], [2200, 632], [3000, 540], [3800, 450]];
export const gy = (x: number) => yOn(RIDGE, x);
export const HALL_X = 1000;
export const HALL_Y = gy(HALL_X);

/** Hall collapsed at dusk: sitting, slumped forward, head down, the radio in his right hand on his knee */
export const SLUMP: Partial<Pose> = { mode: "sit", facing: -1, x: HALL_X, y: HALL_Y, lean: 22, curve: 0.5, headTilt: 26, hands: [[44, -40], [70, -50]], eyeOpen: 0.08, brow: -0.2 };
/** Hall found at sunrise: sitting up, hat and gloves off, suit open to the waist, frozen hands held up */
export const FOUND: Partial<Pose> = { mode: "sit", facing: -1, x: HALL_X, y: HALL_Y, lean: -4, curve: 0.2, headTilt: -4, hands: [[34, -128], [62, -140]], bare: true, mouth: 0.35 };

const P = (p: Partial<Pose>) => ({ ...basePose, ...p });
export const headOf = (p: Partial<Pose>): Pt => worldPoint(P(p), skeleton(P(p)).head);
export const handOf = (p: Partial<Pose>, i: 0 | 1): Pt => worldPoint(P(p), skeleton(P(p)).arms[i].hand);
export const hipOf = (p: Partial<Pose>): Pt => worldPoint(P(p), skeleton(P(p)).hip);
export const shoulderOf = (p: Partial<Pose>): Pt => worldPoint(P(p), skeleton(P(p)).shoulder);
/** a world point expressed in a figure's local frame (for hands that must reach something) */
export const toLocal = (p: Partial<Pose>, w: Pt): Pt => {
  const q = P(p);
  return [((w[0] - q.x) / q.scale) * q.facing, (w[1] - q.y) / q.scale];
};

export const SLUMP_HEAD = headOf(SLUMP);
export const SLUMP_RADIO = handOf(SLUMP, 1);
export const FOUND_HEAD = headOf(FOUND);
export const FOUND_HANDS = [handOf(FOUND, 0), handOf(FOUND, 1)];
export const FOUND_HIP = hipOf(FOUND);
/** where the hat and the gloves he threw off lie in the snow */
export const HAT_AT: Pt = [HALL_X - 150, gy(HALL_X - 150)];
export const GLOVES_AT: Pt = [HALL_X + 120, gy(HALL_X + 120)];
/** the tiny climber on the big mountain wide */
export const TINY: Pt = [858, 318];
/** the phone on the kitchen table */
export const PHONE: Pt = [1010, 650];
