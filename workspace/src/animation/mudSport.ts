/**
 * `Move_MUD_SPORT` (battle_anim_scripts.s): `AnimTask_Splash` (six hops of the attacker: gSplashEffectAffineAnimCmds plus a y2 lift,
 * `SetBattlerSpriteYOffsetFromYScale` compensation) while `gMudsportMudSpriteTemplate` (AnimMudSportDirt) throws three rising pairs
 * from the attacker and then ten falling clods at absolute screen positions. No alpha, no monbg.
 * Ages are rows of the accepted window (the Splash task's first call is age 1).
 */
export const MUD_SPORT_ROWS = 232;

export type MudSportSide = "player" | "opponent";

export interface MudSportClod {
  readonly kind: "rising" | "falling";
  readonly index: number;
  readonly x: number;
  readonly y: number;
  readonly y2: number;
}

export interface MudSportState {
  readonly attackerScale: Readonly<{ x: number; y: number }>;
  readonly attackerY2: number;
  readonly clods: readonly MudSportClod[];
}

const HOPS = 6;
const HOP_CALLS = 38;
/** [arg1, arg2] of the six rising createsprites (script order). */
const RISING_ARGS = [[-4, -16], [4, -12], [-3, -12], [5, -14], [-5, -18], [3, -14]] as const;
const RISING_SPAWN_AGES = [27, 27, 61, 61, 95, 95] as const;
/** [arg1, arg2] of the ten falling createsprites; one every four rows from age 113. */
const FALLING_ARGS = [
  [220, 60], [60, 100], [140, 55], [180, 50], [20, 90], [90, 90], [160, 60], [30, 90], [120, 60], [200, 40],
] as const;
const FALLING_FIRST_SPAWN_AGE = 113;
const FALLING_SPAWN_STEP = 4;
const BLINK_CALLS = 10;

function compensation(battlerHeight: number, yScale: number): number {
  const full = battlerHeight << 8;
  const scaled = Math.min(Math.trunc(full / yScale), 128);
  return Math.trunc((battlerHeight - scaled) / 2);
}

/** The attacker's matrix scale and y2 after `calls` AnimTask_Splash_Step calls. */
export function mudSportSplashAtCalls(
  calls: number,
  battlerHeight: number,
): Readonly<{ scale: { x: number; y: number }; y2: number }> {
  if (calls <= 0 || calls > HOPS * HOP_CALLS) return { scale: { x: 256, y: 256 }, y2: 0 };
  const c = ((calls - 1) % HOP_CALLS) + 1;
  if (c === HOP_CALLS) return { scale: { x: 256, y: 256 }, y2: 0 };
  if (c <= 8) {
    const scale = { x: 256 - 6 * c, y: 256 + 4 * c };
    return { scale, y2: compensation(battlerHeight, scale.y) + 3 * c };
  }
  if (c <= 16) {
    const k = c - 8;
    const scale = { x: 208 + 10 * k, y: 288 - 10 * k };
    return { scale, y2: compensation(battlerHeight, scale.y) + 24 };
  }
  const lifted = compensation(battlerHeight, 208);
  if (c <= 29) {
    const lift = c <= 28 ? 24 - 2 * (c - 16) : 0;
    return { scale: { x: 288, y: 208 }, y2: lifted + lift };
  }
  const k = c - 29;
  const scale = { x: 288 - 4 * k, y: 208 + 6 * k };
  return { scale, y2: compensation(battlerHeight, scale.y) };
}

function risingAtAge(age: number, index: number, attackerPictureOffset: Readonly<{ x: number; y: number }>): MudSportClod | null {
  const local = age - RISING_SPAWN_AGES[index]!;
  if (local < 0) return null;
  const [argX, argY] = RISING_ARGS[index]!;
  const calls = local + 1;
  const y = attackerPictureOffset.y + argY - 4 * calls;
  if (y < -4) return null;
  const direction = argX > 0 ? 1 : -1;
  return { kind: "rising", index, x: attackerPictureOffset.x + argX + direction * Math.floor(calls / 2), y, y2: 0 };
}

function fallingAtAge(age: number, index: number): MudSportClod | null {
  const local = age - (FALLING_FIRST_SPAWN_AGE + index * FALLING_SPAWN_STEP);
  if (local < 0) return null;
  const [x, y] = FALLING_ARGS[index]!;
  const calls = local + 1;
  const landingCalls = Math.ceil(y / 4);
  if (calls < landingCalls) return { kind: "falling", index, x, y, y2: -y + 4 * calls };
  const blinks = calls - landingCalls;
  if (blinks >= BLINK_CALLS) return null;
  return blinks % 2 === 0 ? { kind: "falling", index, x, y, y2: 0 } : null;
}

/** The complete source-relative `Move_MUD_SPORT` body at one software-state age. */
export function mudSportAtAge(
  age: number,
  attackerPictureOffset: Readonly<{ x: number; y: number }>,
  battlerHeight: number,
): MudSportState {
  const splash = mudSportSplashAtCalls(age, battlerHeight);
  const clods: MudSportClod[] = [];
  RISING_ARGS.forEach((_, index) => {
    const clod = risingAtAge(age, index, attackerPictureOffset);
    if (clod) clods.push(clod);
  });
  FALLING_ARGS.forEach((_, index) => {
    const clod = fallingAtAge(age, index);
    if (clod) clods.push(clod);
  });
  return { attackerScale: splash.scale, attackerY2: splash.y2, clods };
}
