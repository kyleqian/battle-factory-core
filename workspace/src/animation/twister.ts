import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";
import { shakeMonInPlaceOffsetAtTick } from "./shakeMonInPlace.ts";

/**
 * mtr20: Move_TWISTER (data/battle_anim_scripts.s): twelve AnimMoveTwisterParticle sprites (nine gTwisterLeafSpriteTemplate leaves and three gTwisterRockSpriteTemplate
 * rocks, created on the target in a staggered script: duration, distance_y, wave_period, wave_amplitude, speed_up_on_frame each), then four hit splats (two basic, two
 * AnimHitSplatRandom with two Random2 words each) with SE_M_COMET_PUNCH and AnimTask_ShakeMonInPlace (3, 0, 12, 1) on the target. `row` is the dense window row (row 0 =
 * the first row of the window, 13 rows after the activation); the OAM shows the previous RAM frame, so a state measured on RAM offset t (frames since the activation) is
 * displayed on row t - 12.
 */
const ROW_TO_RECORD = 12;

interface ParticleSpec {
  readonly kind: "leaf" | "rock";
  readonly create: number;
  readonly duration: number;
  readonly distanceY: number;
  readonly period: number;
  readonly amplitude: number;
  readonly speedUp: number;
}

const L = "leaf";
const R = "rock";
export const TWISTER_PARTICLES: readonly ParticleSpec[] = ([
  [L, 13, 120, 70, 5, 70, 30],
  [L, 16, 115, 55, 6, 60, 25],
  [L, 19, 115, 60, 7, 60, 30],
  [L, 19, 115, 55, 10, 60, 30],
  [R, 24, 100, 50, 4, 50, 26],
  [L, 27, 105, 25, 8, 60, 20],
  [L, 30, 115, 40, 10, 48, 30],
  [R, 35, 120, 30, 6, 45, 25],
  [L, 35, 115, 35, 10, 60, 30],
  [R, 40, 105, 20, 8, 40, 0],
  [L, 45, 20, 255, 15, 32, 0],
  [L, 45, 110, 10, 8, 32, 20],
] as const).map(([kind, create, duration, distanceY, period, amplitude, speedUp]) => ({ kind, create, duration, distanceY, period, amplitude, speedUp }));

const LEAF_CELLS = [0, 4, 8, 12, 16, 20, 16, 12, 8, 4] as const;
const HIT_LIFE = 10;
const SHAKE_START = 155;
/** Record offsets of the four hit splats in creation order: basic (-32, -16), random, random, basic (32, 20). */
export const TWISTER_HIT_CREATES = [155, 161, 167, 173] as const;
export const TWISTER_WORD_COUNT = 4;

export interface TwisterSprite {
  readonly kind: "leaf" | "rock" | "hit";
  /** Sprite centre, offsets included. */
  readonly x: number;
  readonly y: number;
  /** Leaf animation cell (first tile of the 2x2 cell), or 0. */
  readonly cell: number;
  /** Top OAM y (sprite centre minus half its height): the SortSprites key. */
  readonly top: number;
  /** OAM priority bits (1 in front of the battlers, 3 behind them, 2 for the splats). */
  readonly priority: number;
  readonly subpriority: number;
  readonly order: number;
}

export interface TwisterState {
  /** The target's ShakeMonInPlace x2 delta (added to its idle offset). */
  readonly targetShakeX2: number;
  readonly sprites: readonly TwisterSprite[];
}

export interface TwisterGeometry {
  readonly attackerSide: "player" | "opponent";
  /** BATTLER_COORD_X_2 / BATTLER_COORD_Y_PIC_OFFSET of the target. */
  readonly targetPoint: Readonly<{ x: number; y: number }>;
  /** The target's raw battle position (GetBattlerSpriteCoord2: no pic offset), the AnimHitSplatRandom origin. */
  readonly targetBase: Readonly<{ x: number; y: number }>;
  readonly targetSubpriority: number;
  /** The two AnimHitSplatRandom words pairs (x2, y2) in creation order. */
  readonly words: readonly number[];
}

function sin(index: number, amplitude: number): number {
  return (GBA_SINE_TABLE_256[index & 0xff]! * amplitude) >> 8;
}

function particleAt(spec: ParticleSpec, t: number, geometry: TwisterGeometry, order: number): TwisterSprite | null {
  const n = t - spec.create;
  if (n < 0 || n > spec.duration - 2) return null;
  const steps = n + 1;
  const climb = spec.distanceY === 255 ? steps : Math.min(steps, Math.ceil(spec.distanceY / 2));
  let phase = 0;
  for (let step = 1; step <= steps; step += 1) {
    phase += spec.period;
    if (spec.duration - step + 1 < spec.speedUp) phase += spec.period;
  }
  phase &= 0xff;
  const y = geometry.targetPoint.y + 32 - 2 * climb + sin(phase, 5);
  return {
    kind: spec.kind, order, cell: spec.kind === "leaf" ? LEAF_CELLS[Math.floor((n + 1) / 5) % LEAF_CELLS.length]! : 0,
    priority: phase < 0x80 ? 1 : 3, subpriority: geometry.targetSubpriority - 2,
    x: geometry.targetPoint.x + sin(phase + 64, spec.amplitude),
    y, top: y - (spec.kind === "leaf" ? 8 : 16),
  };
}

function twisterSpritesAtRecord(t: number, geometry: TwisterGeometry): TwisterSprite[] {
  const sprites: TwisterSprite[] = [];
  TWISTER_PARTICLES.forEach((spec, index) => {
    const sprite = particleAt(spec, t, geometry, index);
    if (sprite !== null) sprites.push(sprite);
  });
  const sign = geometry.attackerSide === "player" ? 1 : -1;
  TWISTER_HIT_CREATES.forEach((create, index) => {
    if (t < create || t >= create + HIT_LIFE) return;
    const base = { kind: "hit" as const, cell: 0, priority: 2, subpriority: geometry.targetSubpriority - 3, order: 100 + index };
    if (index === 0) sprites.push({ ...base, x: geometry.targetPoint.x - sign * 32, y: geometry.targetPoint.y - 16, top: geometry.targetPoint.y - 32 });
    else if (index === 3) sprites.push({ ...base, x: geometry.targetPoint.x + sign * 32, y: geometry.targetPoint.y + 20, top: geometry.targetPoint.y + 4 });
    else {
      const word = (index - 1) * 2;
      const y = geometry.targetBase.y + 3 + ((geometry.words[word + 1] ?? 0) % 24) - 12;
      sprites.push({ ...base, x: geometry.targetBase.x + sign + ((geometry.words[word] ?? 0) % 48) - 24, y, top: y - 16 });
    }
  });
  return sprites;
}

/**
 * The ROM's insertion sort keeps a persistent list of OAM slots and only moves strictly out-of-order entries, so ties resolve through the slot each sprite
 * was created in (the lowest free slot) and the history of earlier sorts; a sprite destroyed on a frame frees its slot after that frame's creations.
 */
function twisterDrawOrder(t: number, geometry: TwisterGeometry): Map<number, number> {
  const list: number[] = Array.from({ length: 64 }, (_, slot) => slot);
  const slotOf = new Map<number, number>();
  for (let step = 0; step <= t; step += 1) {
    const sprites = twisterSpritesAtRecord(step, geometry);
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
    const key = (slot: number): { subpriority: number; y: number } | null => { const sprite = bySlot.get(slot); return sprite ? { subpriority: sprite.subpriority, y: sprite.top } : null; };
    const active = list.filter((slot) => key(slot));
    const sorted = active.slice().sort((left, right) => key(right)!.subpriority - key(left)!.subpriority || key(left)!.y - key(right)!.y);
    let next = 0;
    for (let i = 0; i < list.length; i += 1) if (key(list[i]!)) list[i] = sorted[next++]!;
    if (step === t) return new Map(sorted.map((slot, position) => [bySlot.get(slot)!.order, position] as const));
  }
  return new Map();
}

export function twisterAtRow(row: number, geometry: TwisterGeometry): TwisterState {
  const t = row + ROW_TO_RECORD;
  const raw = twisterSpritesAtRecord(t, geometry);
  const ranks = twisterDrawOrder(t, geometry);
  const sprites = raw.map((sprite) => ({ ...sprite, order: ranks.size - ranks.get(sprite.order)! }));
  return { targetShakeX2: t < SHAKE_START ? 0 : shakeMonInPlaceOffsetAtTick(3, 0, 12, 1, t - SHAKE_START + 1).x2, sprites };
}
