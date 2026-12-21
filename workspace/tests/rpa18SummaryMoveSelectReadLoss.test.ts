// rpa18: the Moves page's move select hands input back late. ROM, `summary-move` rounds (Scene OFF seeds 2180102,
// 2180110..2180117, per-frame party trace; .integration/evidence/rpa18): the ReadKeys of the key's pass is followed by
// L-1 main-loop iterations that never reach ReadKeys. L (frames from that read to the next one):
//   opening A on the Battle Moves page 3 (18/18)          step onto CANCEL 1 (9/9)          B / A closing the select 1
//   step onto a move: description width (two lines, px) <= 219 -> 2 (7/7), >= 240 -> 3 (29/29), 227..239 -> 3 in 9 of 15
// (the band is phase-dependent: the named D4 residual). Same pass on the rental draft and swap summaries (SwitchToMoveSelection,
// ChangeSelectedMove -> PrintMoveDetails are shared) and on both scene modes.

import { describe, expect, it } from "vitest";
import {
  advanceSummaryScreen,
  openSummaryScreen,
  requestSummaryMoveSelect,
  requestSummaryMoveSelectClose,
  requestSummaryMoveSelectionChange,
  requestSummaryPageChange,
  summaryMoveSelectReadLost,
  SUMMARY_INPUT_READY_TICKS,
  SUMMARY_PAGE_TRANSITION_TICKS,
  type SummaryScreenState,
} from "../src/engine/summaryScreen.ts";
import { battleSummaryReadLost } from "../src/engine/battlePartySummary.ts";
import { SUMMARY_MOVE_SELECT_OPEN_READ_LOSS, summaryMoveSelectOpenReadLoss, summaryMoveStepReadLoss } from "../src/engine/summaryMoveSelectLag.ts";

const FIRE_PUNCH = { description: "A fiery punch that may burn\nthe foe.", contest: { description: "x\ny" } };
const ROCK_SLIDE = { description: "Large boulders are hurled.\nMay cause flinching.", contest: { description: "x\ny" } };

function run(state: SummaryScreenState, ticks: number): SummaryScreenState {
  for (let i = 0; i < ticks; i += 1) state = advanceSummaryScreen(state);
  return state;
}

function movesPage(returnTarget: "draft" | "factorySwap" | "battleParty"): SummaryScreenState {
  let s = run(openSummaryScreen(1, { returnTarget, mode: "SUMMARY_MODE_LOCK_MOVES" }), SUMMARY_INPUT_READY_TICKS);
  for (let i = 0; i < 2; i += 1) s = run(requestSummaryPageChange(s, "right"), SUMMARY_PAGE_TRANSITION_TICKS);
  return s;
}

describe("rpa18: step read loss by description width", () => {
  it("a short description (FIRE_PUNCH, 185 px) loses one ReadKeys, a long one (ROCK_SLIDE, 241 px) two", () => {
    expect(summaryMoveStepReadLoss(FIRE_PUNCH, "battleMoves")).toBe(1);
    expect(summaryMoveStepReadLoss(ROCK_SLIDE, "battleMoves")).toBe(2);
  });

  it("the Contest page prints the contest effect text, so it is that text's width that counts", () => {
    const move = { description: ROCK_SLIDE.description, contest: FIRE_PUNCH };
    expect(summaryMoveStepReadLoss(move, "contestMoves")).toBe(1);
    expect(summaryMoveStepReadLoss(move, "battleMoves")).toBe(2);
  });

  it("the opening A: the Battle Moves page always loses 2 (18/18), the Contest page by its contest text (1 line 124 px: 1, 2 lines >= 237 px: 2)", () => {
    const oneLine = { description: ROCK_SLIDE.description, contest: { description: "Makes the appeal\nvery gloomy." } };
    expect(summaryMoveSelectOpenReadLoss(FIRE_PUNCH, "battleMoves")).toBe(2);
    expect(summaryMoveSelectOpenReadLoss(oneLine, "battleMoves")).toBe(2);
    expect(summaryMoveSelectOpenReadLoss({ ...ROCK_SLIDE, contest: { description: "A very long contest effect\nthat runs over two whole lines." } }, "contestMoves")).toBe(2);
    expect(summaryMoveSelectOpenReadLoss({ ...FIRE_PUNCH, contest: { description: "Short." } }, "contestMoves")).toBe(1);
  });

  it("a step onto no move (CANCEL) loses none", () => {
    expect(summaryMoveStepReadLoss(undefined, "battleMoves")).toBe(0);
  });
});

for (const target of ["draft", "factorySwap", "battleParty"] as const) {
  describe(`rpa18: move-select ReadKeys loss on the ${target} summary`, () => {
    it("the opening A loses the next two ReadKeys, then reads again (ROM: input at +3)", () => {
      let s = requestSummaryMoveSelect(movesPage(target));
      expect(SUMMARY_MOVE_SELECT_OPEN_READ_LOSS).toBe(2);
      const lost: boolean[] = [];
      for (let tick = 1; tick <= 4; tick += 1) {
        lost.push(summaryMoveSelectReadLost(s));
        s = advanceSummaryScreen(s);
      }
      expect(lost).toEqual([true, true, false, false]);
    });

    it("a step onto a long-description move loses two, onto a short one one, onto CANCEL none", () => {
      const open = run(requestSummaryMoveSelect(movesPage(target)), 8);
      const long = requestSummaryMoveSelectionChange(open, "down", undefined, () => 2);
      expect(long.moveSelect?.readLossTicks).toBe(2);
      const short = requestSummaryMoveSelectionChange(open, "down", undefined, () => 1);
      expect(summaryMoveSelectReadLost(run(short, 1))).toBe(false);
      expect(summaryMoveSelectReadLost(short)).toBe(true);
      const onCancel = requestSummaryMoveSelectionChange(run(open, 0), "up", [true, false, false, false], () => 2);
      expect(onCancel.moveSelect?.selectedMoveIndex).toBe(4);
      expect(summaryMoveSelectReadLost(onCancel)).toBe(false);
    });

    it("the closing A / B loses none", () => {
      const closing = requestSummaryMoveSelectClose(run(requestSummaryMoveSelect(movesPage(target)), 8));
      expect(summaryMoveSelectReadLost(closing)).toBe(false);
    });
  });
}

describe("rpa18: the orchestrator-level view", () => {
  it("a battle party / forced party summary mid-loss skips the key read", () => {
    const lost = requestSummaryMoveSelect(movesPage("battleParty"));
    const clear = run(lost, 3);
    expect(battleSummaryReadLost({ battlePartySelect: { summary: lost } })).toBe(true);
    expect(battleSummaryReadLost({ battleForcedPartySelect: { summary: lost } })).toBe(true);
    expect(battleSummaryReadLost({ battlePartySelect: { summary: clear } })).toBe(false);
    expect(battleSummaryReadLost({ battlePartySelect: null, battleForcedPartySelect: null })).toBe(false);
    expect(battleSummaryReadLost(null)).toBe(false);
  });
});
