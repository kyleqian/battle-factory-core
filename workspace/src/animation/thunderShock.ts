/** Pure source-age port of Move_THUNDER_SHOCK (METRONOME-only): one ElectricBolt task, the target's black blend and ElectricityEffect. */
import type { ThunderboltAllocation, ThunderboltGeometry, ThunderboltSide, ThunderboltSprite, ThunderboltState } from "./thunderbolt.ts";

export interface ThunderShockProfile {
  readonly bolts: readonly ThunderboltAllocation[];
  readonly arcs: readonly ThunderboltAllocation[];
}

/** Thunderbolt age minus the window row age (Thunderbolt's age axis, which the arcs and palettes below use). */
const THUNDER_SHOCK_AGE_SKEW = 10;
const BOLT_BIRTH = 28;
const ARC_BIRTH = 87;
const ARCS = [[5, 0, 0], [-5, 10, 1], [15, 20, 2], [-15, -10, 0],
  [25, 0, 1], [-8, 8, 2], [2, -8, 0], [-20, 15, 1]] as const;

function palettes(age: number): [number, number] {
  const bg = age < 10 ? 0 : age <= 15 ? age - 9 : age <= 143 ? 6 : age <= 148 ? 149 - age : 0;
  const target = age < 39 ? 0 : age <= 51 ? age - 38 : age <= 63 ? 64 - age : 0;
  return [bg, target];
}

export function thunderShockAtAge(age: number, targetSide: ThunderboltSide,
  geometry: Readonly<ThunderboltGeometry>, profile: Readonly<ThunderShockProfile>): ThunderboltState {
  const sprites: ThunderboltSprite[] = [];
  const live = age;
  age += THUNDER_SHOCK_AGE_SKEW;
  for (let index = 0; index < 5; index += 1) {
    const local = age - (BOLT_BIRTH + index * 2);
    if (local < 0 || local >= 14) continue;
    sprites.push({ kind: "bolt", index, ...profile.bolts[index]!,
      x: geometry.targetBattleCenter.x, y: geometry.targetBattleCenter.y - 44 + 16 * (index + 1),
      x2: 0, y2: 0, subpriority: 2, tile: index === 4 ? 0 : index, hidden: false, matrix: [256, 0, 0, 256] });
  }
  for (const [index, [dx, dy, tile]] of ARCS.entries()) {
    const local = age - (ARC_BIRTH + index * 4);
    if (local < 0 || local > 5) continue;
    sprites.push({ kind: "arc", index, ...profile.arcs[index]!,
      x: geometry.targetBattleCenter.x + (targetSide === "player" ? -dx : dx),
      y: geometry.targetBattleCenter.y + dy, x2: 0, y2: 0,
      subpriority: targetSide === "player" ? 28 : 38, tile: tile * 4, hidden: false, matrix: [256, 0, 0, 256] });
  }
  const [backgroundPaletteY, targetPaletteY] = palettes(age);
  return { age: live, active: age >= 0 && age < 151, sprites, backgroundPaletteY, targetPaletteY, cleanup: age >= 151 };
}
