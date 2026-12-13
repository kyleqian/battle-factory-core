import { shakeMonOffsetAtTick } from "./shakeMon.ts";
import { rankSprites } from "./sacredFire.ts";

/**
 * mtr17: Move_FRENZY_PLANT (data/battle_anim_scripts.s): the BG palettes fade towards black (simple_palette_blend, BLDY 0 -> 5 in steps of 2 every 4 rows), nine
 * gFrenzyPlantRootSpriteTemplate roots (AnimFrenzyPlantRoot: placed at a percentage of the way from the attacker to the target, flickering out in their last
 * ten rows), then six basic hitsplats on the target with the AnimTask_ShakeMon (8, 0, 20, 1) on the BG-mon target, and the fade back. `age` is the dense window
 * row (age 0 = the first row of the window); a sprite created on row c is first visible on row c + 1.
 */
export const FRENZY_PLANT_LAST_AGE = 171;
const ROOT_FIRST_CREATE = 16;
const ROOT_PITCH = 7;
const ROOTS = [
  { percent: 10, x2: 8, y2: 2, animation: 0, duration: 100 },
  { percent: 20, x2: -8, y2: -2, animation: 1, duration: 95 },
  { percent: 30, x2: 8, y2: -4, animation: 0, duration: 90 },
  { percent: 40, x2: -8, y2: 4, animation: 1, duration: 85 },
  { percent: 50, x2: 8, y2: 0, animation: 0, duration: 85 },
  { percent: 60, x2: -8, y2: -2, animation: 1, duration: 85 },
  { percent: 75, x2: 8, y2: 0, animation: 0, duration: 85 },
  { percent: 85, x2: 16, y2: 6, animation: 3, duration: 80 },
  { percent: 85, x2: -16, y2: -6, animation: 2, duration: 75 },
] as const;
const HIT_CREATE = [79, 84, 89, 94, 98, 102] as const;
const HIT_LIFE = 10;
/** x, y, animation (the HitSplat affine anim's start scale 0x80 / 0xB0 / 0xD8). */
const HITS = [
  [-10, -10, 3],
  [10, 8, 3],
  [10, -3, 2],
  [-3, 1, 2],
  [-10, 1, 1],
  [0, 10, 1],
] as const;
const HIT_SCALE: Readonly<Record<number, number>> = { 1: 303, 2: 372, 3: 512 };
const SHAKE_START = 79;
const TARGET_RESTORED = 168;

export interface FrenzyPlantSprite {
  readonly kind: "root" | "hit";
  /** Sprite centre. */
  readonly x: number;
  readonly y: number;
  /** Root source cell (16 tiles each) and flip, or the hit's matrix scale. */
  readonly cell: number;
  readonly hFlip: boolean;
  /** A flickered-out root stays in the ROM's sprite sort. */
  readonly hidden: boolean;
  readonly scale: number;
  /** sprite->y without y2: the key of the ROM's sprite sort. */
  readonly sortY: number;
  readonly subpriority: number;
  readonly order: number;
}

export interface FrenzyPlantState {
  /** The BG palettes' black blend (BLDY-style, 0..16). */
  readonly blackBlend: number;
  /** The BG-mon target's x2 once its ShakeMon has started, else null. */
  readonly targetX2: number | null;
  /** True once clearmonbg has returned the target to an OBJ. */
  readonly targetIsObj: boolean;
  readonly sprites: readonly FrenzyPlantSprite[];
}

export interface FrenzyPlantGeometry {
  readonly attackerSide: "player" | "opponent";
  /** BATTLER_COORD_X_2 / BATTLER_COORD_Y_PIC_OFFSET of each battler. */
  readonly attackerPoint: Readonly<{ x: number; y: number }>;
  readonly targetPoint: Readonly<{ x: number; y: number }>;
  readonly attackerSubpriority: number;
}

export function frenzyPlantBlackBlendAtAge(age: number): number {
  if (age < 1) return 0;
  if (age < 5) return 2;
  if (age < 9) return 4;
  if (age < 152) return 5;
  if (age < 156) return 3;
  if (age < 160) return 1;
  return 0;
}

function frenzyPlantSpritesAtAge(age: number, geometry: FrenzyPlantGeometry): FrenzyPlantSprite[] {
  const sprites: FrenzyPlantSprite[] = [];
  const attacker = geometry.attackerPoint;
  const target = geometry.targetPoint;
  const sign = geometry.attackerSide === "player" ? 1 : -1;
  ROOTS.forEach((root, index) => {
    const created = ROOT_FIRST_CREATE + ROOT_PITCH * index;
    const counter = age - created;
    if (counter < 1 || counter > root.duration) return;
    const commands = root.animation < 2 ? 4 : 3;
    sprites.push({
      kind: "root",
      x: attacker.x + Math.trunc(((target.x - attacker.x) * root.percent) / 100) + root.x2,
      y: attacker.y + Math.trunc(((target.y - attacker.y) * root.percent) / 100) + root.y2,
      sortY: attacker.y + Math.trunc(((target.y - attacker.y) * root.percent) / 100) + root.y2,
      cell: Math.min(commands - 1, Math.floor(counter / 7)) * 16,
      hFlip: root.animation === 1 || root.animation === 3,
      hidden: counter > root.duration - 10 && counter % 2 === 1,
      scale: 256,
      subpriority: 30,
      order: index,
    });
  });
  HITS.forEach(([x, y, animation], index) => {
    const local = age - HIT_CREATE[index]!;
    if (local < 1 || local > HIT_LIFE) return;
    sprites.push({
      kind: "hit",
      x: target.x + sign * x,
      y: target.y + y,
      sortY: target.y + y,
      cell: 0,
      hFlip: false,
      hidden: false,
      scale: HIT_SCALE[animation]!,
      subpriority: Math.max(3, geometry.attackerSubpriority - 2),
      order: 100 + index,
    });
  });
  return sprites;
}

function targetX2AtAge(age: number): number | null {
  if (age < SHAKE_START) return null;
  return shakeMonOffsetAtTick(8, 0, 20, 1, age - SHAKE_START + 1).x2;
}

function sortKey(sprite: FrenzyPlantSprite): { subpriority: number; y: number; order: number } {
  return { subpriority: sprite.subpriority, y: sprite.sortY, order: sprite.order };
}

/** The ROM's insertion sort keeps the previous row's order at an equal subpriority and y, so ties resolve through the history of the sort. */
export function frenzyPlantAtAge(age: number, geometry: FrenzyPlantGeometry): FrenzyPlantState {
  let previous = new Map<number, number>();
  for (let step = 0; step < age; step += 1) previous = rankSprites(frenzyPlantSpritesAtAge(step, geometry).map(sortKey), previous);
  const sprites = frenzyPlantSpritesAtAge(age, geometry);
  const ranks = rankSprites(sprites.map(sortKey), previous);
  return {
    blackBlend: frenzyPlantBlackBlendAtAge(age),
    targetX2: targetX2AtAge(age - 1),
    targetIsObj: age >= TARGET_RESTORED,
    sprites: sprites.filter((sprite) => !sprite.hidden).map((sprite) => ({ ...sprite, order: ranks.size - ranks.get(sprite.order)! })),
  };
}
