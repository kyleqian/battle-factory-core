import { horizontalLungeX2AtTick } from "./horizontalLunge.ts";
import { shakeMonOffsetAtTick } from "./shakeMon.ts";

export type DoubleSlapSide = "player" | "opponent";
export type DoubleSlapMoveTurn = number;

export interface DoubleSlapGeometry {
  readonly attackerSide: DoubleSlapSide;
  readonly targetCenter: Readonly<{ x: number; y: number }>;
}

export interface DoubleSlapState {
  readonly active: boolean;
  readonly moveTurn: DoubleSlapMoveTurn;
  readonly branch: "left" | "right";
  readonly impactLoaded: boolean;
  readonly targetOnMonBg: boolean;
  readonly alpha: Readonly<{ eva: 12; evb: 8 }> | null;
  readonly targetX2: number;
  readonly shakeTaskActive: boolean;
  readonly hitsplat: Readonly<{ slot: 3; x: number; y: number; matrix: 372 }> | null;
  /** mtr4: Tackle's gHorizontalLungeSpriteTemplate x2 on the attacker (0 for the Double Slap bodies). */
  readonly attackerX2?: number;
  readonly soundEvents: readonly Readonly<{ age: 7; song: "SE_M_DOUBLE_SLAP"; panTarget: true }>[];
}

export const DOUBLE_SLAP_FRAME_COUNT = 34;
export const DOUBLE_SLAP_EFFECT_AGE = 7;
export const DOUBLE_SLAP_CLEAR_AGE = 18;

/** Pure presentation port; the controller owns the natural 2-5 hit sequence. */
export function doubleSlapAtAge(
  age: number,
  moveTurn: DoubleSlapMoveTurn,
  geometry: DoubleSlapGeometry,
  hitOffsetX?: number,
): DoubleSlapState {
  const active = age >= 0 && age < DOUBLE_SLAP_FRAME_COUNT - 1;
  const left = (moveTurn & 1) === 0;
  const mirror = geometry.attackerSide === "player" ? 1 : -1;
  const effectActive = active && age >= DOUBLE_SLAP_EFFECT_AGE;
  const hitsplatActive = effectActive && age <= 16;
  const shakeTick = age - DOUBLE_SLAP_EFFECT_AGE + 1;
  return {
    active,
    moveTurn,
    branch: left ? "left" : "right",
    impactLoaded: active && age >= 1,
    targetOnMonBg: active && age >= 4 && age < DOUBLE_SLAP_CLEAR_AGE,
    alpha: effectActive && age < DOUBLE_SLAP_CLEAR_AGE ? { eva: 12, evb: 8 } : null,
    targetX2: effectActive ? shakeMonOffsetAtTick(3, 0, 6, 1, shakeTick).x2 : 0,
    shakeTaskActive: effectActive && age < 17,
    hitsplat: hitsplatActive ? {
      slot: 3,
      x: geometry.targetCenter.x + mirror * (hitOffsetX ?? (left ? -8 : 8)),
      y: geometry.targetCenter.y,
      matrix: 372,
    } : null,
    soundEvents: age === DOUBLE_SLAP_EFFECT_AGE
      ? [{ age: 7, song: "SE_M_DOUBLE_SLAP", panTarget: true }]
      : [],
  };
}

export const TACKLE_FRAME_COUNT = 42;
export const TACKLE_LUNGE_AGE = 7;
export const TACKLE_EFFECT_AGE = 15;
export const TACKLE_CLEAR_AGE = 26;

/** mtr4: Move_TACKLE = the Double Slap hitsplat + ShakeMon after a gHorizontalLungeSpriteTemplate (4, 4) and a 6-row delay. */
export function tackleAtAge(age: number, geometry: DoubleSlapGeometry): DoubleSlapState {
  const active = age >= 0 && age < TACKLE_FRAME_COUNT - 1;
  const mirror = geometry.attackerSide === "player" ? 1 : -1;
  const effectActive = active && age >= TACKLE_EFFECT_AGE;
  const hitsplatActive = effectActive && age <= TACKLE_EFFECT_AGE + 9;
  const shakeTick = age - TACKLE_EFFECT_AGE + 1;
  return {
    active,
    moveTurn: 0,
    branch: "left",
    impactLoaded: active && age >= 1,
    targetOnMonBg: active && age >= 4 && age < TACKLE_CLEAR_AGE,
    alpha: active && age >= 4 && age < TACKLE_CLEAR_AGE ? { eva: 12, evb: 8 } : null,
    targetX2: effectActive ? shakeMonOffsetAtTick(3, 0, 6, 1, shakeTick).x2 : 0,
    shakeTaskActive: effectActive && age < TACKLE_EFFECT_AGE + 10,
    hitsplat: hitsplatActive ? { slot: 3, x: geometry.targetCenter.x, y: geometry.targetCenter.y, matrix: 372 } : null,
    attackerX2: active && age >= TACKLE_LUNGE_AGE ? horizontalLungeX2AtTick(4, 4, geometry.attackerSide, age - TACKLE_LUNGE_AGE + 1) : 0,
    soundEvents: age === TACKLE_EFFECT_AGE ? [{ age: 7, song: "SE_M_DOUBLE_SLAP", panTarget: true }] : [],
  };
}
