// rpa7b (ISSUES #245): the own list's return after NO at "Quit swapping?" opened from CANCEL. ROM (Scene off, evidence/rpa7b): the list takes input 38 advances after the NO's A when the
// cursor is on CANCEL (the case-7 pass of Swap_Task_ScreenInfoTransitionIn prints no species / category: ~190 scanlines, ends 3..12 before the next VBlank: 38 on 38 of 40 press phases, 39 on 2,
// 25 frames apart = the mixer's heavy frame) and 39 with a ball under the cursor (that pass is ~355 scanlines and overruns the frame in 40 of 40: the `no-quit` 39). Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { measureEngineSwap, sessionAtSwapScreen } from "../tools/integration/swapVariantEngine.ts";
import { compareVariant, KNOWN_QUIT_RETURN, parseSwapVariant, planFor, quitReturnLagClass, segments, type Row } from "../tools/integration/swapVariantReplay.ts";

const engineFrames = (variant: string) => {
  const m = measureEngineSwap(sessionAtSwapScreen(28, "off"), parseSwapVariant(`0:${variant}`));
  expect(m.error).toBeNull();
  return m.rows;
};
const got = (rows: Row[], variant: Parameters<typeof planFor>[0]) => segments(rows, planFor(variant)).map((s) => [s.button, s.frames, s.draws]);
const bump = (rows: Row[], from: number): Row[] => rows.map((r) => (r[0] >= from ? ([r[0] + 1, ...r.slice(1, 7), r[7] + 1, r[8]] as Row) : r));

describe("rpa7b the own list's return after NO, cursor on CANCEL", () => {
  it("cancel: DOWN, A to the prompt 36, DOWN, A on NO back to the list 38 (the ROM's dominant 36 / 38)", () => {
    expect(got(engineFrames("cancel"), "cancel")).toEqual([["DOWN", 1, 1], ["A", 36, 36], ["DOWN", 1, 1], ["A", 38, 38]]);
  }, 120_000);
  it("no-quit stays at 39 (a ball under the cursor: the lag frame), the trainer's list at 50", () => {
    expect(got(engineFrames("no-quit"), "no-quit")).toEqual([["B", 36, 36], ["DOWN", 1, 1], ["A", 39, 39]]);
    expect(got(engineFrames("enemy-cancel"), "enemy-cancel").at(-1)).toEqual(["A", 50, 50]);
  }, 120_000);

  it("the class: the ROM's 39 (the extra load tipped the pass over) is exactly one more frame and draw on the last step", () => {
    const engine = engineFrames("cancel");
    const spec = { battle: 0, variant: "cancel" as const, hold: 0, delay: 0 };
    expect(compareVariant(spec, engine, engine).match).toBe(true);
    const lagged = bump(engine, engine.find((r) => r[8].includes("A") && r[1] === "yesno-quit")![0] + 1);
    const c = compareVariant(spec, lagged, engine);
    expect(c.match).toBe(false);
    expect(c.known).toBe(KNOWN_QUIT_RETURN);
    expect(c.rows.filter((r) => !r.match).map((r) => r.row)).toEqual(["step3.A@yesno-quit.frames", "step3.A@yesno-quit.draws"]);
  }, 120_000);
  it("the class takes nothing else: a shorter ROM return, a two-frame difference, another variant, another row", () => {
    const rows = (frames: number, draws: number, cursors: number[] = [3, 0, 1]) => [
      { row: "step3.A@yesno-quit.frames", rom: frames, engine: 38, match: frames === 38 },
      { row: "step3.A@yesno-quit.draws", rom: draws, engine: 38, match: draws === 38 },
      { row: "step3.A@yesno-quit.cursorsAfter", rom: cursors, engine: [3, 0, 1], match: cursors.join() === "3,0,1" },
    ];
    expect(quitReturnLagClass("cancel", rows(39, 39))).toBe(true);
    expect(quitReturnLagClass("cancel", rows(37, 37))).toBe(false);
    expect(quitReturnLagClass("cancel", rows(40, 40))).toBe(false);
    expect(quitReturnLagClass("cancel", rows(39, 38))).toBe(false);
    expect(quitReturnLagClass("cancel", rows(39, 39, [3, 1, 1]))).toBe(false);
    expect(quitReturnLagClass("no-quit", rows(39, 39))).toBe(false);
    expect(quitReturnLagClass("enemy-cancel", rows(39, 39))).toBe(false);
  });
});
