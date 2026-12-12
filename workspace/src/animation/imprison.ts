import { horizontalShakeAtAge } from "./earthquake.ts";
import { psychicBgFadeRampAtLocalAge, psychicBgRotationCountAtAge } from "./psychicBackground.ts";

/**
 * mtr14: Move_IMPRISON (data/battle_anims/scripts): SetPsychicBackground, five gImprisonOrbSpriteTemplate hollow orbs (semi-transparent OBJs one script
 * delay of 9 rows apart, blended away by a shared BLDALPHA ramp), then gRedXSpriteTemplate with AnimTask_HorizontalShake(MAX_BATTLERS_COUNT, 1, 10) on
 * both mons, and UnsetPsychicBackground. `age` is the dense window row (age 0 = the first row of the window, 8 idle lead rows before it).
 */
export const IMPRISON_FRAME_COUNT = 174;
const ORB_FIRST_AGE = 50;
const ORB_SPACING = 9;
const ORB_LAST_VISIBLE_AGE = 117;
const FADE_OUT_AGE = 126;
const ROTATION_PAUSE_AGE = 127;
const SHAKE_AGE_OFFSET = 128;
const SHAKE_HOLD_AGE = 147;
const X_LAST_SOLID_AGE = 159;
const X_LAST_BLINK_AGE = 167;

export interface ImprisonOrb {
  /** Top-left corner offset from the attacker's sprite point. */
  readonly dx: number;
  readonly dy: number;
}

export interface ImprisonState {
  readonly bgBldy: number;
  readonly bgIsPsychic: boolean;
  /** Rotations of the Psychic background palette ring on the displayed row. */
  readonly bgRotationCount: number;
  /** Orb indices (0..4) drawn, in creation order, with their shared BLDALPHA coefficients. */
  readonly orbs: readonly number[];
  readonly orbEva: number;
  readonly orbEvb: number;
  readonly xVisible: boolean;
  /** The shaking mons' shared `x2`. */
  readonly battlerX2: number;
  /** The shake task has written `x2` (replacing the front idle's own x2) from its first set on. */
  readonly shakeWritesX2: boolean;
}

/** gImprisonOrbSpriteTemplate's five offsets from the attacker's sprite point (`r` = a third of the picture's longer side); the sprite's top-left is the centre - 8. */
export function imprisonOrbOffset(index: number, pictureSize: Readonly<{ width: number; height: number }>): ImprisonOrb {
  const r = Math.floor(Math.max(pictureSize.width, pictureSize.height) / 3);
  const centres: readonly (readonly [number, number])[] = [[r, -r], [-r, r], [r, r], [-r, -r], [0, 0]];
  const [cx, cy] = centres[index]!;
  return { dx: cx - 8, dy: cy - 8 };
}

export function imprisonAtAge(age: number): ImprisonState {
  const orbs: number[] = [];
  for (let index = 0; index < 5; index += 1) {
    const created = ORB_FIRST_AGE + ORB_SPACING * index;
    if (age >= created && age <= ORB_LAST_VISIBLE_AGE) orbs.push(index);
  }
  const step = age - 85;
  return {
    bgBldy: age < FADE_OUT_AGE + 1
      ? psychicBgFadeRampAtLocalAge(age, 16, 19, 35)
      : age <= FADE_OUT_AGE + 3 ? 1 : psychicBgFadeRampAtLocalAge(age - (FADE_OUT_AGE + 2), 16, 20, 36),
    bgIsPsychic: age >= 20 && age <= 148,
    bgRotationCount: psychicBgRotationCountAtAge(age - 1, ROTATION_PAUSE_AGE, 2),
    orbs,
    orbEva: step < 1 ? 16 : 16 - Math.floor(step / 2),
    orbEvb: step < 1 ? 0 : Math.ceil(step / 2),
    xVisible: (age >= FADE_OUT_AGE && age <= X_LAST_SOLID_AGE) || (age > X_LAST_SOLID_AGE && age <= X_LAST_BLINK_AGE && age % 2 === 1),
    shakeWritesX2: age >= SHAKE_AGE_OFFSET + 2,
    battlerX2: horizontalShakeAtAge(age <= SHAKE_HOLD_AGE ? age - SHAKE_AGE_OFFSET : age - SHAKE_AGE_OFFSET - 1, 1, 10).battlerX2,
  };
}
