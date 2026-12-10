import { healingBlueStarsAtAge, type RecoverEffectSprite } from "./recover.ts";

/**
 * mtr6: Move_SLACK_OFF (data/battle_anim_scripts.s): AnimTask_SlackOffSquish (gSlackOffSquishAffineAnimCmds through
 * PrepareAffineAnimInTaskData, plus an x2 = +-1 shake every third task tick for ticks 17..39), SE_M_YAWN, then HealingEffect
 * (the shared blue stars). `age` is the dense window row (age 0 = the first window row; the task's tick k is age k).
 */
export const SLACK_OFF_IDLE_LEAD_ROWS = 5;
export const SLACK_OFF_FRAME_COUNT = 110;
export const SLACK_OFF_SQUISH_TICKS = 56;
export const SLACK_OFF_HEAL_START_AGE = 57;

const SQUISH_STEPS: readonly (readonly [number, number, number])[] = [
  [0, 16, 4],
  [-2, 0, 8],
  [0, 4, 4],
  [0, 0, 24],
  [1, -5, 16],
];

export interface SlackOffState {
  /** Attacker affine scales (a larger value is a SMALLER sprite) while the squish task is active, else null. */
  readonly squish: { readonly xScale: number; readonly yScale: number } | null;
  readonly x2: number;
  readonly healStars: readonly RecoverEffectSprite[];
}

export function slackOffSquishAtTick(tick: number): SlackOffState["squish"] {
  if (tick < 1 || tick > SLACK_OFF_SQUISH_TICKS) return null;
  let x = 0x100;
  let y = 0x100;
  let left = tick;
  for (const [dx, dy, duration] of SQUISH_STEPS) {
    const n = Math.min(left, duration);
    x += dx * n;
    y += dy * n;
    left -= n;
    if (left <= 0) break;
  }
  return { xScale: x, yScale: y };
}

export function slackOffShakeX2AtTick(tick: number): number {
  if (tick <= 16 || tick >= 40) return 0;
  const steps = Math.floor((tick - 16) / 3);
  if (steps === 0) return 0;
  return (steps & 1) === 0 ? -1 : 1;
}

export function slackOffAtAge(
  age: number,
  side: "player" | "opponent",
  healCenter: Readonly<{ x: number; y: number }>,
): SlackOffState {
  return {
    squish: slackOffSquishAtTick(age),
    x2: slackOffShakeX2AtTick(age),
    healStars: healingBlueStarsAtAge(age - SLACK_OFF_HEAL_START_AGE, side, healCenter),
  };
}
