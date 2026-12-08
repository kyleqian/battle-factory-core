import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";
import { linearTranslationDeltaQ8, linearTranslationOffsetAfterCallbacks } from "./animLinearTranslation.ts";

/**
 * `Move_BUBBLE` (battle_anim_scripts.s): six `gWaterBubbleProjectileSpriteTemplate` bubbles (AnimWaterBubbleProjectile, a 100-callback
 * linear translation with a sine / cosine wobble, `delay 6` between spawns) under `setalpha 12, 8` over a target `monbg`, then the eight
 * `WaterBubblesEffectLong` pops (`gWaterBubbleSpriteTemplate`, AnimBubbleEffect). Same components as Bubble Beam (bubbleBeam.ts) with
 * Bubble's own argument rows, phase step 128, duration 100 and eight pops; no Sway task and no split background priority.
 * Ages are rows of the accepted window (age 0 = the row after the idle lead).
 */
export const BUBBLE_ROWS = 250;
export const BUBBLE_ALPHA = { eva: 12, evb: 8 } as const;
export const BUBBLE_ALPHA_END_AGE = 245;

export type BubbleSide = "player" | "opponent";

export interface BubbleProjectile {
  readonly kind: "projectile";
  readonly spawnIndex: number;
  readonly oamSlot: number;
  readonly x: number;
  readonly y: number;
  readonly x2: number;
  readonly y2: number;
  readonly frame: 0 | 1 | 2;
  readonly matrix: number;
}

export interface BubblePop {
  readonly kind: "after-effect";
  readonly spawnIndex: number;
  readonly oamSlot: number;
  readonly x: number;
  readonly y: number;
  readonly x2: number;
  readonly y2: number;
  readonly frame: 0;
  readonly matrix: number;
}

export interface BubbleState {
  readonly alpha: Readonly<{ eva: 12; evb: 8 }> | null;
  readonly projectiles: readonly BubbleProjectile[];
  readonly afterEffects: readonly BubblePop[];
  readonly painterOrder: readonly Readonly<{ kind: "projectile" | "after-effect"; spawnIndex: number }>[];
}

/** [xAmplitude, yAmplitude, phase] of each createsprite (xOffset 18, yOffset 0, phase step 128, duration 100 for all six). */
const PROJECTILE_ARGS = [
  [15, -15, 10], [35, 37, 40], [10, -37, 30], [30, 10, 15], [20, 33, 20], [25, -30, 10],
] as const;
const PHASE_STEP = 128;
const DURATION = 100;
const PROJECTILE_SPAWN_AGES = Array.from({ length: 6 }, (_, index) => 3 + index * 8);
const PROJECTILE_OAM_SLOTS = [3, 5, 9, 11, 13, 15] as const;
const AFTER_EFFECT_ARGS = [
  [10, 10], [-28, -10], [20, -20], [-20, 15], [0, 0], [27, 8], [-20, -20], [16, -8],
] as const;
const AFTER_EFFECT_SPAWN_AGES = Array.from({ length: 8 }, (_, index) => 167 + index * 8);
const AFTER_EFFECT_OAM_SLOTS = [3, 4, 5, 3, 4, 5, 3, 4] as const;
/** The free-slot order before the first BUBBLE allocation (the Bubble Beam seed), filtered to the slots this body can occupy. */
const EFFECT_ORDER_POOL = [4, 3, 5, 15, 13, 11, 9] as const;
/** AnimWaterBubbleProjectile_Step2 runs on callback DURATION: the sprite's animation then plays out (11 rows), Step3 and a 10-row wait follow. */
const STEP2_AGE = DURATION - 2;
const PROJECTILE_LAST_AGE = STEP2_AGE + 24;
const AFTER_EFFECT_LAST_AGE = 20;

function sine(index: number, amplitude: number): number {
  return Math.floor(GBA_SINE_TABLE_256[index & 0xff]! * amplitude / 256);
}

function inverseScale(scale: number): number {
  return Math.trunc(0x10000 / scale);
}

function projectileMatrix(localAge: number): number {
  const tick = (localAge + 2) % 20;
  const scale = tick === 0 ? 256 : tick <= 10 ? 256 - tick * 5 : 206 + (tick - 10) * 5;
  return inverseScale(scale);
}

function projectileAtAge(
  age: number,
  spawnIndex: number,
  side: BubbleSide,
  attackerPictureOffset: Readonly<{ x: number; y: number }>,
  targetPictureOffset: Readonly<{ x: number; y: number }>,
): BubbleProjectile | null {
  const localAge = age - PROJECTILE_SPAWN_AGES[spawnIndex]!;
  if (localAge < 0 || localAge > PROJECTILE_LAST_AGE) return null;
  const [xAmplitude, yAmplitude, phase] = PROJECTILE_ARGS[spawnIndex]!;
  const sideSign = side === "player" ? 1 : -1;
  const xAmplitudeForSide = xAmplitude * sideSign;
  const startX = attackerPictureOffset.x + 18 * sideSign;
  const startY = attackerPictureOffset.y;
  const x = startX - sine(phase, xAmplitudeForSide);
  const y = startY - sine(phase + 64, yAmplitude);
  const callbacks = Math.min(localAge + 2, DURATION);
  const trigIndex = (phase * 256 + (callbacks - 1) * PHASE_STEP) >> 8;
  const x2 = linearTranslationOffsetAfterCallbacks(
    linearTranslationDeltaQ8(targetPictureOffset.x - startX, DURATION), callbacks, DURATION,
  ) + sine(trigIndex, xAmplitudeForSide);
  const y2 = linearTranslationOffsetAfterCallbacks(
    linearTranslationDeltaQ8(targetPictureOffset.y - startY, DURATION), callbacks, DURATION,
  ) + sine(trigIndex + 64, yAmplitude);
  return {
    kind: "projectile", spawnIndex, oamSlot: PROJECTILE_OAM_SLOTS[spawnIndex]!, x, y, x2, y2,
    frame: localAge <= STEP2_AGE ? 0 : localAge <= STEP2_AGE + 5 ? 1 : 2,
    matrix: projectileMatrix(localAge),
  };
}

function afterEffectAtAge(
  age: number,
  spawnIndex: number,
  side: BubbleSide,
  targetPictureOffset: Readonly<{ x: number; y: number }>,
): BubblePop | null {
  const localAge = age - AFTER_EFFECT_SPAWN_AGES[spawnIndex]!;
  if (localAge < 0 || localAge > AFTER_EFFECT_LAST_AGE) return null;
  const [xOffset, yOffset] = AFTER_EFFECT_ARGS[spawnIndex]!;
  const callbacks = localAge + 1;
  return {
    kind: "after-effect", spawnIndex, oamSlot: AFTER_EFFECT_OAM_SLOTS[spawnIndex]!,
    x: targetPictureOffset.x + xOffset * (side === "player" ? 1 : -1),
    y: targetPictureOffset.y + yOffset,
    x2: sine(callbacks * 11, 4),
    y2: callbacks < 6 ? 0 : -((callbacks * 0x30) >> 8),
    frame: 0,
    matrix: inverseScale(156 + Math.min(callbacks, 20) * 5),
  };
}

type OrderedEffect = BubbleProjectile | BubblePop;

function effectsAtAge(
  age: number,
  side: BubbleSide,
  attackerPictureOffset: Readonly<{ x: number; y: number }>,
  targetPictureOffset: Readonly<{ x: number; y: number }>,
): readonly OrderedEffect[] {
  return [
    ...PROJECTILE_SPAWN_AGES.flatMap((_, spawnIndex) => {
      const sprite = projectileAtAge(age, spawnIndex, side, attackerPictureOffset, targetPictureOffset);
      return sprite ? [sprite] : [];
    }),
    ...AFTER_EFFECT_SPAWN_AGES.flatMap((_, spawnIndex) => {
      const sprite = afterEffectAtAge(age, spawnIndex, side, targetPictureOffset);
      return sprite ? [sprite] : [];
    }),
  ];
}

/** Reduced persistent `sSpriteOrder` (the Bubble Beam port): one stable insertion sort per displayed row over this body's slots. */
function painterOrderAtAge(
  age: number,
  side: BubbleSide,
  attackerPictureOffset: Readonly<{ x: number; y: number }>,
  targetPictureOffset: Readonly<{ x: number; y: number }>,
): BubbleState["painterOrder"] {
  const order = [...EFFECT_ORDER_POOL];
  let current = new Map<number, OrderedEffect>();
  for (let displayAge = 0; displayAge <= age; displayAge += 1) {
    current = new Map(effectsAtAge(displayAge, side, attackerPictureOffset, targetPictureOffset).map((sprite) => [sprite.oamSlot, sprite]));
    const wrappedY = (slot: number): number => {
      const sprite = current.get(slot);
      if (!sprite) return 160;
      const oamY = (sprite.y + sprite.y2 - 8) & 0xff;
      return oamY >= 160 ? oamY - 256 : oamY;
    };
    const packedPriority = (slot: number): number => (current.has(slot) ? 2 << 8 : (3 << 8) | 0xff);
    for (let index = 1; index < order.length; index += 1) {
      let cursor = index;
      while (cursor > 0) {
        const prior = order[cursor - 1]!;
        const next = order[cursor]!;
        if (packedPriority(prior) > packedPriority(next) || (packedPriority(prior) === packedPriority(next) && wrappedY(prior) < wrappedY(next))) {
          order[cursor - 1] = next;
          order[cursor] = prior;
          cursor -= 1;
        } else {
          break;
        }
      }
    }
  }
  return order.slice().reverse().flatMap((slot) => {
    const sprite = current.get(slot);
    return sprite ? [{ kind: sprite.kind, spawnIndex: sprite.spawnIndex }] : [];
  });
}

/** The complete source-relative `Move_BUBBLE` body at one software-state age; a pure function of resolved presentation geometry. */
export function bubbleAtAge(
  age: number,
  side: BubbleSide,
  attackerPictureOffset: Readonly<{ x: number; y: number }>,
  targetPictureOffset: Readonly<{ x: number; y: number }>,
): BubbleState {
  const projectiles = PROJECTILE_SPAWN_AGES.flatMap((_, spawnIndex) => {
    const sprite = projectileAtAge(age, spawnIndex, side, attackerPictureOffset, targetPictureOffset);
    return sprite ? [sprite] : [];
  });
  const afterEffects = AFTER_EFFECT_SPAWN_AGES.flatMap((_, spawnIndex) => {
    const sprite = afterEffectAtAge(age, spawnIndex, side, targetPictureOffset);
    return sprite ? [sprite] : [];
  });
  return {
    alpha: age >= 0 && age < BUBBLE_ALPHA_END_AGE ? BUBBLE_ALPHA : null,
    projectiles,
    afterEffects,
    painterOrder: age < 0 ? [] : painterOrderAtAge(age, side, attackerPictureOffset, targetPictureOffset),
  };
}
