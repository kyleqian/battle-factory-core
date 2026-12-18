// rsp11: rainDanceDropsByAge / generalRainDropsByAge (one incremental pass over the window) is exactly `rainDanceAtAge(age, profile).drops` for every age of the window, so the
// Rain Dance order carry (liveWordsUnitPostFree) keeps its value while it stops replaying the whole simulation once per age.
import { describe, expect, it } from "vitest";
import { generalRainDropsAtAge, generalRainDropsByAge, GENERAL_RAIN_LAST_DROP_AGE, rainDanceAtAge, rainDanceDropsByAge, RAIN_DANCE_WINDOW_ROWS, type RainDanceProfile } from "../src/animation/rainDance.ts";

const palette = (seed: number) => Array.from({ length: 512 }, (_, i) => (i * 37 + seed) & 0x7fff);
const profileOf = (rng: number, occupied: readonly number[]): RainDanceProfile => ({
  animationRngAtAge0: rng, occupiedSpriteSlots: occupied,
  unfadedPaletteBeforeLoad: palette(1), fadedPaletteBeforeLoad: palette(2), hardwarePaletteAtAge0: palette(3),
  unfadedPaletteAfterLoad: palette(4), fadedPaletteAfterLoad: palette(5),
}) as RainDanceProfile;

describe("rsp11 generalRainDropsByAge", () => {
  it("equals generalRainDropsAtAge at every age the carry reads, for many draws and occupancies", () => {
    let seed = 0x7654321;
    const next = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed; };
    const occupancies: readonly (readonly number[])[] = [[], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [3, 5, 8, 13, 21, 34, 55], Array.from({ length: 40 }, (_, i) => i)];
    let nonEmpty = 0;
    for (let i = 0; i < 60; i += 1) {
      const draws = Array.from({ length: 20 }, () => [next(), next(), next(), next()]);
      const occupied = occupancies[i % occupancies.length]!;
      const rows = GENERAL_RAIN_LAST_DROP_AGE + 1;
      const fast = generalRainDropsByAge(rows, draws, occupied);
      expect(fast.length).toBe(rows);
      for (let age = 0; age < rows; age += 1) {
        expect(fast[age]).toEqual(generalRainDropsAtAge(age, draws, occupied));
        if (fast[age]!.length > 0) nonEmpty += 1;
      }
    }
    expect(nonEmpty).toBeGreaterThan(3000);
  });
  it("throws on a spawn without four words, like generalRainDropsAtAge", () => {
    const draws = Array.from({ length: 20 }, () => [1, 2, 3, 4]);
    draws[3] = [1, 2];
    expect(() => generalRainDropsByAge(GENERAL_RAIN_LAST_DROP_AGE + 1, draws, [])).toThrow("needs 4 words");
  });
});

describe("rsp11 rainDanceDropsByAge", () => {
  it("equals rainDanceAtAge(...).drops at every age of the window, for many seeds and occupancies", () => {
    let seed = 0x1234567;
    const next = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed; };
    const occupancies: readonly (readonly number[])[] = [[], [0], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [3, 5, 8, 13, 21, 34, 55], Array.from({ length: 40 }, (_, i) => i)];
    let compared = 0, nonEmpty = 0;
    for (let i = 0; i < 60; i += 1) {
      const profile = profileOf(next(), occupancies[i % occupancies.length]!);
      const fast = rainDanceDropsByAge(RAIN_DANCE_WINDOW_ROWS, profile);
      expect(fast.length).toBe(RAIN_DANCE_WINDOW_ROWS);
      for (let age = 0; age < RAIN_DANCE_WINDOW_ROWS; age += 1) {
        expect(fast[age]).toEqual(rainDanceAtAge(age, profile).drops);
        compared += 1;
        if (fast[age]!.length > 0) nonEmpty += 1;
      }
    }
    expect(compared).toBe(60 * RAIN_DANCE_WINDOW_ROWS);
    expect(nonEmpty).toBeGreaterThan(5000);
  });
  it("a negative control: different rng seeds give different drops", () => {
    const a = rainDanceDropsByAge(RAIN_DANCE_WINDOW_ROWS, profileOf(1, []));
    const b = rainDanceDropsByAge(RAIN_DANCE_WINDOW_ROWS, profileOf(2, []));
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(b));
  });
  it("keeps rainDanceAtAge's profile validation", () => {
    const bad = { ...profileOf(1, []), faded: undefined, fadedPaletteAfterLoad: [] } as RainDanceProfile;
    expect(() => rainDanceDropsByAge(RAIN_DANCE_WINDOW_ROWS, bad)).toThrow("512 colors");
  });
});
