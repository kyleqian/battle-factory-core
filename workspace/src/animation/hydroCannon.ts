import { linearTranslationDeltaQ8, linearTranslationOffsetAfterCallbacks } from "./animLinearTranslation.ts";
import { shakeMonOffsetAtTick } from "./shakeMon.ts";
import { rankSprites } from "./sacredFire.ts";

/**
 * mtr17: Move_HYDRO_CANNON (data/battle_anim_scripts.s): a rotating, growing then shrinking water orb on the attacker (gHydroCannonChargeSpriteTemplate, 80 affine ticks),
 * an invert_screen_color toggle, then six calls of five gHydroCannonBeamSpriteTemplate orbs (3-row pitch, 12 rows per call) that fly 15 ticks to the target, each call
 * followed by a water hitsplat (9 rows) and the first by AnimTask_ShakeMon. `age` is the dense window row (age 0 = the first row of the window);
 * a sprite created on row c is first visible on row c + 1.
 */
export const HYDRO_CANNON_LAST_AGE = 166;
const INVERT_ON = 13;
const INVERT_OFF = 136;
const CHARGE_TICKS = 80;
const BEAM_FIRST_CREATE = 44;
const BEAM_CALL_PITCH = 12;
const BEAM_PITCH = 3;
const BEAM_CALLS = 6;
const BEAM_PER_CALL = 5;
const BEAM_TICKS = 15;
const SPLAT_LIFE = 10;
const SHAKE_START = 56;

export interface HydroCannonSprite {
  readonly kind: "charge" | "beam" | "splat";
  /** Sprite centre. */
  readonly x: number;
  readonly y: number;
  readonly frame: number;
  readonly subpriority: number;
  readonly order: number;
  readonly matrix: readonly [number, number, number, number];
}

export interface HydroCannonState {
  readonly inverted: boolean;
  /** The BG-mon target's x2 once its ShakeMon has started (the idle rest offset is replaced by it), else null; the background shows the sprite offset one row late. */
  readonly targetX2: number | null;
  readonly sprites: readonly HydroCannonSprite[];
}

export interface HydroCannonGeometry {
  readonly attackerSide: "player" | "opponent";
  /** BATTLER_COORD_X / BATTLER_COORD_Y of each battler (the battle position, not the picture). */
  readonly attackerCoord: Readonly<{ x: number; y: number }>;
  readonly targetCoord: Readonly<{ x: number; y: number }>;
  readonly targetPoint: Readonly<{ x: number; y: number }>;
  readonly attackerSubpriority: number;
  readonly targetSubpriority: number;
}

function rotationMatrix(scale: number, angle: number): readonly [number, number, number, number] {
  const inverse = Math.trunc(65536 / scale);
  const turn = (2 * Math.PI * (((angle % 256) + 256) % 256)) / 256;
  const a = Math.trunc(inverse * Math.cos(turn));
  const b = -Math.trunc(inverse * Math.sin(turn));
  return [a, b, -b, a];
}

/** The charge orb's affine state after `ticks` ticks (the creation tick is the first): +3 scale / +10 rotation for 50, hold 10, then -20 / -10 for 20. */
function chargeMatrix(ticks: number): readonly [number, number, number, number] {
  const grow = Math.min(ticks, 50);
  const shrink = Math.min(Math.max(ticks - 60, 0), 20);
  return rotationMatrix(256 + 3 * grow - 20 * shrink, 10 * grow - 10 * shrink);
}

export function hydroCannonInvertedAtAge(age: number): boolean {
  return age >= INVERT_ON && age < INVERT_OFF;
}

function hydroCannonSpritesAtAge(age: number, geometry: HydroCannonGeometry): HydroCannonSprite[] {
  const sprites: HydroCannonSprite[] = [];
  const player = geometry.attackerSide === "player";
  const attacker = geometry.attackerCoord;
  const target = geometry.targetCoord;
  if (age >= 1 && age <= CHARGE_TICKS) {
    const ticks = Math.min(age + 1, CHARGE_TICKS);
    sprites.push({
      kind: "charge",
      x: attacker.x + (player ? 10 : -10),
      y: attacker.y - 10,
      frame: age % 4,
      subpriority: geometry.attackerSubpriority + (player ? 2 : -2),
      order: 0,
      matrix: chargeMatrix(ticks),
    });
  }
  const startX = attacker.x + (player ? 10 : -10);
  const startY = attacker.y - 10;
  const deltaX = linearTranslationDeltaQ8(target.x - startX, BEAM_TICKS);
  const deltaY = linearTranslationDeltaQ8(target.y - startY, BEAM_TICKS);
  const beamSubpriority = Math.max(3, geometry.targetSubpriority - 2);
  for (let call = 0; call < BEAM_CALLS; call += 1) {
    for (let index = 0; index < BEAM_PER_CALL; index += 1) {
      const local = age - (BEAM_FIRST_CREATE + BEAM_CALL_PITCH * call + BEAM_PITCH * index);
      if (local < 1 || local > BEAM_TICKS + 1) continue;
      sprites.push({
        kind: "beam",
        x: startX + linearTranslationOffsetAfterCallbacks(deltaX, local, BEAM_TICKS),
        y: startY + linearTranslationOffsetAfterCallbacks(deltaY, local, BEAM_TICKS),
        frame: local % 4,
        subpriority: beamSubpriority,
        order: 1 + call * BEAM_PER_CALL + index,
        matrix: [195, 0, 0, 195],
      });
    }
  }
  for (let call = 0; call < BEAM_CALLS; call += 1) {
    const local = age - (BEAM_FIRST_CREATE + BEAM_CALL_PITCH * (call + 1));
    if (local < 1 || local >= SPLAT_LIFE) continue;
    sprites.push({
      kind: "splat",
      x: geometry.targetPoint.x,
      y: geometry.targetPoint.y,
      frame: 0,
      subpriority: beamSubpriority,
      order: 100 + call,
      matrix: [256, 0, 0, 256],
    });
  }
  return sprites;
}

function targetX2AtAge(age: number): number | null {
  if (age < SHAKE_START) return null;
  return shakeMonOffsetAtTick(10, 0, 40, 1, age - SHAKE_START + 1).x2;
}

/** The ROM's insertion sort keeps the previous row's order at an equal subpriority and y, so ties resolve through the history of the sort. */
export function hydroCannonAtAge(age: number, geometry: HydroCannonGeometry): HydroCannonState {
  let previous = new Map<number, number>();
  for (let step = 0; step < age; step += 1) previous = rankSprites(hydroCannonSpritesAtAge(step, geometry), previous);
  const sprites = hydroCannonSpritesAtAge(age, geometry);
  const ranks = rankSprites(sprites, previous);
  return {
    inverted: hydroCannonInvertedAtAge(age),
    targetX2: targetX2AtAge(age - 1),
    sprites: sprites.map((sprite) => ({ ...sprite, order: ranks.size - ranks.get(sprite.order)! })),
  };
}
