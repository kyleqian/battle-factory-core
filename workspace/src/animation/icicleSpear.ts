import { pinMissileEffectAtAge, type PinMissileEffect } from "./pinMissile.ts";

/**
 * mtr12: Move_ICICLE_SPEAR (data/battle_anim_scripts.s) is Move_PIN_MISSILE's script with the 32x32 ICICLE_SPEAR sprite
 * (gIcicleSpearSpriteTemplate, the same AnimMissileArc callback and arguments), SE_M_ICY_WIND in place of SE_M_JUMP_KICK,
 * and the same three animation-2 hitsplats / AnimTask_ShakeMon2 on the target, so the reducer is Pin Missile's.
 * `idx` is the dense window row (row 0 = the idle lead's last row); the reducer takes the command age (row + lead).
 */
export const ICICLE_SPEAR_FRAME_COUNT = 83;
/** Idle rows before the dense window (A -> S = 10, both orientations). */
export const ICICLE_SPEAR_IDLE_LEAD_ROWS = 10;

export type IcicleSpearState = PinMissileEffect;

export function icicleSpearAtAge(
  age: number,
  attackerSide: "player" | "opponent",
  attackerCenter: Readonly<{ x: number; y: number }>,
  targetCenter: Readonly<{ x: number; y: number }>,
): IcicleSpearState {
  return pinMissileEffectAtAge(age, attackerSide, attackerCenter, targetCenter);
}
