// rsd1 (docs/parity-mac/round-replay.md, "The rental screen's SUMMARY"): the one known class of the rental SUMMARY compare (dsr1: the ROM's way back takes 56 frames where the engine takes 57,
// a CPU-time lag frame, and one fewer RNG draw with it) is `matchExceptKnown`; every near miss stays a difference. Tier 1, no ROM.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { draftSummaryCompare, LAG_FRAME_CLASS, type EngineDraftSummaryFrames } from "../tools/integration/draftSummaryReplay.ts";
import { measureEngineDraftSummary } from "../tools/integration/draftSummaryFrames.ts";

const FRAMES: EngineDraftSummaryFrames = { slotAToMenuInput: 25, summaryAToInput: 63, summaryBToMenuInput: 57, hold: 150, advances: 207, draws: 207, menuCursorBack: 0, summaryClosed: true, mode: "menu" };
// DraftSummaryScript.record(): A on SUMMARY at 100, the summary input at +63, B at +150, the menu's input `back` frames after it, `draws` LCG steps over the view
const rom = (back: number, draws: number, over: Record<string, unknown> = {}) => ({
  done: true, round: 2, slot: 3, slotBack: 3, rents: 0, menuCursorBack: 0, slotAFrame: 40, menuInputFrame0: 65, aFrame: 100, openFrame: 120, bFrame: 250, menuInputFrame: 250 + back, fadeChanges: [[110, 1], [163, 0], [260, 1]], draws, ...over,
});
const at0 = { round: 2, slot: 3, rents: 0 };

describe("rsd1 the known ROM lag frame", () => {
  it("the engine's frames are the 57 the class is defined against", () => {
    expect(measureEngineDraftSummary(150).summaryBToMenuInput).toBe(57);
  });
  it("a view with no difference is a plain MATCH (no known class)", () => {
    const out = draftSummaryCompare(at0, rom(57, 207), FRAMES);
    expect(out).toMatchObject({ match: true, knownDifference: null, matchExceptKnown: true });
  });
  it("ROM 56 with exactly one fewer draw at rents 0 is match-except-known and still not a match", () => {
    const out = draftSummaryCompare(at0, rom(56, 206), FRAMES);
    expect(out.bToMenuInput).toEqual({ engine: 57, rom: 56, match: false });
    expect(out.draws).toEqual({ engine: 207, rom: 206, match: false });
    expect(out).toMatchObject({ match: false, knownDifference: LAG_FRAME_CLASS, matchExceptKnown: true });
  });
  it("with a rented ball the engine's draws are not compared: ROM 56 alone is the class", () => {
    const out = draftSummaryCompare({ round: 2, slot: 3, rents: 1 }, rom(56, 209, { rents: 1 }), FRAMES);
    expect(out.draws).toBeUndefined();
    expect(out).toMatchObject({ match: false, knownDifference: LAG_FRAME_CLASS, matchExceptKnown: true });
  });
  it("near misses stay differences: 55, 58, a two-step draw gap, a 56 with the draws of 57 or none, a gap the other way", () => {
    const rejected = [
      draftSummaryCompare(at0, rom(55, 205), FRAMES),
      draftSummaryCompare(at0, rom(58, 208), FRAMES),
      draftSummaryCompare(at0, rom(56, 205), FRAMES),
      draftSummaryCompare(at0, rom(56, 207), FRAMES),
      draftSummaryCompare(at0, rom(56, 208), FRAMES),
      draftSummaryCompare(at0, rom(56, undefined as unknown as number), FRAMES),
      draftSummaryCompare(at0, rom(57, 206), FRAMES),
      draftSummaryCompare({ round: 2, slot: 3, rents: 1 }, rom(55, 209, { rents: 1 }), FRAMES),
      draftSummaryCompare({ round: 2, slot: 3, rents: 1 }, rom(58, 209, { rents: 1 }), FRAMES),
    ];
    for (const out of rejected) expect(out).toMatchObject({ match: false, knownDifference: null, matchExceptKnown: false });
  });
  it("56 does not hide a second difference in any other row", () => {
    const base = rom(56, 206);
    const others: Array<Record<string, unknown>> = [{ slotBack: 2 }, { menuCursorBack: 1 }, { round: 3 }, { rents: 1 }, { slot: 4 }, { done: false }, { menuInputFrame0: 66 }, { openFrame: 120, aFrame: 100, bFrame: 250, slotAFrame: 41 }];
    for (const over of others) expect(draftSummaryCompare(at0, { ...base, ...over }, FRAMES), JSON.stringify(over)).toMatchObject({ match: false, knownDifference: null, matchExceptKnown: false });
    const slowIn = draftSummaryCompare(at0, { ...base, fadeChanges: [] }, { ...FRAMES, summaryAToInput: 64 });
    expect(slowIn).toMatchObject({ knownDifference: null, matchExceptKnown: false });
    const engine56: EngineDraftSummaryFrames = { ...FRAMES, summaryBToMenuInput: 56 };
    expect(draftSummaryCompare(at0, rom(56, 207), engine56)).toMatchObject({ match: true });
    expect(draftSummaryCompare(at0, rom(55, 206), engine56)).toMatchObject({ knownDifference: null, matchExceptKnown: false });
  });
  it("without engine frames (no timing rows) the class never applies", () => {
    expect(draftSummaryCompare(at0, rom(56, 206), null)).toMatchObject({ timed: false, knownDifference: null });
  });
});

describe("rsd1 plumbing", () => {
  const ts = readFileSync(new URL("../tools/integration/soundCensusRomReplay.ts", import.meta.url), "utf8");
  it("the round compare lets only the draft-summary class into matchExceptKnown, and leaves match and knownDifference alone", () => {
    expect(ts).toContain("const screensMatch = screensMatchWith((draftSummaryRow === null || draftSummaryRow.match) && (draftSummary2Row === null || draftSummary2Row.match), draftHoldRow === null || draftHoldRow.match, draftMenuRow === null || draftMenuRow.match === true);");
    expect(ts).toContain("const screensMatchExceptKnown = screensMatchWith((draftSummaryRow === null || draftSummaryRow.matchExceptKnown === true) && (draftSummary2Row === null || draftSummary2Row.matchExceptKnown === true), draftHoldRow === null || draftHoldRow.matchExceptKnown === true, draftMenuRow === null || draftMenuRow.matchExceptKnown === true, screens === null || screens.match || screens.matchExceptKnown === true, battleActionRow === null || battleActionRow.matchExceptKnown === true);");
    expect(ts).toContain("match: turnsMatch && screensMatch && (b.start?.diffs?.length ?? 0) === 0 && (n === 0 || b.between?.selection?.matched === true),");
    expect(ts).toContain("matchExceptKnown: turnsMatch && screensMatchExceptKnown && (b.start?.diffs?.length ?? 0) === 0");
    expect(ts).toContain("knownDifference: knownFirstTrainerOrder ? \"first-trainer-order\" : null,");
    expect(ts).toContain("...(draftSummaryRow?.knownDifference ? { knownDraftSummary: draftSummaryRow.knownDifference } : {}),");
  });
});

describe("rsd1 the hunt tools read the known class as a match", () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const script = `
import json, sys
sys.path.insert(0, sys.argv[1] + "tools/replay-hunt")
import triageRoundHunt as t
b = lambda i, ok, known: {"battleIndex": i, "match": ok, "matchExceptKnown": ok or known, "turns": {"matched": 9, "engineStates": 9, "divergence": None}}
lag = {"match": False, "matchExceptKnown": True, "battles": [b(0, True, False), b(1, False, True)]}
real = {"match": False, "matchExceptKnown": False, "battles": [b(0, False, False), b(1, False, True)]}
print(json.dumps({"lagDiffers": t.is_differ({"rc": 0, **lag}), "lagFirst": t.first_bad_battle(lag), "realDiffers": t.is_differ({"rc": 0, **real}), "realFirst": t.first_bad_battle(real)["battleIndex"]}))
`;
  it("triage: a round whose only unmatched battle is the known one is no difference; a real one before it is", () => {
    const out = JSON.parse(execFileSync("python3", ["-c", script, root], { encoding: "utf8" }));
    expect(out).toEqual({ lagDiffers: false, lagFirst: null, realDiffers: true, realFirst: 0 });
  });
  it("the batch summary names the first battle that is not match-except-known and counts the known views", () => {
    const py = readFileSync(new URL("../tools/audio/romRoundSummary.py", import.meta.url), "utf8");
    expect(py).toContain('first = next((b for b in bs if not b.get("matchExceptKnown", b["match"])), None)');
    expect(py).toContain('"knownDraftSummary": sum(1 for b in bs for k in ("knownDraftSummary", "knownDraftSummary2") if b.get(k))');
  });
});
