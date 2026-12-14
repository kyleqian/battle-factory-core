import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";
import { horizontalLungeX2AtTick } from "./horizontalLunge.ts";
import { shakeMon2OffsetAtTick } from "./shakeMon2.ts";
import { shakeMonOffsetAtTick } from "./shakeMon.ts";

/**
 * mtr20: Move_WATERFALL (data/battle_anim_scripts.s): monbg on the target with alpha 12/8, AnimTask_ShakeMon (attacker, 0, 2, 23, 1), eight
 * gSmallBubblePairSpriteTemplate bubbles (6 rows apart, AnimSmallBubblePair_Step: x2 = Sin(11 n, 4), y2 = -(48 n >> 8), 25 steps), a
 * gHorizontalLungeSpriteTemplate (6, 5), then RisingWaterHitEffect: AnimTask_ShakeMon2 on the target (4, 0, 17, 1) and nine groups, 4 rows apart and
 * 5 px higher each, of a gWaterHitSplatSpriteTemplate (10 rows, matrix 303, semi-transparent) plus two gSmallDriftingBubblesSpriteTemplate bubbles
 * (AnimSmallDriftingBubbles: two Random2 words each, 20 steps). `row` is the dense window row (row 0 = the first row of the window); the OAM shows the
 * previous RAM frame, so a state measured on RAM frame t is displayed on row t + 1.
 */
export const WATERFALL_PAIR_ARGS = [[10, 10], [-15, 0], [20, 10], [0, -10], [-10, 15], [25, 20], [-20, 20], [12, 0]] as const;
const PAIR_PERIOD = 6;
const PAIR_FIRST_STEP = 7;
const PAIR_STEPS = 25;
const LUNGE_CREATE = 86;
const HIT_FIRST = 95;
const GROUP_PERIOD = 4;
const GROUPS = 9;
const SPLAT_ROWS = 10;
const DRIFT_ROWS = 20;
const TARGET_SHAKE_START = 94;
const MONBG_LAST = 151;
export const WATERFALL_DRIFT_WORDS = GROUPS * 4;

export interface WaterfallSprite {
  readonly kind: "pair" | "splat" | "drift";
  /** Sprite centre, offsets included. */
  readonly x: number;
  readonly y: number;
  /** Source tile cell of the pair bubble (12 / 13). */
  readonly cell: number;
  readonly subpriority: number;
  readonly order: number;
}

export interface WaterfallState {
  /** The attacker's ShakeMon y2 and lunge x2 (added to its idle offset). */
  readonly attackerX2: number;
  readonly attackerY2: number;
  /** The target's ShakeMon2 x2 once it has started, else null (idle offset). */
  readonly targetX2: number | null;
  /** True while the target is drawn from BG1 (monbg) rather than as an OBJ. */
  readonly targetMonbg: boolean;
  readonly sprites: readonly WaterfallSprite[];
}

export interface WaterfallGeometry {
  readonly attackerSide: "player" | "opponent";
  /** BATTLER_COORD_X_2 / BATTLER_COORD_Y_PIC_OFFSET of each battler. */
  readonly attackerPoint: Readonly<{ x: number; y: number }>;
  readonly targetPoint: Readonly<{ x: number; y: number }>;
  readonly attackerSubpriority: number;
  /** The 36 presentation-host Random2 words, two per drifting bubble in creation order. */
  readonly words: readonly number[];
}

function sin(index: number, amplitude: number): number {
  return (GBA_SINE_TABLE_256[index & 0xff]! * amplitude) >> 8;
}

function waterfallSpritesAtRow(row: number, geometry: WaterfallGeometry): WaterfallSprite[] {
  const t = row - 1;
  const sign = geometry.attackerSide === "player" ? 1 : -1;
  const sprites: WaterfallSprite[] = [];
  for (let k = 0; k < WATERFALL_PAIR_ARGS.length; k++) {
    const n = t - (PAIR_FIRST_STEP - 1) - PAIR_PERIOD * k;
    if (n < 1 || n > PAIR_STEPS) continue;
    const [dx, dy] = WATERFALL_PAIR_ARGS[k]!;
    sprites.push({
      kind: "pair", order: k, cell: 12 + (Math.floor(n / 6) & 1), subpriority: geometry.attackerSubpriority - 2,
      x: geometry.attackerPoint.x + sign * dx + sin(11 * n, 4),
      y: geometry.attackerPoint.y + dy - ((48 * n) >> 8),
    });
  }
  for (let g = 0; g < GROUPS; g++) {
    const n = t - (HIT_FIRST - 1) - GROUP_PERIOD * g;
    const y = geometry.targetPoint.y + 20 - 5 * g;
    if (n >= 1 && n <= SPLAT_ROWS) {
      sprites.push({ kind: "splat", order: 100 + g, cell: 0, subpriority: geometry.attackerSubpriority - 3, x: geometry.targetPoint.x, y });
    }
    if (n < 1 || n > DRIFT_ROWS) continue;
    for (let b = 0; b < 2; b++) {
      const data1 = ((geometry.words[4 * g + 2 * b] ?? 0) & 0xff) | 0x100;
      let data2 = (geometry.words[4 * g + 2 * b + 1] ?? 0) & 0x1ff;
      if (data2 > 255) data2 = 256 - data2;
      const dx = (n * data1) >> 8;
      sprites.push({
        kind: "drift", order: 200 + 2 * g + b, cell: 8, subpriority: geometry.attackerSubpriority - 4,
        x: geometry.targetPoint.x + (data1 & 1 ? -dx : dx),
        y: y + ((n * data2) >> 8),
      });
    }
  }
  return sprites;
}

/**
 * The ROM's insertion sort keeps a persistent list of OAM slots and only moves strictly out-of-order entries, so ties resolve through the slot each sprite
 * was created in (the lowest free slot) and the history of earlier sorts.
 */
function waterfallDrawOrder(row: number, geometry: WaterfallGeometry): Map<number, number> {
  const list: number[] = Array.from({ length: 64 }, (_, slot) => slot);
  const slotOf = new Map<number, number>();
  for (let step = 0; step <= row; step += 1) {
    const sprites = waterfallSpritesAtRow(step, geometry);
    const alive = new Set(sprites.map((sprite) => sprite.order));
    const used = new Set(slotOf.values());
    for (const sprite of sprites.slice().sort((left, right) => left.order - right.order)) {
      if (slotOf.has(sprite.order)) continue;
      let slot = 0;
      while (used.has(slot)) slot += 1;
      used.add(slot);
      slotOf.set(sprite.order, slot);
    }
    for (const [order, slot] of slotOf) if (!alive.has(order)) { slotOf.delete(order); used.delete(slot); }
    const bySlot = new Map(sprites.map((sprite) => [slotOf.get(sprite.order)!, sprite] as const));
    const key = (slot: number): { subpriority: number; y: number } | null => bySlot.get(slot) ?? null;
    const active = list.filter((slot) => key(slot));
    const sorted = active.slice().sort((left, right) => key(right)!.subpriority - key(left)!.subpriority || key(left)!.y - key(right)!.y);
    let next = 0;
    for (let i = 0; i < list.length; i += 1) if (key(list[i]!)) list[i] = sorted[next++]!;
    if (step === row) return new Map(sorted.map((slot, position) => [bySlot.get(slot)!.order, position] as const));
  }
  return new Map();
}

export function waterfallAtRow(row: number, geometry: WaterfallGeometry): WaterfallState {
  const t = row - 1;
  const raw = waterfallSpritesAtRow(row, geometry);
  const ranks = waterfallDrawOrder(row, geometry);
  const sprites = raw.map((sprite) => ({ ...sprite, order: ranks.size - ranks.get(sprite.order)! }));
  const attackerShake = shakeMonOffsetAtTick(0, 2, 23, 1, t);
  const targetTick = t - TARGET_SHAKE_START;
  return {
    attackerX2: horizontalLungeX2AtTick(6, 5, geometry.attackerSide, t - LUNGE_CREATE),
    attackerY2: t >= 0 ? attackerShake.y2 : 0,
    targetX2: targetTick >= 1 ? shakeMon2OffsetAtTick(4, 0, 17, 1, targetTick).x2 : null,
    targetMonbg: t <= MONBG_LAST,
    sprites,
  };
}
