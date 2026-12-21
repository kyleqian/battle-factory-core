// pty1e (docs/parity-mac/round-replay.md rpa11, "pty1e"): three party-visit input gates open one frame off the engine's constant on some ROM seeds (the list's open 66 against 67, the summary's second
// RIGHT 11 against 10, the B out of the summary 68 against 69, the list's B back to the action menu 77 against 78; press-phase sweeps). The class "rom-cpu-phase-party-gate" accepts exactly those rows (pty1d's lag rows beside them) and counts for
// matchExceptKnown, never match. Tier 1, no ROM; the rows are the stored seeds 2179965, 2179605 and 2179609 (Scene ON).
import { describe, expect, it } from "vitest";
import { PARTY_GATE_PHASE_CLASS, PARTY_WINDOW_LAG_CLASS, battleActionCompare, partyGatePhaseRows, type ActionPress, type ActionRecord } from "../tools/integration/actionReplay.ts";

type Row = [ActionPress["stage"], string, number, number, number | null, string];
const press = ([stage, key, cursorBefore, frame, toNextInput, after]: Row): ActionPress => ({ stage, key, frame, cursorBefore, toNextInput, draws: 0, after });
const rec = (action: string, rows: Row[], over: Partial<ActionRecord> = {}): ActionRecord => ({ turn: 0, action: action as ActionRecord["action"], end: "return", presses: rows.map(press), ...over });

const SUM_ENGINE: Row[] = [["menu", "DOWN", 0, 0, 2, "action:2"], ["menu", "A", 2, 2, 67, "party:0"], ["party", "DOWN", 0, 69, 2, "party:1"], ["party", "A", 1, 71, 2, "sub:0"], ["sub", "DOWN", 0, 73, 2, "sub:1"], ["sub", "A", 1, 75, 63, "summary:1"],
  ["summary", "RIGHT", 1, 138, 10, "summary:9"], ["summary", "RIGHT", 9, 148, 10, "summary:17"], ["summary", "DOWN", 17, 158, 24, "summary:18"], ["summary", "B", 18, 182, 69, "sub:0"], ["sub", "B", 0, 251, 2, "party:2"], ["party", "B", 2, 253, 78, "action:2"]];
// 2179965 (Scene OFF): the exit 68 against 69
const EXIT_ROM: Row[] = [["menu", "DOWN", 0, 0, 2, "action:2"], ["menu", "A", 2, 2, 67, "party:0"], ["party", "DOWN", 0, 69, 2, "party:1"], ["party", "A", 1, 71, 3, "sub:0"], ["sub", "DOWN", 0, 74, 2, "sub:1"], ["sub", "A", 1, 76, 63, "summary:1"],
  ["summary", "RIGHT", 1, 139, 10, "summary:9"], ["summary", "RIGHT", 9, 149, 10, "summary:17"], ["summary", "DOWN", 17, 159, 24, "summary:18"], ["summary", "B", 18, 183, 68, "sub:0"], ["sub", "B", 0, 251, 3, "party:2"], ["party", "B", 2, 254, 78, "action:2"]];
// 2179605 (Scene OFF): the second RIGHT 11 against 10
const PAGE_ROM: Row[] = [["menu", "DOWN", 0, 0, 2, "action:2"], ["menu", "A", 2, 2, 67, "party:0"], ["party", "DOWN", 0, 69, 2, "party:1"], ["party", "A", 1, 71, 3, "sub:0"], ["sub", "DOWN", 0, 74, 2, "sub:1"], ["sub", "A", 1, 76, 63, "summary:1"],
  ["summary", "RIGHT", 1, 139, 10, "summary:9"], ["summary", "RIGHT", 9, 149, 11, "summary:17"], ["summary", "DOWN", 17, 160, 24, "summary:18"], ["summary", "B", 18, 184, 69, "sub:0"], ["sub", "B", 0, 253, 3, "party:2"], ["party", "B", 2, 256, 78, "action:2"]];
// 2179609 (Scene ON): the open 66 against 67 and the exit 68 against 69
const OPEN_EXIT_ROM: Row[] = [["menu", "DOWN", 0, 0, 2, "action:2"], ["menu", "A", 2, 2, 66, "party:0"], ["party", "DOWN", 0, 68, 2, "party:1"], ["party", "A", 1, 70, 3, "sub:0"], ["sub", "DOWN", 0, 73, 2, "sub:1"], ["sub", "A", 1, 75, 63, "summary:1"],
  ["summary", "RIGHT", 1, 138, 10, "summary:9"], ["summary", "RIGHT", 9, 148, 10, "summary:17"], ["summary", "DOWN", 17, 158, 24, "summary:18"], ["summary", "B", 18, 182, 68, "sub:0"], ["sub", "B", 0, 250, 3, "party:2"], ["party", "B", 2, 253, 78, "action:2"]];
// 2179988 (Scene OFF) with its own 23-against-24 row (not classed) equal: the exit 68 against 69 and the return 77 against 78
const EXIT_RETURN_ROM: Row[] = [["menu", "DOWN", 0, 0, 2, "action:2"], ["menu", "A", 2, 2, 67, "party:0"], ["party", "DOWN", 0, 69, 2, "party:1"], ["party", "A", 1, 71, 3, "sub:0"], ["sub", "DOWN", 0, 74, 2, "sub:1"], ["sub", "A", 1, 76, 63, "summary:1"],
  ["summary", "RIGHT", 1, 139, 10, "summary:9"], ["summary", "RIGHT", 9, 149, 10, "summary:17"], ["summary", "DOWN", 17, 159, 24, "summary:18"], ["summary", "B", 18, 183, 68, "sub:0"], ["sub", "B", 0, 251, 3, "party:2"], ["party", "B", 2, 254, 77, "action:2"]];
const B_ENGINE: Row[] = [["menu", "DOWN", 0, 0, 2, "action:2"], ["menu", "A", 2, 2, 67, "party:0"], ["party", "B", 0, 69, 78, "action:2"]];
const B_ROM: Row[] = [["menu", "DOWN", 0, 0, 2, "action:2"], ["menu", "A", 2, 2, 66, "party:0"], ["party", "B", 0, 68, 78, "action:2"]];

const compare = (rom: ActionRecord, eng: ActionRecord) => (battleActionCompare([{ battle: 0, turn: 0, action: rom.action }], [rom], [eng], null).actions as Record<string, unknown>[])[0]!;
const mutate = (rows: Row[], i: number, f: (r: Row) => void): Row[] => rows.map((r, k) => { const c = [...r] as Row; if (k === i) f(c); return c; });
const shiftFrom = (rows: Row[], from: number, d: number): Row[] => rows.map((r, k) => { const c = [...r] as Row; if (k >= from) c[3] += d; return c; });
const sum = (rows: Row[]) => rec("party-summary", rows);

describe("pty1e party gate phase class", () => {
  it("accepts each proven shape with pty1d's lag rows beside it", () => {
    expect(partyGatePhaseRows(sum(EXIT_ROM), sum(SUM_ENGINE))).toBe(true);
    expect(partyGatePhaseRows(sum(PAGE_ROM), sum(SUM_ENGINE))).toBe(true);
    expect(partyGatePhaseRows(sum(OPEN_EXIT_ROM), sum(SUM_ENGINE))).toBe(true);
    expect(partyGatePhaseRows(rec("party-b", B_ROM), rec("party-b", B_ENGINE))).toBe(true);
  });
  it("rolls up as matchExceptKnown with the gate class, never match; a lag-only visit keeps pty1d's class", () => {
    for (const [rom, eng, firstDiff] of [[EXIT_ROM, SUM_ENGINE, 3], [PAGE_ROM, SUM_ENGINE, 3], [OPEN_EXIT_ROM, SUM_ENGINE, 1]] as const) {
      expect(compare(sum(rom), sum(eng))).toMatchObject({ match: false, matchExceptKnown: true, known: PARTY_GATE_PHASE_CLASS, firstDiff });
    }
    expect(compare(rec("party-b", B_ROM), rec("party-b", B_ENGINE))).toMatchObject({ match: false, matchExceptKnown: true, known: PARTY_GATE_PHASE_CLASS, firstDiff: 1 });
    const lagOnly = rows(SUM_ENGINE, [[3, 3], [10, 3]]);
    expect(compare(sum(lagOnly), sum(SUM_ENGINE))).toMatchObject({ matchExceptKnown: true, known: PARTY_WINDOW_LAG_CLASS });
    expect(partyGatePhaseRows(sum(lagOnly), sum(SUM_ENGINE))).toBe(false);
  });
  it("a clean run carries no class", () => {
    expect(partyGatePhaseRows(sum(SUM_ENGINE), sum(SUM_ENGINE))).toBe(false);
    expect(compare(sum(SUM_ENGINE), sum(SUM_ENGINE)).known).toBeUndefined();
  });
  it("accepts the return 77 against 78 beside the exit and alone, and rejects a 76 against 78, a 78 against 79 and a 77 on another row", () => {
    expect(partyGatePhaseRows(sum(EXIT_RETURN_ROM), sum(SUM_ENGINE))).toBe(true);
    expect(compare(sum(EXIT_RETURN_ROM), sum(SUM_ENGINE))).toMatchObject({ matchExceptKnown: true, known: PARTY_GATE_PHASE_CLASS });
    const returnOnly = mutate(SUM_ENGINE, 11, (c) => { c[4] = 77; });
    expect(partyGatePhaseRows(sum(returnOnly), sum(SUM_ENGINE))).toBe(true);
    expect(partyGatePhaseRows(sum(mutate(SUM_ENGINE, 11, (c) => { c[4] = 76; })), sum(SUM_ENGINE))).toBe(false);
    expect(partyGatePhaseRows(sum(mutate(SUM_ENGINE, 11, (c) => { c[4] = 79; })), sum(SUM_ENGINE))).toBe(false);
    // rpa14: the A on SUMMARY to the summary's first input, 62 against 63, is proven (sweep: 61 refused, 62 taken); 61 and 64 are not
    expect(partyGatePhaseRows(sum(shiftFrom(mutate(SUM_ENGINE, 5, (c) => { c[4] = 62; }), 6, -1)), sum(SUM_ENGINE))).toBe(true);
    expect(partyGatePhaseRows(sum(shiftFrom(mutate(SUM_ENGINE, 5, (c) => { c[4] = 61; }), 6, -2)), sum(SUM_ENGINE))).toBe(false);
    expect(partyGatePhaseRows(sum(shiftFrom(mutate(SUM_ENGINE, 5, (c) => { c[4] = 64; }), 6, 1)), sum(SUM_ENGINE))).toBe(false);
    const b77 = mutate(B_ENGINE, 2, (c) => { c[4] = 77; });
    expect(partyGatePhaseRows(rec("party-b", b77), rec("party-b", B_ENGINE))).toBe(true);
  });
  it("rejects a +2 (the exit 67 against 69, the second RIGHT 12 against 10, the open 65 against 67)", () => {
    expect(partyGatePhaseRows(sum(shiftFrom(mutate(EXIT_ROM, 9, (c) => { c[4] = 67; }), 10, -1)), sum(SUM_ENGINE))).toBe(false);
    expect(partyGatePhaseRows(sum(shiftFrom(mutate(PAGE_ROM, 7, (c) => { c[4] = 12; }), 8, 1)), sum(SUM_ENGINE))).toBe(false);
    expect(partyGatePhaseRows(rec("party-b", mutate(shiftFrom(B_ROM, 2, -1), 1, (c) => { c[4] = 65; })), rec("party-b", B_ENGINE))).toBe(false);
  });
  it("rejects the opposite direction (a ROM later at the exit and the open, earlier at the page) and a gate value on the wrong engine value", () => {
    expect(partyGatePhaseRows(sum(SUM_ENGINE), sum(EXIT_ROM))).toBe(false);
    expect(partyGatePhaseRows(sum(shiftFrom(mutate(SUM_ENGINE, 9, (c) => { c[4] = 70; }), 10, 1)), sum(SUM_ENGINE))).toBe(false);
    expect(partyGatePhaseRows(sum(shiftFrom(mutate(SUM_ENGINE, 7, (c) => { c[4] = 9; }), 8, -1)), sum(SUM_ENGINE))).toBe(false);
    const engine68 = mutate(SUM_ENGINE, 9, (c) => { c[4] = 70; });
    expect(partyGatePhaseRows(sum(EXIT_ROM), sum(shiftFrom(engine68, 10, 1)))).toBe(false);
  });
  it("rejects the same ROM values on a different row (a 68 on the first RIGHT, an 11 on the DOWN, a 66 on a party row, the 68 on the sub B)", () => {
    expect(partyGatePhaseRows(sum(shiftFrom(mutate(SUM_ENGINE, 6, (c) => { c[4] = 11; }), 7, 1).map((r, k) => (k === 3 || k === 10 ? ([...r.slice(0, 4), 3, r[5]] as Row) : r)) as Row[]), sum(SUM_ENGINE))).toBe(false);
    expect(partyGatePhaseRows(sum(shiftFrom(mutate(SUM_ENGINE, 8, (c) => { c[4] = 25; }), 9, 1)), sum(SUM_ENGINE))).toBe(false);
    expect(partyGatePhaseRows(sum(shiftFrom(mutate(SUM_ENGINE, 2, (c) => { c[4] = 66; }), 3, -1)), sum(SUM_ENGINE))).toBe(false);
  });
  it("rejects a cursor, key, stage, after, draws, frame-shift or row-count change", () => {
    expect(partyGatePhaseRows(sum(mutate(EXIT_ROM, 9, (c) => { c[2] = 17; })), sum(SUM_ENGINE))).toBe(false);
    expect(partyGatePhaseRows(sum(mutate(PAGE_ROM, 7, (c) => { c[5] = "summary:18"; })), sum(SUM_ENGINE))).toBe(false);
    expect(partyGatePhaseRows(sum(mutate(EXIT_ROM, 6, (c) => { c[1] = "LEFT"; })), sum(SUM_ENGINE))).toBe(false);
    expect(partyGatePhaseRows(sum(mutate(EXIT_ROM, 8, (c) => { c[0] = "sub"; })), sum(SUM_ENGINE))).toBe(false);
    const draws = sum(EXIT_ROM);
    draws.presses[9]!.draws = 1;
    expect(partyGatePhaseRows(draws, sum(SUM_ENGINE))).toBe(false);
    expect(partyGatePhaseRows(sum(mutate(EXIT_ROM, 10, (c) => { c[3] += 1; })), sum(SUM_ENGINE))).toBe(false);
    expect(partyGatePhaseRows(sum(mutate(EXIT_ROM, 4, (c) => { c[3] -= 1; })), sum(SUM_ENGINE))).toBe(false);
    expect(partyGatePhaseRows(sum(EXIT_ROM.slice(0, 11)), sum(SUM_ENGINE))).toBe(false);
  });
  it("rejects a gate row that repeats, other actions' rows, another end and a missing gate shift on a later row", () => {
    expect(partyGatePhaseRows({ ...sum(EXIT_ROM), action: "move-b" as ActionRecord["action"] }, { ...sum(SUM_ENGINE), action: "move-b" as ActionRecord["action"] })).toBe(false);
    expect(compare(sum(EXIT_ROM), sum(SUM_ENGINE))).toMatchObject({ matchExceptKnown: true });
    expect(compare(sum(EXIT_ROM), { ...sum(SUM_ENGINE), end: "stuck" })).toMatchObject({ match: false, matchExceptKnown: false });
    expect(compare({ ...sum(EXIT_ROM), end: "outcome" }, sum(SUM_ENGINE))).toMatchObject({ matchExceptKnown: false });
    expect(partyGatePhaseRows(sum(mutate(EXIT_ROM, 11, (c) => { c[3] = 255; })), sum(SUM_ENGINE))).toBe(false);
  });
  it("a cursor change in the same visit keeps the whole action out of the class", () => {
    const moved = mutate(PAGE_ROM, 8, (c) => { c[2] = 16; });
    expect(compare(sum(moved), sum(SUM_ENGINE))).toMatchObject({ match: false, matchExceptKnown: false });
  });
});

/** the engine's rows with the listed rows' toNextInput set (and every later frame shifted by the delta) */
function rows(base: Row[], changes: [number, number][]): Row[] {
  let shift = 0;
  return base.map((r, k) => {
    const c = [...r] as Row;
    c[3] += shift;
    const hit = changes.find(([i]) => i === k);
    if (hit !== undefined) { shift += hit[1] - (c[4] as number); c[4] = hit[1]; }
    return c;
  });
}
