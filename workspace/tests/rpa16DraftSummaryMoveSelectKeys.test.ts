// rpa16: the rental SUMMARY's keys beyond page / mon presses: A on a Moves page (the move select), UP / DOWN in it, B closing it, SELECT / START (no-ops). Tier 1, no ROM: the option parse, and
// the engine's replay of those keys on the draft summary (draftSummaryFrames.ts) with the select's cursor in the shown row.
import { describe, expect, it } from "vitest";
import { parseDraftSummaryKeys, draftSummaryCompare, type DraftSummaryOption } from "../tools/integration/draftSummaryReplay.ts";
import { measureEngineDraftSummary } from "../tools/integration/draftSummaryFrames.ts";

const first: DraftSummaryOption = { round: 2, slot: 0, rents: 0 };

describe("rpa16 --draft-summary-keys", () => {
  it("accepts A, B, SELECT and START (with a delay) beside the page / mon keys", () => {
    expect(parseDraftSummaryKeys("right,RIGHT,a,DOWN,UP+3,B,SELECT,START+13", first)).toEqual(["RIGHT", "RIGHT", "A", "DOWN", "UP+3", "B", "SELECT", "START+13"]);
  });
  it("still refuses L / R, a delay past 13 and 13 keys (rpa23: the cap went 8 -> 12 for the move position switch key lists)", () => {
    for (const bad of ["L", "R", "A+14", "SELECT+", "A,A,A,A,A,A,A,A,A,A,A,A,A"]) expect(() => parseDraftSummaryKeys(bad, first)).toThrow(/draft-summary-keys/);
  });
});

describe("rpa16 the engine's draft summary plays the move-select keys", () => {
  // the ROM drive's keys at their advances: RIGHT RIGHT (Moves), A (select), DOWN, DOWN, B (close)
  const keys = [{ key: "RIGHT", at: 63 }, { key: "RIGHT", at: 74 }, { key: "A", at: 100 }, { key: "DOWN", at: 110 }, { key: "DOWN", at: 120 }, { key: "B", at: 130 }, { key: "SELECT", at: 160 }, { key: "START", at: 170 }];
  const frames = measureEngineDraftSummary(260, keys);
  it("opens the select on A, moves its cursor, closes it on B, and SELECT / START change nothing", () => {
    const rows = frames.keys!;
    expect(rows.map((r) => r.key)).toEqual(keys.map((k) => k.key));
    expect(rows[1]!.page).toBe(2);
    expect(rows[2]!.move).toBe(0);
    expect(rows[3]!.move).toBe(1);
    expect(rows[4]!.move).toBe(2);
    expect(rows[5]!.move).toBeNull();
    for (const i of [6, 7]) expect(rows[i]).toMatchObject({ page: 2, mon: 0, move: null, accepted: false });
    expect(frames.summaryClosed).toBe(true);
  });
  it("without the A the same DOWN is a mon change, so the select really is what the rows show", () => {
    const plain = measureEngineDraftSummary(260, [{ key: "RIGHT", at: 63 }, { key: "RIGHT", at: 74 }, { key: "DOWN", at: 100 }]);
    expect(plain.keys![2]).toMatchObject({ page: 2, mon: 1, move: null });
  });
  it("compares the select's cursor against the ROM's firstMoveIndex only while the ROM's task is the select's", () => {
    const k = frames.keys!;
    const romKey = (i: number, mode: string, move: number) => ({ key: k[i]!.key, pressFrame: 100 + k[i]!.at, nextFrame: 100 + k[i]!.at + (k[i]!.advances ?? 1), page: k[i]!.page, mon: k[i]!.mon, move, modeAfter: mode, draws: k[i]!.draws });
    const shown = (rom: any) => (draftSummaryCompare({ ...first }, rom, frames) as any)[`key3Shown`];
    const base = { done: true, openFrame: 5, aFrame: 100, slot: 0, rents: 0, round: 2, keys: keys.map((x) => x.key), keyLog: keys.map((_, i) => romKey(i, k[i]!.move === null ? "summary" : "msel", k[i]!.move ?? 0)) };
    expect(shown(base)).toMatchObject({ match: true, engine: [2, 0, 1], rom: [2, 0, 1] });
    expect(shown({ ...base, keyLog: base.keyLog.map((x, i) => (i === 3 ? { ...x, move: 2 } : x)) })).toMatchObject({ match: false });
  });
});

describe("rpa19 the B closing the select: the engine's input is back one advance after the press, as the ROM's task switch (CloseMoveSelectMode, pokemon_summary_screen.c:2021)", () => {
  const closes = measureEngineDraftSummary(260, [{ key: "RIGHT", at: 63 }, { key: "RIGHT", at: 74 }, { key: "A", at: 100 }, { key: "DOWN", at: 110 }, { key: "B", at: 130 }, { key: "DOWN", at: 160 }]);
  it("the B row takes 1 advance (a repeated-B probe made it 2: the held B is no new press), the A / DOWN rows keep theirs", () => {
    const rows = closes.keys!;
    expect(rows[4]).toMatchObject({ key: "B", accepted: true, move: null, advances: 1 });
    expect(rows[2]!.advances).toBe(3);
    expect(rows[3]!.advances).toBe(3);
  });
  it("the key after the B is a mon change taken at once", () => {
    expect(closes.keys![5]).toMatchObject({ key: "DOWN", mon: 1, accepted: true });
  });
});
