import { horizontalLungeX2AtTick } from "./horizontalLunge.ts";
import { swaggerAngerMarkAtAge, type SwaggerAngerMark, type SwaggerPoint, type SwaggerSide } from "./swagger.ts";

/**
 * mtr12: Move_RAGE (data/battle_anim_scripts.s):
 *   monbg ANIM_TARGET; setalpha 12, 8
 *   AnimTask_BlendMonInAndOut ANIM_ATTACKER, RGB_RED, 10, 0, 2 (two 1..10..0 passes, 40 callbacks)
 *   gAngerMarkSpriteTemplate (-20, -28); delay 20; gAngerMarkSpriteTemplate (20, -28); waitforvisualfinish
 *   gHorizontalLungeSpriteTemplate 4, 6; delay 4; basic hitsplat (affine anim 2, 176%) on the target
 *   AnimTask_ShakeTargetBasedOnMovePowerOrDmg TRUE, 1, 10, 1, 0 (amplitude = clamp(gAnimMoveDmg / 12, 1, 16))
 * `idx` is the dense window row (row 0 = the idle lead's last row); the reducer takes the command age (row + lead).
 */
export const RAGE_FRAME_COUNT = 71;
/** Idle rows before the dense window (A -> S = 10, both orientations). */
export const RAGE_IDLE_LEAD_ROWS = 10;
const BLEND_FIRST = 1;
const BLEND_CALLBACKS = 40;
const ANGER_FIRST_ROW = 1;
const ANGER_SECOND_ROW = 23;
const LUNGE_BASE = 40;
const HITSPLAT_FIRST = 47;
const HITSPLAT_ROWS = 10;
const SHAKE_FIRST_TOGGLE = 48;
const SHAKE_TOGGLES = 10;

export interface RageState {
  readonly attackerX2: number;
  /** `BlendPalette` coefficient toward red on the attacker's palette (0 = unblended). */
  readonly attackerBlend: number;
  readonly angerMarks: readonly SwaggerAngerMark[];
  readonly hitsplat: boolean;
  /** null = the species idle x2 (before the shake); otherwise the signed offset added to it; `0` rest after the task ended is `ended`. */
  readonly targetShakeDx: number | null;
  readonly targetShakeEnded: boolean;
}

export function rageShakeAmplitude(damage: number): number {
  return Math.min(16, Math.max(1, Math.trunc(damage / 12)));
}

export function rageAtAge(
  age: number,
  attackerSide: SwaggerSide,
  attackerCenter: SwaggerPoint,
  shakeAmplitude: number,
): RageState {
  const idx = age - RAGE_IDLE_LEAD_ROWS;
  const callback = idx - BLEND_FIRST;
  const pass = callback >= 0 && callback < BLEND_CALLBACKS ? callback % 20 : -1;
  const attackerBlend = pass < 0 ? 0 : pass < 10 ? pass + 1 : 19 - pass;
  const marks = [
    swaggerAngerMarkAtAge(idx, 0, ANGER_FIRST_ROW, attackerSide, attackerCenter),
    swaggerAngerMarkAtAge(idx, 1, ANGER_SECOND_ROW, attackerSide, attackerCenter),
  ].filter((mark): mark is SwaggerAngerMark => mark !== null);
  const toggle = idx < SHAKE_FIRST_TOGGLE ? -1 : Math.floor((idx - SHAKE_FIRST_TOGGLE) / 2);
  const plus = Math.ceil(shakeAmplitude / 2);
  const minus = Math.floor(shakeAmplitude / 2);
  return {
    attackerX2: horizontalLungeX2AtTick(4, 6, attackerSide, idx - LUNGE_BASE),
    attackerBlend,
    angerMarks: marks,
    hitsplat: idx >= HITSPLAT_FIRST && idx < HITSPLAT_FIRST + HITSPLAT_ROWS,
    targetShakeDx: toggle < 0 || toggle >= SHAKE_TOGGLES - 1 ? null : toggle % 2 === 0 ? plus : -minus,
    targetShakeEnded: toggle >= SHAKE_TOGGLES - 1,
  };
}
