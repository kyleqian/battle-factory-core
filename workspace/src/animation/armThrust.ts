import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";
import { horizontalLungeX2AtTick } from "./horizontalLunge.ts";
import { shakeMonOffsetAtTick } from "./shakeMon.ts";

/**
 * mtr8: Move_ARM_THRUST (data/battle_anim_scripts.s):
 *   AnimTask_RotateMonSpriteToSide 8, 5, ANIM_ATTACKER, 0     (player side: the rotation accumulates -5 per step, matrix index 255)
 *   delay 6; gHorizontalLungeSpriteTemplate 4, 3; delay 4
 *   gArmThrustHandSpriteTemplate 10, -8, 14, 3 on the target (14 rows)
 *   AnimTask_RotateMonSpriteToSide 8, 5, ANIM_ATTACKER, 1; basic hitsplat x = +-8 (choosetwoturnanim); AnimTask_ShakeMon (4, 0, 6, 1)
 * `idx` is the dense window row (window row 0 = the idle lead's last row); the reducer takes the command age (row + lead).
 */
export const ARM_THRUST_FRAME_COUNT = 55;
/** Idle rows before the dense window (A -> S = 8, both orientations). */
export const ARM_THRUST_IDLE_LEAD_ROWS = 8;
const ROTATE_FIRST = 1;
const LUNGE_FIRST = 8;
const HAND_FIRST = 14;
const HAND_LAST = 27;
const HIT_FIRST = 29;
const HITSPLAT_LAST = 38;
const ROTATE_LAST = 36;

/** The matrix the rotation task leaves on the player-side attacker: rotation -5 -> index 255 -> sin -6, cos 255. */
export const ARM_THRUST_PLAYER_MATRIX = Object.freeze({
  a: GBA_SINE_TABLE_256[(255 + 64) & 0xff]!,
  b: -GBA_SINE_TABLE_256[255]!,
  c: GBA_SINE_TABLE_256[255]!,
  d: GBA_SINE_TABLE_256[(255 + 64) & 0xff]!,
});

export interface ArmThrustState {
  readonly attackerX2: number;
  readonly attackerRotated: boolean;
  readonly hand: { readonly x2: number; readonly y2: number; readonly hFlip: boolean } | null;
  /** The hitsplat's signed x offset before the side mirror, or null while it is not drawn. */
  readonly hitsplatDx: number | null;
  /** null = the species idle x2 (first hit only: the first ShakeMon zeroes it, so later hits rest at 0). */
  readonly targetX2: number | null;
}

export function armThrustAtAge(
  age: number,
  attackerSide: "player" | "opponent",
  moveTurn: number,
): ArmThrustState {
  const idx = age - ARM_THRUST_IDLE_LEAD_ROWS;
  const turn = moveTurn + (attackerSide === "opponent" ? 1 : 0);
  const odd = (turn & 1) === 1;
  const hitOdd = (moveTurn & 1) === 1;
  return {
    attackerX2: horizontalLungeX2AtTick(4, 3, attackerSide, idx - LUNGE_FIRST + 1),
    attackerRotated: attackerSide === "player" && idx >= ROTATE_FIRST && idx <= ROTATE_LAST,
    hand: idx >= HAND_FIRST && idx <= HAND_LAST ? { x2: odd ? -10 : 10, y2: -8, hFlip: odd } : null,
    hitsplatDx: idx >= HIT_FIRST && idx <= HITSPLAT_LAST ? (hitOdd ? -8 : 8) : null,
    targetX2: idx < HIT_FIRST ? (moveTurn > 0 ? 0 : null) : shakeMonOffsetAtTick(4, 0, 6, 1, idx - HIT_FIRST).x2,
  };
}
