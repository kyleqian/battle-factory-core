// shn1: Task_ShinyStars (battle_anim_throw.c:2267) as a pure timeline. Two tasks (SHINY_STAR_ENCIRCLE, SHINY_STAR_DIAGONAL) each create one star
// every 4 frames, five per task (a big 16x16 gWishStarSpriteTemplate star, three medium and one small 8x8 gMiniTwinklingStarSpriteTemplate
// star); the diagonal task's first creation is the SE_SHINY frame, so `age` counts frames from that creation (age 0 = SE_SHINY).
// A star created at age 4i first runs its callback at age 4i + 1 and is drawn after each callback that leaves it alive and visible.
import { GBA_SINE_TABLE_256 } from "./battleMenu.ts";

export type ShinyStarSize = "big" | "medium" | "small";
export type ShinyStar = Readonly<{ size: ShinyStarSize; move: "encircle" | "diagonal"; x: number; y: number }>;

export const SHINY_STAR_COUNT = 5;
export const SHINY_STAR_SPAWN_PERIOD = 4;
/** Last age at which any star is still drawn (the last encircling star's 21st callback). */
export const SHINY_STARS_LAST_AGE = SHINY_STAR_SPAWN_PERIOD * (SHINY_STAR_COUNT - 1) + 21;
/** GetBattlerSpriteCoord(BATTLER_COORD_X / BATTLER_COORD_Y): the stars' creation point (sprite centre). */
export const SHINY_STAR_ANCHOR = Object.freeze({ player: Object.freeze({ x: 72, y: 80 }), opponent: Object.freeze({ x: 176, y: 40 }) });

const sin = (index: number, amplitude: number) => (amplitude * GBA_SINE_TABLE_256[index & 0xff]!) >> 8;
const cos = (index: number, amplitude: number) => (amplitude * GBA_SINE_TABLE_256[(index + 64) & 0xff]!) >> 8;

function starSize(index: number): ShinyStarSize {
  return index === 0 ? "big" : index < 4 ? "medium" : "small";
}

/** The stars on screen `age` frames after the SE_SHINY frame, in creation order (encircle then diagonal per index); [] outside the animation. */
export function shinyStarsAt(age: number, anchor: Readonly<{ x: number; y: number }>): readonly ShinyStar[] {
  const stars: ShinyStar[] = [];
  for (let i = 0; i < SHINY_STAR_COUNT; i += 1) {
    const n = age - SHINY_STAR_SPAWN_PERIOD * i; // callbacks run so far
    // SpriteCB_ShinyStars_Encircle: x2 = Sin(phase, 24), y2 = Cos(phase, 24), phase += 12; destroyed once phase > 255 (callback 22).
    if (n >= 1 && n <= 21) {
      const phase = 12 * (n - 1);
      stars.push(Object.freeze({ size: starSize(i), move: "encircle", x: anchor.x + sin(phase, 24), y: anchor.y + cos(phase, 24) }));
    }
    // SpriteCB_ShinyStars_Diagonal: created at (-32, +32) invisible; callbacks 1-4 only wait, then x2 += 5 / y2 -= 5, destroyed at x2 > 32 (callback 17).
    if (n >= 5 && n <= 16) {
      const step = n - 4;
      stars.push(Object.freeze({ size: starSize(i), move: "diagonal", x: anchor.x - 32 + 5 * step, y: anchor.y + 32 - 5 * step }));
    }
  }
  return stars;
}
