import { normalPaletteFadeY } from "./normalPaletteFade.ts";
import { shakeMonInPlaceOffsetAtTick } from "./shakeMonInPlace.ts";
import { explosionSpriteAtAge, SELF_DESTRUCT_EXPLOSION_OFFSETS, type SelfDestructExplosion, type SelfDestructSide } from "./selfDestruct.ts";

/**
 * dd1: General_DoomDesireHit (data/battle_anim_scripts.s): a white BG blend (delay 3, 0 -> 16), AnimTask_DoomDesireLightBeam (BG1 light-beam
 * mask in alpha 3 / x, scrolled across the target in four steps), ShakeMonInPlace(target, 10, 0, 20, 1) and five gExplosionSpriteTemplate
 * explosions on the target every 8 rows, then the white blend back (16 -> 0). Ages are command ages; the constants are fitted against the
 * ROM (docs/aud251-s11-scoreboard-refresh.md "dd1").
 */
export const DOOM_DESIRE_HIT_FADE_UP_AGE = 8;
export const DOOM_DESIRE_HIT_BEAM_AGE = 69;
export const DOOM_DESIRE_HIT_SHAKE_AGE = 130;
export const DOOM_DESIRE_HIT_FADE_DOWN_AGE = 188;

const BEAM_COORDS = [0x78, 0x50, 0x28, 0x00] as const;
const EXPLOSION_COUNT = 5;

export interface DoomDesireHitState {
  /** REG_BLDY-style white blend of the BG palettes (0 .. 16). */
  readonly bgWhiteY: number;
  readonly beam: Readonly<{ active: boolean; evb: number; hofs: number }>;
  /** ShakeMonInPlace's x2 on the target. */
  readonly targetX2: number;
  readonly explosions: readonly SelfDestructExplosion[];
}

function beamAtAge(age: number, targetSide: SelfDestructSide): DoomDesireHitState["beam"] {
  const t = age - DOOM_DESIRE_HIT_BEAM_AGE;
  if (t < 0) return { active: false, evb: 13, hofs: 0 };
  const base = targetSide === "opponent" ? -135 : -10;
  let state = 0, step = 0, wait = 0, evb = 13, alpha = 0, hofs = base;
  for (let f = 0; f <= t; f += 1) {
    if (state === 5) return { active: false, evb: 13, hofs: 0 };
    if (f === 0) { state = 1; continue; }
    if (state === 1) {
      const coord = step < 4 ? BEAM_COORDS[step]! : 0;
      hofs = targetSide === "opponent" ? base + coord : base - coord;
      wait = 0;
      step += 1;
      state = step === 5 ? 5 : 2;
    } else if (state === 2) {
      alpha -= 1;
      if (alpha <= 4) alpha = 5;
      evb = alpha;
      if (alpha === 5) state = 3;
    } else if (state === 3) {
      wait += 1;
      if (wait > (step === 4 ? 50 : 0)) state = 4;
    } else if (state === 4) {
      alpha = Math.min(13, alpha + 1);
      evb = alpha;
      if (alpha === 13) state = 1;
    }
  }
  return { active: true, evb, hofs };
}

export function doomDesireHitAtAge(age: number, userSide: SelfDestructSide, targetCenter: Readonly<{ x: number; y: number }>): DoomDesireHitState {
  const targetSide: SelfDestructSide = userSide === "player" ? "opponent" : "player";
  const bgWhiteY = age < DOOM_DESIRE_HIT_FADE_UP_AGE
    ? 0
    : age < DOOM_DESIRE_HIT_FADE_DOWN_AGE
      ? normalPaletteFadeY(age - DOOM_DESIRE_HIT_FADE_UP_AGE, 3, 0, 16, "bg")
      : normalPaletteFadeY(age - DOOM_DESIRE_HIT_FADE_DOWN_AGE, 3, 16, 0, "bg");
  const explosions: SelfDestructExplosion[] = [];
  for (let i = 0; i < EXPLOSION_COUNT; i += 1) {
    const sprite = explosionSpriteAtAge(age - DOOM_DESIRE_HIT_SHAKE_AGE, i, userSide, targetCenter, 8, SELF_DESTRUCT_EXPLOSION_OFFSETS);
    if (sprite !== null) explosions.push(sprite);
  }
  return {
    bgWhiteY,
    beam: beamAtAge(age, targetSide),
    targetX2: shakeMonInPlaceOffsetAtTick(10, 0, 20, 1, age - DOOM_DESIRE_HIT_SHAKE_AGE).x2,
    explosions,
  };
}
