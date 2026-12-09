import { shakeMonOffsetAtTick } from "./shakeMon.ts";

/**
 * mtr6: Move_SCRATCH (data/battle_anim_scripts.s):
 *   createsprite gScratchSpriteTemplate, ANIM_ATTACKER, 2, 0, 0, 1, 0   AnimSpriteOnMonPos at the target, five 4-tick cells
 *   createvisualtask AnimTask_ShakeMon, 2, ANIM_TARGET, 3, 0, 6, 1
 * `age` is the command age (display row = script frame + 1; the window row is age - idle lead).
 */
export const SCRATCH_FRAME_COUNT = 26;
/** Idle rows before the dense window (A -> S = 7): window row 0 is command age 7. */
export const SCRATCH_IDLE_LEAD_ROWS = 7;
const SPRITE_START = 6;
const SHAKE_START = 6;

export interface ScratchState {
  readonly frame: 0 | 1 | 2 | 3 | 4 | null;
  readonly targetX2: number | null;
}

export function scratchAtAge(age: number): ScratchState {
  const state = age - 1;
  const local = state - SPRITE_START;
  const frame = local < 1 || local >= 21 ? null : Math.min(4, Math.floor(local / 4)) as 0 | 1 | 2 | 3 | 4;
  const shakeTick = state - SHAKE_START;
  return { frame, targetX2: shakeTick <= 0 ? null : shakeMonOffsetAtTick(3, 0, 6, 1, shakeTick).x2 };
}
