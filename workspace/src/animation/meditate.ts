import { psychicBgFadeRampAtLocalAge } from "./psychicBackground.ts";

/**
 * mtr6: Move_MEDITATE (data/battle_anim_scripts.s): SetPsychicBackground, AnimTask_MeditateStretchAttacker (sAffineAnim_MeditateStretchAttacker,
 * three affine frames of 16/16/8 ticks run through PrepareAffineAnimInTaskData), SE_M_HEADBUTT / SE_M_TAKE_DOWN, UnsetPsychicBackground.
 * `age` is the dense window row (age 0 = the last idle row, the first row of the window).
 */
export const MEDITATE_IDLE_LEAD_ROWS = 2;
export const MEDITATE_FRAME_COUNT_PLAYER_ATTACKER = 118;
export const MEDITATE_FRAME_COUNT_OPPONENT_ATTACKER = 117;

export const MEDITATE_STRETCH_START_AGE = 39;
export const MEDITATE_FADE_OUT_AGE = 79;
export const MEDITATE_STRETCH_DISPLAY_LAG = 0;

const STRETCH_STEPS: readonly (readonly [number, number, number])[] = [
  [-8, 10, 16],
  [18, -18, 16],
  [-20, 16, 8],
];
export const MEDITATE_STRETCH_TICKS = 40;

export interface MeditateState {
  readonly bgBldy: number;
  readonly bgIsPsychic: boolean;
  /** Attacker affine scales (a larger value is a SMALLER sprite) while the stretch task is active, else null. */
  readonly stretch: { readonly xScale: number; readonly yScale: number } | null;
}

export function meditateStretchAtAge(age: number): MeditateState["stretch"] {
  const tick = age - MEDITATE_STRETCH_START_AGE;
  if (tick < 0 || tick >= MEDITATE_STRETCH_TICKS) return null;
  let x = 0x100;
  let y = 0x100;
  let left = tick + 1;
  for (const [dx, dy, duration] of STRETCH_STEPS) {
    const n = Math.min(left, duration);
    x += dx * n;
    y += dy * n;
    left -= n;
    if (left <= 0) break;
  }
  return { xScale: x, yScale: y };
}

/** `SetBattlerSpriteYOffsetFromYScale` for `var = battlerHeight`. */
export function meditateY2FromYScale(yScale: number, battlerHeight: number): number {
  const scaled = Math.min(Math.trunc((battlerHeight << 8) / yScale), 128);
  return Math.trunc((battlerHeight - scaled) / 2);
}

/** The closing fade holds one tick longer when the attacker is the player (the body is one row longer: 118 vs 117). */
export function meditateAtAge(age: number, playerAttacker: boolean): MeditateState {
  const hold = playerAttacker ? 20 : 19;
  return {
    bgBldy: age < MEDITATE_FADE_OUT_AGE
      ? psychicBgFadeRampAtLocalAge(age, 16, 19, 35)
      : psychicBgFadeRampAtLocalAge(age - MEDITATE_FADE_OUT_AGE, 16, hold, hold + 16),
    bgIsPsychic: age >= 20 && age <= MEDITATE_FADE_OUT_AGE + hold,
    stretch: meditateStretchAtAge(age),
  };
}
