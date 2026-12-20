// rpa8 (docs/parity-mac/round-replay.md, "The rental screen's menu variants"): REPLAY_DRAFT_MENU=R:decline[:a|b] (D12) and R:noop[:KEYS[:rents]] (D4): parsing, the compare, and the engine's measure on a press schedule. Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { draftMenuCompare, parseDraftMenu, type DraftActionOption, type EngineDraftAction } from "../tools/integration/draftMenuReplay.ts";
import { measureEngineDraftAction } from "../tools/integration/draftActionFrames.ts";

describe("rpa8 the action options", () => {
  it("parses decline[:a|b] and noop[:KEYS[:rents]] (any case); the old variants are unchanged", () => {
    expect(parseDraftMenu("2:decline")).toEqual({ round: 2, variant: "decline", via: "A" });
    expect(parseDraftMenu("3:Decline:b")).toEqual({ round: 3, variant: "decline", via: "B" });
    expect(parseDraftMenu("2:noop")).toEqual({ round: 2, variant: "noop", keys: ["UP", "DOWN", "L", "R", "SELECT", "START"], rents: 0 });
    expect(parseDraftMenu("2:noop:select+start")).toEqual({ round: 2, variant: "noop", keys: ["SELECT", "START"], rents: 0 });
    expect(parseDraftMenu("2:noop:UP+R:2")).toEqual({ round: 2, variant: "noop", keys: ["UP", "R"], rents: 2 });
    expect(parseDraftMenu("2:noop::1")).toMatchObject({ rents: 1 });
    expect(parseDraftMenu("2:close")).toEqual({ round: 2, variant: "close" });
  });
  it("rejects the rest", () => {
    for (const bad of ["1:decline", "2:decline:c", "2:decline:a:b", "2:noop:A", "2:noop:UP:3", "2:noop:UP:x", "2:noop:UP:1:1", "2:noop:LEFT"]) expect(() => parseDraftMenu(bad)).toThrow();
  });
});

describe("rpa8 the action compare", () => {
  const decline: DraftActionOption = { round: 2, variant: "decline", via: "A" };
  const eng: EngineDraftAction = { ready: [["A", 0], ["DOWN", 25]], sent: [["A", 0], ["DOWN", 25]], nextInput: 20, draws: 20, selected: [1, 2, 0, 0, 0, 0], cursor: 2, balls: [[0, 0], [1, 0]] };
  const rom = { done: true, variant: "decline", presses: [[0, "A", 0], [25, "DOWN", 25]], nextInput: 20, draws: 20, selected: [1, 2, 0, 0, 0, 0], cursor: 2, balls: [[0, 0, 32, 1, 8, 6], [1, 0, 0, 1, 16, 0]] };
  it("equal rows match; one frame, draw, pick, cursor, ball or ready frame off is a difference", () => {
    expect(draftMenuCompare(decline, rom, eng)).toMatchObject({ match: true, matchExceptKnown: true, knownDifference: null });
    expect(draftMenuCompare(decline, { ...rom, nextInput: 21 }, eng)).toMatchObject({ match: false, nextInput: { engine: 20, rom: 21 } });
    expect(draftMenuCompare(decline, { ...rom, draws: 19 }, eng)).toMatchObject({ match: false, draws: { match: false } });
    expect(draftMenuCompare(decline, { ...rom, selected: [1, 0, 0, 0, 0, 0] }, eng)).toMatchObject({ match: false, selected: { match: false } });
    expect(draftMenuCompare(decline, { ...rom, cursor: 1 }, eng)).toMatchObject({ match: false, cursor: { match: false } });
    expect(draftMenuCompare(decline, { ...rom, balls: [[0, 0, 0, 1, 8, 6], [1, 16, 0, 1, 16, 0]] }, eng)).toMatchObject({ match: false, balls: { match: false } });
    expect(draftMenuCompare(decline, { ...rom, presses: [[0, "A", 0], [25, "DOWN", 26]] }, eng)).toMatchObject({ match: false, ready: { match: false } });
  });
  it("a missing engine measure is never a match; an unfinished or unreached run is reported", () => {
    expect(draftMenuCompare(decline, rom, null)).toMatchObject({ match: false, timed: false });
    expect(draftMenuCompare(decline, { ...rom, done: false }, eng)).toMatchObject({ match: false, done: { match: false } });
    expect(draftMenuCompare(decline, null, eng)).toMatchObject({ checked: false, match: true });
  });
  it("balls: the engine's tile 1 advance behind the ROM's sprite is the display lag (a known class, bal1); 2 behind, any other tile or a missing ball is a difference", () => {
    const romTrace = (tiles: number[]) => tiles.map((t, i) => [i, [[0, t]]]);
    const base = { ...rom, balls: [[0, 32, 0, 0, 0, 0]], ballTrace: romTrace([0, 16, 0, 32, 0, 0]) };
    const lagged: EngineDraftAction = { ...eng, balls: [[0, 0]], ballTrace: [[0, [[0, 0]]], [1, [[0, 0]]], [2, [[0, 16]]], [3, [[0, 0]]], [4, [[0, 32]]], [5, [[0, 0]]]] };
    const trail2: EngineDraftAction = { ...lagged, ballTrace: [[0, [[0, 0]]], [1, [[0, 0]]], [2, [[0, 0]]], [3, [[0, 16]]], [4, [[0, 0]]], [5, [[0, 32]]]] };
    expect(draftMenuCompare(decline, base, trail2)).toMatchObject({ match: false, knownDifference: null, matchExceptKnown: false, ballLag: { match: false } });
    expect(draftMenuCompare(decline, base, lagged)).toMatchObject({ match: false, knownDifference: "ball-display-lag", matchExceptKnown: true, ballLag: { match: true }, ballTrace: { match: false } });
    const wrong: EngineDraftAction = { ...lagged, ballTrace: [[0, [[0, 0]]], [1, [[0, 0]]], [2, [[0, 0]]], [3, [[0, 16]]], [4, [[0, 0]]], [5, [[0, 16]]]] };
    expect(draftMenuCompare(decline, base, wrong)).toMatchObject({ match: false, knownDifference: null, matchExceptKnown: false, ballLag: { match: false } });
    expect(draftMenuCompare(decline, base, { ...lagged, ballTrace: [[0, [[0, 0]]], [1, []]] })).toMatchObject({ matchExceptKnown: false, ballLag: { match: false } });
  });
  it("noop rows: key rows, the no-reaction row and the state after; L under L=A is recorded as skipped and not compared", () => {
    const opt: DraftActionOption = { round: 2, variant: "noop", keys: ["UP", "L"], rents: 0 };
    const e: EngineDraftAction = { ready: [["UP", 0]], sent: [["UP", 0]], keyRows: [{ key: "UP", idx: 0, nextInput: 1, draws: 1, cursor: 0, selected: [0, 0, 0, 0, 0, 0], reacted: false }], selected: [0, 0, 0, 0, 0, 0], cursor: 0, balls: [] };
    const r = { done: true, variant: "noop", presses: [[0, "UP", 0]], keyRows: [{ key: "UP", idx: 0, nextInput: 1, draws: 1, cursor: 0, selected: [0, 0, 0, 0, 0, 0] }, { key: "L", skipped: "L_EQUALS_A" }], selected: [0, 0, 0, 0, 0, 0], cursor: 0, balls: [] };
    expect(draftMenuCompare(opt, r, e)).toMatchObject({ match: true });
    expect(draftMenuCompare(opt, { ...r, keyRows: [{ ...r.keyRows[0], nextInput: 2 }, r.keyRows[1]] }, e)).toMatchObject({ match: false, keyRows: { match: false } });
    expect(draftMenuCompare(opt, r, { ...e, keyRows: [{ ...e.keyRows![0]!, reacted: true }] })).toMatchObject({ match: false, noReaction: { match: false } });
  });
});

describe("rpa8 the engine's measure on a press schedule", () => {
  // the ROM's three-rental schedule of the 2999800 view (round 2): rentals at slots 0, 1, 2, then NO via A
  const presses = [[0, "A", 0], [25, "DOWN", 25], [33, "A", 26], [53, "RIGHT", 53], [61, "A", 55], [86, "DOWN", 86], [94, "A", 87], [114, "RIGHT", 114], [122, "A", 117], [147, "DOWN", 147], [155, "A", 148], [200, "DOWN", 200], [208, "A", 201]] as const;
  it("decline: the two rents stay, 20 advances to the next input, 20 draws", () => {
    const m = measureEngineDraftAction({ round: 2, variant: "decline", via: "A" }, { presses });
    expect(m).toMatchObject({ nextInput: 20, draws: 20, selected: [1, 2, 0, 0, 0, 0], cursor: 2 });
    expect(m.sent.map((s) => s[0])).toEqual(presses.map((p) => p[1]));
  });
  it("noop: the no-op keys change nothing the screen keeps", () => {
    const m = measureEngineDraftAction({ round: 2, variant: "noop", keys: ["UP", "R", "START"], rents: 0 }, { presses: [[0, "UP", 0], [10, "R", 10], [20, "START", 20]] });
    expect(m.keyRows?.map((k) => k.key)).toEqual(["UP", "R", "START"]);
    expect(m.keyRows?.every((k) => !k.reacted && k.nextInput === 1 && k.draws === 1)).toBe(true);
    expect(m.selected).toEqual([0, 0, 0, 0, 0, 0]);
  });
});
