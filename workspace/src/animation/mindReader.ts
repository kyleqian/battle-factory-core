import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";
import { linearTranslationDeltaQ8, linearTranslationOffsetAfterCallbacks } from "./animLinearTranslation.ts";
import { biosArcTan2 } from "./pinMissile.ts";

/**
 * mtr15: Move_MIND_READER (data/battle_anim_scripts.s): gOpeningEyeSpriteTemplate (AnimSpriteOnMonPos on the target, 40 / 8 / 40 rows of tile frames 0 / 16 / 32),
 * gWhiteHaloSpriteTemplate (a 64x64 OBJ-blend halo at the target, BLDALPHA 7 for 91 callbacks then 7..0 down), then blend_color_cycle on the BG palettes (black, 0 <-> 10)
 * and MindReaderEyeSpikeEffect: 18 gTealAlertSpriteTemplate sprites in three groups of six, each a 32x32 affine sprite rotated ArcTan2Neg(x - tx, y - ty) + 0x6000 that
 * linearly closes on the target over 6 callbacks. `age` is the dense window row (age 0 = the first row of the window, 13 idle lead rows before it).
 */
export const MIND_READER_OFFSETS: ReadonlyArray<readonly [x: number, y: number]> = [
  [70, 0], [40, 40], [10, -60], [-50, -40], [-40, 40], [50, -50],
  [50, -30], [60, 10], [0, 60], [0, -40], [-60, 20], [-60, -30],
  [-50, 50], [-60, 20], [-40, -40], [20, -60], [50, -50], [35, 40],
];

export const MIND_READER_EYE_FIRST_AGE = 1;
export const MIND_READER_HALO_FIRST_AGE = 1;
export const MIND_READER_HALO_HOLD_ROWS = 91;
export const MIND_READER_ALERT_FIRST_AGE = 44;
export const MIND_READER_ALERT_GROUP_STRIDE = 4;
export const MIND_READER_ALERT_VISIBLE_ROWS = 4;
export const MIND_READER_ALERT_CALLBACK_BASE = 1;
const ALERT_STEPS = 6;

export interface MindReaderAlert {
  /** The sprite's centre. */
  readonly x: number;
  readonly y: number;
  readonly pa: number;
  readonly pb: number;
  readonly pc: number;
  readonly pd: number;
}

export interface MindReaderState {
  readonly bgCycleY: number;
  /** The opening eye's tile frame (rows of 4 tiles: 0 / 4 / 8), null when it is not on screen. */
  readonly eyeTileRow: 0 | 4 | 8 | null;
  /** The halo's BLDALPHA EVA (EVB = 16 - EVA), null when it is not on screen. */
  readonly haloEva: number | null;
  readonly alerts: readonly MindReaderAlert[];
}

export function mindReaderEyeTileRowAtAge(age: number): 0 | 4 | 8 | null {
  const t = age - MIND_READER_EYE_FIRST_AGE;
  if (t < 0 || t >= 89) return null;
  return t < 39 ? 0 : t < 48 ? 4 : 8;
}

export function mindReaderHaloEvaAtAge(age: number): number | null {
  const t = age - MIND_READER_HALO_FIRST_AGE;
  if (t < 0) return null;
  if (t < MIND_READER_HALO_HOLD_ROWS) return 7;
  const eva = 7 - (t - MIND_READER_HALO_HOLD_ROWS);
  return eva >= 0 ? eva : null;
}

function alertMatrix(dx: number, dy: number) {
  const rotation = (-biosArcTan2(dx, dy) + 0x6000) & 0xffff;
  const turn = rotation >>> 8;
  const sin = GBA_SINE_TABLE_256[turn]!;
  const cos = GBA_SINE_TABLE_256[(turn + 64) & 0xff]!;
  return { pa: cos, pb: sin === 0 ? 0 : -sin, pc: sin, pd: cos };
}

export function mindReaderAlertsAtAge(age: number, target: Readonly<{ x: number; y: number }>, opponentAttacker: boolean): MindReaderAlert[] {
  const alerts: MindReaderAlert[] = [];
  MIND_READER_OFFSETS.forEach(([ox, oy], index) => {
    const row = age - MIND_READER_ALERT_FIRST_AGE - MIND_READER_ALERT_GROUP_STRIDE * Math.floor(index / 6);
    if (row < 0 || row >= MIND_READER_ALERT_VISIBLE_ROWS) return;
    const startX = target.x + (opponentAttacker ? -ox : ox);
    const startY = target.y + oy;
    const callbacks = row + MIND_READER_ALERT_CALLBACK_BASE;
    const deltaX = linearTranslationDeltaQ8(target.x - startX, ALERT_STEPS);
    const deltaY = linearTranslationDeltaQ8(target.y - startY, ALERT_STEPS);
    alerts.push({
      x: startX + linearTranslationOffsetAfterCallbacks(deltaX, callbacks, ALERT_STEPS),
      y: startY + linearTranslationOffsetAfterCallbacks(deltaY, callbacks, ALERT_STEPS),
      ...alertMatrix(startX - target.x, startY - target.y),
    });
  });
  return alerts;
}

/** blend_color_cycle (delay 1, 2 legs of 0 <-> 10): +2 every 3 rows from the first step, a 9 row hold at 10, then -2 every 3 rows (ROM BG pixel on both orientations). */
export function mindReaderCycleYAtAge(age: number): number {
  if (age < 46) return 0;
  if (age < 58) return 2 * (Math.floor((age - 46) / 3) + 1);
  if (age < 67) return 10;
  if (age < 79) return 8 - 2 * Math.floor((age - 67) / 3);
  return 0;
}

export function mindReaderAtAge(age: number, target: Readonly<{ x: number; y: number }>, opponentAttacker: boolean): MindReaderState {
  return {
    bgCycleY: mindReaderCycleYAtAge(age),
    eyeTileRow: mindReaderEyeTileRowAtAge(age),
    haloEva: mindReaderHaloEvaAtAge(age),
    alerts: mindReaderAlertsAtAge(age, target, opponentAttacker),
  };
}
