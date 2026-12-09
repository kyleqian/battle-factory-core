/**
 * mtr6: Move_SHARPEN (data/battle_anim_scripts.s): createsprite gSharpenSphereSpriteTemplate, ANIM_ATTACKER, 2 -- one 32x32 sphere-to-cube sprite on the
 * attacker that blinks (AnimSharpenSphere_Step: the toggle interval is 2, 2, 3, 3, 4, 4 ... ticks) while its 14-cell animation runs, destroyed on the first
 * invisible tick once the interval exceeds 16.
 * `age` is the command age (display row = script frame + 1; the window row is age - idle lead).
 */
export const SHARPEN_FRAME_COUNT = 288;
/** Idle rows before the dense window (A -> S = 4): window row 0 is command age 4. */
export const SHARPEN_IDLE_LEAD_ROWS = 4;
const SPRITE_START = 3;
const ANIM_CELLS: readonly (readonly [number, number])[] = [
  [0, 18], [0, 6], [1, 18], [0, 6], [1, 6], [2, 18], [1, 6], [2, 6], [3, 18], [2, 6], [3, 6], [4, 18], [3, 6], [4, 54],
];

export interface SharpenState {
  readonly cell: 0 | 1 | 2 | 3 | 4 | null;
}

export function sharpenAtAge(age: number): SharpenState {
  const tick = age - 1 - SPRITE_START;
  if (tick < 1) return { cell: null };
  let invisible = false;
  let interval = 2;
  let sinceToggle = 0;
  let toggles = 0;
  for (let step = 1; step <= tick; step += 1) {
    sinceToggle += 1;
    if (sinceToggle >= interval) {
      invisible = !invisible;
      sinceToggle = 0;
      toggles += 1;
      if (toggles % 2 === 0) interval += 1;
      if (interval > 16 && invisible && step >= 192) return { cell: null };
    }
  }
  if (invisible) return { cell: null };
  let left = tick;
  for (const [cell, duration] of ANIM_CELLS) {
    if (left < duration) return { cell: cell as 0 | 1 | 2 | 3 | 4 };
    left -= duration;
  }
  return { cell: 4 };
}
