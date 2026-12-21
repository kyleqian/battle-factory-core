// rpa12c: the text actions' menuReady (aic1's AI-pass input block) and window-defined `draws` as a compare class that only feeds matchExceptKnown. Tier 1, no ROM.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AI_PASS_BLOCK_CLASS, AI_PASS_BLOCK_MAX, TEXT_DRAWS_WINDOW_NOTE, battleActionCompare, parseBattleActions, textActionKnownRows, type ActionPress, type ActionRecord } from "../tools/integration/actionReplay.ts";

const ap = (key: string, frame: number, toNextInput: number, after: string, draws: number): ActionPress => ({ stage: "text", key, cursorBefore: 0, frame, toNextInput, draws, after });
// seed 2179800 turn 0 (rpa12b f1s): ROM menuReady 694 / 13 draws on the last row, engine 691 / 0 draws
const stray = (ready: number, lastDraws: number, over: Partial<ActionRecord> = {}): ActionRecord => ({
  turn: 0, action: "text-stray", end: "return", pages: [14, 280], stalls: [],
  presses: [ap("SELECT", 14, 2, "text", 0), ap("LEFT", 16, 2, "text", 0), ap("B", 18, ready - 18, "action:0", lastDraws)], menuReady: ready, ...over,
});
const hold = (ready: number, draws: number, over: Partial<ActionRecord> = {}): ActionRecord => ({
  turn: 0, action: "text-hold-a", end: "return", pages: [14, 280, 379, 577], stalls: [135, 256, 500], presses: [ap("A", 0, ready, "action:0", draws)], menuReady: ready, ...over,
});
const entries = (a: string) => parseBattleActions(`0:0:${a}`);
const run = (a: string, rom: ActionRecord, eng: ActionRecord, ch: number | null) => (battleActionCompare(entries(a), [rom], [eng], 0, ch) as any).actions[0];

describe("rpa12c text actions: AI-pass block on menuReady, draws window", () => {
  it("accepts the proven shape (2179800, +3, challengeNum 6): match stays false, matchExceptKnown true, class named", () => {
    const x = run("text-stray", stray(694, 13), stray(691, 0), 6);
    expect(x).toMatchObject({ match: false, matchExceptKnown: true, knownDifference: AI_PASS_BLOCK_CLASS, knownText: { aiPassBlock: 3, draws: "window" } });
    const h = run("text-hold-a", hold(694, 14), hold(691, 15), 6);
    expect(h).toMatchObject({ match: false, matchExceptKnown: true, knownDifference: AI_PASS_BLOCK_CLASS });
  });
  it("accepts a zero block with window-defined draws only (challengeNum 0), named as the draws window", () => {
    const x = run("text-hold-a", hold(455, 14), hold(455, 17), 0);
    expect(x).toMatchObject({ match: false, matchExceptKnown: true, knownDifference: TEXT_DRAWS_WINDOW_NOTE, knownText: { aiPassBlock: 0, draws: "window" } });
  });
  it("a plain match is untouched (no class named)", () => {
    const x = run("text-hold-a", hold(455, 14), hold(455, 14), 0);
    expect(x).toMatchObject({ match: true, matchExceptKnown: true });
    expect(x.knownDifference).toBeUndefined();
  });
  it("rejects a block at challengeNum < 2 and with an unknown challengeNum", () => {
    for (const ch of [0, 1, null]) {
      expect(run("text-stray", stray(694, 13), stray(691, 0), ch), String(ch)).toMatchObject({ match: false, matchExceptKnown: false });
      expect(textActionKnownRows(ch, stray(694, 13), stray(691, 0))).toBeNull();
    }
    expect(textActionKnownRows(2, stray(694, 13), stray(691, 0))).toEqual({ block: 3 });
  });
  it("rejects the engine later than the ROM (negative block) and a block over the bound", () => {
    expect(textActionKnownRows(6, stray(691, 0), stray(694, 13))).toBeNull();
    expect(textActionKnownRows(6, stray(691 + AI_PASS_BLOCK_MAX, 0), stray(691, 0))).toEqual({ block: AI_PASS_BLOCK_MAX });
    expect(textActionKnownRows(6, stray(692 + AI_PASS_BLOCK_MAX, 0), stray(691, 0))).toBeNull();
  });
  it("rejects a page shift, a different stall list, a different row and a different end", () => {
    const eng = stray(691, 0);
    expect(textActionKnownRows(6, stray(694, 13, { pages: [14, 281] }), eng)).toBeNull();
    expect(textActionKnownRows(6, stray(694, 13, { stalls: [135] }), eng)).toBeNull();
    const badKey = stray(694, 13);
    badKey.presses[1] = ap("RIGHT", 16, 2, "text", 0);
    expect(textActionKnownRows(6, badKey, eng)).toBeNull();
    const badFrame = stray(694, 13);
    badFrame.presses[0] = ap("SELECT", 15, 2, "text", 0);
    expect(textActionKnownRows(6, badFrame, eng)).toBeNull();
    const badMid = stray(694, 13);
    badMid.presses[0] = ap("SELECT", 14, 3, "text", 0);
    expect(textActionKnownRows(6, badMid, eng)).toBeNull();
    const badAfter = stray(694, 13);
    badAfter.presses[2] = ap("B", 18, 676, "action:1", 13);
    expect(textActionKnownRows(6, badAfter, eng)).toBeNull();
    expect(textActionKnownRows(6, stray(694, 13, { end: "stuck" }), eng)).toBeNull();
    expect(textActionKnownRows(6, stray(694, 13), stray(691, 0, { end: "stuck" }))).toBeNull();
  });
  it("the last row's toNextInput must be the engine's + the block (a menuReady that disagrees with it is rejected)", () => {
    const rom = stray(694, 13);
    rom.presses[2] = ap("B", 18, 673, "action:0", 13);
    expect(textActionKnownRows(6, rom, stray(691, 0))).toBeNull();
  });
  it("rejects a missing menuReady and the other actions", () => {
    expect(textActionKnownRows(6, stray(694, 13, { menuReady: null }), stray(691, 0, { menuReady: null }))).toBeNull();
    const w: ActionRecord = { turn: 0, action: "menu-wander", end: "return", presses: [ap("RIGHT", 0, 2, "action:1", 0)] };
    expect(textActionKnownRows(6, w, w)).toBeNull();
    expect(textActionKnownRows(6, undefined, stray(691, 0))).toBeNull();
    expect(textActionKnownRows(6, stray(694, 13), hold(691, 15))).toBeNull();
  });
  it("is wired: the compare gets the engine's challengeNum", () => {
    const ts = readFileSync("tools/integration/soundCensusRomReplay.ts", "utf8");
    expect(ts).toContain("d?.outcome ?? null, typeof engine.challengeNum === \"number\" ? engine.challengeNum : null)");
  });
});
