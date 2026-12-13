/**
 * mtr18: Move_POWDER_SNOW (data/battle_anim_scripts.s): a BG + battler-palette black blend 0 -> 3, fourteen gPowderSnowSnowballSpriteTemplate
 * particles (AnimMoveParticleBeyondTarget: start off-screen on the attacker's line, then a fast linear translation with a sine wiggle), and
 * IceCrystalEffectLong (eleven AnimIceEffectParticle hits, one every four rows), then the blend back 3 -> 0.
 * `age` is the dense window row (age 0 = the first row of the window).
 */
import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";

const SNOWBALL_FIRST_AGE = 10;
const SNOWBALL_PERIOD = 5;
const SNOWBALL_CALLBACK_LAG = 1;
/** The ROM's crystal start, blend close and window end follow the last snowball's death row (the target's and attacker's pic Y move it: ROM labs with other species). */
const CRYSTAL_AFTER_LAST = 1;
const BLEND_CLOSE_AFTER_LAST = 125;
const WINDOW_AFTER_LAST = 136;
/** SE_M_ICY_WIND of the first crystal, after the last snowball's death row (the script's own clock, ROM labs mvs1-powdersnow-*). */
export const POWDER_SNOW_ICY_WIND_AFTER_LAST = 8;
const CRYSTAL_PERIOD = 6;
const CRYSTAL_LIFE = 36;

interface SnowballArgs { readonly y: number; readonly amp: number; readonly freq: number }
const SNOWBALLS: readonly SnowballArgs[] = [
  { y: 0, amp: 4, freq: 4 }, { y: -10, amp: 4, freq: 4 }, { y: 10, amp: -4, freq: 3 }, { y: -20, amp: -4, freq: 5 },
  { y: 15, amp: 4, freq: 4 }, { y: -20, amp: 4, freq: 4 }, { y: 20, amp: 4, freq: 4 },
];
const CRYSTALS: readonly (readonly [number, number, boolean])[] = [
  [-10, -10, true], [10, 20, false], [-29, 0, true], [29, -20, false], [-5, 10, true], [17, -12, false],
  [-20, 0, true], [-15, 15, false], [26, -5, false], [0, 0, false], [20, 2, true],
];

export interface PowderSnowParticle {
  /** Center of the 8x8 snowball. */
  readonly x: number;
  readonly y: number;
}

export interface PowderSnowCrystal {
  readonly x: number;
  readonly y: number;
  readonly large: boolean;
  /** 1/256 reciprocal matrix entry (pa = pd). */
  readonly pa: number;
}

export interface PowderSnowState {
  readonly bgY: number;
  readonly battlerY: number;
  readonly particles: readonly PowderSnowParticle[];
  readonly crystals: readonly PowderSnowCrystal[];
}

interface SnowballTrack { readonly spawn: number; readonly points: readonly (readonly [number, number])[] }

function snowballTrack(
  index: number,
  attacker: Readonly<{ x: number; y: number }>,
  target: Readonly<{ x: number; y: number }>,
  side: 1 | -1,
): SnowballTrack {
  const args = SNOWBALLS[index % 7]!;
  const startX = attacker.x;
  const startY = attacker.y + args.y;
  const endX = target.x + 0;
  const endY = target.y + args.y;
  const steps = Math.trunc((Math.abs(endX - startX) << 4) / 56);
  const quotient = (diff: number): number => {
    const magnitude = Math.trunc(((Math.abs(diff) << 4) & 0xffff) / steps);
    return diff < 0 ? magnitude | 1 : magnitude & ~1;
  };
  const vx = quotient(endX - startX);
  const vy = quotient(endY - startY);
  // The backward run: the same walk with both direction bits flipped, until the sprite leaves the screen.
  let ax = 0, ay = 0, x2 = 0, y2 = 0;
  const flippedX = vx ^ 1, flippedY = vy ^ 1;
  for (;;) {
    ax = (ax + flippedX) & 0xffff;
    ay = (ay + flippedY) & 0xffff;
    x2 = (flippedX & 1) !== 0 ? -(ax >> 4) : ax >> 4;
    y2 = (flippedY & 1) !== 0 ? -(ay >> 4) : ay >> 4;
    if (startX + x2 > 256 || startX + x2 < -16 || startY + y2 > 160 || startY + y2 < -16) break;
  }
  const x0 = startX + x2;
  const y0 = startY + y2;
  const points: [number, number][] = [];
  let bx = 0, by = 0, remaining = steps, phase = 0;
  for (;;) {
    if (remaining !== 0) {
      bx = (bx + vx) & 0xffff;
      by = (by + vy) & 0xffff;
      remaining -= 1;
    }
    const sx = (vx & 1) !== 0 ? -(bx >> 4) : bx >> 4;
    let sy = (vy & 1) !== 0 ? -(by >> 4) : by >> 4;
    if (remaining === 0) remaining = 1;
    sy += (args.amp * GBA_SINE_TABLE_256[phase]!) >> 8;
    phase = (phase + args.freq) & 0xff;
    const x = x0 + sx, y = y0 + sy;
    points.push([x, y]);
    if (remaining === 1 && (x > 256 || x < -16 || y > 160 || y < -16)) break;
    if (points.length > 400) break;
  }
  void side;
  return { spawn: SNOWBALL_FIRST_AGE + SNOWBALL_PERIOD * index, points };
}

/** The row the last of the fourteen snowballs leaves the screen (and dies). */
export function powderSnowLastParticleAge(attacker: Readonly<{ x: number; y: number }>, target: Readonly<{ x: number; y: number }>, side: 1 | -1): number {
  let last = 0;
  for (let index = 0; index < 14; index += 1) {
    const track = snowballTrack(index, attacker, target, side);
    last = Math.max(last, track.spawn + SNOWBALL_CALLBACK_LAG + track.points.length);
  }
  return last;
}

/** The window length (rows [S, E]) of the body for these battlers. */
export function powderSnowWindowRows(attacker: Readonly<{ x: number; y: number }>, target: Readonly<{ x: number; y: number }>, side: 1 | -1): number {
  return powderSnowLastParticleAge(attacker, target, side) + WINDOW_AFTER_LAST;
}

function blendY(age: number, open: number, close: number): number {
  if (age >= close + 3) return 0;
  if (age >= close) return 1;
  if (age >= open + 3) return 3;
  if (age >= open) return 2;
  return 0;
}

function crystalPa(local: number): number {
  const scale = 211 + Math.min(local, 9) * 5;
  return Math.floor(0x10000 / scale);
}

export function powderSnowAtAge(
  age: number,
  attacker: Readonly<{ x: number; y: number }>,
  target: Readonly<{ x: number; y: number }>,
  side: 1 | -1,
): PowderSnowState {
  const particles: PowderSnowParticle[] = [];
  for (let index = 0; index < 14; index += 1) {
    const track = snowballTrack(index, attacker, target, side);
    const step = age - track.spawn - SNOWBALL_CALLBACK_LAG;
    if (step < 1 || step > track.points.length) continue;
    const [x, y] = track.points[step - 1]!;
    particles.push({ x, y });
  }
  const lastAge = powderSnowLastParticleAge(attacker, target, side);
  const crystals: PowderSnowCrystal[] = [];
  for (let index = 0; index < CRYSTALS.length; index += 1) {
    const local = age - (lastAge + CRYSTAL_AFTER_LAST + CRYSTAL_PERIOD * index);
    if (local < 0 || local > CRYSTAL_LIFE) continue;
    if (local >= 17 && ((local - 17) & 1) === 1) continue;
    const [ox, oy, large] = CRYSTALS[index]!;
    crystals.push({ x: target.x + side * ox, y: target.y + oy, large, pa: crystalPa(local) });
  }
  const close = lastAge + BLEND_CLOSE_AFTER_LAST;
  return {
    bgY: blendY(age, 1, close),
    battlerY: blendY(age, 2, close + 1),
    particles,
    crystals,
  };
}
