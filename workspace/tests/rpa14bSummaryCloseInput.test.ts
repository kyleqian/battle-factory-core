// rpa14b: the Moves page's move select closes into Task_HandleInput at once (CloseMoveSelectMode,
// pokemon_summary_screen.c:2021, installs Task_HandleInput and has no input gate); the panel slide it starts
// (Task_SlidePowerAccWindow) is its own task and only draws beside input. ROM, rpa14 / rpa14b `summary-move` rounds
// (seed 2180102, Scene OFF, .integration/evidence/rpa14b): the next key is taken 2 frames after the closing B / A
// (the release gap; engine row `toNextInput` 2, was 4) and a RIGHT / DOWN sent 2, 3 or 4 frames after the B starts its
// page / mon change at once (sweep/RIGHT-s14-n2..6, sweep/DOWN-s14-n2..4).

import { describe, expect, it } from "vitest";
import {
  advanceSummaryScreen,
  openSummaryScreen,
  requestSummaryMonChange,
  requestSummaryMoveSelect,
  requestSummaryMoveSelectClose,
  requestSummaryPageChange,
  requestSummaryScreenExit,
  SUMMARY_INPUT_READY_TICKS,
  SUMMARY_MOVE_SELECT_CLOSE_TICKS,
  SUMMARY_PAGE_TRANSITION_TICKS,
  summaryMovePanelPresentation,
  summaryMoveSelectView,
  type SummaryPage,
  type SummaryScreenState,
} from "../src/engine/summaryScreen.ts";
import { BATTLE_PARTY_SUMMARY_MAX_SLOT, stepBattlePartySummary } from "../src/engine/battlePartySummary.ts";
import { INITIAL_PARTY_SELECT_STATE } from "../src/engine/partySelect.ts";
import type { GbaButton } from "../src/input.ts";

function run(state: SummaryScreenState, ticks: number): SummaryScreenState {
  for (let i = 0; i < ticks; i += 1) state = advanceSummaryScreen(state);
  return state;
}

function movesPage(returnTarget: "draft" | "factorySwap" | "battleParty", mode: "SUMMARY_MODE_LOCK_MOVES" | "SUMMARY_MODE_NORMAL"): SummaryScreenState {
  let s = run(openSummaryScreen(1, { returnTarget, mode }), SUMMARY_INPUT_READY_TICKS);
  for (let i = 0; i < 2; i += 1) s = run(requestSummaryPageChange(s, "right"), SUMMARY_PAGE_TRANSITION_TICKS);
  return s;
}

/** The select open for 8 ticks, B accepted: tick 0 of the close. */
function closedAt(state: SummaryScreenState): SummaryScreenState {
  return requestSummaryMoveSelectClose(run(requestSummaryMoveSelect(state), 8));
}

const SETUPS = [
  ["rental draft SUMMARY", "draft", "SUMMARY_MODE_LOCK_MOVES"],
  ["swap SUMMARY", "factorySwap", "SUMMARY_MODE_NORMAL"],
  ["in-battle party SUMMARY", "battleParty", "SUMMARY_MODE_LOCK_MOVES"],
] as const;

describe("rpa14b: the move-select close takes input at once, the slide draws beside it", () => {
  for (const [name, returnTarget, mode] of SETUPS) {
    describe(name, () => {
      const closing = closedAt(movesPage(returnTarget, mode));

      it("holds input on the accepting tick only", () => {
        expect(closing.moveSelect).toMatchObject({ phase: "closing", elapsed: 0 });
        expect(requestSummaryPageChange(closing, "right")).toBe(closing);
        expect(requestSummaryMonChange(closing, "down")).toBe(closing);
        expect(requestSummaryScreenExit(closing)).toBe(closing);
      });

      it("takes a page change or a mon change on every tick of the slide (ROM: RIGHT / DOWN at +2, +3, +4 all taken)", () => {
        for (let plus = 1; plus < SUMMARY_MOVE_SELECT_CLOSE_TICKS; plus += 1) {
          const at = run(closing, plus);
          expect(at.moveSelect).toBeNull();
          expect(at.moveCloseSlide?.elapsed).toBe(plus);
          expect(requestSummaryPageChange(at, "right").pageTransition).toMatchObject({ fromPage: "battleMoves", toPage: "contestMoves", elapsed: 0 });
          expect(requestSummaryMonChange(at, "down", BATTLE_PARTY_SUMMARY_MAX_SLOT).monTransition).toMatchObject({ fromSlot: 1, toSlot: 2 });
        }
      });

      it("keeps the slide drawing 3 / 6 / 9 columns hidden at +1 / +2 / +3 beside input, then the ordinary page at +4", () => {
        const hidden = [1, 2, 3].map((plus) => summaryMovePanelPresentation(summaryMoveSelectView(run(closing, plus))!)!.hiddenColumns);
        expect(hidden).toEqual([3, 6, 9]);
        expect(summaryMoveSelectView(run(closing, SUMMARY_MOVE_SELECT_CLOSE_TICKS))).toBeNull();
      });

      it("a page or mon change that took the key mid-slide draws its own transition; the slide ages out beside it", () => {
        const paged = requestSummaryPageChange(run(closing, 2), "left");
        expect(summaryMoveSelectView(paged)).toBeNull();
        expect(paged.moveCloseSlide?.elapsed).toBe(2);
        const later = run(paged, 2);
        expect(later.moveCloseSlide).toBeUndefined();
        expect(later.pageTransition).toMatchObject({ elapsed: 2 });
      });

      it("B exits and A re-opens the select at once; either drops the slide task's residue", () => {
        const at = run(closing, 2);
        const exiting = requestSummaryScreenExit(at);
        expect(exiting.transition).toMatchObject({ direction: "toDraft", phase: "fadingOut" });
        expect(exiting.moveCloseSlide).toBeUndefined();
        const reopened = requestSummaryMoveSelect(at);
        expect(reopened.moveSelect).toMatchObject({ phase: "open", elapsed: 0, selectedMoveIndex: 0 });
        expect(reopened.moveCloseSlide).toBeUndefined();
      });
    });
  }

  it("without a key the close renders exactly as before: moveSelect then the slide for 3 renders", () => {
    const base = movesPage("draft", "SUMMARY_MODE_LOCK_MOVES");
    const closing = closedAt(base);
    const views = [0, 1, 2, 3, 4].map((plus) => summaryMoveSelectView(run(closing, plus)));
    expect(views.map((v) => v && v.elapsed)).toEqual([0, 1, 2, 3, null]);
    expect(run(closing, 4).openElapsed).toBe(closing.openElapsed + 4);
  });

  it("the in-battle party summary steps the same way: RIGHT one tick after the closing B starts the page change", () => {
    const mons = INITIAL_PARTY_SELECT_STATE.summaryMons;
    let s = run(openSummaryScreen(1, { returnTarget: "battleParty", mode: "SUMMARY_MODE_LOCK_MOVES" }), SUMMARY_INPUT_READY_TICKS);
    const press = (state: SummaryScreenState, ...keys: GbaButton[]): SummaryScreenState => stepBattlePartySummary(state, new Set(keys), mons);
    for (let i = 0; i < 2; i += 1) s = run(press(s, "RIGHT"), SUMMARY_PAGE_TRANSITION_TICKS);
    s = press(run(press(s, "A"), 8), "B");
    expect(s.moveSelect).toMatchObject({ phase: "closing", elapsed: 0 });
    // the call after the B's is the next tick: the slide runs, Task_HandleInput already takes the key
    const taken = press(s, "RIGHT");
    expect(taken.pageTransition).toMatchObject({ fromPage: "battleMoves" as SummaryPage, toPage: "contestMoves" });
    expect(press(s, "DOWN").monTransition).toMatchObject({ fromSlot: 1, toSlot: 2 });
  });
});
