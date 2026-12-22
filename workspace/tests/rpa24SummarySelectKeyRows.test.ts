// rpa24: a ROM key that stays inside the move select carries the pump's own reading (its ReadKeys ran, the cursor changed, the release was read): the compare rows use it.
import { describe, expect, it } from "vitest";
import { romKeyAccepted, summaryKeyRows, type EngineSummaryKey } from "../tools/integration/draftSummaryReplay.ts";

const down = { key: "DOWN", pressFrame: 100, nextFrame: 103, modeAtPress: "msel", modeAfter: "msel", page: 2, mon: 0, move: 1, accepted: true, readSpan: 2, draws: 3 };
const engineNarrow: EngineSummaryKey = { key: "DOWN", at: 10, readyAtPress: true, accepted: true, advances: 2, page: 2, mon: 0, move: 1, draws: 3 };
const engineDown: EngineSummaryKey = { key: "DOWN", at: 10, readyAtPress: true, accepted: true, advances: 3, page: 2, mon: 0, move: 1, draws: 3 };

describe("rpa24 the ROM's select key rows", () => {
  it("the pump's accepted flag wins over the frame gap and the mode: a read key that moved the cursor is accepted, a lost one is not, whatever the gap", () => {
    expect(romKeyAccepted({ ...down })).toBe(true);
    expect(romKeyAccepted({ ...down, accepted: false })).toBe(false);
    expect(romKeyAccepted({ ...down, nextFrame: 107, accepted: false })).toBe(false);
    expect(romKeyAccepted({ pressFrame: 100, accepted: true })).toBeNull();
  });
  it("a key log without the flag (stored drives) is read as before", () => {
    const { accepted: _a, ...old } = down;
    expect(romKeyAccepted({ ...old, nextFrame: 101 })).toBe(false);
    expect(romKeyAccepted(old)).toBe(true);
  });
  it("the three rows of an UP / DOWN in the select match when the ROM's read spacing, flag and cursor are the engine's", () => {
    const rows: Record<string, any> = {};
    summaryKeyRows([down], [engineNarrow], true, rows);
    expect(rows.key0Accepted.match).toBe(true);
    expect(rows.key0Advances).toMatchObject({ engine: 2, rom: 2, match: true });
    expect(rows.key0Shown).toMatchObject({ engine: [2, 0, 1], rom: [2, 0, 1], match: true });
  });
  it("the Advances row counts the ROM's read spacing (readSpan) for a select key and the press-to-next-input gap for every other key", () => {
    const rows: Record<string, any> = {};
    summaryKeyRows([down, { key: "RIGHT", pressFrame: 100, nextFrame: 110, page: 2, mon: 0 }], [engineDown, { ...engineDown, key: "RIGHT", advances: 10, move: null }], false, rows);
    expect(rows.key0Advances).toMatchObject({ engine: 3, rom: 2, match: false });
    expect(rows.key1Advances).toMatchObject({ engine: 10, rom: 10, match: true });
  });
  it("a ROM key read one advance after its press at the old cursor still differs (the old sampling)", () => {
    const rows: Record<string, any> = {};
    summaryKeyRows([{ ...down, nextFrame: 101, move: 0, accepted: false }], [engineDown], true, rows);
    expect(rows.key0Accepted.match).toBe(false);
    expect(rows.key0Advances.match).toBe(false);
    expect(rows.key0Shown.match).toBe(false);
  });
  it("the position switch's second cursor is the shown element", () => {
    const rows: Record<string, any> = {};
    summaryKeyRows([{ ...down, modeAtPress: "swit", modeAfter: "swit", move: 0, move2: 2 }], [{ ...engineDown, move: 0, move2: 2 }], false, rows);
    expect(rows.key0Shown).toMatchObject({ engine: [2, 0, 0, 2], rom: [2, 0, 0, 2], match: true });
  });
});
