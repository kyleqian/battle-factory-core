import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";
import { linearTranslationDeltaQ8, linearTranslationOffsetAfterCallbacks } from "./animLinearTranslation.ts";
import { shakeMon2OffsetAtTick } from "./shakeMon2.ts";

/**
 * mtr19: Move_BULLET_SEED (data/battle_anim_scripts.s): ten gBulletSeedSpriteTemplate seeds, one per 7 rows (createsprite + `delay 5`; the script's
 * 7-row period is ROM-measured), each `AnimBulletSeed` (battle_anim_effects_2.c): a 20-tick linear translation from the attacker's pic-offset point
 * (+/-20 x) onto the target's, then `AnimBulletSeed_Step1` (SE_M_HORN_ATTACK, two Random2 words: data[6] = 0xFFF4 - (w1 & 7), data[7] = w2 % 0xA0 + 0xA0)
 * and `AnimBulletSeed_Step2` (16 ticks: x2 = (n * data[7]) >> 8, negated when data[7] is odd; y2 = Sin(8 (n - 1), data[6])). The affine rotation is 20
 * units per tick, paused at its first step until Step1. AnimTask_ShakeMon2 (target, 2, 0, 30, 1) starts after the third seed.
 * `row` is the dense window row (row 0 = the first row of the window); the OAM shows the previous RAM frame, so a seed created on RAM frame c
 * (window row c) is first shown on row c + 1 with one callback applied.
 */
export const BULLET_SEED_COUNT = 10;
export const BULLET_SEED_PERIOD = 7;
const LINEAR_TICKS = 20;
const STEP1_TICK = 21;
const STEP2_TICKS = 16;
const SHAKE_FIRST_ROW = 22;

export interface BulletSeedSprite {
  readonly index: number;
  /** x / y include the linear translation's final snap after Step1; x2 / y2 are the live offsets. */
  readonly x: number;
  readonly y: number;
  readonly x2: number;
  readonly y2: number;
  /** The affine matrix (a, b, c, d). */
  readonly matrix: readonly [number, number, number, number];
}

export interface BulletSeedState {
  readonly seeds: readonly BulletSeedSprite[];
  readonly targetX2: number | null;
  readonly targetY2: number | null;
}

export interface BulletSeedGeometry {
  readonly attackerSide: "player" | "opponent";
  /** The attacker's / target's BATTLER_COORD_X_2 / Y_PIC_OFFSET. */
  readonly attackerPoint: Readonly<{ x: number; y: number }>;
  readonly targetPoint: Readonly<{ x: number; y: number }>;
  /** The 20 presentation-host Random2 words, two per seed in creation order. */
  readonly words: readonly number[];
}

function sin(index: number, amplitude: number): number {
  return (GBA_SINE_TABLE_256[index & 0xff]! * amplitude) >> 8;
}

function matrixAt(angle: number): readonly [number, number, number, number] {
  const s = GBA_SINE_TABLE_256[angle & 0xff]!;
  const c = GBA_SINE_TABLE_256[(angle + 64) & 0xff]!;
  return [c, -s, s, c];
}

function seedAt(index: number, row: number, geometry: BulletSeedGeometry): BulletSeedSprite | null {
  const tick = row - 1 - BULLET_SEED_PERIOD * index;
  if (tick < 0) return null;
  const startX = geometry.attackerPoint.x + (geometry.attackerSide === "player" ? 20 : -20);
  const startY = geometry.attackerPoint.y;
  const deltaX = linearTranslationDeltaQ8(geometry.targetPoint.x - startX, LINEAR_TICKS);
  const deltaY = linearTranslationDeltaQ8(geometry.targetPoint.y - startY, LINEAR_TICKS);
  const offsetX = linearTranslationOffsetAfterCallbacks(deltaX, LINEAR_TICKS, LINEAR_TICKS);
  const offsetY = linearTranslationOffsetAfterCallbacks(deltaY, LINEAR_TICKS, LINEAR_TICKS);
  if (tick < STEP1_TICK) {
    const callbacks = tick + 1;
    return {
      index, x: startX, y: startY,
      x2: linearTranslationOffsetAfterCallbacks(deltaX, callbacks, LINEAR_TICKS),
      y2: linearTranslationOffsetAfterCallbacks(deltaY, callbacks, LINEAR_TICKS),
      matrix: matrixAt(20),
    };
  }
  const n = tick - STEP1_TICK;
  if (n >= STEP2_TICKS) return null;
  const x = startX + offsetX;
  const y = startY + offsetY;
  const angle = 40 + 20 * n;
  if (n === 0) return { index, x, y, x2: 0, y2: 0, matrix: matrixAt(angle) };
  const data6 = ((0xfff4 - ((geometry.words[2 * index] ?? 0) & 7)) << 16) >> 16;
  const data7 = ((geometry.words[2 * index + 1] ?? 0) % 0xa0) + 0xa0;
  const x2 = (n * data7) >> 8;
  return { index, x, y, x2: data7 & 1 ? -x2 : x2, y2: sin(8 * (n - 1), data6), matrix: matrixAt(angle) };
}

export function bulletSeedAtRow(row: number, geometry: BulletSeedGeometry): BulletSeedState {
  const seeds: BulletSeedSprite[] = [];
  for (let index = 0; index < BULLET_SEED_COUNT; index++) {
    const seed = seedAt(index, row, geometry);
    if (seed) seeds.push(seed);
  }
  const shakeTick = row - SHAKE_FIRST_ROW;
  const shake = shakeTick >= 0 ? shakeMon2OffsetAtTick(2, 0, 30, 1, shakeTick) : null;
  return { seeds, targetX2: shake ? shake.x2 : null, targetY2: shake ? shake.y2 : null };
}
