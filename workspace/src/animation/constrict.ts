import { shakeMon2DisplayedOffsetAtAge } from "./shakeMon2.ts";

/**
 * mtr6: Move_CONSTRICT (data/battle_anim_scripts.s), the Status_BindWrap tendril (turnTrapBindWrap.ts) four times with squeezes = 2:
 *   create_constrict_binding_sprite ANIM_TARGET, 4, 0, 16, aff 0   script frame 3
 *   create ... 3, 0, 0, aff 0 and ... 2, 0, 8, aff 1               script frame 12 (delay 7 = 9 rows)
 *   create ... 3, 0, -8, aff 1                                      script frame 21
 *   AnimTask_ShakeMon2 ANIM_TARGET, 3, 0, 6, 1                      script frame 31
 *   setarg 7, 0xFFFF (releases the four tendrils)                   script frame 53
 * `age` is the command age of the trap (display row = script frame + 1; the window row is age - idle lead).
 */
export const CONSTRICT_FRAME_COUNT = 79;
/** Idle rows before the dense window (A -> S = 4): window row 0 is command age 4. */
export const CONSTRICT_IDLE_LEAD_ROWS = 4;
const RELEASE_AGE = 54;
const SQUEEZE_STEP = 11;
const SQUEEZE_FRAMES = 6;
const SHAKE = { xOffset: 3, yOffset: 0, numTimes: 6, frameDelay: 1, createAge: 32 } as const;
/** Back to front: priority 2 (y 8), the two priority 3 (y -8 created after y 0, so under it), priority 4 (y 16). */
const TENDRILS = [
  { createAge: 13, yOffset: 8, mirrored: true },
  { createAge: 22, yOffset: -8, mirrored: true },
  { createAge: 13, yOffset: 0, mirrored: false },
  { createAge: 4, yOffset: 16, mirrored: false },
] as const;
/** The restart of the affine anim after its END row (StartSpriteAffineAnim in AnimConstrictBinding_Step2), in rows after the first round's last row. */
const RESTART_GAP = 2;
/** The second round ends (affineAnimEnded, squeezes 0) and the four sprites are destroyed: the first row without them is the window's last. */
const DESTROY_STATE = 81;

export interface ConstrictTendril {
  readonly dx: 0;
  readonly dy: number;
  readonly frame: 0 | 1 | 2 | 3;
  readonly pa: number;
  readonly pd: number;
}

export interface ConstrictState {
  readonly tendrils: readonly ConstrictTendril[];
  readonly targetX2: number | null;
}

const matrixParam = (scale: number): number => Math.trunc(0x10000 / scale);

function tendrilAt(state: number, index: number): ConstrictTendril | null {
  const tendril = TENDRILS[index]!;
  if (state < tendril.createAge || state >= DESTROY_STATE) return null;
  const calls = state - tendril.createAge + 2;
  const frame = Math.min(3, Math.floor((calls - 1) / 4)) as 0 | 1 | 2 | 3;
  const roundLength = 2 * SQUEEZE_FRAMES + RESTART_GAP;
  const since = state - RELEASE_AGE + 1;
  const inRound = since <= 0 ? 0 : since > roundLength ? Math.min(since - roundLength, 2 * SQUEEZE_FRAMES) : Math.min(since, 2 * SQUEEZE_FRAMES);
  const magnitude = 0x100 - SQUEEZE_STEP * Math.min(inRound, SQUEEZE_FRAMES) + SQUEEZE_STEP * Math.max(inRound - SQUEEZE_FRAMES, 0);
  return {
    dx: 0,
    dy: tendril.yOffset,
    frame,
    pa: matrixParam(tendril.mirrored ? -magnitude : magnitude),
    pd: 0x100,
  };
}

/** `age` is the command age (script frame + 1); the tendril centres are the target's battle-position centre plus dy. */
export function constrictAtAge(age: number): ConstrictState {
  const state = age - 1;
  const tendrils = TENDRILS.map((_, index) => tendrilAt(state, index)).filter((t): t is ConstrictTendril => t !== null);
  const targetX2 = age <= SHAKE.createAge ? null
    : shakeMon2DisplayedOffsetAtAge(SHAKE.xOffset, SHAKE.yOffset, SHAKE.numTimes, SHAKE.frameDelay, age, SHAKE.createAge).x2;
  return { tendrils, targetX2 };
}
