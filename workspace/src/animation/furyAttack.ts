import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";
import { shakeMonOffsetAtTick } from "./shakeMon.ts";

/**
 * mtr12: Move_FURY_ATTACK (data/battle_anim_scripts.s):
 *   AnimTask_RotateMonSpriteToSide 4, 256, ANIM_ATTACKER, 2 (four steps of 256 to one side, four back, then the rotation resets)
 *   choosetwoturnanim FuryAttackRight / FuryAttackLeft (gAnimMoveTurn & 1): gHornHitSpriteTemplate on the target (+-8, +-8, 10 steps)
 *   waitforvisualfinish; flashing hitsplat (animation 1); SE_M_HORN_ATTACK; AnimTask_ShakeMon target (5, 0, 6, 1)
 * `idx` is the dense window row (row 0 = the idle lead's last row); the reducer takes the command age (row + lead).
 */
export const FURY_ATTACK_FRAME_COUNT = 37;
/** Idle rows before the dense window (A -> S = 7, both orientations). */
export const FURY_ATTACK_IDLE_LEAD_ROWS = 7;
const ROTATE_FIRST = 2;
const ROTATE_STEPS: readonly number[] = [1, 2, 3, 4, 3, 2, 1, 0];
const HORN_FIRST = 1;
const HORN_LAST = 9;
const HIT_FIRST = 11;
const HITSPLAT_ROWS: readonly number[] = [12, 14, 16, 18, 20, 22];

export interface FuryAttackState {
  readonly attackerMatrix: { readonly a: number; readonly b: number; readonly c: number; readonly d: number } | null;
  readonly attackerY2: number;
  /** Horn Hit sprite: step 0..8 of its run (the last row sits on the target), and which way it is offset. */
  readonly horn: { readonly step: number; readonly dx: 8 | -8 } | null;
  readonly hitsplat: boolean;
  /** null = the species idle x2 (first hit only: the first ShakeMon zeroes it, so later hits rest at 0). */
  readonly targetX2: number | null;
}

export function furyAttackAtAge(age: number, attackerSide: "player" | "opponent", moveTurn: number): FuryAttackState {
  const idx = age - FURY_ATTACK_IDLE_LEAD_ROWS;
  const k = idx - ROTATE_FIRST;
  const step = k >= 0 && k < ROTATE_STEPS.length ? ROTATE_STEPS[k]! : 0;
  const index = (attackerSide === "player" ? -step : step) & 0xff;
  const sin = GBA_SINE_TABLE_256[index]!;
  const cos = GBA_SINE_TABLE_256[(index + 64) & 0xff]!;
  const matrix = step === 0 ? null : { a: cos, b: -sin, c: sin, d: cos };
  const hornStep = idx - HORN_FIRST;
  return {
    attackerMatrix: matrix,
    attackerY2: matrix !== null && attackerSide === "player" ? Math.abs(matrix.c) >> 3 : 0,
    horn: hornStep >= 0 && idx <= HORN_LAST ? { step: hornStep, dx: (moveTurn & 1) === 0 ? 8 : -8 } : null,
    hitsplat: HITSPLAT_ROWS.includes(idx),
    targetX2: idx < HIT_FIRST ? (moveTurn > 0 ? 0 : null) : shakeMonOffsetAtTick(5, 0, 6, 1, idx - HIT_FIRST).x2,
  };
}
