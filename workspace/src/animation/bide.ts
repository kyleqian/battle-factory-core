/**
 * `Move_BIDE`'s set-up turn (`BideSetUp`, choosetwoturnanim arg 0): a red `blend_color_cycle` (delay 2, 0 -> 11 -> 0) and
 * `AnimTask_ShakeMon2` (x2 +-1 every second row) on the attacker; no sprites, no monbg. Ages are rows of the accepted window
 * (idle lead 1: age 0 is the ROM's first active row, still the idle picture; age 63 is the first inactive row). Both values are the
 * displayed rows: the palette is the hardware palette of the same row, the shake is the software x2 of the preceding row with the
 * +- sign the scanout shows.
 */
export const BIDE_SETUP_ROWS = 64;

export interface BideSetUpState {
  readonly attackerX2: number;
  readonly attackerPaletteY: number;
}

function paletteY(age: number): number {
  const e = age + 37;
  if (e < 42 || e >= 92) return 0;
  if (e < 62) return Math.min(10, 2 + 2 * Math.floor((e - 42) / 4));
  if (e < 72) return 11;
  return Math.max(1, 9 - 2 * Math.floor((e - 72) / 4));
}

function shakeX2(age: number): number {
  if (age < 1 || age >= 64) return 0;
  return Math.floor(age / 2) % 2 === 0 ? 1 : -1;
}

export function bideSetUpAtAge(age: number): BideSetUpState {
  return { attackerX2: shakeX2(age), attackerPaletteY: paletteY(age) };
}
