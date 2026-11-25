import { shakeMonOffsetAtTick } from "./shakeMon.ts";
import type { BiteTargetSide } from "./bite.ts";

export interface ClampSprite {
  readonly kind: "clampJaw" | "impact";
  readonly x: number;
  readonly y: number;
  readonly x2: number;
  readonly y2: number;
  readonly matrix: Readonly<{ a: number; b: number; c: number; d: number }>;
  readonly oamSlot: number;
}

export interface ClampEffect {
  readonly targetSide: BiteTargetSide;
  readonly alpha: Readonly<{ eva: number; evb: number }> | null;
  readonly targetMonbg: boolean;
  readonly targetOffset: Readonly<{ x2: number; y2: number }>;
  readonly soundPan: -63 | 63;
  readonly sprites: readonly ClampSprite[];
}

/**
 * `Move_CLAMP` visual body (battle_anim_scripts.s Move_CLAMP): two `gClampJawSpriteTemplate` jaws (AnimBite, affine animations 2 / 6
 * = rotations of +/-64 so the jaws close horizontally from x = -/+32), the basic hitsplat at 10 rows and a 3 px x 5 `AnimTask_ShakeMon`
 * of the target. Age zero is the first jaw callback step; the ROM's hardware matrix is one row behind the software one (identity on
 * row 0), which the renderer's displayed-age shift supplies.
 */
export function clampEffectAtAge(
  age: number,
  targetSide: BiteTargetSide,
  targetCenter: Readonly<{ x: number; y: number }>,
): ClampEffect {
  const sprites: ClampSprite[] = [];
  if (age >= 0 && age <= 18) {
    const step = age < 10 ? age + 1 : 19 - age;
    sprites.push({
      kind: "clampJaw",
      x: targetCenter.x - 32,
      y: targetCenter.y,
      x2: (819 * step) >> 8,
      y2: 0,
      matrix: { a: 0, b: -256, c: 256, d: 0 },
      oamSlot: 3,
    }, {
      kind: "clampJaw",
      x: targetCenter.x + 32,
      y: targetCenter.y,
      x2: (-819 * step) >> 8,
      y2: 0,
      matrix: { a: 0, b: 256, c: -256, d: 0 },
      oamSlot: 4,
    });
  }
  if (age >= 12 && age <= 21) {
    sprites.push({
      kind: "impact",
      x: targetCenter.x,
      y: targetCenter.y,
      x2: 0,
      y2: 0,
      matrix: { a: 372, b: 0, c: 0, d: 372 },
      oamSlot: 5,
    });
  }
  return {
    targetSide,
    alpha: age >= 0 && age <= 24 ? { eva: 12, evb: 8 } : null,
    targetMonbg: age >= 0 && age <= 24,
    targetOffset: age < 12
      ? { x2: 0, y2: 0 }
      : shakeMonOffsetAtTick(3, 0, 5, 1, age - 11),
    soundPan: targetSide === "player" ? -63 : 63,
    sprites,
  };
}
