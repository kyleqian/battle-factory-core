// rsd2 (docs/parity-mac/round-replay.md, "The rental screen's SUMMARY"): the way IN's lag frame (A on SUMMARY to the summary's first input ROM 64 against the engine's 63; CB2_InitSummaryScreen's
// load loop ends just after VBlank instead of just before it) is a second known class of the rental SUMMARY compare, alone or with rsd1's way-back one; near misses stay differences. Tier 1, no ROM.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { draftSummaryCompare, LAG_FRAME_BOTH_CLASS, LAG_FRAME_CLASS, LAG_FRAME_IN_CLASS, type EngineDraftSummaryFrames } from "../tools/integration/draftSummaryReplay.ts";
import { measureEngineDraftSummary } from "../tools/integration/draftSummaryFrames.ts";

const FRAMES: EngineDraftSummaryFrames = { slotAToMenuInput: 25, summaryAToInput: 63, summaryBToMenuInput: 57, hold: 150, advances: 207, draws: 207, menuCursorBack: 0, summaryClosed: true, mode: "menu" };
// DraftSummaryScript.record(): A on SUMMARY at 100, the summary's fade-in ends (the first `active` fall) at 100 + `into`, B at 250, the menu's input `back` frames after it
const rom = (into: number, back: number, draws: number, over: Record<string, unknown> = {}) => ({
  done: true, round: 2, slot: 3, slotBack: 3, rents: 0, menuCursorBack: 0, slotAFrame: 40, menuInputFrame0: 65, aFrame: 100, openFrame: 125, bFrame: 250, menuInputFrame: 250 + back,
  fadeChanges: [[141, 1], [100 + into, 0], [251, 1]], draws, ...over,
});
const at0 = { round: 2, slot: 3, rents: 0 };
const at1 = { round: 2, slot: 3, rents: 1 };
const rejected = (out: Record<string, any>) => expect(out).toMatchObject({ match: false, knownDifference: null, matchExceptKnown: false });

describe("rsd2 the way-in lag frame", () => {
  it("the engine's way in is the 63 the class is defined against", () => {
    expect(measureEngineDraftSummary(150).summaryAToInput).toBe(63);
  });
  it("ROM 64 alone with equal draws at rents 0 is match-except-known and still not a match", () => {
    const out = draftSummaryCompare(at0, rom(64, 57, 207), FRAMES);
    expect(out.aToInput).toEqual({ engine: 63, rom: 64, match: false });
    expect(out.draws).toEqual({ engine: 207, rom: 207, match: true });
    expect(out).toMatchObject({ match: false, knownDifference: LAG_FRAME_IN_CLASS, matchExceptKnown: true });
  });
  it("with a rented ball (no draws row) ROM 64 alone is the class", () => {
    const out = draftSummaryCompare(at1, rom(64, 57, 209, { rents: 1 }), FRAMES);
    expect(out.draws).toBeUndefined();
    expect(out).toMatchObject({ match: false, knownDifference: LAG_FRAME_IN_CLASS, matchExceptKnown: true });
  });
  it("ROM 64 together with rsd1's 56 and its one fewer draw is the both class; 64 with 56 but no draw gap is not", () => {
    expect(draftSummaryCompare(at0, rom(64, 56, 206), FRAMES)).toMatchObject({ match: false, knownDifference: LAG_FRAME_BOTH_CLASS, matchExceptKnown: true });
    expect(draftSummaryCompare(at1, rom(64, 56, 209, { rents: 1 }), FRAMES)).toMatchObject({ knownDifference: LAG_FRAME_BOTH_CLASS, matchExceptKnown: true });
    rejected(draftSummaryCompare(at0, rom(64, 56, 207), FRAMES));
  });
  it("rsd1's class alone is unchanged", () => {
    expect(draftSummaryCompare(at0, rom(63, 56, 206), FRAMES)).toMatchObject({ knownDifference: LAG_FRAME_CLASS, matchExceptKnown: true });
  });
  it("near misses stay differences: 62, 65, 66, a draw gap with 64 alone, the way back's 55 or 58 with 64, 64 against an engine that says 64", () => {
    for (const out of [
      draftSummaryCompare(at0, rom(62, 57, 207), FRAMES),
      draftSummaryCompare(at0, rom(65, 57, 207), FRAMES),
      draftSummaryCompare(at0, rom(66, 57, 207), FRAMES),
      draftSummaryCompare(at0, rom(64, 57, 206), FRAMES),
      draftSummaryCompare(at0, rom(64, 57, 208), FRAMES),
      draftSummaryCompare(at0, rom(64, 55, 205), FRAMES),
      draftSummaryCompare(at0, rom(64, 58, 208), FRAMES),
      draftSummaryCompare(at1, rom(64, 55, 209, { rents: 1 }), FRAMES),
      draftSummaryCompare(at0, rom(63, 57, 207), { ...FRAMES, summaryAToInput: 62 }),
      draftSummaryCompare(at0, rom(65, 57, 207), { ...FRAMES, summaryAToInput: 64 }),
    ]) rejected(out);
  });
  it("64 does not hide a second difference in any other row", () => {
    const others: Array<Record<string, unknown>> = [{ slotBack: 2 }, { menuCursorBack: 1 }, { round: 3 }, { rents: 1 }, { slot: 4 }, { done: false }, { menuInputFrame0: 66 }, { slotAFrame: 41 }];
    for (const over of others) rejected(draftSummaryCompare(at0, rom(64, 57, 207, over), FRAMES));
  });
  it("without engine frames (no timing rows) the class never applies", () => {
    expect(draftSummaryCompare(at0, rom(64, 57, 207), null)).toMatchObject({ timed: false, knownDifference: null });
  });
  it("the batch summary says what the known views are", () => {
    const py = readFileSync(new URL("../tools/audio/romRoundSummary.py", import.meta.url), "utf8");
    expect(py).toContain("A on SUMMARY 64 against 63");
  });
});
