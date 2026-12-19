// rpa1 option 2 (docs/parity-mac/round-replay.md, "The rental screen's menu variants"): REPLAY_DRAFT_MENU=R:variant, its parsing, the compare and the engine's own measurement. Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { draftMenuCompare, parseDraftMenu, type EngineDraftMenu } from "../tools/integration/draftMenuReplay.ts";
import { measureEngineDraftMenu } from "../tools/integration/draftMenuFrames.ts";

describe("rpa1 the menu option", () => {
  it("parses R:variant (any case) and rejects the rest", () => {
    expect(parseDraftMenu("2:close")).toEqual({ round: 2, variant: "close" });
    expect(parseDraftMenu("3:OTHERS")).toEqual({ round: 3, variant: "others" });
    expect(parseDraftMenu("2:Deselect")).toEqual({ round: 2, variant: "deselect" });
    expect(parseDraftMenu(undefined)).toBeNull();
    expect(parseDraftMenu("")).toBeNull();
    for (const bad of ["1:close", "2:summary", "2", "close", "2:close:5", "x:close"]) expect(() => parseDraftMenu(bad)).toThrow();
  });
});

describe("rpa1 the menu compare", () => {
  const opt = { round: 2, variant: "close" as const };
  const eng: EngineDraftMenu = { nextInput: 19, draws: 19, selected: [0, 0, 0, 0, 0, 0], cursor: 0 };
  const rom = { done: true, variant: "close", nextInput: 19, draws: 19, selected: [0, 0, 0, 0, 0, 0], cursor: 0 };
  it("equal rows are a match; any one frame off is a difference with no class", () => {
    expect(draftMenuCompare(opt, rom, eng)).toMatchObject({ match: true, matchExceptKnown: true, knownDifference: null });
    expect(draftMenuCompare(opt, { ...rom, nextInput: 20 }, eng)).toMatchObject({ match: false, matchExceptKnown: false, nextInput: { engine: 19, rom: 20, match: false } });
    expect(draftMenuCompare(opt, { ...rom, draws: 20 }, eng)).toMatchObject({ match: false, draws: { match: false } });
    expect(draftMenuCompare(opt, { ...rom, selected: [1, 0, 0, 0, 0, 0] }, eng)).toMatchObject({ match: false, selected: { match: false } });
    expect(draftMenuCompare(opt, { ...rom, cursor: 1 }, eng)).toMatchObject({ match: false, cursor: { match: false } });
  });
  it("a run that never reached the draft is reported, not failed; an unfinished script is a difference", () => {
    expect(draftMenuCompare(opt, null, eng)).toMatchObject({ checked: false, match: true });
    expect(draftMenuCompare(opt, { ...rom, done: false }, eng)).toMatchObject({ match: false, done: { match: false } });
  });
});

describe("rpa1 the engine's menu variants (ROM-measured: 19 advances after B or OTHERS, 20 after the DESELECT)", () => {
  it("close, others: nothing rented, the cursor stays; deselect: the rent is taken back", () => {
    expect(measureEngineDraftMenu({ variant: "close" })).toEqual({ nextInput: 19, draws: 19, selected: [0, 0, 0, 0, 0, 0], cursor: 0 });
    expect(measureEngineDraftMenu({ variant: "others" })).toEqual({ nextInput: 19, draws: 19, selected: [0, 0, 0, 0, 0, 0], cursor: 0 });
    expect(measureEngineDraftMenu({ variant: "deselect" })).toEqual({ nextInput: 20, draws: 20, selected: [0, 0, 0, 0, 0, 0], cursor: 0 });
  });
});
