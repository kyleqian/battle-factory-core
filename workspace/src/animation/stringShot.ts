/**
 * Source-relative Scene-ON state for MOVE_STRING_SHOT.
 *
 * `Move_STRING_SHOT` shares Spider Web's preamble (monbg, the BG black blend,
 * the thread loop and `AnimTranslateWebThread`), so its threads are Spider Web's
 * reducer read 15 rows earlier; the three `AnimStringWrap` sprites replace the web.
 */
import {
  spiderWebAtAge, spiderWebThreadAtAge,
  type SpiderWebFrame, type SpiderWebLiveInputs, type SpiderWebThread,
} from "./spiderWeb.ts";

export const STRING_SHOT_THREAD_AGE_SKEW = 15;
export const STRING_SHOT_THREAD_COUNT = 18;
export const STRING_SHOT_FIRST_THREAD_AGE = 24;
export const STRING_SHOT_FRAME_COUNT = 214;
const WRAP_BIRTH_AGES = [117, 123, 129] as const;
const WRAP_Y_ARGS = [10, -2, 22] as const;

export interface StringShotLiveInputs extends SpiderWebLiveInputs {
  /** `SetAverageBattlerPositions(target, FALSE)`: the target's battle position, not its pic offset. */
  readonly wrapOrigin: Readonly<{ x: number; y: number }>;
  readonly wrapSlots: readonly [number, number, number];
  readonly wrapSubpriority: number;
}

export interface StringShotWrap {
  readonly slot: number;
  readonly x: number;
  readonly y: number;
  readonly subpriority: number;
  readonly visible: boolean;
}

export interface StringShotFrame extends SpiderWebFrame {
  readonly wraps: readonly StringShotWrap[];
  /** Script call index of each entry of `threads` (slots are reused once a thread ends). */
  readonly threadIndices: readonly number[];
}

export function stringShotWrapsAtAge(age: number, input: Readonly<StringShotLiveInputs>): StringShotWrap[] {
  const wraps: StringShotWrap[] = [];
  WRAP_BIRTH_AGES.forEach((birth, index) => {
    const local = age - birth;
    if (local <= 0 || local >= 51) return;
    wraps.push({
      slot: input.wrapSlots[index]!,
      x: input.wrapOrigin.x,
      y: input.wrapOrigin.y + WRAP_Y_ARGS[index]! + (input.targetSide === "player" ? 8 : 0),
      subpriority: input.wrapSubpriority,
      visible: Math.floor(local / 3) % 2 === 0,
    });
  });
  return wraps;
}

export function stringShotAtAge(age: number, input: Readonly<StringShotLiveInputs>): StringShotFrame {
  if (!Number.isInteger(age)) throw new Error("String Shot age must be an integer");
  const base = spiderWebAtAge(Math.max(0, age + STRING_SHOT_THREAD_AGE_SKEW),
    { ...input, threadSpriteSlots: input.threadSpriteSlots.slice(0, 14) });
  const threads: SpiderWebThread[] = [];
  const threadIndices: number[] = [];
  for (let index = 0; index < STRING_SHOT_THREAD_COUNT; index += 1) {
    const thread = spiderWebThreadAtAge(age, index, input, input.threadSpriteSlots[index]!, STRING_SHOT_FIRST_THREAD_AGE);
    if (thread) { threads.push(thread); threadIndices.push(index); }
  }
  const wraps = stringShotWrapsAtAge(age, input);
  const active = new Set<number>([...threads.map((thread) => thread.slot), ...wraps.map((wrap) => wrap.slot)]);
  return {
    ...base,
    age,
    active: age >= 0 && age < STRING_SHOT_FRAME_COUNT,
    firstInactiveCleanup: age === STRING_SHOT_FRAME_COUNT,
    web: null,
    threads,
    threadIndices,
    paletteBlend: null,
    wraps,
    registers: { bldcnt: 0, bldalpha: 0 },
    monbg: {
      ...base.monbg,
      sourceActive: age >= -8 && age <= 180,
      displayActive: age >= -7 && age <= 181,
      clearActive: age >= 178 && age <= 180,
      registers: age >= -7 && age <= 181 ? base.monbg.registers : { bg1hofs: 0, bg1vofs: 0, bg2hofs: 0, bg2vofs: 0 },
    },
    painterSlots: input.spriteOrder.filter((slot) => active.has(slot)),
  };
}
