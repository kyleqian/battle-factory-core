/**
 * mtr11: Move_CONVERSION (data/battle_anim_scripts.s): monbg on the attacker, setalpha 16, 0, sixteen gConversionSpriteTemplate ObjBlend 8x8 tiles (affine 0x200: 16x16)
 * in a 4x4 grid around the attacker's battle position, one per 3 rows, each playing sAnim tiles 3, 2, 1, 0 (5 ticks each) and then holding tile 0; a one-blend palette
 * flash toward RGB(31, 31, 13); AnimTask_ConversionAlphaBlend then steps BLDALPHA 16/0 -> 0/16 every 4 ticks and the tiles are destroyed. `r` is the dense window row.
 */
export const CONVERSION_FRAME_COUNT = 178;
export const CONVERSION_IDLE_LEAD_ROWS = 9;
const GRID = [-24, -8, 8, 24] as const;
export const CONVERSION_FIRST_SPAWN_ROW = 0;
export const CONVERSION_SPAWN_SPACING = 5;
const FLASH_FIRST_TICK = 106;
const FLASH_LAST_TICK = 111;
const RAMP_FIRST_TICK = 116;

export interface ConversionSprite {
  readonly x: number;
  readonly y: number;
  /** Tile index of the 4-tile sheet (the anim frame). */
  readonly tile: number;
}
export interface ConversionState {
  readonly sprites: readonly ConversionSprite[];
  /** BLDALPHA first target (EVA); EVB = 16 - EVA. */
  readonly eva: number;
  /** obj palette blend coefficient (0..16) toward RGB(31, 31, 13). */
  readonly flash: number;
}
export interface ConversionInputs {
  readonly attacker: { readonly x: number; readonly y: number };
}

export function conversionAtRow(r: number, input: ConversionInputs): ConversionState {
  const t = r + CONVERSION_IDLE_LEAD_ROWS - 1;
  const step = t < RAMP_FIRST_TICK ? 0 : Math.min(16, Math.floor((t - RAMP_FIRST_TICK) / 4) + 1);
  const eva = 16 - step;
  const flash = t >= FLASH_FIRST_TICK && t <= FLASH_LAST_TICK ? 12 : 0;
  const sprites: ConversionSprite[] = [];
  if (eva > 0) {
    for (let k = 0; k < 16; k += 1) {
      const age = r - (CONVERSION_FIRST_SPAWN_ROW + k * CONVERSION_SPAWN_SPACING);
      if (age < 1) continue;
      sprites.push({
        x: input.attacker.x + GRID[k % 4]!,
        y: input.attacker.y + GRID[Math.floor(k / 4)]!,
        tile: age < 5 ? 3 : age < 10 ? 2 : age < 15 ? 1 : 0,
      });
    }
  }
  return { sprites, eva, flash };
}
