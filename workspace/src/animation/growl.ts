import { roarEffectWaveAt, type HowlNoiseLine, type HowlSide } from "./howl.ts";
import { shakeMon2Sequence } from "./shakeMon2.ts";
import { SEND_IN_TAIL_OFF_CRY_FRAMES } from "../data/sendInTailOff.ts";

/**
 * mtr11: Move_GROWL (data/battle_anim_scripts.s): the double cry, RoarEffect (two waves of three noise lines, 17 rows apart: the same lines as Howl / Roar) and, 10 rows
 * after the second wave's delay, AnimTask_ShakeMon2 on the target (1, 0, 9, 1). `r` is the dense window row.
 */
export const GROWL_FRAME_COUNT = 49;
export const GROWL_IDLE_LEAD_ROWS = 4;
export const GROWL_FIRST_WAVE_ROW = 0;
export const GROWL_SECOND_WAVE_ROW = GROWL_FIRST_WAVE_ROW + 17;
export const GROWL_SHAKE_ROW = 30;
const SHAKE = shakeMon2Sequence(1, 0, 9, 1);

export interface GrowlState {
  readonly noiseLines: readonly HowlNoiseLine[];
  /** The ShakeMon2 task owns the target's x2 from its first tick (replacing the idle animation's rest offset) and leaves it at 0; null before. */
  readonly targetX2: number | null;
}

export function growlAtRow(r: number, side: HowlSide, attackerCoord: Readonly<{ x: number; y: number }>): GrowlState {
  const shakeAge = r - GROWL_SHAKE_ROW;
  return {
    noiseLines: [
      ...roarEffectWaveAt(r - GROWL_FIRST_WAVE_ROW, 0, side, attackerCoord),
      ...roarEffectWaveAt(r - GROWL_SECOND_WAVE_ROW, 1, side, attackerCoord),
    ],
    targetX2: shakeAge >= 0 ? SHAKE[Math.min(shakeAge, SHAKE.length - 1)]!.x2 : null,
  };
}

/**
 * sbs1 (Scene ON, labs sbs1-growl-s*, pml1-sb-pstat / -ostat): Move_GROWL ends with SoundTask_WaitForCry after SoundTask_PlayDoubleCry (GROWL_2 length 100),
 * so the script's end (the next command's start) is GROWL_PLACEHOLDER_BODY_ROWS + max(29, min(99, cry)) rows after its start; cry = the attacker's CRY_MODE_NORMAL frames.
 */
export const GROWL_PLACEHOLDER_BODY_ROWS = 20;
const GROWL_CRY_WAIT_FLOOR_FRAMES = 29;
const GROWL_CRY_WAIT_CAP_FRAMES = 99;
export function growlCryWaitFrames(species: number): number {
  const cry = SEND_IN_TAIL_OFF_CRY_FRAMES[species] ?? 0;
  return Math.max(GROWL_CRY_WAIT_FLOOR_FRAMES, Math.min(GROWL_CRY_WAIT_CAP_FRAMES, cry));
}
