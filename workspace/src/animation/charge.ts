/**
 * mtr15: Move_CHARGE (data/battle_anim_scripts.s): monbg on the attacker, setalpha 12/8, simple_palette_blend (BG palettes, black, 0 -> 4 / 4 -> 0),
 * AnimTask_ElectricChargingParticles(60, 2, 12) (a 8x8 orb every 3 rows, converging on the attacker), one gGrowingChargeOrbSpriteTemplate
 * (64x64 blended OBJ pulsing through sAffineAnim_GrowingElectricOrb_0) and two gElectricPuffSpriteTemplate 32x32 bursts.
 * `age` is the dense window row (age 0 = the first row of the window).
 */
const PARTICLE_COUNT = 60;
const PARTICLE_FIRST_AGE = 15;
const PARTICLE_PERIOD = 3;
const ORB_FIRST_AGE = 77;
const ORB_GROW_ROWS = 60;
const ORB_LOOPS = 10;
const ORB_LAST_AGE = 249;
const PUFF_FIRST_AGE = 250;
const PUFF_SECOND_AGE = 254;
const PUFF_ROWS = 14;
const BG_RISE_AGE = 1;
const BG_PEAK_AGE = 5;
const BG_FALL_AGE = 276;
const BG_END_AGE = 282;

const OFFSETS = [
  [58, -60], [-56, -36], [8, -56], [-16, 56],
  [58, -10], [-58, 10], [48, -18], [-8, 56],
  [16, -56], [-58, -42], [58, 30], [-48, 40],
  [12, -48], [48, -12], [-56, 18], [48, 48],
] as const;

function truncDiv(numerator: number, denominator: number): number { return Math.trunc(numerator / denominator); }
function signedFixedDelta(start: number, end: number, duration: number): number {
  const magnitude = truncDiv(Math.abs(end - start) << 8, duration) & ~1;
  return magnitude | (end < start ? 1 : 0);
}
function offsetFromFixed(value: number, accumulated: number): number { return (value & 1) !== 0 ? -(accumulated >> 8) : accumulated >> 8; }

export interface ChargeParticle {
  /** Top-left corner of the 8x8 sprite. */
  readonly x: number;
  readonly y: number;
  readonly tile: number;
  readonly index: number;
}

export interface ChargeOrb {
  readonly pa: number;
  readonly pd: number;
  readonly eva: number;
  readonly evb: number;
}

export interface ChargePuff {
  /** Top-left corner of the 32x32 sprite. */
  readonly dx: number;
  readonly dy: number;
  /** Row of the 4x4-tile frame in the electricity sheet. */
  readonly frameRow: number;
}

export interface ChargeState {
  readonly bgY: number;
  readonly particles: readonly ChargeParticle[];
  readonly orb: ChargeOrb | null;
  readonly puffs: readonly ChargePuff[];
}

export function chargeBgYAtAge(age: number): number {
  if (age < BG_RISE_AGE) return 0;
  if (age < BG_PEAK_AGE) return 2;
  if (age < BG_FALL_AGE) return 4;
  if (age < BG_END_AGE) return 2;
  return 0;
}

function particleDuration(index: number): number { return 40 - 5 * Math.floor(index / 12); }

function orbScaleAtAge(age: number): number {
  const local = age - ORB_FIRST_AGE;
  if (local < ORB_GROW_ROWS) return 0x10 + 4 * (local + 1);
  if (local >= ORB_GROW_ROWS + 1 + (ORB_LOOPS + 1) * 10) return 0x100;
  const phase = (local - ORB_GROW_ROWS - 1 + 10) % 10;
  return phase < 5 ? 0x100 - 4 * (phase + 1) : 0xec + 4 * (phase - 4);
}

export function chargeAtAge(age: number, center: Readonly<{ x: number; y: number }>): ChargeState {
  const particles: ChargeParticle[] = [];
  for (let index = 0; index < PARTICLE_COUNT; index += 1) {
    const local = age - (PARTICLE_FIRST_AGE + PARTICLE_PERIOD * index);
    const duration = particleDuration(index);
    if (local < 1 || local > duration + 7) continue;
    const [ox, oy] = OFFSETS[index % 16]!;
    const startX = center.x + ox, startY = center.y + oy;
    const steps = Math.max(0, local - 7);
    const dx = signedFixedDelta(startX, center.x, duration);
    const dy = signedFixedDelta(startY, center.y, duration);
    const tile = local < 7 ? Math.max(0, 3 - (local - 1)) : Math.min(3, Math.floor((local - 7) / 5));
    particles.push({ x: startX + offsetFromFixed(dx, dx * steps) - 4, y: startY + offsetFromFixed(dy, dy * steps) - 4, tile, index });
  }
  let orb: ChargeOrb | null = null;
  if (age >= ORB_FIRST_AGE && age <= ORB_LAST_AGE) {
    const scale = orbScaleAtAge(age);
    const pa = Math.trunc(0x10000 / scale);
    orb = { pa, pd: pa, eva: 12, evb: 8 };
  }
  const puffs: ChargePuff[] = [];
  for (const [first, ox, oy] of [[PUFF_FIRST_AGE, 16, 16], [PUFF_SECOND_AGE, -16, -16]] as const) {
    const local = age - first;
    if (local < 1 || local >= PUFF_ROWS) continue;
    puffs.push({ dx: ox - 16, dy: oy - 16, frameRow: 4 * Math.min(3, Math.floor(local / 3)) });
  }
  return { bgY: chargeBgYAtAge(age), particles, orb, puffs };
}
