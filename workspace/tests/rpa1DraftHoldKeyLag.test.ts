// rpa1 (docs/parity-mac/round-replay.md, "The rental screen's held cursor"): a costly LEFT/RIGHT cursor move loses the next frame's ReadKeys (the ROM's main-loop pass overruns the frame), so the hold's first
// repeat comes at 41 advances, not 40, and later repeats every 6 advances after a costly landing, 5 after a cheap one; the option's parsing and the compare's two-sided phase-band class. Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { CURSOR_MOVE_LAG_MIN_WIDTH, CURSOR_MOVE_PHASE_MAX_WIDTH, CURSOR_MOVE_PHASE_MIN_WIDTH, cursorMoveLagsKeys, cursorMoveWidth } from "../src/engine/factoryDraftScreen.ts";
import { draftHoldCompare, holdLagClass, parseDraftHold, type EngineDraftHold } from "../tools/integration/draftHoldReplay.ts";
import { measureEngineDraftHold } from "../tools/integration/draftHoldFrames.ts";

describe("rpa1 the cursor move's cost", () => {
  it("prices the ROM-measured landings: 81 px and more lag, BAYLEEF/LEAF and the 72..78 px band do not (66..84 px is the phase band)", () => {
    for (const [s, c, w] of [["MAGBY", "LIVE COAL", 81], ["ONIX", "ROCK SNAKE", 81], ["AZUMARILL", "AQUA RABBIT", 117]] as const) {
      expect(cursorMoveWidth(s, c)).toBe(w);
      expect(cursorMoveLagsKeys(s, c)).toBe(true);
    }
    for (const [s, c, w] of [["BAYLEEF", "LEAF", 66], ["GRIMER", "SLUDGE", 72], ["ROSELIA", "THORN", 72], ["GRAVELER", "ROCK", 72], ["MIGHTYENA", "BITE", 78]] as const) {
      expect(cursorMoveWidth(s, c)).toBe(w);
      expect(cursorMoveLagsKeys(s, c)).toBe(false);
      expect(w >= CURSOR_MOVE_PHASE_MIN_WIDTH && w < CURSOR_MOVE_LAG_MIN_WIDTH && w <= CURSOR_MOVE_PHASE_MAX_WIDTH).toBe(true);
    }
  });
});

describe("rpa1 the engine's held cursor", () => {
  // anchor draft: ONIX, MAGBY (81, costly), BAYLEEF (66, cheap), BUTTERFREE, HAUNTER, QUILAVA
  it("the first repeat after a costly landing comes at 41 and the next after a cheap one at +5", () => {
    const m = measureEngineDraftHold({ dir: "RIGHT", frames: 100, early: null });
    expect(m.changes.slice(0, 3)).toEqual([[1, 1], [42, 2], [47, 3]]);
  });
  it("a LEFT hold lands on the costly slots the same way", () => {
    const m = measureEngineDraftHold({ dir: "LEFT", frames: 100, early: null });
    expect(m.changes[0]).toEqual([1, 5]);
    expect(m.changes[1]![0] - m.changes[0]![0]).toBe(m.changes[0]![1] === 5 ? 40 + (cursorMoveLagsKeys("QUILAVA", "VOLCANO") ? 1 : 0) : 0);
  });
  it("the LCG draws over a hold are the frames, lag or not", () => {
    expect(measureEngineDraftHold({ dir: "RIGHT", frames: 100, early: null }).draws).toBe(140);
  });
});

describe("rpa1 the hold option and compare", () => {
  it("parses R:dir:frames[:early[:rents]] and rejects the rest", () => {
    expect(parseDraftHold("2:right:150")).toEqual({ round: 2, dir: "RIGHT", frames: 150, early: null, rents: 0 });
    expect(parseDraftHold("3:LEFT:41:12")).toEqual({ round: 3, dir: "LEFT", frames: 41, early: 12, rents: 0 });
    expect(parseDraftHold(undefined)).toBeNull();
    expect(parseDraftHold("2:RIGHT:100::1")).toEqual({ round: 2, dir: "RIGHT", frames: 100, early: null, rents: 1 });
    expect(parseDraftHold("3:LEFT:130::2")).toEqual({ round: 3, dir: "LEFT", frames: 130, early: null, rents: 2 });
    for (const bad of ["2:RIGHT:100:5:1", "2:RIGHT:100::3", "1:RIGHT:10", "2:A:10", "2:RIGHT:0", "2:RIGHT:301", "2:RIGHT:10:61", "2:RIGHT", "x"]) expect(() => parseDraftHold(bad)).toThrow();
  });
  const E = (changes: [number, number][], phaseSlots = [5], lagSlots: number[] = []): EngineDraftHold => ({ cursorStart: 0, changes, cursorEnd: changes[changes.length - 1]![1], draws: 140, slotAToMenuInput: null, readyAfterB: null, phaseSlots, lagSlots, rolls: [] });
  const R = (changes: [number, number][], over: Record<string, unknown> = {}) => ({ done: true, dir: "RIGHT", frames: 100, early: null, cursorStart: 0, changes, cursors: [0, changes[changes.length - 1]![1]], draws: 140, ...over });
  const opt = { round: 2, dir: "RIGHT" as const, frames: 100, early: null, rents: 0 };
  const eng: [number, number][] = [[1, 1], [42, 2], [47, 3], [52, 4], [57, 5], [62, 0], [67, 1]];
  it("equal changes are a match", () => {
    expect(draftHoldCompare(opt, R(eng), E(eng))).toMatchObject({ match: true, knownDifference: null, matchExceptKnown: true });
  });
  it("one frame later after landing on a phase-band slot is the class, not a match; elsewhere it is a difference", () => {
    const lagged: [number, number][] = [[1, 1], [42, 2], [47, 3], [52, 4], [57, 5], [63, 0], [68, 1]];
    expect(draftHoldCompare(opt, R(lagged), E(eng))).toMatchObject({ match: false, knownDifference: "rom-key-lag-frame-phase", matchExceptKnown: true });
    expect(draftHoldCompare(opt, R(lagged), E(eng, [3]))).toMatchObject({ match: false, knownDifference: null, matchExceptKnown: false });
    const early: [number, number][] = [[1, 1], [42, 2], [47, 3], [52, 4], [56, 5], [61, 0], [66, 1]];
    expect(draftHoldCompare(opt, R(early), E(eng))).toMatchObject({ knownDifference: null, matchExceptKnown: false });
  });
  it("another cursor order, another draw count or a different first change is never the class", () => {
    const lagged: [number, number][] = [[1, 1], [42, 2], [47, 3], [52, 4], [57, 5], [63, 0], [68, 1]];
    expect(draftHoldCompare(opt, R(lagged.map(([f, c]) => [f, c === 0 ? 3 : c] as [number, number])), E(eng))).toMatchObject({ knownDifference: null });
    expect(draftHoldCompare(opt, R(lagged, { draws: 139 }), E(eng))).toMatchObject({ knownDifference: null, matchExceptKnown: false });
    expect(draftHoldCompare(opt, R([[2, 1], ...lagged.slice(1)]), E(eng))).toMatchObject({ knownDifference: null });
  });
  it("a costly band slot may come one frame earlier or equal, a cheap band slot one later or equal, never the other way", () => {
    const later: [number, number][] = [[1, 1], [42, 2], [47, 3], [52, 4], [57, 5], [63, 0], [68, 1]];
    const sooner: [number, number][] = [[1, 1], [42, 2], [47, 3], [52, 4], [57, 5], [61, 0], [66, 1]];
    expect(draftHoldCompare(opt, R(sooner), E(eng, [5], [5]))).toMatchObject({ knownDifference: "rom-key-lag-frame-phase" });
    expect(draftHoldCompare(opt, R(sooner), E(eng, [5], []))).toMatchObject({ knownDifference: null });
    expect(draftHoldCompare(opt, R(later), E(eng, [5], [5]))).toMatchObject({ knownDifference: null });
  });
  it("the ROM stopping short is the class only when the shift pushes the engine's extra change past the hold", () => {
    const engine: [number, number][] = [[1, 1], [42, 2], [99, 3]];
    const rom: [number, number][] = [[1, 1], [43, 2]];
    expect(holdLagClass(engine, rom, [1], [], 99)).toMatchObject({ accepted: true, shift: 1 });
    expect(holdLagClass(engine, rom, [1], [], 100)).toMatchObject({ accepted: false });
    expect(holdLagClass(engine, rom, [], [], 99)).toMatchObject({ accepted: false });
    expect(holdLagClass(engine.slice(0, 2), [...rom, [48, 3]], [1], [], 99).accepted).toBe(true);
  });
  it("ROM extra changes must continue the cursor in the hold direction at 5 or 6 frames and stay inside the hold", () => {
    const engine: [number, number][] = [[1, 1], [42, 2]];
    expect(holdLagClass(engine, [[1, 1], [42, 2], [47, 3]], [], [], 100).accepted).toBe(true);
    expect(holdLagClass(engine, [[1, 1], [42, 2], [47, 4]], [], [], 100).accepted).toBe(false);
    expect(holdLagClass(engine, [[1, 1], [42, 2], [49, 3]], [], [], 100).accepted).toBe(false);
    expect(holdLagClass(engine, [[1, 1], [42, 2], [47, 3]], [], [], 46).accepted).toBe(false);
  });
});
