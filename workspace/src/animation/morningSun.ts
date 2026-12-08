/**
 * `Move_MORNING_SUN` (mtr3; faithful-random: the 15 green-star x offsets are Random2 words from the presentation host). Ages are
 * ROM rows after the first gAnimScriptActive row (A = 0); the ROM's four lag rows (8, 9, 166, 167) run no game logic, so every
 * source timer is uniform in the logic frame `morningSunLogicFrame(row)`.
 *
 * - AnimTask_MorningSunLightBeam: BG1 light beam, four passes of 40 logic frames from logic frame 9 (BLDCNT 0x3F42 from row 7 to 167),
 *   eva ramps 1 -> 12 -> 0 per pass, BG1 hofs = side base + {0, -24, 24, -4}[pass] (9-bit).
 * - Palette blend to white on the BG and both battlers, 0 -> 12 -> 0.
 * - Fifteen AnimGreenStar parents every 7 logic frames from 33; each spawns two children at +3 and +6.
 * - HealingEffect blue stars from row 205.
 */
import { healingBlueStarsAtAge, type RecoverEffectSprite } from "./recover.ts";

export const MORNING_SUN_ROWS = 258;
/** Window age -> ROM row after A (fitted against the dense proof). */
export const MORNING_SUN_ROW_DELTA = 1;
export const MORNING_SUN_STAR_COUNT = 15;
export const MORNING_SUN_STAR_FIRST_LOGIC_FRAME = 33;
export const MORNING_SUN_STAR_PERIOD = 7;
export const MORNING_SUN_HEAL_FIRST_ROW = 205;
const LAG_ROWS = [8, 9, 166, 167] as const;
const BEAM_SIDE_BASE = { player: 502, opponent: 377 } as const;
const BEAM_PASS_HOFS = [0, -24, 24, -4] as const;

export function morningSunLogicFrame(row: number): number {
  let lag = 0;
  for (const l of LAG_ROWS) if (row >= l) lag += 1;
  return row - lag;
}

export interface MorningSunStar {
  readonly parent: boolean;
  readonly index: number;
  /** Creation order (parent, child 1, child 2 of star k): the lower OAM slot is in front within a subpriority. */
  readonly slot: number;
  readonly x: number;
  readonly y: number;
  readonly frame: number;
}

export interface MorningSunState {
  readonly beamActive: boolean;
  readonly beamEva: number;
  readonly beamHofs: number;
  readonly whiteBlend: number;
  readonly stars: readonly MorningSunStar[];
  readonly healStars: readonly RecoverEffectSprite[];
}

function beamAt(row: number, side: "player" | "opponent"): { eva: number; hofs: number } {
  if (row < 7 || row > 167) return { eva: 0, hofs: 0 };
  const l = morningSunLogicFrame(row);
  const pass = Math.floor((l - 9) / 40);
  if (pass < 0) return { eva: 0, hofs: 0 };
  const x = l - (9 + 40 * pass);
  const eva = x <= 22 ? 1 + Math.floor(x / 2) : x <= 34 ? 12 - (x - 22) : 0;
  const base = BEAM_SIDE_BASE[side] + (pass === 0 ? 0 : BEAM_PASS_HOFS[pass]!);
  return { eva, hofs: ((base % 512) + 512) % 512 };
}

export function morningSunWhiteBlend(logic: number): number {
  if (logic < 33) return 0;
  if (logic < 132) return 1 + Math.floor((logic - 33) / 9);
  if (logic < 144) return 12;
  if (logic < 188) return 11 - Math.floor((logic - 144) / 4);
  return 0;
}

function foldWord(word: number): number {
  const o = word & 0x3f;
  return o > 31 ? 32 - o : o;
}

function starRise(j: number): number {
  return -Math.floor((5 * (j + 1)) / 2);
}

export function morningSunAtRow(
  row: number,
  side: "player" | "opponent",
  origin: Readonly<{ x: number; y: number }>,
  healCenter: Readonly<{ x: number; y: number }>,
  words: readonly number[],
): MorningSunState {
  const logic = morningSunLogicFrame(row);
  const oamLogic = morningSunLogicFrame(row - 1);
  const beam = beamAt(row, side);
  const stars: MorningSunStar[] = [];
  for (let k = 0; k < MORNING_SUN_STAR_COUNT; k++) {
    const j = oamLogic - (MORNING_SUN_STAR_FIRST_LOGIC_FRAME + MORNING_SUN_STAR_PERIOD * k);
    if (j < 0) continue;
    const x = origin.x + foldWord(words[k] ?? 0);
    if (j < 30) stars.push({ parent: true, index: k, slot: 3 * k, x, y: origin.y + starRise(j), frame: Math.floor((j + 1) / 6) % 2 });
    if (j >= 3 && j - 3 < 30) stars.push({ parent: false, index: k, slot: 3 * k + 1, x, y: origin.y + starRise(j - 3), frame: 2 });
    if (j >= 6 && j - 6 < 30) stars.push({ parent: false, index: k, slot: 3 * k + 2, x, y: origin.y + starRise(j - 6), frame: 3 });
  }
  return {
    beamActive: row >= 7 && row <= 167,
    beamEva: beam.eva,
    beamHofs: beam.hofs,
    whiteBlend: morningSunWhiteBlend(logic - 1),
    stars,
    healStars: healingBlueStarsAtAge(row - 1 - MORNING_SUN_HEAL_FIRST_ROW, side, healCenter),
  };
}
