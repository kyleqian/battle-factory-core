import { describe, expect, it } from "vitest";
import { MORNING_SUN_ROWS, MORNING_SUN_ROW_DELTA, morningSunAtRow, morningSunLogicFrame, morningSunWhiteBlend } from "../../src/animation/morningSun.ts";

// Pinned from the fresh direct-mGBA poisonFangProbe.py 234 runs (a SURSKIT carrier against ONIX, both orientations; 258/258 rows 0 px
// through the live renderer, tools/integration/fixtures/mtr3-morningsun-live-receipt.json). Row 0 = the first gAnimScriptActive row.
const origin = { x: 100, y: 60 };
const heal = { x: 60, y: 90 };
const words = Array.from({ length: 15 }, (_, k) => 5 * k + 3);
const at = (row: number, side: "player" | "opponent" = "player") => morningSunAtRow(row, side, origin, heal, words);

describe("MOVE_MORNING_SUN source-relative reducer", () => {
  it("spans 258 rows and skips the four lag rows 8, 9, 166, 167 (each lag row counts itself)", () => {
    expect([MORNING_SUN_ROWS, MORNING_SUN_ROW_DELTA]).toEqual([258, 1]);
    expect([0, 7, 8, 9, 10, 165, 166, 167, 168, 257].map(morningSunLogicFrame)).toEqual([0, 7, 7, 7, 8, 163, 163, 163, 164, 253]);
  });

  it("runs the BG1 light beam rows 7..167 as four 40-logic-frame passes of eva 1 -> 12 -> 0 with the per-pass hofs", () => {
    expect([6, 7].map((row) => at(row).beamActive)).toEqual([false, true]);
    expect([167, 168].map((row) => at(row).beamActive)).toEqual([true, false]);
    expect([10, 11, 12, 17, 28, 40, 48].map((row) => at(row).beamEva)).toEqual([0, 1, 1, 4, 9, 5, 0]);
    expect([20, 60, 100, 140].map((row) => at(row).beamHofs)).toEqual([502, 478, 14, 498]);
    expect([20, 60, 100, 140].map((row) => at(row, "opponent").beamHofs)).toEqual([377, 353, 401, 373]);
  });

  it("ramps the white blend 0 -> 12 -> 0 on the logic frame", () => {
    expect([32, 33, 41, 42, 131, 132, 143, 144, 147, 148, 187, 188].map(morningSunWhiteBlend)).toEqual([0, 1, 1, 2, 11, 12, 12, 11, 11, 10, 1, 0]);
  });

  it("spawns a green star every 7 logic frames from 33 with a folded x and a rising y, children 3 and 6 frames later", () => {
    expect(at(36).stars.length).toBe(1);
    expect(at(36 - 1).stars).toEqual([]);
    expect(at(40).stars.map((s) => [s.parent, s.index, s.slot, s.x, s.y, s.frame])).toEqual([[true, 0, 0, 103, 48, 0], [false, 0, 1, 103, 55, 2]]);
    expect(at(46).stars.map((s) => [s.parent, s.index, s.frame]).slice(0, 3)).toEqual([[true, 0, 1], [false, 0, 2], [false, 0, 3]]);
    const x = (word: number) => morningSunAtRow(40, "player", origin, heal, [word, ...words.slice(1)]).stars.find((s) => s.parent && s.index === 0)!.x;
    expect([x(0x25), x(0x3f), x(0x40 + 5)]).toEqual([origin.x + (32 - 0x25), origin.x + (32 - 0x3f), origin.x + 5]);
  });

  it("draws the blue healing stars from row 206 and none after the last row", () => {
    expect([204, 205, 206, 207].map((row) => at(row).healStars.length)).toEqual([0, 0, 1, 1]);
    expect(at(257).healStars.length).toBe(0);
  });
});
