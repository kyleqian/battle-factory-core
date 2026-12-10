import { scaleMonAndRestoreAtAge } from "./bind.ts";

/** dd1: Move_DOOM_DESIRE (grayscale target, BG darkened to blend 4, attacker ScaleMonAndRestore -4/-4/15), 98 displayed rows. */
export const DOOM_DESIRE_FRAME_COUNT = 98;
export const DOOM_DESIRE_GRAY_FIRST_AGE = 12;
export const DOOM_DESIRE_GRAY_LAST_AGE = 76;
export const DOOM_DESIRE_SCALE_FIRST_AGE = 27;

export interface DoomDesireState {
  readonly bgBlackCoefficient: number;
  readonly targetGrayscale: boolean;
  readonly attackerScale: Readonly<{ active: boolean; xScale: number; yScale: number }>;
}

/** `age` is the displayed row (the ROM frame's age). */
export function doomDesireAtDisplayAge(age: number): DoomDesireState {
  const bgBlackCoefficient = age >= 18 && age <= 79 ? 4
    : (age >= 15 && age <= 17) || (age >= 80 && age <= 82) ? 2
    : 0;
  return {
    bgBlackCoefficient,
    targetGrayscale: age >= DOOM_DESIRE_GRAY_FIRST_AGE && age <= DOOM_DESIRE_GRAY_LAST_AGE,
    attackerScale: scaleMonAndRestoreAtAge(age - DOOM_DESIRE_SCALE_FIRST_AGE, { xDelta: -4, yDelta: -4, duration: 15 }),
  };
}
