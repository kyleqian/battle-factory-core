/**
 * mtr14: Move_ASSIST (data/battle_anim_scripts.s): five gAssistPawprintSpriteTemplate sprites (AnimAssistPawprint: InitAndRunAnimFastLinearTranslation,
 * 36 ticks) created two script delays apart, with no background, blend or mon motion. `age` is the dense window row (age 0 = the first row of the
 * window, 4 idle lead rows before it).
 */
export const ASSIST_FRAME_COUNT = 55;
export const ASSIST_PAW_DURATION = 36;
/** Window ages of the five creations (a script delay of 2 is 4 rows on the ROM's clock). */
export const ASSIST_PAW_CREATE_AGES: readonly number[] = [1, 5, 9, 13, 17];
/** Rows a paw stays drawn: its 36 translation ticks and the tick that hands over to DestroyAnimSprite. */
export const ASSIST_PAW_VISIBLE_ROWS = 37;
/** [x, y, destination x, destination y] of each paw's script arguments (the sprite's centre). */
const PAWS: readonly (readonly [number, number, number, number])[] = [
  [112, -16, 140, 128],
  [208, 128, -16, 48],
  [-16, 112, 256, -16],
  [108, 128, 84, -16],
  [-16, 56, 256, 56],
];

export interface AssistPaw {
  /** The sprite's top-left corner on screen (centre - 16). */
  readonly x: number;
  readonly y: number;
}

export interface AssistState {
  /** Drawn paws, in creation order. */
  readonly paws: readonly AssistPaw[];
}

/** AnimFastTranslateLinear's accumulator after `ticks` calls: the (sign-applied) pixel offset. */
function fastLinearOffset(diff: number, ticks: number): number {
  const rate = ((Math.abs(diff) << 4) & 0xffff) / ASSIST_PAW_DURATION | 0;
  const negative = diff < 0;
  const velocity = negative ? rate | 1 : rate & ~1;
  const accumulated = (velocity * ticks) & 0xffff;
  return negative ? -(accumulated >> 4) : accumulated >> 4;
}

export function assistAtAge(age: number): AssistState {
  const paws: AssistPaw[] = [];
  PAWS.forEach(([x, y, toX, toY], i) => {
    const ticks = age - ASSIST_PAW_CREATE_AGES[i]! + 1;
    if (ticks < 1 || ticks > ASSIST_PAW_VISIBLE_ROWS) return;
    const run = Math.min(ticks, ASSIST_PAW_DURATION);
    paws.push({ x: x + fastLinearOffset(toX - x, run) - 16, y: y + fastLinearOffset(toY - y, run) - 16 });
  });
  return { paws };
}
