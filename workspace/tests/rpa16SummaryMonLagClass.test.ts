// rpa16 (docs/parity-mac/round-replay.md "rpa16"): a summary mon change takes the ROM a CPU-time-dependent 22..24 frames to the next input (Skills mostly 24, the engine's 23; swept with ROM_REPLAY_SUMMARY_KEY_DELAY).
// The class "rom-cpu-lag-frame-summary-mon" accepts exactly the measured ROM durations per page on a mon-change row, later frames shifted, everything else equal; it counts for matchExceptKnown, never match. Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { SUMMARY_MON_LAG_CLASS, battleActionCompare, summaryMonLagRows, type ActionPress, type ActionRecord } from "../tools/integration/actionReplay.ts";

type Row = [ActionPress["stage"], string, number, number, number | null, string];
const press = ([stage, key, cursorBefore, frame, toNextInput, after]: Row): ActionPress => ({ stage, key, frame, cursorBefore, toNextInput, draws: 0, after });
const rec = (rows: Row[], action = "summary-mon"): ActionRecord => ({ turn: 0, action: action as ActionRecord["action"], end: "return", presses: rows.map(press) });
const compare = (rom: ActionRecord, eng: ActionRecord) => (battleActionCompare([{ battle: 0, turn: 0, action: rom.action }], [rom], [eng], null).actions as Record<string, unknown>[])[0]!;

// engine: Info mon change 23, RIGHT to Skills, Skills mon change 23, RIGHT to Moves, Moves mon change 24, B
const ENGINE: Row[] = [["summary", "DOWN", 0, 0, 23, "summary:1"], ["summary", "RIGHT", 1, 23, 10, "summary:9"], ["summary", "DOWN", 9, 33, 23, "summary:10"], ["summary", "RIGHT", 10, 56, 10, "summary:18"],
  ["summary", "DOWN", 18, 66, 24, "summary:19"], ["summary", "B", 19, 90, 68, "sub:0"]];
const withDur = (rows: Row[], durs: Record<number, number>): Row[] => {
  let shift = 0;
  return rows.map((r, i) => { const c = [...r] as Row; c[3] += shift; if (durs[i] !== undefined) { shift += durs[i]! - (c[4] as number); c[4] = durs[i]!; } return c; });
};

describe("rpa16 summary mon change lag class", () => {
  it("accepts the measured durations per page with later frames shifted", () => {
    expect(summaryMonLagRows(rec(withDur(ENGINE, { 2: 24 })), rec(ENGINE))).toBe(true);
    expect(summaryMonLagRows(rec(withDur(ENGINE, { 0: 22, 2: 24, 4: 23 })), rec(ENGINE))).toBe(true);
    expect(summaryMonLagRows(rec(withDur(ENGINE, { 2: 22 })), rec(ENGINE))).toBe(true);
  });
  it("rolls up as matchExceptKnown with the class, never match", () => {
    expect(compare(rec(withDur(ENGINE, { 2: 24 })), rec(ENGINE))).toMatchObject({ match: false, matchExceptKnown: true, known: SUMMARY_MON_LAG_CLASS, firstDiff: 2 });
  });
  it("rejects what was not measured: 25, Info 24, Moves 22, an unshifted later frame, another action, no lag row", () => {
    expect(summaryMonLagRows(rec(withDur(ENGINE, { 2: 25 })), rec(ENGINE))).toBe(false);
    expect(summaryMonLagRows(rec(withDur(ENGINE, { 0: 24 })), rec(ENGINE))).toBe(false);
    expect(summaryMonLagRows(rec(withDur(ENGINE, { 4: 22 })), rec(ENGINE))).toBe(false);
    const unshifted = ENGINE.map((r, i) => (i === 2 ? ([...r.slice(0, 4), 24, r[5]] as Row) : r));
    expect(summaryMonLagRows(rec(unshifted), rec(ENGINE))).toBe(false);
    expect(summaryMonLagRows(rec(withDur(ENGINE, { 2: 24 }), "summary-pages"), rec(ENGINE, "summary-pages"))).toBe(false);
    expect(summaryMonLagRows(rec(ENGINE), rec(ENGINE))).toBe(false);
  });
  it("rejects a differing cursor, key or page change even with a class duration", () => {
    const rom = withDur(ENGINE, { 2: 24 });
    expect(summaryMonLagRows(rec(rom.map((r, i) => (i === 3 ? ([...r.slice(0, 5), "summary:17"] as Row) : r))), rec(ENGINE))).toBe(false);
    expect(summaryMonLagRows(rec(rom.map((r, i) => (i === 1 ? ([r[0], "LEFT", ...r.slice(2)] as Row) : r))), rec(ENGINE))).toBe(false);
    // a RIGHT row (page change) with a mon-change duration is not a mon change
    expect(summaryMonLagRows(rec(withDur(ENGINE, { 1: 11 })), rec(ENGINE))).toBe(false);
  });
});
