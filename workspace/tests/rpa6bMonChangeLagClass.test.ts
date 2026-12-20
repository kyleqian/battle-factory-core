// rpa6b (docs/parity-mac/round-replay.md, "rpa6b"): a mon change on the rental SUMMARY whose ROM input comes back one frame off the modal advance (22 / 24 on Info and Skills, 23 on Moves) is the CPU-time lag
// class "rom-cpu-lag-frame-mon"; the engine replays it with the lag frame so the presses after it stay on the ROM's advances. Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { draftSummaryCompare, monChangeSlipAllowed, MON_CHANGE_SLIP_CLASS, romKeyPresses, type EngineDraftSummaryFrames, type EngineSummaryKey } from "../tools/integration/draftSummaryReplay.ts";
import { measureEngineDraftSummary } from "../tools/integration/draftSummaryFrames.ts";

const at = 63;

describe("rpa6b the allowed slip set", () => {
  it("is 22..24 on Info / Skills and 23..24 on the Moves pages", () => {
    expect([21, 22, 23, 24, 25].map((n) => monChangeSlipAllowed(0, n))).toEqual([false, true, true, true, false]);
    expect([21, 22, 23, 24, 25].map((n) => monChangeSlipAllowed(1, n))).toEqual([false, true, true, true, false]);
    expect([22, 23, 24, 25].map((n) => monChangeSlipAllowed(2, n))).toEqual([false, true, true, false]);
    expect([22, 23, 24, 25].map((n) => monChangeSlipAllowed(3, n))).toEqual([false, true, true, false]);
  });
  it("romKeyPresses carries the ROM's advances", () => {
    expect(romKeyPresses({ aFrame: 100, keyLog: [{ key: "DOWN", pressFrame: 163, nextFrame: 186 }] })).toEqual([{ key: "DOWN", at: 63, romAdvances: 23 }]);
  });
});

describe("rpa6b the engine's replay of a slipped mon change", () => {
  it("a ROM 22 / 24 on Info lands the next press on the ROM's advance and reports the lag", () => {
    const natural = measureEngineDraftSummary(300, [{ key: "DOWN", at }, { key: "UP", at: at + 23 }], 2).keys as EngineSummaryKey[];
    expect(natural[0]).toMatchObject({ advances: 23, late: 0 });
    expect(natural[0]!.lag).toBeUndefined();
    for (const rom of [22, 24]) {
      const keys = measureEngineDraftSummary(300, [{ key: "DOWN", at, romAdvances: rom }, { key: "UP", at: at + rom }], 2).keys as EngineSummaryKey[];
      expect(keys[0]).toMatchObject({ advances: 23, lag: rom - 23, lagAdvances: rom, late: 0, mon: 3 });
      expect(keys[1]).toMatchObject({ key: "UP", late: 0, readyAtPress: true, mon: 2 });
      expect(keys[0]!.draws).toBe(rom);
    }
  });
  it("does not shift a slip outside the set, or a page press", () => {
    const far = measureEngineDraftSummary(300, [{ key: "DOWN", at, romAdvances: 21 }], 2).keys as EngineSummaryKey[];
    expect(far[0]!.lag).toBeUndefined();
    const page = measureEngineDraftSummary(300, [{ key: "RIGHT", at, romAdvances: 11 }], 2).keys as EngineSummaryKey[];
    expect(page[0]).toMatchObject({ advances: 10 });
    expect(page[0]!.lag).toBeUndefined();
  });
});

describe("rpa6b the compare class", () => {
  const FRAMES = (lag?: number): EngineDraftSummaryFrames => ({ slotAToMenuInput: 25, summaryAToInput: 63, summaryBToMenuInput: 57, hold: 150, advances: 207 + (lag ?? 0), draws: 207 + (lag ?? 0), menuCursorBack: 0, summaryClosed: true, mode: "menu", slotBack: 3,
    keys: [{ key: "DOWN", at: 63, readyAtPress: true, accepted: true, advances: 23, page: 0, mon: 3, draws: 23 + (lag ?? 0), ...(lag ? { lag, lagAdvances: 23 + lag } : {}) }] });
  const rom = (nextAdv: number, over: Record<string, unknown> = {}, k: Record<string, unknown> = {}) => ({
    done: true, round: 2, slot: 2, slotBack: 3, rents: 0, menuCursorBack: 0, slotAFrame: 40, menuInputFrame0: 65, aFrame: 100, openFrame: 125, bFrame: 250, menuInputFrame: 307,
    fadeChanges: [[141, 1], [163, 0], [251, 1]], draws: 207 + nextAdv - 23, pageAtOpen: 0, monAtOpen: 2, keys: ["DOWN"],
    keyLog: [{ key: "DOWN", pressFrame: 163, nextFrame: 163 + nextAdv, page: 0, mon: 3, draws: nextAdv, ...k }], ...over,
  });
  const opt = { round: 2, slot: 2, rents: 0 };
  it("matches at the modal advance", () => {
    expect(draftSummaryCompare(opt, rom(23), FRAMES())).toMatchObject({ match: true, knownDifference: null });
  });
  it.each([22, 24])("is the class at ROM %i advances when the engine replayed the lag frame and nothing else differs", (n) => {
    const out = draftSummaryCompare(opt, rom(n), FRAMES(n - 23));
    expect(out.key0Advances).toEqual({ engine: 23, rom: n, match: false });
    expect(out).toMatchObject({ match: false, knownDifference: MON_CHANGE_SLIP_CLASS, matchExceptKnown: true });
    expect(out.info.monChangeSlips).toEqual([{ key: 0, engineAdvances: 23, romAdvances: n }]);
  });
  it("is a difference when the engine did not replay it (no lag), or the slip is outside the set", () => {
    expect(draftSummaryCompare(opt, rom(22), FRAMES())).toMatchObject({ matchExceptKnown: false, knownDifference: null });
    const out = draftSummaryCompare(opt, rom(21), { ...FRAMES(-1), keys: [{ ...FRAMES(-1).keys![0]!, lagAdvances: 22 }] });
    expect(out).toMatchObject({ matchExceptKnown: false, knownDifference: null });
  });
  it("is a difference when anything else differs: the mon shown, the page, the draws, the accepted flag, the keys", () => {
    for (const k of [{ mon: 4 }, { page: 1 }]) expect(draftSummaryCompare(opt, rom(22, {}, k), FRAMES(-1))).toMatchObject({ matchExceptKnown: false, knownDifference: null });
    expect(draftSummaryCompare(opt, rom(22, {}, { draws: 40 }), FRAMES(-1))).toMatchObject({ matchExceptKnown: false, knownDifference: null });
    expect(draftSummaryCompare(opt, rom(22, { slotBack: 2 }), FRAMES(-1))).toMatchObject({ matchExceptKnown: false, knownDifference: null });
    expect(draftSummaryCompare(opt, rom(22, { draws: 300 }), FRAMES(-1))).toMatchObject({ matchExceptKnown: false, knownDifference: null });
    expect(draftSummaryCompare(opt, rom(22, { keys: ["UP"] }), FRAMES(-1))).toMatchObject({ matchExceptKnown: false, knownDifference: null });
  });
  it("composes with the lag-frame class of the view's start", () => {
    const out = draftSummaryCompare(opt, rom(22, { fadeChanges: [[141, 1], [164, 0], [251, 1]] }), FRAMES(-1));
    expect(out.aToInput).toEqual({ engine: 63, rom: 64, match: false });
    expect(out.knownDifference).toBe(`rom-cpu-lag-frame-in+${MON_CHANGE_SLIP_CLASS}`);
  });
});
