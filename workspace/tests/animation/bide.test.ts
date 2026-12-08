import { describe, expect, it } from "vitest";
import { BIDE_SETUP_ROWS, bideSetUpAtAge } from "../../src/animation/bide.ts";

// Pinned from the fresh direct-mGBA poisonFangProbe.py 117 runs (a SURSKIT carrier against ONIX, both orientations); age 0 = the script's first active row.
describe("MOVE_BIDE set-up source-relative reducer", () => {
  it("shakes the attacker +-1 in pairs from age 1 and leaves the idle picture at age 0", () => {
    expect(BIDE_SETUP_ROWS).toBe(64);
    expect(bideSetUpAtAge(0).attackerX2).toBe(0);
    expect([1, 2, 3, 4, 5, 6].map((age) => bideSetUpAtAge(age).attackerX2)).toEqual([1, -1, -1, 1, 1, -1]);
    expect(bideSetUpAtAge(63).attackerX2).toBe(-1);
  });

  it("cycles the red blend 0 -> 2..10 in steps of 2 every fourth row, holds 11, steps down to 1 and returns to 0", () => {
    const y = (age: number) => bideSetUpAtAge(age).attackerPaletteY;
    expect([0, 4, 5, 8, 9].map(y)).toEqual([0, 0, 2, 2, 4]);
    expect([5, 9, 13, 17, 21, 25].map(y)).toEqual([2, 4, 6, 8, 10, 11]);
    expect([25, 34, 35].map(y)).toEqual([11, 11, 9]);
    expect([35, 39, 43, 47, 51, 55].map(y)).toEqual([9, 7, 5, 3, 1, 0]);
    expect(y(63)).toBe(0);
  });
});
