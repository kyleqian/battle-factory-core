/**
 * mtr18: Move_VOLT_TACKLE (data/battle_anim_scripts.s): monbg on the attacker, setalpha 12/8, BG black blend 0 -> 8,
 * gVoltTackleOrbSlideSpriteTemplate (the growing orb, then orb and attacker slide off-screen 16 px a row), five
 * AnimTask_VoltTackleBolt sweeps (two 8x16 bolts a row, 12 rows each), ShakeMon2 on the target with two electric puffs,
 * AnimTask_VoltTackleAttackerReappear (blinking in from 32 px away), ShakeMon2 on the attacker with two puffs, and the BG blend 8 -> 0.
 * `age` is the dense window row (age 0 = the first row of the window).
 */
import { shakeMon2DisplayedOffsetAtAge } from "./shakeMon2.ts";

const ORB_CREATE_AGE = 8;
const ORB_GROW_TICKS = 30;
const ORB_SLIDE_FIRST_AGE = 49;
const BOLT_FIRST_SPAWN_AFTER_ORB = 13;
const BOLT_LIFE = 12;
const BOLT_GAP = 14;
const TARGET_SHAKE_AFTER_BOLT4 = 5;
const PUFF_ROWS = 14;

function orbScaleAtAge(age: number): number {
  const local = age - (ORB_CREATE_AGE + 1);
  if (local < ORB_GROW_TICKS) return 0x10 + 8 * (local + 1);
  if (local === ORB_GROW_TICKS) return 0x100;
  const phase = (local - ORB_GROW_TICKS - 1 + 10) % 10;
  return phase < 5 ? 0x100 - 4 * (phase + 1) : 0xec + 4 * (phase - 4);
}

export interface VoltTackleBolt {
  /** Center of the 8x16 bolt sprite. */
  readonly x: number;
  readonly y: number;
}

export interface VoltTacklePuff {
  /** Center offset from the puff's anchor battler (the target for the first pair, the attacker for the second). */
  readonly dx: number;
  readonly dy: number;
  readonly frameRow: number;
  readonly onTarget: boolean;
}

export interface VoltTackleState {
  readonly bgY: number;
  readonly orb: Readonly<{ x: number; y: number; pa: number; pd: number }> | null;
  /** The attacker's x2 (a slide, or the reappear approach); `attackerHidden` while it is off-screen or blinked out. */
  readonly attackerX2: number;
  readonly attackerOnBg: boolean;
  readonly attackerHidden: boolean;
  /** The reappear task writes x2 absolutely, so the battler's idle x2 is gone from then on. */
  readonly attackerIdleXLost: boolean;
  readonly attackerShake: number;
  readonly targetShake: number;
  readonly bolts: readonly VoltTackleBolt[];
  readonly puffs: readonly VoltTacklePuff[];
}

interface PlannedBolt { readonly spawnAge: number; readonly x: number; readonly y: number }

function planBolts(
  attacker: Readonly<{ x: number; y: number }>,
  target: Readonly<{ x: number; y: number }>,
  side: 1 | -1,
  firstSpawn: number,
): { bolts: PlannedBolt[]; lastSpawn: number[] } {
  const bolts: PlannedBolt[] = [];
  const lastSpawn: number[] = [];
  let spawn = firstSpawn;
  for (let index = 0; index < 5; index += 1) {
    let from: number, to: number, y: number;
    if (index === 0) {
      from = attacker.x; to = side * 128 + 120; y = attacker.y;
    } else if (index === 4) {
      from = 120 - side * 128; to = target.x - side * 32; y = target.y;
    } else {
      if ((index & 1) !== 0) { from = 256; to = -16; } else { from = -16; to = 256; }
      if (side === 1) y = 80 - index * 10;
      else { y = index * 10 + 40; [from, to] = [to, from]; }
    }
    const step = from < to ? 1 : -1;
    let x = from;
    let row = spawn;
    let done = false;
    while (!done) {
      for (let call = 0; call < 2 && !done; call += 1) {
        bolts.push({ spawnAge: row, x, y });
        x += step * 16;
        if ((step === 1 && x >= to) || (step === -1 && x <= to)) done = true;
      }
      if (!done) row += 1;
    }
    lastSpawn.push(row);
    spawn = row + BOLT_GAP;
  }
  return { bolts, lastSpawn };
}

/** `side` is 1 for the player attacker (slides right) and -1 for the opponent. */
export function voltTackleAtAge(
  age: number,
  attacker: Readonly<{ x: number; y: number }>,
  target: Readonly<{ x: number; y: number }>,
  side: 1 | -1,
): VoltTackleState {
  // The orb slide: data[1] counts to 41 (ORB_SLIDE_FIRST_AGE), then x += 16 a row until (u16)(x + 80) > 400.
  let orbX = attacker.x;
  let orbDeathAge = ORB_SLIDE_FIRST_AGE;
  for (;;) {
    orbDeathAge += 1;
    orbX += side * 16;
    if (((orbX + 80) & 0xffff) > 400) break;
  }
  const { bolts: planned, lastSpawn } = planBolts(attacker, target, side, orbDeathAge + BOLT_FIRST_SPAWN_AFTER_ORB);
  const bolt4Spawn = lastSpawn[4]!;
  const targetShakeCreate = bolt4Spawn + TARGET_SHAKE_AFTER_BOLT4;
  const puffCreate = [targetShakeCreate, targetShakeCreate + 4];
  const reappearCreate = targetShakeCreate + 14;
  const attackerShakeCreate = reappearCreate + 51;
  const bgFallAge = attackerShakeCreate + 19;
  const bgY = age < bgFallAge ? Math.min(Math.max(age, 0), 8) : Math.max(0, 7 - (age - bgFallAge));

  let orb: VoltTackleState["orb"] = null;
  let attackerX2 = 0;
  let attackerOnBg = false;
  let attackerHidden = false;
  if (age >= ORB_CREATE_AGE + 1 && age < orbDeathAge) {
    const moves = Math.max(0, age - ORB_SLIDE_FIRST_AGE);
    const scale = orbScaleAtAge(age);
    const pa = Math.trunc(0x10000 / scale);
    orb = { x: attacker.x + side * 16 * moves, y: attacker.y, pa, pd: pa };
  }
  if (age <= orbDeathAge) {
    attackerOnBg = age >= ORB_CREATE_AGE;
    attackerX2 = side * 16 * Math.max(0, Math.min(age, orbDeathAge) - ORB_SLIDE_FIRST_AGE);
  } else if (age <= reappearCreate) {
    attackerHidden = true;
  } else {
    let x2 = -side * 32;
    let invisible = false;
    let phase = 0, counter = 0, toggles = 0;
    const ticks = age - reappearCreate - 1;
    for (let tick = 1; tick <= ticks; tick += 1) {
      if (phase === 0) {
        counter += 1;
        if (counter > 1) {
          counter = 0;
          invisible = !invisible;
          if (x2 !== 0) x2 += side * 2; else phase = 1;
        }
      } else if (phase === 1) {
        counter += 1;
        if (counter > 1) {
          counter = 0;
          invisible = !invisible;
          toggles += 1;
          if (toggles === 8) phase = 2;
        }
      } else {
        invisible = false;
        phase = 3;
      }
    }
    attackerX2 = x2;
    attackerHidden = invisible;
  }

  const boltsOut: VoltTackleBolt[] = [];
  for (const bolt of planned) {
    if (age >= bolt.spawnAge + 1 && age <= bolt.spawnAge + BOLT_LIFE) boltsOut.push({ x: bolt.x, y: bolt.y });
  }

  const puffs: VoltTacklePuff[] = [];
  const pairs: [number, number, number, boolean][] = [
    [puffCreate[0]!, 16, 16, true], [puffCreate[1]!, -16, -16, true],
  ];
  pairs.push([attackerShakeCreate, 16, 16, false], [attackerShakeCreate + 4, -16, -16, false]);
  for (const [first, dx, dy, onTarget] of pairs) {
    const local = age - first;
    if (local < 1 || local >= PUFF_ROWS) continue;
    puffs.push({ dx, dy, frameRow: 4 * Math.min(3, Math.floor(local / 3)), onTarget });
  }
  const targetShake = shakeMon2DisplayedOffsetAtAge(10, 0, 18, 1, age, targetShakeCreate).x2;
  const attackerShake = shakeMon2DisplayedOffsetAtAge(3, 0, 9, 1, age, attackerShakeCreate).x2;
  return { bgY, orb, attackerX2, attackerOnBg, attackerHidden, attackerIdleXLost: age > reappearCreate, attackerShake, targetShake, bolts: boltsOut, puffs };
}
