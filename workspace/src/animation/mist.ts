import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";

/**
 * mtr11: Move_MIST (data/battle_anim_scripts.s): monbg on the attacker, setalpha 12, 8, seven gMistCloudSpriteTemplate clouds (one per 9 rows: delay 7 + the call / return, every one
 * InitSwirlingFogAnim -> AnimSwirlingFogAnim of src/battle_anim_ice.c: a 240-tick linear drift 48 down from the attacker with a sine swirl whose
 * priority flips behind / in front of the attacker's BG layer), then a blend_color_cycle of the attacker's palettes toward white. `r` is the dense window row.
 */
export const MIST_FRAME_COUNT = 320;
export const MIST_IDLE_LEAD_ROWS = 7;
const CLOUD_COUNT = 7;
export const MIST_FIRST_SPAWN_ROW = 0;
export const MIST_SPAWN_SPACING = 9;
const CLOUD_DURATION = 240;
const CLOUD_DY = 48;
const CLOUD_Y = -24;

export interface MistCloud {
  readonly x: number;
  readonly y: number;
  /** 0 or 1: sAnim_Cloud's two 8-tick frames. */
  readonly frame: 0 | 1;
  /** OAM priority (BG priority space). */
  readonly priority: number;
}
export interface MistState {
  readonly clouds: readonly MistCloud[];
  /** BlendPalettes coefficient (0..16) toward white on the attacker's palette. */
  readonly tint: number;
}
export interface MistInputs {
  readonly attackerSide: "player" | "opponent";
  /** GetBattlerSpriteCoord(attacker, X) / (attacker, Y): the battle position. Mist targets its user, so InitSwirlingFogAnim's `y += 8` applies on the player side. */
  readonly attacker: { readonly x: number; readonly y: number };
  readonly attackerBgPriority: number;
}

interface Sprite {
  x: number; y: number; x2: number; y2: number; priority: number; data: number[];
}

const sine = (i: number): number => GBA_SINE_TABLE_256[((i % 256) + 256) % 256]!;
const u16 = (v: number): number => v & 0xffff;

function initLinear(s: Sprite): void {
  const dx = s.data[2]! - s.data[1]!;
  const dy = s.data[4]! - s.data[3]!;
  let xDelta = u16(Math.abs(dx) << 8);
  let yDelta = u16(Math.abs(dy) << 8);
  xDelta = Math.trunc(xDelta / s.data[0]!);
  yDelta = Math.trunc(yDelta / s.data[0]!);
  xDelta = dx < 0 ? xDelta | 1 : xDelta & ~1;
  yDelta = dy < 0 ? yDelta | 1 : yDelta & ~1;
  s.data[1] = xDelta;
  s.data[2] = yDelta;
  s.data[4] = 0;
  s.data[3] = 0;
}

function translateLinear(s: Sprite): boolean {
  if (!s.data[0]) return true;
  const v1 = s.data[1]!;
  const v2 = s.data[2]!;
  const x = u16(s.data[3]! + v1);
  const y = u16(s.data[4]! + v2);
  s.x2 = v1 & 1 ? -(x >> 8) : x >> 8;
  s.y2 = v2 & 1 ? -(y >> 8) : y >> 8;
  s.data[3] = x;
  s.data[4] = y;
  s.data[0]! -= 1;
  return false;
}

function stepCloud(s: Sprite, bgPriority: number): boolean {
  if (translateLinear(s)) return true;
  s.x2 += (s.data[6]! * sine(s.data[5]!)) >> 8;
  s.y2 += (-6 * sine(s.data[5]! + 64)) >> 8;
  s.priority = ((s.data[5]! - 64) & 0xffff) <= 0x7f ? bgPriority : bgPriority + 1;
  s.data[5] = (s.data[5]! + 3) & 0xff;
  return false;
}

function createCloud(input: MistInputs): Sprite {
  const s: Sprite = {
    x: input.attacker.x,
    y: input.attacker.y + CLOUD_Y + (input.attackerSide === "player" ? 8 : 0),
    x2: 0, y2: 0, priority: 2, data: [0, 0, 0, 0, 0, 0, 0, 0],
  };
  s.data[0] = CLOUD_DURATION;
  s.data[1] = s.x;
  s.data[2] = s.x;
  s.data[3] = s.y;
  s.data[4] = s.y + CLOUD_DY;
  s.data[6] = 0x20;
  initLinear(s);
  s.data[5] = 64;
  stepCloud(s, input.attackerBgPriority);
  return s;
}

/**
 * The BlendPalettes coefficient of the attacker-side cycle (blendProbe on the dense window: +2 every 10 rows from row 114 to 14, held 16 rows, -2 every 10
 * rows back to 0 at row 250 of the script clock; the coefficient written at probe frame g shows on frame g + 1).
 */
export function mistTintAtRow(r: number): number {
  const t = r + MIST_IDLE_LEAD_ROWS - 1;
  if (t < 114) return 0;
  if (t < 174) return 2 * (Math.floor((t - 114) / 10) + 1);
  if (t < 190) return 14;
  if (t < 250) return 14 - 2 * (Math.floor((t - 190) / 10) + 1);
  return 0;
}

export function mistAtRow(r: number, input: MistInputs): MistState {
  const clouds: MistCloud[] = [];
  for (let k = 0; k < CLOUD_COUNT; k += 1) {
    const age = r - (MIST_FIRST_SPAWN_ROW + k * MIST_SPAWN_SPACING);
    if (age < 0) continue;
    const s = createCloud(input);
    let alive = true;
    for (let t = 0; t < age && alive; t += 1) {
      if (stepCloud(s, input.attackerBgPriority)) alive = false;
    }
    if (!alive || age === 0) continue;
    clouds.push({ x: s.x + s.x2, y: s.y + s.y2, frame: Math.floor(age / 8) % 2 === 0 ? 0 : 1, priority: s.priority });
  }
  return { clouds, tint: mistTintAtRow(r) };
}
