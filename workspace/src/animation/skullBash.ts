import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";
import { shakeMonInPlaceOffsetAtTick } from "./shakeMonInPlace.ts";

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

/**
 * sbs3: Move_SKULL_BASH, the strike turn (choosetwoturnanim -> SkullBashAttack, gAnimMoveTurn bit 0 set): AnimTask_SkullBashPosition mode 0
 * (8 rows of +-3 x2, a rotate of 8 x 0xC0, 8 shakes of +-2 held 2 rows each, 12 hold rows, 3 dash rows of +-8), then SE_BANG with
 * complex_palette_blend(BG, black then white, blend_y 14), AnimTask_ShakeMonInPlace on both mons (attacker 2, target 10, 40 shakes),
 * gFlashingHitSplatSpriteTemplate (visible every other row, 6 rows) and finally SkullBashPosition mode 1 (the rotation unwinds in 8 rows).
 * `age` is the dense window row (age 0 = the first row of the window, the screen still at rest).
 */
export const SKULL_BASH_STRIKE_LAST_AGE = 138;
const STRIKE_SLIDE_LAST = 8;
const STRIKE_ROTATE_FIRST = 10;
const STRIKE_ROTATE_STEPS = 8;
const STRIKE_SHAKE_FIRST = 20;
const STRIKE_SHAKE_COUNT = 8;
const STRIKE_DASH_FIRST = 49;
const STRIKE_IMPACT_AGE = 53;
const STRIKE_RESET_FIRST = 130;
const STRIKE_BLACK_FIRST = 52;
const STRIKE_BLACK_ROWS = 3;
const STRIKE_WHITE_ROWS = 5;
const STRIKE_HITSPLAT_FIRST = 53;
const STRIKE_HITSPLAT_FLASHES = 6;

export interface SkullBashStrikeState extends SkullBashState {
  /** The target's AnimTask_ShakeMonInPlace x2 (added to its idle rest). */
  readonly targetShakeX2: number;
  /** complex_palette_blend F_PAL_BG: black for 3 rows, then white for 5 (blend_y 14). */
  readonly backgroundBlend: "black" | "white" | null;
  readonly hitSplatVisible: boolean;
}

const strikeMatrix = (player: boolean, accum: number): Pick<SkullBashState, "attackerMatrix" | "attackerY2"> => {
  const magnitude = player ? Math.ceil(accum / 256) : Math.floor(accum / 256);
  if (magnitude === 0) return { attackerMatrix: null, attackerY2: 0 };
  const index = (player ? -magnitude : magnitude) & 0xff;
  const sin = GBA_SINE_TABLE_256[index]!;
  const cos = GBA_SINE_TABLE_256[(index + 64) & 0xff]!;
  return { attackerMatrix: { a: cos, b: -sin, c: sin, d: cos }, attackerY2: Math.abs(sin) >> 3 };
};

export function skullBashStrikeAtAge(age: number, attackerSide: "player" | "opponent"): SkullBashStrikeState {
  const player = attackerSide === "player";
  const sign = player ? -1 : 1;
  let positionX2 = 0;
  if (age >= 1 && age <= STRIKE_SLIDE_LAST) positionX2 = sign * 3 * age;
  else if (age > STRIKE_SLIDE_LAST && age < STRIKE_DASH_FIRST) {
    positionX2 = sign * 24;
    if (age >= STRIKE_SHAKE_FIRST && age < STRIKE_SHAKE_FIRST + 2 * STRIKE_SHAKE_COUNT - 1) {
      positionX2 += sign * 2 * (((age - STRIKE_SHAKE_FIRST) >> 1) & 1 ? -1 : 1);
    }
  } else if (age >= STRIKE_DASH_FIRST && age < STRIKE_DASH_FIRST + 3) positionX2 = sign * (24 - 8 * (age - STRIKE_DASH_FIRST + 1));
  const steps = age >= STRIKE_ROTATE_FIRST && age < STRIKE_ROTATE_FIRST + STRIKE_ROTATE_STEPS ? age - STRIKE_ROTATE_FIRST + 1
    : age >= STRIKE_ROTATE_FIRST + STRIKE_ROTATE_STEPS && age < STRIKE_RESET_FIRST ? STRIKE_ROTATE_STEPS : 0;
  const accumSteps = age >= STRIKE_RESET_FIRST ? Math.max(0, STRIKE_ROTATE_STEPS - (age - STRIKE_RESET_FIRST)) : steps;
  const rotation = strikeMatrix(player, 192 * accumSteps);
  const shakeTick = age < STRIKE_IMPACT_AGE - 1 ? -1 : 2 * Math.floor((Math.max(age, STRIKE_IMPACT_AGE) - STRIKE_IMPACT_AGE + 1) / 2);
  const attackerShake = shakeMonInPlaceOffsetAtTick(2, 0, 40, 1, shakeTick).x2;
  const targetShake = shakeMonInPlaceOffsetAtTick(10, 0, 40, 1, shakeTick).x2;
  const blackLocal = age - STRIKE_BLACK_FIRST;
  const hitLocal = age - STRIKE_HITSPLAT_FIRST;
  return {
    attackerX2: positionX2 + attackerShake,
    attackerY2: rotation.attackerY2,
    attackerMatrix: rotation.attackerMatrix,
    targetShakeX2: targetShake,
    backgroundBlend: blackLocal >= 0 && blackLocal < STRIKE_BLACK_ROWS ? "black"
      : blackLocal >= STRIKE_BLACK_ROWS && blackLocal < STRIKE_BLACK_ROWS + STRIKE_WHITE_ROWS ? "white" : null,
    hitSplatVisible: hitLocal >= 0 && hitLocal < 2 * STRIKE_HITSPLAT_FLASHES && (hitLocal & 1) === 0,
  };
}
