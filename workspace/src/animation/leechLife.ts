import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";
import { absorbAtAge, type AbsorbSprite } from "./absorb.ts";
import { linearTranslationDeltaQ8, linearTranslationOffsetAfterCallbacks } from "./animLinearTranslation.ts";

/**
 * mtr17: Move_LEECH_LIFE (data/battle_anim_scripts.s): one gLeechLifeNeedleSpriteTemplate needle that slides 12 ticks onto the target, then the Absorb body
 * (hitsplat + SE_M_ABSORB, ShakeMon(0, 5, 5, 1), AbsorbEffect, HealingEffect) with a black BG palette blend (0 -> 7 before the orbs, 7 -> 0 after the
 * healing stars) in place of Absorb's green one. The hitsplat / shake / orbs / stars are Absorb's own simulation at a fixed age offset. `age` is the dense
 * window row (age 0 = the row the needle is created on); a sprite created on row c is first visible on row c + 1.
 */
export const LEECH_LIFE_LAST_AGE = 213;
const NEEDLE_LAST_VISIBLE = 13;
const NEEDLE_TICKS = 12;
const HIT_AGE_OFFSET = 1;
const ORB_AGE_OFFSET = -13;
const MONBG_END = 209;

export interface LeechLifeSprite extends Omit<AbsorbSprite, "kind"> {
  readonly kind: "needle" | "hitsplat" | "orb" | "star";
  /** The needle's affine matrix (a, b, c, d). */
  readonly matrix?: readonly [number, number, number, number];
}

/** AFFINEANIMCMD_FRAME(0, 0, -33, 1): the needle's fixed rotation. */
const NEEDLE_TURN = (-33) & 0xff;
const NEEDLE_SIN = GBA_SINE_TABLE_256[NEEDLE_TURN]!;
const NEEDLE_COS = GBA_SINE_TABLE_256[(NEEDLE_TURN + 64) & 0xff]!;

export interface LeechLifeState {
  readonly sprites: readonly LeechLifeSprite[];
  readonly targetX2: number;
  readonly targetY2: number;
  readonly targetPoseOwned: boolean;
  /** The BG palettes' black blend (BLDY-style, 0..16). */
  readonly blackBlend: number;
  readonly targetOnMonBg: boolean;
  readonly alpha: Readonly<{ eva: 12; evb: 8 }> | null;
}

export interface LeechLifeGeometry {
  readonly attackerSide: "player" | "opponent";
  /** BATTLER_COORD_X_2 / BATTLER_COORD_Y_PIC_OFFSET of the target. */
  readonly needleTarget: Readonly<{ x: number; y: number }>;
  readonly targetCenter: Readonly<{ x: number; y: number }>;
  readonly attackerCenter: Readonly<{ x: number; y: number }>;
}

export function leechLifeBlackBlendAtAge(age: number): number {
  if (age < 30) return 0;
  if (age < 33) return 2;
  if (age < 36) return 4;
  if (age < 39) return 6;
  if (age < 193) return 7;
  if (age < 196) return 5;
  if (age < 199) return 3;
  if (age < 202) return 1;
  return 0;
}

function needleAtAge(age: number, geometry: LeechLifeGeometry): LeechLifeSprite | null {
  if (age < 1 || age > NEEDLE_LAST_VISIBLE) return null;
  const toPlayer = geometry.attackerSide === "opponent";
  const startX = geometry.needleTarget.x + (toPlayer ? 20 : -20);
  const startY = geometry.needleTarget.y + (toPlayer ? -15 : 15);
  const callbacks = Math.min(age, NEEDLE_TICKS);
  return {
    kind: "needle", spawnIndex: 0,
    x: startX,
    y: startY,
    x2: linearTranslationOffsetAfterCallbacks(linearTranslationDeltaQ8(geometry.needleTarget.x - startX, NEEDLE_TICKS), callbacks, NEEDLE_TICKS),
    y2: linearTranslationOffsetAfterCallbacks(linearTranslationDeltaQ8(geometry.needleTarget.y - startY, NEEDLE_TICKS), callbacks, NEEDLE_TICKS),
    frame: 0, xScale: 256, yScale: 256,
    matrix: [NEEDLE_COS, -NEEDLE_SIN, NEEDLE_SIN, NEEDLE_COS],
  };
}

export function leechLifeAtAge(age: number, geometry: LeechLifeGeometry): LeechLifeState {
  const hit = absorbAtAge(age + HIT_AGE_OFFSET, geometry.targetCenter, geometry.attackerCenter, geometry.attackerSide, geometry.attackerCenter);
  const body = absorbAtAge(age + ORB_AGE_OFFSET, geometry.targetCenter, geometry.attackerCenter, geometry.attackerSide, geometry.attackerCenter);
  const needle = needleAtAge(age, geometry);
  const sprites: LeechLifeSprite[] = [];
  if (needle) sprites.push(needle);
  for (const sprite of hit.sprites) if (sprite.kind === "hitsplat") sprites.push(sprite as LeechLifeSprite);
  for (const sprite of body.sprites) if (sprite.kind !== "hitsplat") sprites.push(sprite as LeechLifeSprite);
  return {
    sprites,
    targetX2: hit.targetX2,
    targetY2: hit.targetY2,
    targetPoseOwned: hit.targetPoseOwned,
    blackBlend: leechLifeBlackBlendAtAge(age),
    targetOnMonBg: age < MONBG_END,
    alpha: age < MONBG_END ? { eva: 12, evb: 8 } : null,
  };
}
