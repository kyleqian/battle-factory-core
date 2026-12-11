import { psychicBgFadeRampAtLocalAge } from "./psychicBackground.ts";

/**
 * mtr13: Move_KINESIS (data/battle_anim_scripts.s): SetPsychicBackground, gBentSpoonSpriteTemplate (AnimBentSpoon, sAnim_BentSpoon_0/1)
 * and two gKinesisZapEnergySpriteTemplate sprites (AnimKinesisZapEnergy), then UnsetPsychicBackground once the spoon's anim ends.
 * `age` is the dense window row (age 0 = the first row of the window, 8 idle lead rows before it).
 */
export const KINESIS_FRAME_COUNT = 266;
export const KINESIS_SPRITES_START_AGE = 38;
export const KINESIS_FADE_OUT_AGE = 227;

/** [tile offset, rows]: the first frame is one row short (the sprite's anim ticks on its creation row) and the last holds the ANIMCMD_END tick pair. */
const SPOON_FRAMES: readonly (readonly [number, number])[] = [
  [8, 59], [16, 5], [8, 5], [0, 5], [8, 22],
  [16, 5], [8, 5], [0, 5], [8, 5],
  [16, 5], [8, 5], [0, 5], [8, 5],
  [8, 22], [24, 3], [32, 3], [40, 24],
];
const ZAP_ROWS = 43;
const ZAP_LAST_FRAME_INDEX = 13;

export interface KinesisState {
  readonly bgBldy: number;
  readonly bgIsPsychic: boolean;
  /** Bent spoon sheet tile offset (0, 8 .. 40) or null when absent. */
  readonly spoonTile: number | null;
  /** Zap sheet frame (0..6) or null when absent. */
  readonly zapFrame: number | null;
}

export function kinesisSpoonTileAtAge(age: number): number | null {
  let local = age - KINESIS_SPRITES_START_AGE;
  if (local < 0) return null;
  for (const [tile, rows] of SPOON_FRAMES) {
    if (local < rows) return tile;
    local -= rows;
  }
  return null;
}

export function kinesisZapFrameAtAge(age: number): number | null {
  const local = age - KINESIS_SPRITES_START_AGE;
  if (local < 0 || local >= ZAP_ROWS) return null;
  return Math.min(ZAP_LAST_FRAME_INDEX, Math.floor((local + 1) / 3)) % 7;
}

export function kinesisAtAge(age: number): KinesisState {
  return {
    bgBldy: age < KINESIS_FADE_OUT_AGE
      ? psychicBgFadeRampAtLocalAge(age, 16, 19, 35)
      : psychicBgFadeRampAtLocalAge(age - KINESIS_FADE_OUT_AGE, 16, 20, 36),
    bgIsPsychic: age >= 20 && age <= KINESIS_FADE_OUT_AGE + 20,
    spoonTile: kinesisSpoonTileAtAge(age),
    zapFrame: kinesisZapFrameAtAge(age),
  };
}
