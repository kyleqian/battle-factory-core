import { horizontalLungeX2AtTick } from "./horizontalLunge.ts";
import { shakeMon2DisplayedOffsetAtAge } from "./shakeMon2.ts";

/**
 * mtr6: Move_VINE_WHIP (data/battle_anim_scripts.s):
 *   createsprite gHorizontalLungeSpriteTemplate, ANIM_ATTACKER, 2, 4, 6                       script frame 0
 *   createsprite gVineWhipSpriteTemplate, ANIM_TARGET, 2, 0, 0   (AnimWhipHit; 3, 3, 3, 6 ticks; flipped when the attacker is the player)   script frame 6
 *   AnimTask_ShakeMon2 ANIM_TARGET, 2, 0, 6, 1                                                script frame 12
 * `age` is the command age (display row = script frame + 1; the window row is age - idle lead).
 */
export const VINE_WHIP_FRAME_COUNT = 28;
/** Idle rows before the dense window (A -> S = 4): window row 0 is command age 4. */
export const VINE_WHIP_IDLE_LEAD_ROWS = 4;
const LUNGE_START = 2;
const WHIP_START = 12;
const SHAKE_START = 19;
const WHIP_FRAME_ENDS = [2, 5, 8, 15] as const;

export interface VineWhipState {
  readonly attackerX2: number;
  readonly whip: { readonly sheetFrame: 4 | 5 | 6 | 7; readonly hFlip: boolean } | null;
  readonly targetX2: number | null;
}

export function vineWhipAtAge(age: number, attackerSide: "player" | "opponent"): VineWhipState {
  const state = age - 1;
  const local = state - WHIP_START;
  const cell = local < 0 ? -1 : WHIP_FRAME_ENDS.findIndex((end) => local < end);
  return {
    attackerX2: horizontalLungeX2AtTick(4, 6, attackerSide, state - LUNGE_START),
    whip: cell < 0 ? null : { sheetFrame: (4 + cell) as 4 | 5 | 6 | 7, hFlip: attackerSide === "player" },
    targetX2: state <= SHAKE_START ? null : shakeMon2DisplayedOffsetAtAge(2, 0, 6, 1, state, SHAKE_START).x2,
  };
}
