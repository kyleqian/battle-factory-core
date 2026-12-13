import { shakeMon2Sequence } from "./shakeMon2.ts";
import { shakeMonSequence } from "./shakeMon.ts";
import { psychicBgFadeRampAtLocalAge, psychicBgRotationCountAtAge } from "./psychicBackground.ts";

/**
 * mtr15: Move_PSYCHO_BOOST (data/battle_anim_scripts.s): fadetobg BG_PSYCHIC with the FadeScreenToWhite ring task, blend_color_cycle (BG palettes, black,
 * 8 legs of 0 <-> 10 in steps of 2), monbg on the attacker, AnimTask_ShakeMon(3, 0, 240, 0) on it, one gPsychoBoostOrbSpriteTemplate (a 64x64 semi-transparent
 * affine OBJ pulsing through sAffineAnim_PsychoBoostOrb_0, then squeezed into a rising line by _1 while its BLDALPHA fades), AnimTask_ShakeMon2(-8, 1, 24, 1) on the
 * target and UnsetPsychicBackground. `age` is the dense window row (age 0 = the first row of the window, 8 idle lead rows before it).
 */
const FADE_OUT_AGE = 346;
const ROTATION_PAUSE_AGE = FADE_OUT_AGE + 1;
const CYCLE_FIRST_AGE = 49;
const CYCLE_PERIOD = 52;
const CYCLE_LEGS = 8;
const ORB_FIRST_AGE = 60;
const ORB_AFFINE_END_AGE = 257;
const ORB_LAST_PULSE_AGE = 256;
const ORB_SQUEEZE_AGE = 258;
const ORB_SQUEEZE_ROWS = 15;
const ORB_LAST_AGE = 281;
const ORB_ALPHA_FIRST_AGE = 260;
const ATTACKER_SHAKE_TICK0_AGE = 59;
const TARGET_SHAKE_CREATION_AGE = 298;
const OPPONENT_EXTRA_ROW_AGE = 368;

const ATTACKER_SHAKE = shakeMonSequence(3, 0, 240, 0);
const TARGET_SHAKE = shakeMon2Sequence(-8, 1, 24, 1);

/** The orb's x scale (8.8) on `age` in [ORB_FIRST_AGE, ORB_AFFINE_END_AGE]: the `(0x20)` set, `+0x10` x17, five `-8 x10 / +8 x10` loops, eight `-16 x5 / +16 x5` loops. */
function orbPulseScale(age: number): number {
  const local = Math.min(age, ORB_LAST_PULSE_AGE) - ORB_FIRST_AGE;
  if (local <= 16) return 0x30 + 0x10 * local;
  const step = local - 17;
  if (step < 100) {
    const phase = step % 20;
    return phase < 10 ? 0x130 - 8 * (phase + 1) : 0xe0 + 8 * (phase - 9);
  }
  const phase = (step - 100) % 10;
  return phase < 5 ? 0x130 - 0x10 * (phase + 1) : 0xe0 + 0x10 * (phase - 4);
}

export interface PsychoBoostOrb {
  readonly pa: number;
  readonly pd: number;
  /** The sprite's y2 (rising line). */
  readonly y2: number;
  readonly eva: number;
  readonly evb: number;
}

export interface PsychoBoostState {
  readonly bgBldy: number;
  readonly bgIsPsychic: boolean;
  readonly bgRotationCount: number;
  /** blend_color_cycle's BlendPalette-to-black coefficient on the BG palettes (the Psychic ring and the monbg attacker). */
  readonly bgCycleY: number;
  readonly orb: PsychoBoostOrb | null;
  /** The attacker's (monbg) AnimTask_ShakeMon x2 and whether the task has written it. */
  readonly attackerX2: number;
  readonly attackerShakeWrites: boolean;
  /** The target's AnimTask_ShakeMon2 offsets (replacing the front idle's own from its first set on). */
  readonly targetX2: number;
  readonly targetY2: number;
  readonly targetShakeWrites: boolean;
}

export function psychoBoostCycleYAtAge(age: number): number {
  if (age < CYCLE_FIRST_AGE) return 0;
  const legIndex = Math.floor((age - CYCLE_FIRST_AGE) / CYCLE_PERIOD);
  if (legIndex >= CYCLE_LEGS / 2) return 0;
  const p = (age - CYCLE_FIRST_AGE) % CYCLE_PERIOD;
  if (p < 26) return Math.min(10, 2 * Math.floor(p / 4) + 2);
  return Math.max(0, 8 - 2 * Math.floor((p - 26) / 4));
}

export function psychoBoostOrbAtAge(age: number): PsychoBoostOrb | null {
  if (age < ORB_FIRST_AGE || age > ORB_LAST_AGE) return null;
  const eva = age < ORB_ALPHA_FIRST_AGE ? 8 : Math.max(0, 7 - Math.floor((age - ORB_ALPHA_FIRST_AGE) / 3));
  let sx: number;
  let sy: number;
  if (age <= ORB_AFFINE_END_AGE) {
    sx = orbPulseScale(age);
    sy = sx;
  } else {
    const steps = Math.min(age - ORB_SQUEEZE_AGE + 1, ORB_SQUEEZE_ROWS);
    sx = 0x130 - 20 * steps;
    sy = 0x130 + 24 * steps;
  }
  const calls = age - ORB_SQUEEZE_AGE;
  return {
    pa: Math.trunc(0x10000 / sx),
    pd: Math.trunc(0x10000 / sy),
    y2: calls > 0 ? -Math.floor((calls * 0x380) / 0x100) : 0,
    eva,
    evb: 16 - eva,
  };
}

/** An opponent attacker's closing fade holds one row longer (ROM: 387 rows against the player attacker's 386). */
export function psychoBoostAtAge(rowAge: number, opponentAttacker = false): PsychoBoostState {
  const age = opponentAttacker && rowAge >= OPPONENT_EXTRA_ROW_AGE ? rowAge - 1 : rowAge;
  const attackerTick = age - ATTACKER_SHAKE_TICK0_AGE;
  const targetTick = age - TARGET_SHAKE_CREATION_AGE - 1;
  const targetShake = targetTick >= 0 ? TARGET_SHAKE[targetTick] ?? { x2: 0, y2: 0 } : { x2: 0, y2: 0 };
  return {
    bgBldy: age <= FADE_OUT_AGE
      ? psychicBgFadeRampAtLocalAge(age, 16, 19, 35)
      : age <= FADE_OUT_AGE + 3 ? 1 : psychicBgFadeRampAtLocalAge(age - (FADE_OUT_AGE + 2), 16, 19, 35),
    bgIsPsychic: age >= 20 && age <= FADE_OUT_AGE + 20,
    bgRotationCount: psychicBgRotationCountAtAge(age - 1, ROTATION_PAUSE_AGE, 2),
    bgCycleY: psychoBoostCycleYAtAge(age),
    orb: psychoBoostOrbAtAge(age),
    attackerX2: attackerTick >= 0 ? ATTACKER_SHAKE[attackerTick]?.x2 ?? 0 : 0,
    attackerShakeWrites: attackerTick >= 0 && attackerTick < ATTACKER_SHAKE.length,
    targetX2: targetShake.x2,
    targetY2: targetShake.y2,
    targetShakeWrites: targetTick >= 0,
  };
}
