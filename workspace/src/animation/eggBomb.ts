import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";
import { linearTranslationDeltaQ8, linearTranslationOffsetAfterCallbacks } from "./animLinearTranslation.ts";
import { shakeMon2OffsetAtTick } from "./shakeMon2.ts";
import { explosionSpriteAtAge, type SelfDestructExplosion, type SelfDestructSide } from "./selfDestruct.ts";

/** `Move_EGG_BOMB` (battle_anim_scripts.s): `gEggThrowSpriteTemplate` (AnimThrowProjectile args 10, 0, 0, 0, 25, -32), then ShakeMon2 4, 0, 16, 1 on the target and five target-centred explosions every `delay 3` (5 rows). */
export const EGG_BOMB_THROW_ROWS = 25;
export const EGG_BOMB_EXPLOSION_FIRST_ROW = 26;
export const EGG_BOMB_EXPLOSION_INTERVAL = 5;
export const EGG_BOMB_EXPLOSION_OFFSETS = [
  { x: 6, y: 5 },
  { x: -16, y: -15 },
  { x: 16, y: -5 },
  { x: -12, y: 18 },
  { x: 0, y: 5 },
] as const;

export interface EggBombEgg {
  readonly x: number;
  readonly y: number;
  readonly x2: number;
  readonly y2: number;
}

export interface EggBombEffect {
  readonly egg: EggBombEgg | null;
  readonly explosions: readonly SelfDestructExplosion[];
  readonly targetShake: Readonly<{ x2: number; y2: number }> | null;
}

/**
 * The software (gSprites) state on body row `row`; row 0 is the first row the egg sprite exists (callback 1 of the arc). Hardware OAM
 * shows the previous row, which the renderer's displayed-row shift supplies. The egg's arc is `InitAnimArcTranslation` /
 * `TranslateAnimHorizontalArc`: the Q8 linear translation to the target plus `Sin(angle, -32)`, angle = (0x8000 / 25 * callbacks) >> 8.
 */
export function eggBombEffectAtRow(
  row: number,
  attackerSide: SelfDestructSide,
  attackerCenter: Readonly<{ x: number; y: number }>,
  targetCenter: Readonly<{ x: number; y: number }>,
): EggBombEffect {
  let egg: EggBombEgg | null = null;
  if (row >= 0 && row < EGG_BOMB_THROW_ROWS) {
    const callbacks = row + 1;
    const startX = attackerCenter.x + (attackerSide === "player" ? 10 : -10);
    const startY = attackerCenter.y;
    const angle = Math.trunc((Math.trunc(0x8000 / EGG_BOMB_THROW_ROWS) * callbacks) / 256) & 0xff;
    egg = {
      x: startX,
      y: startY,
      x2: linearTranslationOffsetAfterCallbacks(linearTranslationDeltaQ8(targetCenter.x - startX, EGG_BOMB_THROW_ROWS), callbacks, EGG_BOMB_THROW_ROWS),
      y2: linearTranslationOffsetAfterCallbacks(linearTranslationDeltaQ8(targetCenter.y - startY, EGG_BOMB_THROW_ROWS), callbacks, EGG_BOMB_THROW_ROWS)
        + Math.floor((GBA_SINE_TABLE_256[angle]! * -32) / 256),
    };
  }
  const explosionRow = row - EGG_BOMB_EXPLOSION_FIRST_ROW;
  const explosions = EGG_BOMB_EXPLOSION_OFFSETS.map((_, index) =>
    explosionSpriteAtAge(explosionRow, index, attackerSide, targetCenter, EGG_BOMB_EXPLOSION_INTERVAL, EGG_BOMB_EXPLOSION_OFFSETS),
  ).filter((sprite): sprite is SelfDestructExplosion => sprite !== null);
  // The ShakeMon2 task's first positive write is consumed before the software rows above observe it, so the displayed offset is sequence tick `explosionRow`.
  const targetShake = explosionRow >= 0 ? shakeMon2OffsetAtTick(4, 0, 16, 1, explosionRow) : null;
  return { egg, explosions, targetShake };
}
