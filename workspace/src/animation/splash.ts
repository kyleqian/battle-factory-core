import { meditateY2FromYScale } from "./meditate.ts";

/**
 * mtr10: Move_SPLASH (data/battle_anim_scripts.s): AnimTask_Splash (arg 1 = 3 hops) over gSplashEffectAffineAnimCmds.
 * Per hop: 8 ticks (affine + y2 = yOffsetFromYScale + data4, data4 += 3), 8 ticks (affine + y2 = yOffset + data4), 13 ticks
 * (y2 -= 2, data4 -= 2 until data4 == 0, one idle tick), then the affine tail (8 frame ticks + the END tick that clears y2 / the matrix).
 * `age` is the dense window row; the task's tick k is age k + SPLASH_TICK_AGE_OFFSET.
 */
export const SPLASH_IDLE_LEAD_ROWS = 2;
export const SPLASH_FRAME_COUNT = 114;
export const SPLASH_TICK_AGE_OFFSET = 0;
const HOPS = 3;
const FRAMES: readonly (readonly [number, number, number])[] = [[-6, 4, 8], [10, -10, 8], [-4, 6, 8]];

export interface SplashState {
  /** The attacker's affine scales (a larger value is a SMALLER sprite) while the task has the sprite in rot/scale mode, else null. */
  readonly affine: { readonly xScale: number; readonly yScale: number } | null;
  readonly y2: number;
}

export function splashAtAge(age: number, battlerHeight: number): SplashState {
  const tick = age + SPLASH_TICK_AGE_OFFSET;
  let hopsLeft = HOPS;
  let phase = 0;
  let counter = 0;
  let velocity = 0;
  let y2 = 0;
  let x = 0x100;
  let y = 0x100;
  let frame = 0;
  let frameTick = 0;
  let affine = true;
  const runAffine = (): boolean => {
    const cmd = FRAMES[frame];
    if (!cmd) {
      y2 = 0;
      x = 0x100;
      y = 0x100;
      affine = false;
      return false;
    }
    x += cmd[0];
    y += cmd[1];
    y2 = meditateY2FromYScale(y, battlerHeight);
    if (++frameTick >= cmd[2]) {
      frameTick = 0;
      frame += 1;
    }
    return true;
  };
  for (let t = 1; t <= tick; t += 1) {
    if (hopsLeft === 0) return { affine: null, y2: 0 };
    if (phase === 0 || phase === 1) {
      runAffine();
      if (phase === 0) velocity += 3;
      y2 += velocity;
      if (++counter > 7) {
        counter = 0;
        phase += 1;
      }
    } else if (phase === 2) {
      if (velocity !== 0) {
        y2 -= 2;
        velocity -= 2;
      } else {
        phase = 3;
      }
    } else if (!runAffine()) {
      hopsLeft -= 1;
      if (hopsLeft === 0) {
        y2 = 0;
        affine = false;
      } else {
        phase = 0;
        x = 0x100;
        y = 0x100;
        frame = 0;
        frameTick = 0;
        affine = true;
      }
    }
  }
  return { affine: affine ? { xScale: x, yScale: y } : null, y2 };
}
