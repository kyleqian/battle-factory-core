// rpa20: the swap screen's SUMMARY (SUMMARY_MODE_NORMAL) takes the same keys as the other summaries: pages (LEFT / RIGHT), the move select (A on a Moves page, UP / DOWN, B, A on CANCEL), B on any page; an A on a move of
// the select starts the position switch (rpa23, tests/rpa23SwapSummaryMoveSwitch.test.ts), whose B only leaves that mode. Tier 1, no ROM: the engine's swap session driven through swapScreenFrames.ts, and the pure compare rows.
import { describe, expect, it } from "vitest";
import { measureEngineSwapScreen } from "../tools/integration/swapScreenFrames.ts";
import { screensCompare } from "../tools/integration/swapScreenReplay.ts";
import { parseDraftSummary, parseDraftSummary2, parseDraftSummaryKeys, romKeyAccepted } from "../tools/integration/draftSummaryReplay.ts";

// the ROM drive's keys (3026001, Scene OFF): RIGHT RIGHT (Moves), A (select), DOWN, B (close); the advances counted from the A on SUMMARY
const keys = [{ key: "RIGHT", at: 63 }, { key: "RIGHT", at: 73 }, { key: "A", at: 85 }, { key: "DOWN", at: 90 }, { key: "B", at: 93 }];

describe("rpa20 the engine's swap SUMMARY plays page and move-select keys", () => {
  const frames = measureEngineSwapScreen({ keys, holdFrames: 200, slot: 0 });
  it("changes pages, opens the select, moves its cursor and closes it", () => {
    const rows = frames.keys!;
    expect(rows.map((r) => r.key)).toEqual(["RIGHT", "RIGHT", "A", "DOWN", "B"]);
    expect(rows[1]).toMatchObject({ page: 2, mon: 0, move: null, accepted: true });
    expect(rows[2]).toMatchObject({ page: 2, move: 0 });
    expect(rows[3]).toMatchObject({ page: 2, move: 1 });
    expect(rows[4]).toMatchObject({ page: 2, move: null });
    expect(frames.slotBack).toBe(0);
    expect(frames.menuCursorBack).toBe(0);
  });
  it("B leaves the summary from a Moves page (it used to take only the Info page's B)", () => {
    const out = measureEngineSwapScreen({ keys: keys.slice(0, 2), holdFrames: 200, slot: 0 });
    expect(out.keys![1]!.page).toBe(2);
    expect(out.summaryBToMenuInput).toBeGreaterThan(0);
    expect(out.slotBack).toBe(0);
  });
  it("opens on the round's own slot and returns to it", () => {
    const out = measureEngineSwapScreen({ keys: [{ key: "DOWN", at: 63 }], holdFrames: 200, slot: 1 });
    expect(out.keys![0]).toMatchObject({ mon: 2, accepted: true });
    expect(out.slotBack).toBe(2);
  });
  it("an A on a move of the select opens the position switch (rpa23; its B leaves that mode, not the select); A on CANCEL closes the select", () => {
    const onMove = measureEngineSwapScreen({ keys: [...keys.slice(0, 3), { key: "A", at: 100 }, { key: "B", at: 110 }, { key: "B", at: 120 }], holdFrames: 200, slot: 0 });
    expect(onMove.keys![3]).toMatchObject({ accepted: true, move: 0, move2: 0 });
    expect(onMove.keys![4]).toMatchObject({ accepted: true, move: 0 });
    expect(onMove.keys![4]!.move2).toBeUndefined();
    expect(onMove.keys![5]).toMatchObject({ accepted: true, move: null });
    // the A on CANCEL closed the select, so the next B leaves the summary (the exit's ~42 advances); after the A on a move the switch mode is open and the B only leaves it
    const toCancel = measureEngineSwapScreen({ keys: [...keys.slice(0, 3), { key: "UP", at: 90 }, { key: "A", at: 100 }, { key: "B", at: 110 }], holdFrames: 200, slot: 0 });
    expect(toCancel.keys![3]!.move).toBe(4);
    // the A on CANCEL closes the select: the ROM's input task is Task_HandleInput again, so the row carries no select cursor (the engine keeps the closing select alive for its slide-out)
    expect(toCancel.keys![4]!.move).toBeNull();
    // rpa21: closing the select by A on CANCEL or by B is accepted (the input task changed); rpa24: so is a cursor move inside it (the ROM pump reads the cursor change), even the step onto CANCEL that costs no ReadKeys pass
    expect(toCancel.keys![4]!.accepted).toBe(true);
    expect(toCancel.keys![3]!).toMatchObject({ accepted: true, advances: 1 });
    expect(toCancel.keys![5]!.advances).toBeGreaterThan(20);
    expect(onMove.keys![4]!.advances).toBeLessThan(10);
  });
});

describe("rpa20 the swap compare's key rows", () => {
  const frames = measureEngineSwapScreen({ keys, holdFrames: 200, slot: 0 });
  const e = { summary: { applies: true, slot: 0 } };
  const romKey = (i: number, mode: string, move: number) => {
    const k = frames.keys![i]!;
    const before = i === 0 ? "summary" : frames.keys![i - 1]!.move === null ? "summary" : "msel";
    return { key: k.key, pressFrame: 1000 + k.at, nextFrame: 1000 + k.at + (k.advances ?? 1), page: k.page, mon: k.mon, move, modeAtPress: before, modeAfter: mode, draws: 0 };
  };
  const base = {
    done: true, openFrame: 1000, aFrame: 1000, bFrame: 1200, slot: 0, slotBack: 0, menuCursorBack: 0, menuInputFrame: 1200 + frames.summaryBToMenuInput, fadeChanges: [[1000, 0], [1010, 1], [1000 + frames.summaryAToInput, 0]],
    pageAtOpen: 0, monAtOpen: 0, keys: keys.map((k) => k.key),
    keyLog: keys.map((_, i) => romKey(i, frames.keys![i]!.move === null ? "summary" : "msel", frames.keys![i]!.move ?? 0)),
  };
  it("matches the engine's own replay and names a ROM key that differs", () => {
    const ok = screensCompare(e, { summary: base }, frames).summary;
    expect(ok.match).toBe(true);
    expect(ok.key3Shown).toMatchObject({ engine: [2, 0, 1], rom: [2, 0, 1] });
    const bad = screensCompare(e, { summary: { ...base, keyLog: base.keyLog.map((x, i) => (i === 3 ? { ...x, move: 2 } : x)) } }, frames).summary;
    expect(bad.match).toBe(false);
    expect(bad.key3Shown.match).toBe(false);
  });
  it("compares the slot the summary returns to against the engine's slot after the keys", () => {
    expect(screensCompare(e, { summary: { ...base, slotBack: 2 } }, frames).summary.slotAtMenu).toMatchObject({ engine: 0, rom: 2, match: false });
  });
});

describe("rpa21 a ROM summary key's acceptance is what the key did, not the frame gap", () => {
  const k = { pressFrame: 100, nextFrame: 101, modeAtPress: "msel", modeAfter: "msel" };
  it("a B that closes the move select reads accepted after 1 advance; an A on CANCEL too", () => {
    expect(romKeyAccepted({ ...k, modeAfter: "summary" })).toBe(true);
  });
  it("a refused key (1 advance, same input task) and a select cursor move read refused", () => {
    expect(romKeyAccepted({ ...k, modeAtPress: "summary", modeAfter: "summary" })).toBe(false);
    expect(romKeyAccepted(k)).toBe(false);
  });
  it("a page slide, a mon change or the select opening (more than 1 advance) reads accepted; no next input reads null", () => {
    expect(romKeyAccepted({ ...k, nextFrame: 103, modeAtPress: "summary", modeAfter: "summary" })).toBe(true);
    expect(romKeyAccepted({ ...k, nextFrame: 102, modeAtPress: "summary", modeAfter: "msel" })).toBe(true);
    expect(romKeyAccepted({ pressFrame: 100 })).toBeNull();
  });
});

describe("rpa20 the second rental view's key list", () => {
  it("parses beside the first view's, which needs --draft-summary", () => {
    const first = parseDraftSummary("2:3:0");
    const second = parseDraftSummary2("4:1", first);
    expect(parseDraftSummaryKeys("right,down,LEFT", second)).toEqual(["RIGHT", "DOWN", "LEFT"]);
    expect(() => parseDraftSummaryKeys("RIGHT", null)).toThrow(/draft-summary-keys/);
  });
});
