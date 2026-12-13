import { shakeMonOffsetAtTick } from "./shakeMon.ts";
import { rankSprites } from "./sacredFire.ts";

/**
 * mtr16: Move_BLAST_BURN (data/battle_anim_scripts.s): three groups of eight stationary gFirePlumeSpriteTemplate plumes (life 24) on the attacker, a 28-row pitch apart,
 * an invert_screen_color toggle with the second group and another with the third. `age` is the dense window row (age 0 = the first row of the window).
 */
const GROUP_PITCH = 28;
export const BLAST_BURN_LAST_AGE = 105;
const INVERT_ON = 28;
const INVERT_OFF = 57;
const PLUME_LIFE = 24;
const ATTACKER_INVERT_ON = 28;
const TARGET_INVERT_ON = 29;
const SHAKE_FIRST = 28;
const SHAKE_SECOND = 56;
const HITSPLAT_CREATE = 56;
const HITSPLAT_LIFE = 10;
const PLATFORM_SHAKE_START = 55;
const PLATFORM_SHAKE_ROWS = 20;

/** [x, y, subpriority argument] of each plume per group. */
const GROUPS = [
  [[-32, 0, 2], [-20, -10, 2], [0, -16, 66], [20, -10, 66], [32, 0, 66], [20, 10, 66], [0, 16, 2], [-20, 10, 2]],
  [[-64, 0, 2], [-40, -20, 6], [0, -32, 70], [40, -20, 70], [64, 0, 66], [40, 20, 66], [0, 32, 2], [-40, 20, 2]],
  [[-96, 0, 2], [-60, -30, 6], [0, -48, 70], [60, -30, 70], [96, 0, 66], [60, 30, 66], [0, 48, 2], [-60, 30, 2]],
] as const;

export interface BlastBurnSprite {
  readonly kind: "plume" | "hitsplat";
  readonly x: number;
  readonly y: number;
  readonly frame: number;
  readonly subpriority: number;
  readonly order: number;
}

export interface BlastBurnState {
  /** The scenery palettes; the attacker inverts on the same row and the target one row later. */
  readonly inverted: boolean;
  readonly attackerInverted: boolean;
  readonly targetInverted: boolean;
  /** The target's x2 once its first ShakeMon has run (the idle rest offset is replaced by it), else null. */
  readonly targetX2: number | null;
  /** BG3 (the battle platforms) horizontal scroll. */
  readonly platformX: number;
  readonly sprites: readonly BlastBurnSprite[];
}

export interface BlastBurnGeometry {
  readonly attackerSide: "player" | "opponent";
  readonly attackerPoint: Readonly<{ x: number; y: number }>;
  readonly attackerSubpriority: number;
  readonly targetPoint: Readonly<{ x: number; y: number }>;
  readonly targetSubpriority: number;
}

export function blastBurnInvertedAtAge(age: number): boolean {
  return age >= INVERT_ON && age < INVERT_OFF;
}

function blastBurnSpritesAtAge(age: number, geometry: BlastBurnGeometry): BlastBurnSprite[] {
  const sprites: BlastBurnSprite[] = [];
  const sign = geometry.attackerSide === "opponent" ? -1 : 1;
  GROUPS.forEach((group, groupIndex) => {
    const local = age - GROUP_PITCH * groupIndex;
    if (local < 1 || local >= PLUME_LIFE) return;
    group.forEach(([ox, oy, sub], index) => {
      sprites.push({
        kind: "plume",
        x: geometry.attackerPoint.x + sign * ox,
        y: geometry.attackerPoint.y + oy,
        frame: Math.floor(local / 5) % 5,
        subpriority: Math.max(3, geometry.attackerSubpriority + (sub >= 64 ? sub - 64 : -sub)),
        order: groupIndex * 8 + index + (groupIndex === 2 && index >= 4 ? 1 : 0),
      });
    });
  });
  const splat = age - HITSPLAT_CREATE;
  if (splat >= 1 && splat < HITSPLAT_LIFE) {
    sprites.push({
      kind: "hitsplat",
      x: geometry.targetPoint.x + sign * -4,
      y: geometry.targetPoint.y + 3,
      frame: 0,
      subpriority: Math.max(3, geometry.targetSubpriority - 2),
      order: 20,
    });
  }
  return sprites;
}

/** The ROM's insertion sort keeps the previous row's order at an equal subpriority and y, so ties resolve through the history of the sort. */
export function blastBurnAtAge(age: number, geometry: BlastBurnGeometry): BlastBurnState {
  let previous = new Map<number, number>();
  for (let step = 0; step < age; step += 1) previous = rankSprites(blastBurnSpritesAtAge(step, geometry), previous);
  const sprites = blastBurnSpritesAtAge(age, geometry);
  const ranks = rankSprites(sprites, previous);
  return {
    inverted: blastBurnInvertedAtAge(age),
    attackerInverted: age >= ATTACKER_INVERT_ON && age < INVERT_OFF,
    targetInverted: age >= TARGET_INVERT_ON && age < INVERT_OFF,
    targetX2: targetX2AtAge(age),
    platformX: platformXAtAge(age),
    sprites: sprites.map((sprite) => ({ ...sprite, order: ranks.size - ranks.get(sprite.order)! })),
  };
}

function targetX2AtAge(age: number): number | null {
  if (age <= SHAKE_FIRST) return null;
  if (age > SHAKE_SECOND) return shakeMonOffsetAtTick(12, 0, 20, 1, age - SHAKE_SECOND).x2;
  if (age === SHAKE_SECOND) return 0;
  return shakeMonOffsetAtTick(6, 0, 8, 1, age - SHAKE_FIRST).x2;
}

function platformXAtAge(age: number): number {
  const elapsed = age - PLATFORM_SHAKE_START;
  if (elapsed < 1 || elapsed >= PLATFORM_SHAKE_ROWS) return 0;
  return Math.floor(elapsed / 2) % 2 === 0 ? 2 : -2;
}
