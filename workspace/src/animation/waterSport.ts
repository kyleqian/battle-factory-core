import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";

/**
 * mtr19: Move_WATER_SPORT (data/battle_anim_scripts.s): AnimTask_WaterSport (battle_anim_water.c) is a small state machine that creates one
 * `gSmallWaterOrbSpriteTemplate` droplet every second task step (`CreateWaterSportDroplet`). Each droplet runs a 16-tick
 * InitAnimArcTranslation / TranslateAnimHorizontalArc (Sin(.., -32)) from the attacker's pic-offset point to the task's moving target, then
 * `AnimWaterSportDroplet` draws three Random2 words (x scatter, y scatter, arc height), re-inits a 6-tick arc and `AnimWaterSportDroplet_Step`
 * destroys it. The task's phases (0..6) are independent of the words, so the creation / draw frames are a pure function of the attacker's side.
 *
 * Frame `k` is the RAM frame relative to the first droplet's creation frame (k = 0, the live window's row 0): sprite callbacks run first, then the
 * task, so a droplet created on frame k runs its first callback on frame k + 1 (probe-verified against the ROM RAM, both orientations).
 */
export interface WaterSportOrb {
  /** Negative OAM position: the ROM keeps the previous frame's order for equal (subpriority, y) sprites, and a lower OAM index draws on top. */
  readonly order: number;
  readonly slot: number;
  readonly x: number;
  readonly y: number;
  readonly x2: number;
  readonly y2: number;
}

export interface WaterSportGeometry {
  readonly attackerSide: "player" | "opponent";
  /** The attacker's BATTLER_COORD_X_2 / Y_PIC_OFFSET point. */
  readonly attackerPoint: Readonly<{ x: number; y: number }>;
  /** The presentation-host Random2 words, three per droplet in creation order. */
  readonly words: readonly number[];
}

interface Orb {
  order: number;
  x: number;
  y: number;
  x2: number;
  y2: number;
  d: number[];
  step: boolean;
  born: number;
}

/** gSprites slots held by the healthbox / battler sprites in the live battle (the ROM's CreateSprite scans for the lowest free slot above them). */
const RESERVED_SLOTS: ReadonlySet<number> = new Set([0, 1, 2, 6, 8]);

const s16 = (v: number): number => (v << 16) >> 16;
const u16 = (v: number): number => v & 0xffff;
const sin = (index: number, amplitude: number): number => (GBA_SINE_TABLE_256[index & 0xff]! * amplitude) >> 8;

function initArcTranslation(o: Orb): void {
  o.d[1] = o.x;
  o.d[3] = o.y;
  const dx = o.d[2]! - o.d[1]!;
  const dy = o.d[4]! - o.d[3]!;
  let xDelta = Math.trunc(u16(Math.abs(dx) << 8) / o.d[0]!);
  let yDelta = Math.trunc(u16(Math.abs(dy) << 8) / o.d[0]!);
  xDelta = dx < 0 ? xDelta | 1 : xDelta & ~1;
  yDelta = dy < 0 ? yDelta | 1 : yDelta & ~1;
  o.d[1] = s16(xDelta);
  o.d[2] = s16(yDelta);
  o.d[4] = 0;
  o.d[3] = 0;
  o.d[6] = Math.trunc(0x8000 / o.d[0]!);
  o.d[7] = 0;
}

/** TranslateAnimHorizontalArc: true once the tick counter has run out. */
function translateArc(o: Orb): boolean {
  if (!o.d[0]) return true;
  const v1 = u16(o.d[1]!);
  const v2 = u16(o.d[2]!);
  const x = u16(o.d[3]! + v1);
  const y = u16(o.d[4]! + v2);
  o.x2 = v1 & 1 ? -(x >> 8) : x >> 8;
  o.y2 = v2 & 1 ? -(y >> 8) : y >> 8;
  o.d[3] = s16(x);
  o.d[4] = s16(y);
  o.d[0]!--;
  o.d[7] = s16(o.d[7]! + o.d[6]!);
  o.y2 += sin(u16(o.d[7]!) >> 8, o.d[5]!);
  return false;
}

interface TaskState {
  d: number[];
}

function createTask(side: 1 | -1, point: Readonly<{ x: number; y: number }>): TaskState {
  const d = new Array<number>(14).fill(0);
  d[3] = point.x;
  d[4] = point.y;
  d[7] = side;
  d[5] = d[3]! + d[7]! * 8;
  d[6] = d[4]! - d[7]! * 8;
  d[9] = -32;
  return { d };
}

export interface WaterSportRun {
  readonly orbs: readonly WaterSportOrb[];
  /** The frames k (RAM, relative to the first creation) of every Random2 draw, one per droplet in creation order. */
  readonly drawFrames: readonly number[];
  readonly finished: boolean;
}

/** Runs the task and droplets from frame k = -1 (the task's first step) through `lastFrame`; `words` feeds the draws (three per droplet). */
export function waterSportRun(geometry: WaterSportGeometry, lastFrame: number): WaterSportRun {
  const side = geometry.attackerSide === "player" ? 1 : -1;
  const task = createTask(side, geometry.attackerPoint);
  const t = task.d;
  const orbs: Orb[] = [];
  const drawFrames: number[] = [];
  let phase = 0;
  let oamOrder: number[] = [];
  let shown: Orb[] = [];
  let finished = false;

  let k = -1;
  const createDroplet = (): void => {
    if (++t[2]! > 1) {
      t[2] = 0;
      let slot = 0;
      while (RESERVED_SLOTS.has(slot) || orbs.some((other) => other.order === slot)) slot++;
      const o: Orb = { order: slot, x: t[3]!, y: t[4]!, x2: 0, y2: 0, d: new Array<number>(8).fill(0), step: false, born: k };
      o.d[0] = 16;
      o.d[2] = t[5]!;
      o.d[4] = t[6]!;
      o.d[5] = t[9]!;
      initArcTranslation(o);
      orbs.push(o);
      t[8]!++;
    }
  };

  const word = (index: number): number => geometry.words[index] ?? 0;
  let draws = 0;

  for (k = -1; k <= lastFrame; k++) {
    for (const o of [...orbs]) {
      if (!o.step) {
        if (translateArc(o)) {
          o.x += o.x2;
          o.y += o.y2;
          o.d[0] = 6;
          const base = 3 * draws++;
          drawFrames.push(k);
          o.d[2] = (word(base) & 0x1f) - 16 + o.x;
          o.d[4] = (word(base + 1) & 0x1f) - 16 + o.y;
          o.d[5] = ~(word(base + 2) & 7);
          initArcTranslation(o);
          o.step = true;
        }
      } else if (translateArc(o)) {
        t[10] = 1;
        t[8]!--;
        orbs.splice(orbs.indexOf(o), 1);
      }
    }
    {
      const live = orbs.filter((o) => o.born < k);
      const kept = oamOrder.filter((slot) => live.some((o) => o.order === slot));
      const fresh = live.filter((o) => !kept.includes(o.order)).map((o) => o.order).sort((a, b) => a - b);
      const byY = (slot: number): number => { const o = live.find((c) => c.order === slot)!; return o.y + o.y2; };
      oamOrder = [...kept, ...fresh].sort((a, b) => byY(b) - byY(a));
      shown = live;
    }
    switch (phase) {
      case 0:
        createDroplet();
        if (t[10] !== 0) phase++;
        break;
      case 1:
        createDroplet();
        if (++t[1]! > 16) { t[1] = 0; phase++; }
        break;
      case 2:
        createDroplet();
        t[5]! += t[7]! * 6;
        if (!(t[5]! >= -16 && t[5]! <= 256)) {
          if (++t[12]! > 2) { t[13] = 1; phase = 6; t[1] = 0; } else { t[1] = 0; phase++; }
        }
        break;
      case 3:
        createDroplet();
        t[6]! -= t[7]! * 2;
        if (++t[1]! > 7) phase++;
        break;
      case 4:
        createDroplet();
        t[5]! -= t[7]! * 6;
        if (!(t[5]! >= -16 && t[5]! <= 256)) { t[12]!++; t[1] = 0; phase++; }
        break;
      case 5:
        createDroplet();
        t[6]! -= t[7]! * 2;
        if (++t[1]! > 7) phase = 2;
        break;
      case 6:
        if (t[8] === 0) phase++;
        break;
      default:
        finished = true;
        break;
    }
    if (finished) break;
  }
  const rank = (slot: number): number => -oamOrder.indexOf(slot);
  return { orbs: shown.map(({ order, x, y, x2, y2 }) => ({ order: rank(order), slot: order, x, y, x2, y2 })), drawFrames, finished };
}

/** The droplets in the OAM the ROM builds on RAM frame `row` (after the sprite callbacks, before the task creates this frame's droplet); the live row r shows it. */
export function waterSportAtRow(row: number, geometry: WaterSportGeometry): readonly WaterSportOrb[] {
  return waterSportRun(geometry, row).orbs;
}

/** The Random2 draw frames (one 3-word draw per droplet) of the attacker's side; structure only, the words never change the task. */
export function waterSportDrawFrames(attackerSide: "player" | "opponent", attackerPoint: Readonly<{ x: number; y: number }>): readonly number[] {
  return waterSportRun({ attackerSide, attackerPoint, words: [] }, 400).drawFrames;
}
