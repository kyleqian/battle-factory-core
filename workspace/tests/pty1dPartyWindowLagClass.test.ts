// pty1d (docs/parity-mac/round-replay.md rpa11 (d)): after the A on a party Pokemon and after the B out of its window the ROM's next input is 3 frames, the engine's 2 (a ROM lag frame).
// The class "rom-cpu-lag-frame-party-window" accepts exactly that shape for party-sub-b / party-summary and counts for matchExceptKnown, never match. Tier 1, no ROM.
import { describe, expect, it } from "vitest";
import { PARTY_WINDOW_LAG_CLASS, battleActionCompare, partyWindowLagRows, type ActionPress, type ActionRecord } from "../tools/integration/actionReplay.ts";

type Row = [ActionPress["stage"], string, number, number, number | null, string];
const press = ([stage, key, cursorBefore, frame, toNextInput, after]: Row): ActionPress => ({ stage, key, frame, cursorBefore, toNextInput, draws: 0, after });
const rec = (action: "party-sub-b" | "party-summary", rows: Row[], over: Partial<ActionRecord> = {}): ActionRecord => ({ turn: 0, action, end: "return", presses: rows.map(press), ...over });

// seed 2179930 (dmx1): the engine's rows and the ROM's with both lag frames
const SUB_B_ENGINE: Row[] = [["menu", "DOWN", 0, 0, 2, "action:2"], ["menu", "A", 2, 2, 67, "party:0"], ["party", "DOWN", 0, 69, 2, "party:1"], ["party", "A", 1, 71, 2, "sub:0"], ["sub", "B", 0, 73, 2, "party:1"], ["party", "B", 1, 75, 78, "action:2"]];
const SUB_B_ROM: Row[] = [["menu", "DOWN", 0, 0, 2, "action:2"], ["menu", "A", 2, 2, 67, "party:0"], ["party", "DOWN", 0, 69, 2, "party:1"], ["party", "A", 1, 71, 3, "sub:0"], ["sub", "B", 0, 74, 3, "party:1"], ["party", "B", 1, 77, 78, "action:2"]];
// seed 2179932 (dmx1): party-summary, lag at row 3 and row 10
const SUM_ENGINE: Row[] = [["menu", "DOWN", 0, 0, 2, "action:2"], ["menu", "A", 2, 2, 67, "party:0"], ["party", "DOWN", 0, 69, 2, "party:1"], ["party", "A", 1, 71, 2, "sub:0"], ["sub", "DOWN", 0, 73, 2, "sub:1"], ["sub", "A", 1, 75, 63, "summary:1"],
  ["summary", "RIGHT", 1, 138, 10, "summary:9"], ["summary", "RIGHT", 9, 148, 10, "summary:17"], ["summary", "DOWN", 17, 158, 24, "summary:18"], ["summary", "B", 18, 182, 69, "sub:0"], ["sub", "B", 0, 251, 2, "party:2"], ["party", "B", 2, 253, 78, "action:2"]];
const SUM_ROM: Row[] = [["menu", "DOWN", 0, 0, 2, "action:2"], ["menu", "A", 2, 2, 67, "party:0"], ["party", "DOWN", 0, 69, 2, "party:1"], ["party", "A", 1, 71, 3, "sub:0"], ["sub", "DOWN", 0, 74, 2, "sub:1"], ["sub", "A", 1, 76, 63, "summary:1"],
  ["summary", "RIGHT", 1, 139, 10, "summary:9"], ["summary", "RIGHT", 9, 149, 10, "summary:17"], ["summary", "DOWN", 17, 159, 24, "summary:18"], ["summary", "B", 18, 183, 69, "sub:0"], ["sub", "B", 0, 252, 3, "party:2"], ["party", "B", 2, 255, 78, "action:2"]];

const row = (rom: ActionRecord, eng: ActionRecord) => battleActionCompare([{ battle: 0, turn: 0, action: rom.action }], [rom], [eng], null).actions as Record<string, unknown>[];
const mutate = (rows: Row[], i: number, f: (r: Row) => void): Row[] => rows.map((r, k) => { const c = [...r] as Row; if (k === i) f(c); return c; });
/** shift the frames of rows from `from` on by d */
const shiftFrom = (rows: Row[], from: number, d: number): Row[] => rows.map((r, k) => { const c = [...r] as Row; if (k >= from) c[3] += d; return c; });

describe("pty1d party window lag-frame class", () => {
  it("accepts the (d) shape (sub-b: both window rows 3 against 2; summary: rows 3 and 10, the frames between shifted)", () => {
    expect(partyWindowLagRows(rec("party-sub-b", SUB_B_ROM), rec("party-sub-b", SUB_B_ENGINE))).toBe(true);
    expect(partyWindowLagRows(rec("party-summary", SUM_ROM), rec("party-summary", SUM_ENGINE))).toBe(true);
  });
  it("rolls up as matchExceptKnown, never match", () => {
    const out = battleActionCompare([{ battle: 0, turn: 0, action: "party-summary" }], [rec("party-summary", SUM_ROM)], [rec("party-summary", SUM_ENGINE)], null);
    const [a] = out.actions as Record<string, unknown>[];
    expect(a).toMatchObject({ match: false, matchExceptKnown: true, known: PARTY_WINDOW_LAG_CLASS, firstDiff: 3 });
    expect(out).toMatchObject({ match: false, matchExceptKnown: true });
  });
  it("a clean run is a plain match and carries no class", () => {
    expect(partyWindowLagRows(rec("party-sub-b", SUB_B_ENGINE), rec("party-sub-b", SUB_B_ENGINE))).toBe(false);
    const [a] = row(rec("party-sub-b", SUB_B_ENGINE), rec("party-sub-b", SUB_B_ENGINE));
    expect(a).toMatchObject({ match: true, matchExceptKnown: true, firstDiff: null });
    expect(a!.known).toBeUndefined();
  });
  it("one lag row alone (the other window row equal) is accepted", () => {
    const romOneLag: Row[] = [...SUB_B_ENGINE.slice(0, 3), ["party", "A", 1, 71, 3, "sub:0"], ["sub", "B", 0, 74, 2, "party:1"], ["party", "B", 1, 76, 78, "action:2"]];
    expect(partyWindowLagRows(rec("party-sub-b", romOneLag), rec("party-sub-b", SUB_B_ENGINE))).toBe(true);
  });
  it("rejects a 4-vs-2", () => {
    const r = mutate(SUB_B_ROM, 3, (c) => { c[4] = 4; });
    const shifted = shiftFrom(r, 4, 1);
    expect(partyWindowLagRows(rec("party-sub-b", shifted), rec("party-sub-b", SUB_B_ENGINE))).toBe(false);
    expect(row(rec("party-sub-b", shifted), rec("party-sub-b", SUB_B_ENGINE))[0]).toMatchObject({ match: false, matchExceptKnown: false });
  });
  it("rejects a 3 against anything but 2, and a 2-vs-3 (the ROM faster)", () => {
    expect(partyWindowLagRows(rec("party-sub-b", SUB_B_ENGINE), rec("party-sub-b", SUB_B_ROM))).toBe(false);
    const engine3 = shiftFrom(mutate(SUB_B_ENGINE, 3, (c) => { c[4] = 3; }), 4, 1);
    const rom4 = shiftFrom(mutate(SUB_B_ROM, 3, (c) => { c[4] = 4; }), 4, 1);
    expect(partyWindowLagRows(rec("party-sub-b", rom4), rec("party-sub-b", engine3))).toBe(false);
  });
  it("rejects a +1 on another row (and a +1 on the window rows that is not 3 against 2)", () => {
    for (const i of [0, 1, 2, 5]) {
      const rom = mutate(SUB_B_ROM, i, (c) => { c[4] = (c[4] as number) + 1; });
      expect(partyWindowLagRows(rec("party-sub-b", shiftFrom(rom, i + 1, 1)), rec("party-sub-b", SUB_B_ENGINE))).toBe(false);
    }
    for (const i of [1, 2, 3, 4, 5, 8, 9]) {
      const rom = mutate(SUM_ROM, i, (c) => { c[4] = (c[4] as number) + 1; });
      expect(partyWindowLagRows(rec("party-summary", shiftFrom(rom, i + 1, 1)), rec("party-summary", SUM_ENGINE))).toBe(false);
    }
  });
  it("rejects a frame shift that is not the sum of the lags before the row", () => {
    expect(partyWindowLagRows(rec("party-sub-b", mutate(SUB_B_ROM, 4, (c) => { c[3] += 1; })), rec("party-sub-b", SUB_B_ENGINE))).toBe(false);
    expect(partyWindowLagRows(rec("party-sub-b", mutate(SUB_B_ROM, 2, (c) => { c[3] += 1; })), rec("party-sub-b", SUB_B_ENGINE))).toBe(false);
  });
  it("rejects a cursor, key, stage, draws or after change, and a row-count change", () => {
    const cursor = mutate(SUB_B_ROM, 3, (c) => { c[2] = 2; });
    expect(partyWindowLagRows(rec("party-sub-b", cursor), rec("party-sub-b", SUB_B_ENGINE))).toBe(false);
    const after = mutate(SUB_B_ROM, 4, (c) => { c[5] = "party:2"; });
    expect(partyWindowLagRows(rec("party-sub-b", after), rec("party-sub-b", SUB_B_ENGINE))).toBe(false);
    const afterOpen = mutate(SUB_B_ROM, 3, (c) => { c[5] = "sub:1"; });
    expect(partyWindowLagRows(rec("party-sub-b", afterOpen), rec("party-sub-b", SUB_B_ENGINE))).toBe(false);
    const key = mutate(SUB_B_ROM, 5, (c) => { c[1] = "A"; });
    expect(partyWindowLagRows(rec("party-sub-b", key), rec("party-sub-b", SUB_B_ENGINE))).toBe(false);
    const draws = rec("party-sub-b", SUB_B_ROM);
    draws.presses[4]!.draws = 1;
    expect(partyWindowLagRows(draws, rec("party-sub-b", SUB_B_ENGINE))).toBe(false);
    expect(partyWindowLagRows(rec("party-sub-b", SUB_B_ROM.slice(0, 5)), rec("party-sub-b", SUB_B_ENGINE))).toBe(false);
    const summaryRow = mutate(SUM_ROM, 5, (c) => { c[5] = "summary:2"; });
    expect(partyWindowLagRows(rec("party-summary", summaryRow), rec("party-summary", SUM_ENGINE))).toBe(false);
  });
  it("rejects other actions, other ends and the other window-less rows", () => {
    expect(partyWindowLagRows({ ...rec("party-sub-b", SUB_B_ROM), action: "party-b" }, { ...rec("party-sub-b", SUB_B_ENGINE), action: "party-b" })).toBe(false);
    expect(row(rec("party-sub-b", SUB_B_ROM), rec("party-sub-b", SUB_B_ENGINE, { end: "stuck" }))[0]).toMatchObject({ match: false, matchExceptKnown: false });
    expect(row(rec("party-sub-b", SUB_B_ROM, { end: "outcome" }), rec("party-sub-b", SUB_B_ENGINE))[0]).toMatchObject({ matchExceptKnown: false });
    // the summary's own exits (B out of SUMMARY, A on SUMMARY) are not window rows
    const sumB = mutate(SUM_ROM, 9, (c) => { c[4] = 70; });
    expect(partyWindowLagRows(rec("party-summary", shiftFrom(sumB, 10, 1)), rec("party-summary", SUM_ENGINE))).toBe(false);
  });
});
