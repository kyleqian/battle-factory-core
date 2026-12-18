// tbd10 (docs/tbd1-trap-residual-after-charge.md "tbd10"; D4 faithful timing): in a menu turn the foe's move choice (ChooseMoveOrAction_Singles) runs inside the turn start and
// costs one CPU-load lag frame per foe move with power > 1 beyond the first (ROM lag probe, tools/integration/tbd10LagProbe.py: 6 / 6 / 7 / 8 / 9 lag frames for 0 .. 4 such moves).
// ROM rows (Scene OFF, Lileep [Splash] vs Machamp x4 of one move): turn 2's first foe print t4 416, a4 346, ap4 368; controls st 369, dr 361, growl 434. No emulator.
import { describe, expect, it } from "vitest";
import { runB4mEngine } from "./helpers/b4mEngine.ts";
import { menuHandoffFoeAiChoiceDelta } from "../src/engine/battleResolutionPresentation.ts";

type Engine = { cmds: Array<[number, number, number, string, ...unknown[]]> };
const AI_CHECK_BAD_MOVE = 1;
const foe = (moves: number[], status2 = 0) => ({ moves, pp: moves.map(() => 10), status2 });
const firstMessageAfter = (lab: string, after: number): number => {
  const data = runB4mEngine(lab, undefined, "off") as Engine;
  return data.cmds.filter((row) => row[3] === "message" && row[0] > after)[0]![0];
};

describe("tbd10: the menu turn's foe AI move-choice cost", () => {
  it("frames: one per foe move with power above 1 beyond the first; Dragon Rage / Seismic Toss (power 1), Growl, a locked foe and aiFlags 0 add none", () => {
    expect(menuHandoffFoeAiChoiceDelta(foe([51, 51, 51, 51]), AI_CHECK_BAD_MOVE)).toBe(3);
    expect(menuHandoffFoeAiChoiceDelta(foe([51, 51, 51, 45]), AI_CHECK_BAD_MOVE)).toBe(2);
    expect(menuHandoffFoeAiChoiceDelta(foe([51, 45, 45, 45]), AI_CHECK_BAD_MOVE)).toBe(0);
    expect(menuHandoffFoeAiChoiceDelta(foe([82, 69, 82, 69]), AI_CHECK_BAD_MOVE)).toBe(0);
    expect(menuHandoffFoeAiChoiceDelta(foe([45]), AI_CHECK_BAD_MOVE)).toBe(0);
    expect(menuHandoffFoeAiChoiceDelta(foe([51, 51, 51, 51], 0x0000_1000), AI_CHECK_BAD_MOVE)).toBe(0);
    expect(menuHandoffFoeAiChoiceDelta(foe([51, 51, 51, 51]), 0)).toBe(0);
    expect(menuHandoffFoeAiChoiceDelta(foe([51, 51, 51, 51]), 7)).toBe(3);
  });

  it("Scene OFF, four damaging foe moves: turn 2's first print is within 2 of the ROM (t4 416, a4 346) and 4 of it for ap4 368; each was 4 .. 6 early before", () => {
    expect(Math.abs(firstMessageAfter("tbd10-t4-s1-off", 300) - 416)).toBeLessThanOrEqual(2);
    expect(Math.abs(firstMessageAfter("tbd10-a4-s1-off", 300) - 346)).toBeLessThanOrEqual(2);
    expect(Math.abs(firstMessageAfter("tbd10-ap4-s1-off", 300) - 368)).toBeLessThanOrEqual(4);
  }, 180000);

  it("Scene OFF controls with no AI damage calc keep the fixed handoff (st 367, dr 359, growl 434)", () => {
    expect(firstMessageAfter("tbd10-st-s1-off", 300)).toBe(367);
    expect(firstMessageAfter("tbd10-dr-s1-off", 300)).toBe(359);
    expect(firstMessageAfter("tbd10-growl-s1-off", 340)).toBe(434);
  }, 180000);
});
