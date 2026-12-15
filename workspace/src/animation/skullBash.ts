import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";

/**
 * mtr17: Move_SKULL_BASH, the charge turn (choosetwoturnanim -> SkullBashSetUp; a METRONOME-called Skull Bash always charges, data/battle_anim_scripts.s): twice
 * SkullBashSetUpHeadDown = gSlideMonToOffsetAndBackSpriteTemplate (-24, 10 rows), AnimTask_RotateMonSpriteToSide (16 steps of 96, mode 2: up, then back down),
 * gSlideMonToOffsetAndBackSpriteTemplate (+24, 10 rows, ends with x2 = 0). `age` is the dense window row (age 0 = the first row of the window).
 */
export const SKULL_BASH_LAST_AGE = 112;
const BLOCK_ROWS = 56;
const SLIDE_ROWS = 10;
const SLIDE_OUT_FIRST = 0;
const ROTATE_FIRST = 14;
const ROTATE_STEPS = 32;
const SLIDE_BACK_FIRST = 44;
const SLIDE_END = 55;

export interface SkullBashState {
  /** The attacker's absolute x2 (the slide sprites write it, the idle rest is not added). */
  readonly attackerX2: number;
  readonly attackerY2: number;
  readonly attackerMatrix: { readonly a: number; readonly b: number; readonly c: number; readonly d: number } | null;
}

const delta = (offset: number): number => Math.trunc((offset * 256) / SLIDE_ROWS);

export function skullBashAtAge(age: number, attackerSide: "player" | "opponent"): SkullBashState {
  const player = attackerSide === "player";
  const local = age >= BLOCK_ROWS ? age - BLOCK_ROWS : age;
  const out = player ? -24 : 24;
  const hold = (delta(out) * SLIDE_ROWS) >> 8;
  let x2 = 0;
  if (local >= SLIDE_OUT_FIRST && local < SLIDE_OUT_FIRST + SLIDE_ROWS) x2 = (delta(out) * (local - SLIDE_OUT_FIRST)) >> 8;
  else if (local >= SLIDE_OUT_FIRST + SLIDE_ROWS && local < SLIDE_BACK_FIRST) x2 = hold;
  else if (local >= SLIDE_BACK_FIRST && local <= SLIDE_END) x2 = ((hold << 8) + delta(-out) * Math.min(SLIDE_ROWS, local - SLIDE_BACK_FIRST)) >> 8;
  const step = local - ROTATE_FIRST + 1;
  let matrix: SkullBashState["attackerMatrix"] = null;
  let y2 = 0;
  if (step >= 1 && step <= ROTATE_STEPS) {
    const accum = 96 * (step <= ROTATE_STEPS / 2 ? step : ROTATE_STEPS - step);
    const magnitude = player ? Math.ceil(accum / 256) : Math.floor(accum / 256);
    if (magnitude !== 0) {
      const index = (player ? -magnitude : magnitude) & 0xff;
      const sin = GBA_SINE_TABLE_256[index]!;
      const cos = GBA_SINE_TABLE_256[(index + 64) & 0xff]!;
      matrix = { a: cos, b: -sin, c: sin, d: cos };
      y2 = player ? Math.abs(matrix.c) >> 3 : 0;
    }
  }
  return { attackerX2: x2, attackerY2: y2, attackerMatrix: matrix };
}
