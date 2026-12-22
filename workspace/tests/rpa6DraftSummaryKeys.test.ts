// rpa6 (docs/parity-mac/round-replay.md, "The rental screen's SUMMARY"): page / mon presses on the rental screen's open SUMMARY (REPLAY_DRAFT_SUMMARY_KEYS): the option's parsing, the ROM's logged
// presses, the per-press compare rows (accepted, advances to the next input, page and mon shown, LCG draws) and the engine's replay of the same presses. Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { draftSummaryCompare, parseDraftSummary, parseDraftSummaryKeys, romKeyPresses, SUMMARY_PAGE_INDEX, type EngineDraftSummaryFrames, type EngineSummaryKey } from "../tools/integration/draftSummaryReplay.ts";
import { measureEngineDraftSummary } from "../tools/integration/draftSummaryFrames.ts";

const first = parseDraftSummary("2:2:0");

describe("rpa6 the draft-summary-keys option", () => {
  it("is empty when absent and parses 1..12 keys, upper-cased, with an optional +0..13 phase delay", () => {
    expect(parseDraftSummaryKeys(undefined, first)).toEqual([]);
    expect(parseDraftSummaryKeys("", first)).toEqual([]);
    expect(parseDraftSummaryKeys("right,Right,LEFT,down,UP", first)).toEqual(["RIGHT", "RIGHT", "LEFT", "DOWN", "UP"]);
    expect(parseDraftSummaryKeys("DOWN,UP+1,DOWN+13", first)).toEqual(["DOWN", "UP+1", "DOWN+13"]);
  });
  it("refuses other keys, 0 or 13 keys, a delay past 13 and a missing --draft-summary", () => {
    for (const bad of ["L", "RIGHT,R", "A+14", "LEFT+14", "UP+", "UP+-1", "RIGHT,RIGHT,RIGHT,RIGHT,RIGHT,RIGHT,RIGHT,RIGHT,RIGHT,RIGHT,RIGHT,RIGHT,RIGHT"]) expect(() => parseDraftSummaryKeys(bad, first)).toThrow(/draft-summary-keys/);
    expect(() => parseDraftSummaryKeys("RIGHT", null)).toThrow(/draft-summary-keys/);
  });
  it("maps the engine's page names onto the ROM's currPageIndex", () => {
    expect(SUMMARY_PAGE_INDEX).toEqual({ info: 0, skills: 1, battleMoves: 2, contestMoves: 3 });
  });
});

describe("rpa6 the ROM's logged presses", () => {
  it("counts each press from the A on SUMMARY and skips an unfinished one", () => {
    const rom = { aFrame: 100, keyLog: [{ key: "RIGHT", pressFrame: 163 }, { key: "DOWN", pressFrame: 173 }, { key: "UP", pressFrame: 196, unfinished: true }] };
    expect(romKeyPresses(rom)).toEqual([{ key: "RIGHT", at: 63 }, { key: "DOWN", at: 73 }]);
    expect(romKeyPresses({ aFrame: 100 })).toEqual([]);
    expect(romKeyPresses({ keyLog: [] })).toEqual([]);
  });
});

describe("rpa6 the engine's replay of the presses", () => {
  const at = 63;
  const plain = measureEngineDraftSummary(150);
  it("takes a page press, a page press back and the edges as the ROM does (10, 10, no-op presses)", () => {
    const out = measureEngineDraftSummary(200, [{ key: "RIGHT", at }, { key: "RIGHT", at: at + 10 }, { key: "LEFT", at: at + 20 }, { key: "LEFT", at: at + 30 }, { key: "LEFT", at: at + 40 }], 2);
    const keys = out.keys as EngineSummaryKey[];
    expect(keys.map((k) => [k.key, k.readyAtPress, k.accepted, k.advances, k.page, k.mon])).toEqual([
      ["RIGHT", true, true, 10, 1, 2], ["RIGHT", true, true, 10, 2, 2], ["LEFT", true, true, 10, 1, 2], ["LEFT", true, true, 10, 0, 2], ["LEFT", true, false, 1, 0, 2],
    ]);
    expect(keys.map((k) => k.draws)).toEqual([10, 10, 10, 10, 1]);
    expect(out.slotBack).toBe(2);
    expect(out.summaryBToMenuInput).toBe(plain.summaryBToMenuInput);
  });
  it("shows the mon the press leads to, and not a wrap at either end", () => {
    const out = measureEngineDraftSummary(300, [{ key: "UP", at }, { key: "DOWN", at: at + 1 }], 0);
    expect((out.keys as EngineSummaryKey[])[0]).toMatchObject({ accepted: false, advances: 1, mon: 0 });
    const down = measureEngineDraftSummary(300, [{ key: "DOWN", at }], 5);
    expect((down.keys as EngineSummaryKey[])[0]).toMatchObject({ accepted: false, mon: 5 });
    expect(down.slotBack).toBe(5);
  });
  it("plays a ROM press that lands before the engine is ready (a ROM 22-advance slip) late instead of throwing, and says how late", () => {
    const out = measureEngineDraftSummary(300, [{ key: "DOWN", at }, { key: "UP", at: at + 22 }], 2);
    const keys = out.keys as EngineSummaryKey[];
    expect(keys[0]).toMatchObject({ advances: 23, late: 0 });
    expect(keys[1]).toMatchObject({ key: "UP", late: 1, mon: 2 });
    expect(out.keys).toBeDefined();
  });
  it("without presses the measurement is the one it was (no keys, no slotBack)", () => {
    expect(plain.keys).toBeUndefined();
    expect(plain.slotBack).toBeUndefined();
    expect(plain.summaryAToInput).toBe(63);
  });
});

describe("rpa6 the per-press compare rows", () => {
  const FRAMES: EngineDraftSummaryFrames = { slotAToMenuInput: 25, summaryAToInput: 63, summaryBToMenuInput: 57, hold: 150, advances: 207, draws: 207, menuCursorBack: 0, summaryClosed: true, mode: "menu", slotBack: 3,
    keys: [{ key: "RIGHT", at: 63, readyAtPress: true, accepted: true, advances: 10, page: 1, mon: 2, draws: 10 }, { key: "DOWN", at: 73, readyAtPress: true, accepted: true, advances: 23, page: 1, mon: 3, draws: 23 }] };
  const rom = (over: Record<string, unknown> = {}, k1: Record<string, unknown> = {}) => ({
    done: true, round: 2, slot: 2, slotBack: 3, rents: 0, menuCursorBack: 0, slotAFrame: 40, menuInputFrame0: 65, aFrame: 100, openFrame: 125, bFrame: 250, menuInputFrame: 307,
    fadeChanges: [[141, 1], [163, 0], [251, 1]], draws: 207, pageAtOpen: 0, monAtOpen: 2, keys: ["RIGHT", "DOWN"],
    keyLog: [{ key: "RIGHT", pressFrame: 163, nextFrame: 173, page: 1, mon: 2, draws: 10 }, { key: "DOWN", pressFrame: 173, nextFrame: 196, page: 1, mon: 3, draws: 23, ...k1 }], ...over,
  });
  const opt = { round: 2, slot: 2, rents: 0 };
  it("matches when every press shows the same advances, page, mon and draws, and the slot back is the engine's mon", () => {
    const out = draftSummaryCompare(opt, rom(), FRAMES);
    expect(out).toMatchObject({ match: true, knownDifference: null });
    expect(out.keys).toEqual({ engine: ["RIGHT", "DOWN"], rom: ["RIGHT", "DOWN"], match: true });
    expect(out.key1Advances).toEqual({ engine: 23, rom: 23, match: true });
    expect(out.key1Shown).toEqual({ engine: [1, 3], rom: [1, 3], match: true });
    expect(out.keysStart).toEqual({ engine: [0, 2], rom: [0, 2], match: true });
    expect(out.slotBack).toEqual({ engine: 3, rom: 3, match: true });
  });
  it("is a difference (no known class) when a press takes other advances, shows another mon or page, or the ROM refused it", () => {
    for (const k1 of [{ nextFrame: 195, draws: 22 }, { nextFrame: 197, draws: 24 }]) {
      expect(draftSummaryCompare(opt, rom({}, k1), FRAMES)).toMatchObject({ match: false, knownDifference: null, matchExceptKnown: false });
    }
    expect(draftSummaryCompare(opt, rom({}, { mon: 4 }), FRAMES).key1Shown.match).toBe(false);
    expect(draftSummaryCompare(opt, rom({}, { page: 2 }), FRAMES).key1Shown.match).toBe(false);
    const refused = draftSummaryCompare(opt, rom({}, { nextFrame: 174, draws: 1 }), FRAMES);
    expect(refused.key1Accepted).toEqual({ engine: true, rom: false, match: false });
  });
  it("a press the ROM took before the engine could (engine not ready) shows as its own row", () => {
    const early = { ...FRAMES, keys: [FRAMES.keys![0]!, { ...FRAMES.keys![1]!, readyAtPress: false }] };
    expect(draftSummaryCompare(opt, rom(), early).key1EngineReady).toEqual({ engine: true, rom: false, match: false });
  });
  it("a late engine press and a late engine B are rows of their own", () => {
    const late = { ...FRAMES, heldLate: 1, keys: [FRAMES.keys![0]!, { ...FRAMES.keys![1]!, late: 1 }] };
    const out = draftSummaryCompare(opt, rom(), late);
    expect(out.key1Late).toEqual({ engine: 1, rom: 0, match: false });
    expect(out.heldLate).toEqual({ engine: 1, rom: 0, match: false });
    expect(out.match).toBe(false);
  });
  it("adds no rows when the ROM drive pressed nothing", () => {
    const out = draftSummaryCompare(opt, { ...rom(), keys: undefined, keyLog: undefined, pageAtOpen: undefined, monAtOpen: undefined, slotBack: 2 }, { ...FRAMES, keys: undefined, slotBack: undefined });
    expect(Object.keys(out).filter((k) => /^key/.test(k))).toEqual([]);
    expect(out.slotBack).toEqual({ engine: 2, rom: 2, match: true });
  });
  it("leaves the draws row of a rented view out (the engine's anchor draft rents nothing)", () => {
    const out = draftSummaryCompare({ ...opt, rents: 1 }, rom({ rents: 1 }), FRAMES);
    expect(out.key1Draws).toBeUndefined();
    expect(out.key1Advances.match).toBe(true);
  });
});
