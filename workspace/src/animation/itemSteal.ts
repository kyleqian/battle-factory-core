// ibg1: B_ANIM_ITEM_STEAL's General_ItemSteal -- one ITEM_BAG sprite (gItemStealSpriteTemplate, battle_anim_effects_1.c AnimItemSteal) created at the victim's
// BATTLER_COORD_X / BATTLER_COORD_Y - 5 (InitSpritePosToAnimTarget, args 0 / -5), flying 60 callbacks (AnimItemSteal_Step3: moveAlongLinearPath with the
// falling-bag bounce, data0 += 3 * 128 / 60) to the thief's BATTLER_COORD_X / BATTLER_COORD_Y + 10, then sitting there for the 51-row AnimItemSteal_Step2
// tail (the small gFallingBagAffineAnimCmds2 shake from its row 10) and destroyed on the 51st. The wobble of gFallingBagAffineAnimCmds1 runs the first 40 rows.
import { angleAtRow, matrixForAngle, type ItemKnockoffBag, type ItemKnockoffPoint, type ItemKnockoffSide } from "./itemKnockoff.ts";
import { GBA_SINE_TABLE_256 } from "../engine/battleMenu.ts";

/** InitItemBagData(sprite, 60). */
export const ITEM_STEAL_PATH_ROWS = 60;
/** AnimItemSteal_Step2 destroys the sprite when data0 > 50 (its 51st call). */
export const ITEM_STEAL_TAIL_ROWS = 51;
/** The sprite's last on-screen row after its create row. */
export const ITEM_STEAL_LAST_AGE = ITEM_STEAL_PATH_ROWS + ITEM_STEAL_TAIL_ROWS - 1;
/** Step2 starts gFallingBagAffineAnimCmds2 on the call whose data0 == 10, i.e. callback 61 + 10. */
export const ITEM_STEAL_SHAKE_START_AGE = ITEM_STEAL_PATH_ROWS + 11;
/** sBattlerCoords (singles): BATTLER_COORD_X / BATTLER_COORD_Y. */
export const ITEM_STEAL_BATTLER_COORD: Readonly<Record<ItemKnockoffSide, ItemKnockoffPoint>> = Object.freeze({
  player: Object.freeze({ x: 72, y: 80 }),
  opponent: Object.freeze({ x: 176, y: 40 }),
});
/** gFallingBagAffineAnimCmds2's rotation step per frame: -1 x2, +1 x4, -1 x4, +1 x4, -1 x4, +1 x2. */
const SHAKE_STEPS: readonly number[] = Object.freeze([-1, -1, 1, 1, 1, 1, -1, -1, -1, -1, 1, 1, 1, 1, -1, -1, -1, -1, 1, 1]);

const trunc = (value: number): number => (value < 0 ? Math.ceil(value) : Math.floor(value));

function shakeAngle(frames: number): number {
  let rotation = 0;
  for (let index = 0; index < Math.min(frames, SHAKE_STEPS.length); index += 1) rotation += SHAKE_STEPS[index]!;
  return -rotation;
}

/** `frames` = how many shake frames have been applied `age` rows after the create row (0 before the shake starts and once it ends). */
function shakeFramesAtAge(age: number): number {
  return age < ITEM_STEAL_SHAKE_START_AGE ? 0 : age - ITEM_STEAL_SHAKE_START_AGE + 1;
}

/**
 * The bag `age` rows after its create row (age 0 = the row the sprite is created on; the ROM frame there shows no bag: the script creates it after the OAM build,
 * so the first drawn row is age 1), or null before that and once it is destroyed (age > ITEM_STEAL_LAST_AGE).
 * `victim` / `thief` = the battlers' sides (the bag flies from the victim to the thief).
 */
export function itemStealAtAge(age: number, victim: ItemKnockoffSide, thief: ItemKnockoffSide): ItemKnockoffBag | null {
  if (age < 1 || age > ITEM_STEAL_LAST_AGE) return null;
  const start = { x: ITEM_STEAL_BATTLER_COORD[victim].x, y: ITEM_STEAL_BATTLER_COORD[victim].y - 5 };
  const end = { x: ITEM_STEAL_BATTLER_COORD[thief].x, y: ITEM_STEAL_BATTLER_COORD[thief].y + 10 };
  const flying = age < ITEM_STEAL_PATH_ROWS;
  const elapsed = Math.min(Math.max(0, age - 1), ITEM_STEAL_PATH_ROWS - 1);
  const phase = (age * 6) % 132;
  const amplitude = 30 - Math.floor(age * 6 / 132) * 8;
  return {
    x: start.x + trunc((end.x - start.x) * elapsed / ITEM_STEAL_PATH_ROWS),
    y: start.y + trunc((end.y - start.y) * elapsed / ITEM_STEAL_PATH_ROWS),
    y2: !flying ? 0 : Math.floor(GBA_SINE_TABLE_256[(phase + 128) & 0xff]! * amplitude / 256),
    matrix: matrixForAngle(age < 40 ? angleAtRow(age) : shakeAngle(shakeFramesAtAge(age))),
  };
}
