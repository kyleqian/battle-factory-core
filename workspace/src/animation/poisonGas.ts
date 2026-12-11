import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";

/**
 * mtr9: Move_POISON_GAS (data/battle_anim_scripts.s): monbg on the target, six gPoisonGasCloudSpriteTemplate clouds (one per 6 rows), then a
 * 6-delay blend_color_cycle of the target's palette toward RGB(26, 0, 26). Each cloud follows InitPoisonGasCloudAnim / MovePoisonGasCloud
 * (src/battle_anim_ice.c): 64 ticks of AnimTranslateLinear from the attacker to the target with a sine x wobble, 80 ticks drifting down in front of /
 * behind the target, then a linear run off the screen. `r` is the dense window row (row 0 = the idle lead's last row); script tick = r + lead.
 */
export const POISON_GAS_FRAME_COUNT = 245;
export const POISON_GAS_IDLE_LEAD_ROWS = 14;
const CLOUD_COUNT = 6;
export const POISON_GAS_FIRST_SPAWN_ROW = 0;
export const POISON_GAS_SPAWN_SPACING = 6;
const CLOUD_ARGS = { duration: 64, dx: 0, dy: 0, tx: -32, ty: -6 };

export interface PoisonGasCloud {
  readonly x: number;
  readonly y: number;
  /** 0 or 1: sAnim_Cloud's two 8-tick frames. */
  readonly frame: 0 | 1;
  /** OAM priority (BG priority space). */
  readonly priority: number;
}
export interface PoisonGasState {
  readonly clouds: readonly PoisonGasCloud[];
  /** BlendPalettes coefficient (0..16) on the target's palette. */
  readonly tint: number;
}

export interface PoisonGasInputs {
  readonly attackerSide: "player" | "opponent";
  /** GetBattlerSpriteCoord(attacker, X_2) / (attacker, Y_PIC_OFFSET). */
  readonly attacker: { readonly x: number; readonly y: number };
  /** GetBattlerSpriteCoord(target, X) / (target, Y): the battle position. */
  readonly target: { readonly x: number; readonly y: number };
  readonly targetBgPriority: number;
}

interface Sprite {
  x: number; y: number; x2: number; y2: number; priority: number; data: number[];
}

const sin = (i: number): number => GBA_SINE_TABLE_256[((i % 256) + 256) % 256]!;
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

function createCloud(input: PoisonGasInputs): Sprite {
  const toPlayer = input.attackerSide === "opponent";
  const s: Sprite = { x: input.attacker.x, y: input.attacker.y, x2: 0, y2: 0, priority: 2, data: [0, 0, 0, 0, 0, 0, 0, 0] };
  s.data[0] = CLOUD_ARGS.duration;
  if (toPlayer) s.data[6] = 1;
  s.data[1] = s.x + (toPlayer ? -CLOUD_ARGS.dx : CLOUD_ARGS.dx);
  s.data[2] = input.target.x + (toPlayer ? -CLOUD_ARGS.tx : CLOUD_ARGS.tx);
  s.data[3] = s.y + CLOUD_ARGS.dy;
  s.data[4] = input.target.y + CLOUD_ARGS.ty;
  s.data[7] = input.targetBgPriority << 8;
  initLinear(s);
  return s;
}

function stepCloud(s: Sprite, input: PoisonGasInputs): boolean {
  const toPlayer = input.attackerSide === "opponent";
  switch (s.data[7]! & 0xff) {
    case 0: {
      translateLinear(s);
      s.x2 += sin(s.data[5]!) >> 4;
      s.data[5] = (s.data[5]! + (s.data[6] ? -8 : 8)) & 0xff;
      if (s.data[0]! <= 0) {
        s.data[0] = 80;
        s.x = input.target.x;
        s.data[1] = s.x;
        s.data[2] = s.x;
        s.y += s.y2;
        s.data[3] = s.y;
        s.data[4] = s.y + 29;
        s.data[7]! += 1;
        s.data[5] = toPlayer ? 80 : 204;
        s.y2 = 0;
        s.x2 = sin(s.data[5]) >> 3;
        s.data[5] = (s.data[5] + 2) & 0xff;
        initLinear(s);
      }
      return false;
    }
    case 1: {
      translateLinear(s);
      s.x2 += sin(s.data[5]!) >> 3;
      s.y2 += (sin(s.data[5]! + 0x40) * -3) >> 8;
      const var0 = (s.data[5]! - 0x40) & 0xffff;
      s.priority = var0 <= 0x7f ? s.data[7]! >> 8 : (s.data[7]! >> 8) + 1;
      s.data[5] = (s.data[5]! + 4) & 0xff;
      if (s.data[0]! <= 0) {
        s.data[0] = 0x300;
        s.x += s.x2;
        s.data[1] = s.x;
        s.y += s.y2;
        s.data[3] = s.y;
        s.data[4] = s.y + 4;
        s.data[2] = toPlayer ? -16 : 256;
        s.data[7]! += 1;
        s.x2 = 0;
        s.y2 = 0;
        const v1 = Math.abs(s.data[2]! - s.data[1]!) << 8;
        s.data[0] = Math.trunc(v1 / s.data[0]!);
        initLinear(s);
      }
      return false;
    }
    default:
      return translateLinear(s);
  }
}

/** The BlendPalettes coefficient of the six-row-delay cycle (rows of the dense window; probed 2 per 8 rows up and down, hold 14 at 12). */
export function poisonGasTintAtRow(r: number): number {
  const UP_FIRST = 81;
  if (r < UP_FIRST) return 0;
  if (r < 121) return 2 + 2 * Math.floor((r - UP_FIRST) / 8);
  if (r < 135) return 12;
  if (r < 175) return 10 - 2 * Math.floor((r - 135) / 8);
  return 0;
}

export function poisonGasAtRow(r: number, input: PoisonGasInputs): PoisonGasState {
  const clouds: PoisonGasCloud[] = [];
  for (let k = 0; k < CLOUD_COUNT; k += 1) {
    const age = r - (POISON_GAS_FIRST_SPAWN_ROW + k * POISON_GAS_SPAWN_SPACING);
    if (age < 0) continue;
    const s = createCloud(input);
    let alive = true;
    for (let t = 0; t < age && alive; t += 1) {
      if (stepCloud(s, input)) alive = false;
    }
    if (!alive || age === 0) continue;
    clouds.push({ x: s.x + s.x2, y: s.y + s.y2, frame: Math.floor(age / 8) % 2 === 0 ? 0 : 1, priority: s.priority });
  }
  return { clouds, tint: poisonGasTintAtRow(r) };
}
