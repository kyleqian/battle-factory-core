import { linearTranslationDeltaQ8, linearTranslationOffsetAfterCallbacks } from "./animLinearTranslation.ts";
import { shakeMonOffsetAtTick } from "./shakeMon.ts";
import { rankSprites } from "./sacredFire.ts";

/**
 * mtr17: Move_AEROBLAST (data/battle_anim_scripts.s): SetSkyBg (the BG palettes fade to black, the sliding sky tilemap fades in, and back out at the end), five AeroblastBeam
 * calls of four gAirWaveCrescentSpriteTemplate pairs (5 rows apart, each sprite a 15-tick linear translation whose 4-cell flip animation was seeked by the pair index),
 * the AnimTask_ShakeMon (5, 0, 50, 1) after the first call and a basic hitsplat on the target. `age` is the dense window row (age 0 = the first row of the window);
 * a sprite created on row c is first visible on row c + 1.
 */
export const AEROBLAST_LAST_AGE = 208;
const GROUP_FIRST_CREATE = 37;
const GROUP_PITCH = 5;
const GROUPS = 20;
const BEAM_TICKS = 15;
const PAIRS = [
  { x0: 14, y0: -12, x1: 0, y1: -12 },
  { x0: 26, y0: 8, x1: 12, y1: 8 },
] as const;
const HIT_CREATE = 156;
const HIT_LIFE = 9;
const SHAKE_START = 58;
export const AEROBLAST_SKY_FIRST_AGE = 18;
const SKY_LAST_AGE = 190;
const SKY_HOLD_FROM = 169;
const SKY_HOLD = 2;

export interface AeroblastSprite {
  readonly kind: "crescent" | "hit";
  /** Sprite centre. */
  readonly x: number;
  readonly y: number;
  readonly hFlip: boolean;
  readonly vFlip: boolean;
  readonly subpriority: number;
  readonly order: number;
}

export interface AeroblastState {
  /** The BG palettes' black blend (0..16); the sky tilemap shares it. */
  readonly fade: number;
  /** Sliding-sky step (0-based), or null while the ordinary battle BG shows. */
  readonly skyStep: number | null;
  /** The target's ShakeMon x2 once it has started, else null. */
  readonly targetX2: number | null;
  readonly sprites: readonly AeroblastSprite[];
}

export interface AeroblastGeometry {
  readonly attackerSide: "player" | "opponent";
  /** BATTLER_COORD_X_2 / BATTLER_COORD_Y_PIC_OFFSET of each battler. */
  readonly attackerPoint: Readonly<{ x: number; y: number }>;
  readonly targetPoint: Readonly<{ x: number; y: number }>;
  readonly attackerSubpriority: number;
}

export function aeroblastFadeAtAge(age: number): number {
  if (age >= 1 && age <= 16) return age;
  if (age >= 17 && age <= 19) return 16;
  if (age >= 20 && age <= 35) return 35 - age;
  if (age >= 172 && age <= 187) return age - 171;
  if (age >= 188 && age <= 190) return 16;
  if (age >= 191 && age <= 206) return 206 - age;
  return 0;
}

function aeroblastSpritesAtAge(age: number, geometry: AeroblastGeometry): AeroblastSprite[] {
  const sprites: AeroblastSprite[] = [];
  const sign = geometry.attackerSide === "player" ? 1 : -1;
  const subpriority = Math.max(3, geometry.attackerSubpriority - 2);
  for (let group = 0; group < GROUPS; group += 1) {
    const local = age - (GROUP_FIRST_CREATE + GROUP_PITCH * group);
    if (local < 1 || local > BEAM_TICKS + 1) continue;
    PAIRS.forEach((pair, index) => {
      const startX = geometry.attackerPoint.x + sign * pair.x0;
      const startY = geometry.attackerPoint.y + sign * pair.y0;
      const endX = geometry.targetPoint.x + sign * pair.x1;
      const endY = geometry.targetPoint.y + sign * pair.y1;
      const callbacks = Math.min(local, BEAM_TICKS);
      const cell = ((group % 4) + Math.floor(local / 3)) & 3;
      sprites.push({
        kind: "crescent",
        x: startX + linearTranslationOffsetAfterCallbacks(linearTranslationDeltaQ8(endX - startX, BEAM_TICKS), callbacks, BEAM_TICKS),
        y: startY + linearTranslationOffsetAfterCallbacks(linearTranslationDeltaQ8(endY - startY, BEAM_TICKS), callbacks, BEAM_TICKS),
        hFlip: cell === 1 || cell === 3,
        vFlip: cell === 2 || cell === 3,
        subpriority,
        order: group * 2 + index,
      });
    });
  }
  const hit = age - HIT_CREATE;
  if (hit >= 1 && hit <= HIT_LIFE) {
    sprites.push({ kind: "hit", x: geometry.targetPoint.x, y: geometry.targetPoint.y, hFlip: false, vFlip: false, subpriority, order: 100 });
  }
  return sprites;
}

function targetX2AtAge(age: number): number | null {
  if (age < SHAKE_START) return null;
  return shakeMonOffsetAtTick(5, 0, 50, 1, age - SHAKE_START + 1).x2;
}

function sortKey(sprite: AeroblastSprite): { subpriority: number; y: number; order: number } {
  return { subpriority: sprite.subpriority, y: sprite.y, order: sprite.order };
}

/** The ROM's insertion sort keeps the previous row's order at an equal subpriority and y, so ties resolve through the history of the sort. */
export function aeroblastAtAge(age: number, geometry: AeroblastGeometry): AeroblastState {
  let previous = new Map<number, number>();
  for (let step = 0; step < age; step += 1) previous = rankSprites(aeroblastSpritesAtAge(step, geometry).map(sortKey), previous);
  const sprites = aeroblastSpritesAtAge(age, geometry);
  const ranks = rankSprites(sprites.map(sortKey), previous);
  return {
    fade: aeroblastFadeAtAge(age),
    skyStep: age >= AEROBLAST_SKY_FIRST_AGE && age <= SKY_LAST_AGE ? age - AEROBLAST_SKY_FIRST_AGE - (age >= SKY_HOLD_FROM ? Math.min(age - SKY_HOLD_FROM + 1, SKY_HOLD) : 0) : null,
    targetX2: targetX2AtAge(age),
    sprites: sprites.map((sprite) => ({ ...sprite, order: ranks.size - ranks.get(sprite.order)! })),
  };
}
