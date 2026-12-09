import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";
import { linearTranslationDeltaQ8, linearTranslationOffsetAfterCallbacks } from "./animLinearTranslation.ts";
import { shakeMonOffsetAtTick } from "./shakeMon.ts";

/**
 * `Move_BONE_RUSH` (battle_anim_scripts.s): `gSpinningBoneSpriteTemplate` (AnimBoneHitProjectile: the bone starts at the target centre
 * offset (-42, -25) toward the attacker and runs a 15-callback `StartAnimLinearTranslation` back onto the target centre), then at
 * `delay 12` a basic hit splat (animation 2) and `AnimTask_ShakeMon` (0, 3, 5, 1) on the target. setalpha 12, 8.
 */
export const BONE_RUSH_BONE_ROWS = 16;
export const BONE_RUSH_TRAVEL_CALLBACKS = 15;
export const BONE_RUSH_SPLAT_FIRST_ROW = 14;
export const BONE_RUSH_SPLAT_ROWS = 10;
export const BONE_RUSH_SPLAT_MATRIX = 372;
/** mtr4: Bone Club's basic hit splat is animation 1 (0xD8 scale), Bone Rush's animation 2 (0xB0). */
export const BONE_CLUB_SPLAT_MATRIX = 303;
export const BONE_CLUB_DARKEN_FIRST_ROW = 14;
export const BONE_CLUB_DARKEN_ROWS = 5;
export const BONE_RUSH_ALPHA = { eva: 12, evb: 8 } as const;
const BONE_START = { x: 42, y: -25 } as const;

export type BoneRushSide = "player" | "opponent";

export interface BoneRushBone {
  readonly x: number;
  readonly y: number;
  readonly x2: number;
  readonly y2: number;
  readonly matrix: readonly [number, number, number, number];
}

export interface BoneRushEffect {
  readonly bone: BoneRushBone | null;
  readonly splat: Readonly<{ x: number; y: number; matrix: number }> | null;
  readonly targetShake: Readonly<{ x2: number; y2: number }> | null;
  readonly alpha: typeof BONE_RUSH_ALPHA | null;
  /** mtr4: Bone Club's complex_palette_blend (BG, attacker and target palettes toward black, coefficient 10, for 5 rows). */
  readonly darkened: boolean;
}

/**
 * The software (gSprites) state on body row `row`; row 0 is the first row the bone exists (callback 1 of the translation). Hardware OAM
 * shows the previous row, which the renderer's displayed-row shift supplies. The bone's affine anim (AFFINEANIMCMD_FRAME 0, 0, 20) has
 * advanced twice by row 0; the ShakeMon task's first positive write is consumed before the software rows observe it (tick = row - 13).
 */
export function boneRushEffectAtRow(
  row: number,
  attackerSide: BoneRushSide,
  targetCenter: Readonly<{ x: number; y: number }>,
  club = false,
): BoneRushEffect {
  let bone: BoneRushBone | null = null;
  if (row >= 0 && row < BONE_RUSH_BONE_ROWS) {
    const direction = attackerSide === "player" ? 1 : -1;
    const startX = targetCenter.x - BONE_START.x * direction;
    const startY = targetCenter.y + BONE_START.y;
    const callbacks = Math.min(row + 1, BONE_RUSH_TRAVEL_CALLBACKS);
    const angle = (20 * (row + 2)) & 0xff;
    const sine = GBA_SINE_TABLE_256[angle]!;
    const cosine = GBA_SINE_TABLE_256[(angle + 64) & 0xff]!;
    bone = {
      x: startX,
      y: startY,
      x2: linearTranslationOffsetAfterCallbacks(linearTranslationDeltaQ8(targetCenter.x - startX, BONE_RUSH_TRAVEL_CALLBACKS), callbacks, BONE_RUSH_TRAVEL_CALLBACKS),
      y2: linearTranslationOffsetAfterCallbacks(linearTranslationDeltaQ8(targetCenter.y - startY, BONE_RUSH_TRAVEL_CALLBACKS), callbacks, BONE_RUSH_TRAVEL_CALLBACKS),
      matrix: [cosine, -sine, sine, cosine],
    };
  }
  const splatRow = row - BONE_RUSH_SPLAT_FIRST_ROW;
  const shakeTick = row - 13;
  return {
    bone,
    splat: splatRow >= 0 && splatRow < BONE_RUSH_SPLAT_ROWS
      ? { x: targetCenter.x, y: targetCenter.y, matrix: club ? BONE_CLUB_SPLAT_MATRIX : BONE_RUSH_SPLAT_MATRIX }
      : null,
    targetShake: splatRow >= 0 ? shakeMonOffsetAtTick(0, club ? 5 : 3, 5, 1, shakeTick) : null,
    alpha: row >= 0 && row <= 24 ? BONE_RUSH_ALPHA : null,
    darkened: club && row >= BONE_CLUB_DARKEN_FIRST_ROW && row < BONE_CLUB_DARKEN_FIRST_ROW + BONE_CLUB_DARKEN_ROWS,
  };
}
