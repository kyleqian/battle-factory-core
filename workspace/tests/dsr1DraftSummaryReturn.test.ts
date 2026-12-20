// dsr1: the rental screen's way back from SUMMARY (docs/parity-mac/draft-summary-return.md). Select_Task_HandleMenu's STATE_MENU_REINIT waits for
// !gPaletteFade.active (battle_factory_screen.c:1651), so the menu reads keys SUMMARY_FADE_FINISH_TICKS after the visible fade-in, as the summary's own
// entry does. ROM (RAM-timed, frames from the B to the first advance that takes a press): 57 on the canonical draft (slots 0..5, Battle Scene on and off)
// and in 10 of the 12 rwr3 next-round views, one VBlank Random() per frame (233 draws from the A on SUMMARY when B comes 176 frames after it).
import { describe, expect, it } from "vitest";
import { measureEngineDraftSummary } from "../tools/integration/draftSummaryFrames.ts";
import {
  advanceSummaryScreen,
  CLOSED_SUMMARY_SCREEN_STATE,
  openSummaryScreen,
  requestSummaryScreenExit,
  SUMMARY_DRAFT_RETURN_INPUT_TICKS,
  SUMMARY_FADE_FINISH_TICKS,
  SUMMARY_PARTY_RETURN_BLACK_HOLD_TICKS,
  type SummaryReturnTarget,
} from "../src/engine/summaryScreen.ts";

/** Ticks from the exit request until the summary state's input lock is free again (the draft / swap / party screen may read keys). */
function returnTicks(target: SummaryReturnTarget): number {
  let s = openSummaryScreen(0, { returnTarget: target });
  while (!s.isOpen || s.inputLockTicks > 0) s = advanceSummaryScreen(s);
  s = requestSummaryScreenExit(s);
  for (let t = 1; t < 200; t += 1) {
    s = advanceSummaryScreen(s);
    if (s.transition === null && s.inputLockTicks === 0) return t;
  }
  throw new Error("the summary never returned");
}

describe("dsr1 the rental screen's SUMMARY return", () => {
  it("gives the draft menu its input 57 frames after B, as the ROM (was 53)", () => {
    expect(SUMMARY_DRAFT_RETURN_INPUT_TICKS).toBe(57);
    // the ROM drive's hold: B 176 frames after the A on SUMMARY (rwr3 rounds and the canonical-draft probe)
    const f = measureEngineDraftSummary(176);
    expect(f.summaryBToMenuInput).toBe(57);
    expect(f.advances).toBe(233);
    expect(f.draws).toBe(233);
    expect(f).toMatchObject({ slotAToMenuInput: 25, summaryAToInput: 63, menuCursorBack: 0, summaryClosed: true, mode: "menu" });
  });
  it("draws one VBlank Random() per frame through the view for every hold", () => {
    for (const hold of [150, 151, 177]) {
      const f = measureEngineDraftSummary(hold);
      expect(f.summaryBToMenuInput).toBe(57);
      expect(f.draws).toBe(hold + 57);
    }
  });
  it("locks only the draft return: the swap screen's return keeps its timing, the battle party's has the ROM's longer black hold", () => {
    expect(returnTicks("draft") - returnTicks("factorySwap")).toBe(SUMMARY_FADE_FINISH_TICKS - 5);
    // pty1 (c): the battle party's return holds black 32 ticks (the ROM's InitPartyMenu rebuild), the draft's 20; the party menu's own 3-tick key lock is in battlePartySelect.
    expect(returnTicks("battleParty")).toBe(returnTicks("draft") - SUMMARY_FADE_FINISH_TICKS + (SUMMARY_PARTY_RETURN_BLACK_HOLD_TICKS - 20));
  });
  it("the lock runs out on the closed state and is gone when a new summary opens", () => {
    const closed = { ...CLOSED_SUMMARY_SCREEN_STATE, inputLockTicks: 2 };
    expect(advanceSummaryScreen(closed).inputLockTicks).toBe(1);
    expect(advanceSummaryScreen(advanceSummaryScreen(closed))).toEqual(CLOSED_SUMMARY_SCREEN_STATE);
    expect(advanceSummaryScreen(CLOSED_SUMMARY_SCREEN_STATE)).toBe(CLOSED_SUMMARY_SCREEN_STATE);
    expect(openSummaryScreen(1).inputLockTicks).toBe(0);
  });
});
