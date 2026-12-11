// Round replay, the rental screen's SUMMARY (rwr3, docs/parity-mac/round-replay.md "The rental screen's SUMMARY"). Tier 1, no ROM: the option parsing, the compare with what
// the ROM drive recorded, the engine's own rental-screen frames, and that the shell/driver/compare plumbing adds nothing when the option is off.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { draftSummaryCompare, parseDraftSummary, romHoldFrames, type EngineDraftSummaryFrames } from "../tools/integration/draftSummaryReplay.ts";
import { measureEngineDraftSummary } from "../tools/integration/draftSummaryFrames.ts";

const FRAMES: EngineDraftSummaryFrames = { slotAToMenuInput: 25, summaryAToInput: 63, summaryBToMenuInput: 53, hold: 150, advances: 203, draws: 203, menuCursorBack: 0, summaryClosed: true, mode: "menu" };
// a ROM record shaped like DraftSummaryScript.record(): the A on SUMMARY at 100, the summary's fade ends at +63, B at +150, the menu's input 53 frames later
const rom = (over: Record<string, unknown> = {}) => ({
  done: true, round: 2, slot: 3, slotBack: 3, rents: 0, menuCursorBack: 0, slotAFrame: 40, menuInputFrame0: 65, aFrame: 100, openFrame: 120, bFrame: 250, menuInputFrame: 303,
  fadeChanges: [[110, 1], [163, 0], [260, 1]], draws: 203, ...over,
});

describe("rwr3 option parsing", () => {
  it("is null when absent and defaults slot and rents to 0", () => {
    expect(parseDraftSummary(undefined)).toBeNull();
    expect(parseDraftSummary("")).toBeNull();
    expect(parseDraftSummary("2")).toEqual({ round: 2, slot: 0, rents: 0 });
    expect(parseDraftSummary("3:5")).toEqual({ round: 3, slot: 5, rents: 0 });
    expect(parseDraftSummary("2:1:2")).toEqual({ round: 2, slot: 1, rents: 2 });
  });
  it("refuses round 1, an off-screen slot, too many rents and junk", () => {
    for (const bad of ["1", "0", "2:6", "2:0:3", "x", "2:", "2:1:1:1", "-2", "2:a"]) expect(() => parseDraftSummary(bad), bad).toThrow(/draft-summary/);
  });
});

describe("rwr3 the compare with the ROM drive", () => {
  const option = { round: 2, slot: 3, rents: 0 };
  it("says it did not apply when the run never reached the draft", () => {
    for (const none of [undefined, null]) expect(draftSummaryCompare(option, none, FRAMES)).toMatchObject({ checked: false, applies: false, match: true, why: expect.stringMatching(/round 2/) });
  });
  it("holds the engine to the ROM's hold, and matches when every frame agrees", () => {
    expect(romHoldFrames(rom())).toBe(150);
    const out = draftSummaryCompare(option, rom(), FRAMES);
    expect(out).toMatchObject({ checked: true, applies: true, timed: true, match: true });
    expect(out.aToInput).toMatchObject({ engine: 63, rom: 63 });
    expect(out.draws).toMatchObject({ engine: 203, rom: 203, match: true });
  });
  it("reports the frames that differ and the ROM's surplus draws", () => {
    const out = draftSummaryCompare(option, rom({ menuInputFrame: 307, draws: 207 }), FRAMES);
    expect(out.match).toBe(false);
    expect(out.bToMenuInput).toEqual({ engine: 53, rom: 57, match: false });
    expect(out.draws).toMatchObject({ engine: 203, rom: 207, match: false });
    expect(out.slotAToMenuInput!.match).toBe(true);
    expect(out.info).toEqual({ romAdvances: 207, romDraws: 207, romDrawsMinusAdvances: 0 });
  });
  it("leaves the engine's draws out once a ball is rented and reports the ROM's", () => {
    const out = draftSummaryCompare({ round: 2, slot: 3, rents: 1 }, rom({ rents: 1, draws: 206 }), FRAMES);
    expect(out.draws).toBeUndefined();
    expect(out.rents).toMatchObject({ match: true });
    expect(out.info).toMatchObject({ romDrawsMinusAdvances: 3 });
  });
  it("without engine frames compares only what the ROM did", () => {
    const out = draftSummaryCompare(option, rom({ slotBack: 2 }), null);
    expect(out).toMatchObject({ timed: false, match: false });
    expect(out.slotBack).toMatchObject({ engine: 3, rom: 2, match: false });
    expect(out.aToInput).toBeUndefined();
    expect(draftSummaryCompare(option, rom(), null).match).toBe(true);
    expect(draftSummaryCompare(option, rom({ done: false }), null).opened.match).toBe(false);
  });
});

describe("rwr3 the engine's own rental-screen frames", () => {
  it("measures the menu, the summary's fade-in and the way back, one RNG draw per frame", () => {
    const f = measureEngineDraftSummary(160);
    // dsr1: the way back waits STATE_MENU_REINIT's !gPaletteFade.active (57, was 53; tests/dsr1DraftSummaryReturn.test.ts)
    expect(f).toMatchObject({ slotAToMenuInput: 25, summaryAToInput: 63, summaryBToMenuInput: 57, hold: 160, menuCursorBack: 0, summaryClosed: true, mode: "menu" });
    expect(f.advances).toBe(160 + 57);
    expect(f.draws).toBe(f.advances);
  });
  it("refuses a hold shorter than the summary's own fade-in", () => {
    expect(() => measureEngineDraftSummary(10)).toThrow(/before the engine's input/);
  });
});

describe("rwr3 plumbing is opt-in", () => {
  const sh = readFileSync(new URL("../tools/audio/romRoundReplay.sh", import.meta.url), "utf8");
  const py = readFileSync(new URL("../tools/audio/romRoundDriver.py", import.meta.url), "utf8");
  const ts = readFileSync(new URL("../tools/integration/soundCensusRomReplay.ts", import.meta.url), "utf8");
  it("the shell adds an ID suffix and arguments only when the env is set", () => {
    expect(sh).toContain('[ -n "${REPLAY_DRAFT_SUMMARY:-}" ] && ID="$ID-dsum${REPLAY_DRAFT_SUMMARY//:/-}"');
    expect(sh).toContain('${REPLAY_DRAFT_SUMMARY:+--draft-summary "$REPLAY_DRAFT_SUMMARY"}');
    expect(sh).toContain('${REPLAY_DRAFT_SUMMARY:+--draft-summary="$REPLAY_DRAFT_SUMMARY"}');
  });
  it("the driver reads the option as absent by default and builds the script only for the new round it names", () => {
    expect(py).toContain('"draftSummary": None if opt("--draft-summary") in (None, "")');
    expect(py).toContain("if ds is not None and ds[0] == rounds_done + 1 else None");
    expect(py).toContain("if draft_summary is not None and new_round and not stop_at_draft else None");
    expect(py).toContain('ev.setdefault("menuInputFrame0", frames)');
  });
  it("the compare adds no row and no top-level key without the option", () => {
    expect(ts).toContain("draftSummary === null ? {} : { draftSummaryOption:");
    expect(ts).toContain("draftSummaryRow === null ? {} : { draftSummary: draftSummaryRow }");
    expect(ts).toContain("const draftSummary = parseDraftSummary(arg(\"draft-summary\"));");
  });
});
