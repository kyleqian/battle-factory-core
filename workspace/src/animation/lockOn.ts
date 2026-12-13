/**
 * mtr15: Move_LOCK_ON (data/battle_anim_scripts.s): one gLockOnTargetSpriteTemplate (32x32 reticle) and four gLockOnMoveTargetSpriteTemplate corners (16x16,
 * flipped) created on the target, each running AnimLockOnTarget's callback chain (four 8-row linear hops, a 10-row wait, then the reticle blends every battler and
 * the field toward white while the corners close in); `delay 120` then `setarg 7, 0xFFFF` releases them into the 8-toggle flicker.
 * `age` is the dense window row; the callback chain is simulated tick by tick (src/battle_anim_effects_1.c AnimLockOnTarget_Step1..6).
 */
const FIRST_TICK_AGE = 0;
const SIGNAL_TICK = 123;
const INCLINE = [[64, 64], [0, -64], [-64, 64], [32, -32]] as const;
const CORNER_OFFSETS = [[0, 0], [-0x18, -0x18], [-0x18, 0x18], [0x18, -0x18], [0x18, 0x18]] as const;
const CORNER_FLIPS = [[false, false], [false, false], [false, true], [true, false], [true, true]] as const;

type Cb = "first" | "wait" | "step1" | "start" | "follow" | "step2" | "step3" | "step4" | "step5" | "step6" | "dead";

interface Sprite {
  x: number; y: number; x2: number; y2: number;
  d: number[];
  cb: Cb; stored: Cb;
  invisible: boolean;
  affineParam: number;
}

export interface LockOnSprite {
  /** Centre of the sprite (x + x2, y + y2). */
  readonly x: number;
  readonly y: number;
  /** 0 = the 32x32 reticle, 1..4 = the 16x16 corners. */
  readonly kind: number;
  readonly hFlip: boolean;
  readonly vFlip: boolean;
}

export interface LockOnState {
  /** BlendPalettes' white coefficient on the field and both battlers (0 .. 16). */
  readonly whiteY: number;
  /** The sprite palette's colours 1/2 reloaded from 8/9 (green -> red). */
  readonly red: boolean;
  readonly sprites: readonly LockOnSprite[];
}

function truncDiv(a: number, b: number): number { return Math.trunc(a / b); }

function translate(s: Sprite): boolean {
  if (!s.d[0]) return true;
  const v1 = s.d[1]!, v2 = s.d[2]!;
  const x = (s.d[3]! + v1) & 0xffff;
  const y = (s.d[4]! + v2) & 0xffff;
  s.x2 = (v1 & 1) !== 0 ? -(x >> 8) : x >> 8;
  s.y2 = (v2 & 1) !== 0 ? -(y >> 8) : y >> 8;
  s.d[3] = x;
  s.d[4] = y;
  s.d[0]! -= 1;
  return false;
}

function initTranslation(s: Sprite): void {
  const dx = s.d[2]! - s.d[1]!;
  const dy = s.d[4]! - s.d[3]!;
  let xDelta = truncDiv((Math.abs(dx) << 8) & 0xffff, s.d[0]!);
  let yDelta = truncDiv((Math.abs(dy) << 8) & 0xffff, s.d[0]!);
  xDelta = dx < 0 ? xDelta | 1 : xDelta & ~1;
  yDelta = dy < 0 ? yDelta | 1 : yDelta & ~1;
  s.d[1] = xDelta; s.d[2] = yDelta; s.d[4] = 0; s.d[3] = 0;
}

export function lockOnAtAge(age: number, target: Readonly<{ x: number; y: number }>): LockOnState {
  const sprites: Sprite[] = [];
  const tick = age - FIRST_TICK_AGE;
  if (tick < 1) return { whiteY: 0, red: false, sprites: [] };
  for (let kind = 0; kind < 5; kind += 1) {
    sprites.push({ x: target.x, y: target.y, x2: 0, y2: 0, d: [0, 0, 0, 0, 0, 0, 0, 0], cb: "first", stored: "wait", invisible: false, affineParam: kind });
  }
  let whiteY = 0;
  let red = false;
  const first = (s: Sprite): void => {
    s.x -= 32; s.y -= 32; s.d[0] = 20; s.cb = "wait"; s.stored = "step1";
  };
  for (let t = 0; t <= tick; t += 1) {
    const signalled = t >= SIGNAL_TICK;
    for (const s of sprites) {
      switch (s.cb) {
        case "first": {
          if (s.affineParam !== 0) { s.x += CORNER_OFFSETS[s.affineParam]![0]; s.y += CORNER_OFFSETS[s.affineParam]![1]; }
          first(s);
          break;
        }
        case "wait":
          if (s.d[0]! > 0) s.d[0]! -= 1; else s.cb = s.stored;
          break;
        case "step1":
          if ((s.d[5]! & 1) === 0) {
            s.d[0] = 1; s.cb = "wait"; s.stored = "step1";
          } else {
            s.x += s.x2; s.y += s.y2; s.y2 = 0; s.x2 = 0;
            s.d[0] = 8;
            const step = s.d[5]! >> 8;
            s.d[2] = s.x + INCLINE[step]![0]; s.d[4] = s.y + INCLINE[step]![1];
            s.cb = "start"; s.stored = "step2";
            s.d[5]! += 0x100;
          }
          s.d[5]! ^= 1;
          break;
        case "start":
          s.d[1] = s.x; s.d[3] = s.y;
          initTranslation(s);
          s.cb = "follow";
          if (translate(s)) s.cb = s.stored;
          break;
        case "follow":
          if (translate(s)) s.cb = s.stored;
          break;
        case "step2":
          if ((s.d[5]! >> 8) === 4) { s.d[0] = 10; s.cb = "wait"; s.stored = "step3"; } else s.cb = "step1";
          break;
        case "step3":
          if (s.affineParam === 0) {
            s.d[0] = 3; s.d[1] = 0; s.d[2] = 0; s.cb = "wait"; s.stored = "step4";
          } else {
            const [a, b] = s.affineParam === 1 ? [-8, -8] : s.affineParam === 2 ? [-8, 8] : s.affineParam === 3 ? [8, -8] : [8, 8];
            s.x += s.x2; s.y += s.y2; s.y2 = 0; s.x2 = 0;
            s.d[0] = 6; s.d[2] = target.x + a; s.d[4] = target.y + b;
            s.cb = "start"; s.stored = "step5";
          }
          break;
        case "step4": {
          if (s.d[2] === 0) { s.d[1] = Math.min(16, s.d[1]! + 3); } else { s.d[1] = Math.max(0, s.d[1]! - 3); }
          whiteY = s.d[1]!;
          if (s.d[1] === 16) { s.d[2]! += 1; red = true; } else if (s.d[1] === 0) s.cb = "step5";
          break;
        }
        case "step5":
          if (signalled) { s.d[1] = 0; s.d[0] = 0; s.cb = "step6"; }
          break;
        case "step6":
          if (s.d[0]! % 3 === 0) { s.d[1]! += 1; s.invisible = !s.invisible; }
          s.d[0]! += 1;
          if (s.d[1] === 8) s.cb = "dead";
          break;
        case "dead": break;
      }
    }
  }
  return {
    whiteY,
    red,
    sprites: sprites.filter((s) => s.cb !== "dead" && !s.invisible).map((s) => ({
      x: s.x + s.x2, y: s.y + s.y2, kind: s.affineParam,
      hFlip: CORNER_FLIPS[s.affineParam]![0], vFlip: CORNER_FLIPS[s.affineParam]![1],
    })),
  };
}
