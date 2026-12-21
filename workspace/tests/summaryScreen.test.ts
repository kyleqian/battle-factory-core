// Hermetic Tier-1 tests for the S4 summary-screen entry/exit state machine
// (src/engine/summaryScreen.ts): mode transitions, fade-phase tick counters,
// page id, and selected slot. No oracle, no pixels - the tick counts
// themselves are oracle-pinned in paletteFade.ts (see that module's tests
// for the pixel-level derivation).

import { describe, expect, it } from "vitest";
import {
  advanceSummaryScreen,
  CLOSED_SUMMARY_SCREEN_STATE,
  openSummaryScreen,
  requestSummaryMonChange,
  requestSummaryMoveSelect,
  requestSummaryMoveSelectClose,
  requestSummaryMoveSelectionChange,
  requestSummaryScreenExit,
  requestSummaryPageChange,
  SUMMARY_FADE_FINISH_TICKS,
  SUMMARY_INPUT_READY_TICKS,
  SUMMARY_MOVE_SELECT_CLOSE_TICKS,
  SUMMARY_MOVE_SELECT_INSTALL_TICKS,
  SUMMARY_PAGE_TRANSITION_TICKS,
  SUMMARY_MON_INPUT_TAIL_TICKS,
  SUMMARY_MON_MOVES_INPUT_TAIL_TICKS,
  SUMMARY_MON_TRANSITION_TICKS,
  summaryPageLayerOffsets,
  type SummaryScreenState,
} from "../src/engine/summaryScreen.ts";

function run(state: SummaryScreenState, ticks: number): SummaryScreenState {
  for (let i = 0; i < ticks; i += 1) state = advanceSummaryScreen(state);
  return state;
}

describe("summaryScreen: closed state", () => {
  it("starts fully on the draft screen", () => {
    expect(CLOSED_SUMMARY_SCREEN_STATE.transition).toBeNull();
    expect(CLOSED_SUMMARY_SCREEN_STATE.onInfoPage).toBe(false);
    expect(CLOSED_SUMMARY_SCREEN_STATE.isOpen).toBe(false);
  });

  it("never changes on its own", () => {
    expect(advanceSummaryScreen(CLOSED_SUMMARY_SCREEN_STATE)).toEqual(CLOSED_SUMMARY_SCREEN_STATE);
  });
});

describe("summaryScreen: entry (A on SUMMARY)", () => {
  it("opens into a toSummary fade-out at the pressed slot", () => {
    const state = openSummaryScreen(3);
    expect(state.transition).toEqual({ direction: "toSummary", phase: "fadingOut", elapsed: 0 });
    expect(state.selectedSlot).toBe(3);
    expect(state.onInfoPage).toBe(false);
    expect(state.isOpen).toBe(false);
    expect(state.page).toBe("info");
  });

  it("carries the source mode and callback origin for a normal Factory swap summary", () => {
    const state = openSummaryScreen(2, {
      mode: "SUMMARY_MODE_NORMAL",
      returnTarget: "factorySwap",
    });
    expect(state).toMatchObject({
      selectedSlot: 2,
      mode: "SUMMARY_MODE_NORMAL",
      returnTarget: "factorySwap",
      page: "info",
    });
  });

  it("moves fadingOut -> black -> fadingIn -> settled (onInfoPage) at the oracle-pinned tick counts (20/24/15, settle at +59)", () => {
    let state = openSummaryScreen(0);
    state = run(state, 19);
    expect(state.transition).toMatchObject({ phase: "fadingOut", elapsed: 19 });
    state = advanceSummaryScreen(state); // tick 20: fadingOut -> black
    expect(state.transition).toMatchObject({ direction: "toSummary", phase: "black", elapsed: 0 });

    state = run(state, 23);
    expect(state.transition).toMatchObject({ phase: "black", elapsed: 23 });
    state = advanceSummaryScreen(state); // tick 20+24=44: black -> fadingIn
    expect(state.transition).toMatchObject({ direction: "toSummary", phase: "fadingIn", elapsed: 0 });

    state = run(state, 14);
    expect(state.transition).toMatchObject({ phase: "fadingIn", elapsed: 14 });
    expect(state.onInfoPage).toBe(false);
    state = advanceSummaryScreen(state); // tick 44+15=59: settled
    expect(state.transition).toBeNull();
    expect(state.onInfoPage).toBe(true);
    expect(state.isOpen).toBe(true);
  });

  it("settles in exactly 59 ticks total from the A press, matching the oracle's press-tick+59", () => {
    const state = run(openSummaryScreen(1), 59);
    expect(state.transition).toBeNull();
    expect(state.onInfoPage).toBe(true);
    expect(state.selectedSlot).toBe(1);
  });

  it("ignores every key until P+63: gPaletteFade.active outlives the visible fade-in by SUMMARY_FADE_FINISH_TICKS", () => {
    expect(SUMMARY_INPUT_READY_TICKS).toBe(63);
    const visible = run(openSummaryScreen(1), 59);
    expect(visible.inputLockTicks).toBe(SUMMARY_FADE_FINISH_TICKS);
    for (let lag = 0; lag < SUMMARY_FADE_FINISH_TICKS; lag += 1) {
      const state = run(openSummaryScreen(1), 59 + lag);
      expect(requestSummaryScreenExit(state)).toBe(state);
      expect(requestSummaryMonChange(state, "down")).toBe(state);
      expect(requestSummaryPageChange(state, "right")).toBe(state);
    }
    const ready = run(openSummaryScreen(1), SUMMARY_INPUT_READY_TICKS);
    expect(ready.inputLockTicks).toBe(0);
    expect(requestSummaryScreenExit(ready).transition).toMatchObject({ direction: "toDraft", phase: "fadingOut" });
  });
});

describe("summaryScreen: generic page navigation", () => {
  function settled(slot = 0): SummaryScreenState {
    return run(openSummaryScreen(slot), SUMMARY_INPUT_READY_TICKS);
  }

  it("RIGHT immediately transfers page ownership while preserving the selected slot", () => {
    const state = requestSummaryPageChange(settled(4), "right");
    expect(state.page).toBe("skills");
    expect(state.selectedSlot).toBe(4);
    expect(state.isOpen).toBe(true);
    expect(state.onInfoPage).toBe(false);
    expect(state.pageTransition).toEqual({
      fromPage: "info",
      toPage: "skills",
      direction: "right",
      elapsed: 0,
    });
  });

  it("settles RIGHT and LEFT on the same source-relative 10-tick scroll clock", () => {
    const right = requestSummaryPageChange(settled(2), "right");
    expect(run(right, SUMMARY_PAGE_TRANSITION_TICKS - 1).pageTransition).toMatchObject({
      direction: "right",
      elapsed: 9,
    });
    const skills = run(right, SUMMARY_PAGE_TRANSITION_TICKS);
    expect(skills.pageTransition).toBeNull();
    expect(skills.page).toBe("skills");

    const left = requestSummaryPageChange(skills, "left");
    expect(left.pageTransition).toMatchObject({
      fromPage: "skills",
      toPage: "info",
      direction: "left",
      elapsed: 0,
    });
    const info = run(left, SUMMARY_PAGE_TRANSITION_TICKS);
    expect(info.pageTransition).toBeNull();
    expect(info.page).toBe("info");
    expect(info.onInfoPage).toBe(true);
    expect(info.selectedSlot).toBe(2);
  });

  it("orders Skills -> Battle Moves and restores input ownership only at the shared +10 boundary", () => {
    const skills = run(
      requestSummaryPageChange(settled(3), "right"),
      SUMMARY_PAGE_TRANSITION_TICKS,
    );
    const battle = requestSummaryPageChange(skills, "right");
    expect(battle).toMatchObject({
      selectedSlot: 3,
      page: "battleMoves",
      onInfoPage: false,
      isOpen: true,
      pageTransition: {
        fromPage: "skills",
        toPage: "battleMoves",
        direction: "right",
        elapsed: 0,
      },
    });
    expect(summaryPageLayerOffsets(battle.pageTransition!)).toEqual({
      movingPage: "battleMoves",
      movingX: 256,
      fixedPage: "skills",
    });

    const scrolling = run(battle, 4);
    expect(summaryPageLayerOffsets(scrolling.pageTransition!)).toEqual({
      movingPage: "battleMoves",
      movingX: 128,
      fixedPage: "skills",
    });
    expect(scrolling.selectedSlot).toBe(3);
    expect(requestSummaryPageChange(scrolling, "left")).toBe(scrolling);
    expect(requestSummaryPageChange(scrolling, "right")).toBe(scrolling);
    expect(requestSummaryScreenExit(scrolling)).toBe(scrolling);
    expect(requestSummaryMonChange(scrolling, "down")).toBe(scrolling);

    const lastInFlight = run(battle, SUMMARY_PAGE_TRANSITION_TICKS - 1);
    expect(lastInFlight.pageTransition).toMatchObject({ elapsed: 9 });
    expect(requestSummaryPageChange(lastInFlight, "right")).toBe(lastInFlight);

    const ready = advanceSummaryScreen(lastInFlight);
    expect(ready).toMatchObject({
      selectedSlot: 3,
      page: "battleMoves",
      pageTransition: null,
      isOpen: true,
      onInfoPage: false,
    });
    expect(requestSummaryPageChange(ready, "left").pageTransition).toMatchObject({
      fromPage: "battleMoves",
      toPage: "skills",
      direction: "left",
      elapsed: 0,
    });
    expect(requestSummaryPageChange(ready, "right").pageTransition).toMatchObject({
      fromPage: "battleMoves",
      toPage: "contestMoves",
      direction: "right",
      elapsed: 0,
    });
    expect(requestSummaryMonChange(ready, "down").monTransition).toMatchObject({
      fromSlot: 3,
      toSlot: 4,
      direction: "down",
    });
  });

  it("orders Battle Moves -> Contest Moves with generic layers and restores only endpoint input", () => {
    const skills = run(
      requestSummaryPageChange(settled(5), "right"),
      SUMMARY_PAGE_TRANSITION_TICKS,
    );
    const battle = run(
      requestSummaryPageChange(skills, "right"),
      SUMMARY_PAGE_TRANSITION_TICKS,
    );
    const contest = requestSummaryPageChange(battle, "right");
    expect(contest).toMatchObject({
      selectedSlot: 5,
      page: "contestMoves",
      onInfoPage: false,
      isOpen: true,
      pageTransition: {
        fromPage: "battleMoves",
        toPage: "contestMoves",
        direction: "right",
        elapsed: 0,
      },
    });
    expect(summaryPageLayerOffsets(contest.pageTransition!)).toEqual({
      movingPage: "contestMoves",
      movingX: 256,
      fixedPage: "battleMoves",
    });

    const scrolling = run(contest, 4);
    expect(summaryPageLayerOffsets(scrolling.pageTransition!)).toEqual({
      movingPage: "contestMoves",
      movingX: 128,
      fixedPage: "battleMoves",
    });
    expect(scrolling.selectedSlot).toBe(5);
    expect(requestSummaryPageChange(scrolling, "left")).toBe(scrolling);
    expect(requestSummaryPageChange(scrolling, "right")).toBe(scrolling);
    expect(requestSummaryScreenExit(scrolling)).toBe(scrolling);
    expect(requestSummaryMonChange(scrolling, "up")).toBe(scrolling);

    const lastInFlight = run(contest, SUMMARY_PAGE_TRANSITION_TICKS - 1);
    expect(lastInFlight.pageTransition).toMatchObject({ elapsed: 9 });
    expect(requestSummaryPageChange(lastInFlight, "left")).toBe(lastInFlight);
    const ready = advanceSummaryScreen(lastInFlight);
    expect(ready).toMatchObject({
      selectedSlot: 5,
      page: "contestMoves",
      pageTransition: null,
      isOpen: true,
      onInfoPage: false,
    });
    expect(requestSummaryPageChange(ready, "right")).toBe(ready);
    expect(requestSummaryPageChange(ready, "left").pageTransition).toMatchObject({
      fromPage: "contestMoves",
      toPage: "battleMoves",
      direction: "left",
      elapsed: 0,
    });
    expect(requestSummaryMonChange(ready, "up").monTransition).toMatchObject({
      fromSlot: 5,
      toSlot: 4,
      direction: "up",
    });
  });

  it("places the moving 256px BG block in generic 32px steps over an immutable selected slot", () => {
    const right = requestSummaryPageChange(settled(5), "right");
    expect(summaryPageLayerOffsets(right.pageTransition!)).toEqual({
      movingPage: "skills",
      movingX: 256,
      fixedPage: "info",
    });
    const right4 = run(right, 4);
    expect(summaryPageLayerOffsets(right4.pageTransition!)).toEqual({
      movingPage: "skills",
      movingX: 128,
      fixedPage: "info",
    });
    const right8 = run(right, 8);
    expect(summaryPageLayerOffsets(right8.pageTransition!)).toEqual({
      movingPage: "skills",
      movingX: 0,
      fixedPage: "info",
    });
    expect(right8.selectedSlot).toBe(5);

    const skills = run(right, SUMMARY_PAGE_TRANSITION_TICKS);
    const left = requestSummaryPageChange(skills, "left");
    expect(summaryPageLayerOffsets(left.pageTransition!)).toEqual({
      movingPage: "skills",
      movingX: 0,
      fixedPage: "info",
    });
    const left1 = run(left, 1);
    expect(summaryPageLayerOffsets(left1.pageTransition!)).toEqual({
      movingPage: "skills",
      movingX: 32,
      fixedPage: "info",
    });
    const left2 = run(left, 2);
    expect(summaryPageLayerOffsets(left2.pageTransition!)).toEqual({
      movingPage: "skills",
      movingX: 64,
      fixedPage: "info",
    });
    const left4 = run(left, 4);
    expect(summaryPageLayerOffsets(left4.pageTransition!)).toEqual({
      movingPage: "skills",
      movingX: 128,
      fixedPage: "info",
    });
    const left9 = run(left, 9);
    expect(summaryPageLayerOffsets(left9.pageTransition!)).toEqual({
      movingPage: "skills",
      movingX: 256,
      fixedPage: "info",
    });
    expect(left4.selectedSlot).toBe(5);
  });

  it("preserves slot ownership and rejects input through the reverse wipe, then restores Info input readiness", () => {
    const skills = run(
      requestSummaryPageChange(settled(4), "right"),
      SUMMARY_PAGE_TRANSITION_TICKS,
    );
    const left = requestSummaryPageChange(skills, "left");
    const inFlight = run(left, SUMMARY_PAGE_TRANSITION_TICKS - 1);
    expect(inFlight).toMatchObject({
      selectedSlot: 4,
      page: "info",
      onInfoPage: true,
      pageTransition: { fromPage: "skills", toPage: "info", direction: "left", elapsed: 9 },
    });
    expect(requestSummaryPageChange(inFlight, "right")).toBe(inFlight);
    expect(requestSummaryScreenExit(inFlight)).toBe(inFlight);

    const ready = advanceSummaryScreen(inFlight);
    expect(ready).toMatchObject({
      selectedSlot: 4,
      page: "info",
      onInfoPage: true,
      pageTransition: null,
      isOpen: true,
    });
    expect(requestSummaryPageChange(ready, "right").pageTransition).toMatchObject({
      fromPage: "info",
      toPage: "skills",
      direction: "right",
      elapsed: 0,
    });
  });

  it("rejects LEFT at the first page and RIGHT at the final page", () => {
    const info = settled();
    expect(requestSummaryPageChange(info, "left")).toBe(info);
    const contest = { ...info, page: "contestMoves" as const, onInfoPage: false };
    expect(requestSummaryPageChange(contest, "right")).toBe(contest);
  });

  it("rejects page changes and B during entry or an active scroll", () => {
    const entry = run(openSummaryScreen(1), 10);
    expect(requestSummaryPageChange(entry, "right")).toBe(entry);
    expect(requestSummaryScreenExit(entry)).toBe(entry);

    const scrolling = requestSummaryPageChange(settled(1), "right");
    expect(requestSummaryPageChange(scrolling, "left")).toBe(scrolling);
    expect(requestSummaryScreenExit(scrolling)).toBe(scrolling);
  });

  it("allows B from a settled Skills page", () => {
    const skills = run(
      requestSummaryPageChange(settled(3), "right"),
      SUMMARY_PAGE_TRANSITION_TICKS,
    );
    const exiting = requestSummaryScreenExit(skills);
    expect(exiting.transition).toEqual({
      direction: "toDraft",
      phase: "fadingOut",
      elapsed: 0,
    });
    expect(exiting.selectedSlot).toBe(3);
    expect(exiting.isOpen).toBe(false);
  });
});

describe("summaryScreen: LOCK_MOVES Battle Moves selector", () => {
  function battleMoves(slot = 0): SummaryScreenState {
    const info = run(openSummaryScreen(slot), SUMMARY_INPUT_READY_TICKS);
    const skills = run(
      requestSummaryPageChange(info, "right"),
      SUMMARY_PAGE_TRANSITION_TICKS,
    );
    return run(
      requestSummaryPageChange(skills, "right"),
      SUMMARY_PAGE_TRANSITION_TICKS,
    );
  }

  it("A transfers ownership to move-select at index 0 without changing page, rental, or mode", () => {
    const page = battleMoves(3);
    const selected = requestSummaryMoveSelect(page);
    expect(selected).toMatchObject({
      selectedSlot: 3,
      page: "battleMoves",
      mode: "SUMMARY_MODE_LOCK_MOVES",
      isOpen: true,
      moveSelect: {
        phase: "open",
        selectedMoveIndex: 0,
        presentedMoveIndex: 0,
        elapsed: 0,
        selectorAnimationClock: 0,
        pendingPresentedMoveIndex: null,
        pendingPresentationTicks: 0,
      },
    });
    const skillsPage = { ...page, page: "skills" as const };
    expect(requestSummaryMoveSelect(skillsPage)).toBe(skillsPage);
  });

  it("pins the two setup stalls, the +3 visual install, and true next-task input readiness", () => {
    const selected = requestSummaryMoveSelect(battleMoves(2));
    expect(requestSummaryMoveSelectionChange(selected, "down")).toBe(selected);
    const tick1 = advanceSummaryScreen(selected);
    const tick2 = advanceSummaryScreen(tick1);
    const installed = advanceSummaryScreen(tick2);
    expect(tick1.moveSelect).toMatchObject({ elapsed: 1, selectorAnimationClock: 1 });
    expect(tick2.moveSelect).toMatchObject({ elapsed: 2, selectorAnimationClock: 2 });
    expect(installed.moveSelect).toMatchObject({
      elapsed: SUMMARY_MOVE_SELECT_INSTALL_TICKS,
      selectorAnimationClock: 3,
    });
    expect(tick1.openElapsed).toBe(selected.openElapsed);
    expect(tick2.openElapsed).toBe(selected.openElapsed);
    expect(installed.openElapsed).toBe(selected.openElapsed + 1);
    expect(requestSummaryMoveSelectionChange(tick1, "down").moveSelect?.selectedMoveIndex).toBe(1);
  });

  it("keeps logical selection immediate, staggers BG/OAM ownership, and resets the blink clock", () => {
    const ready = run(requestSummaryMoveSelect(battleMoves(4)), 10);
    const moveOrder = ["ROCK_SLIDE", "BIND", "DRAGON_BREATH", "SANDSTORM"] as const;
    const down = requestSummaryMoveSelectionChange(ready, "down");
    expect(down).toMatchObject({
      selectedSlot: 4,
      mode: "SUMMARY_MODE_LOCK_MOVES",
      moveSelect: {
        selectedMoveIndex: 1,
        presentedMoveIndex: 0,
        selectorAnimationClock: 0,
        pendingPresentedMoveIndex: 1,
        pendingPresentationTicks: 2,
      },
    });
    const bgValuesReady = advanceSummaryScreen(down);
    expect(bgValuesReady.moveSelect).toMatchObject({
      selectedMoveIndex: 1,
      presentedMoveIndex: 0,
      selectorAnimationClock: 1,
      pendingPresentationTicks: 1,
    });
    const oamReady = advanceSummaryScreen(bgValuesReady);
    expect(oamReady.moveSelect).toMatchObject({
      selectedMoveIndex: 1,
      presentedMoveIndex: 1,
      selectorAnimationClock: 2,
      pendingPresentedMoveIndex: null,
      pendingPresentationTicks: 0,
    });
    expect(moveOrder).toEqual(["ROCK_SLIDE", "BIND", "DRAGON_BREATH", "SANDSTORM"]);
    expect(oamReady.selectedSlot).toBe(4);
  });

  it("A/B close instead of installing reorder state; only the accepting tick holds input, the slide ends at +4", () => {
    const ready = run(requestSummaryMoveSelect(battleMoves(5)), 8);
    const closing = requestSummaryMoveSelectClose(ready);
    expect(closing).toMatchObject({
      selectedSlot: 5,
      page: "battleMoves",
      mode: "SUMMARY_MODE_LOCK_MOVES",
      moveSelect: { phase: "closing", elapsed: 0 },
    });
    expect(requestSummaryMoveSelectionChange(closing, "down")).toBe(closing);
    expect(requestSummaryPageChange(closing, "left")).toBe(closing);
    expect(requestSummaryMonChange(closing, "up")).toBe(closing);
    expect(requestSummaryScreenExit(closing)).toBe(closing);

    // rpa14b: CloseMoveSelectMode returns the task to Task_HandleInput at once; the slide task runs on beside it.
    const handed = advanceSummaryScreen(closing);
    expect(handed.moveSelect).toBeNull();
    expect(handed.moveCloseSlide).toMatchObject({ phase: "closing", elapsed: 1 });
    const lastSlide = run(closing, SUMMARY_MOVE_SELECT_CLOSE_TICKS - 1);
    expect(lastSlide.moveSelect).toBeNull();
    expect(lastSlide.moveCloseSlide).toMatchObject({ phase: "closing", elapsed: 3 });
    const restored = advanceSummaryScreen(lastSlide);
    expect(restored).toMatchObject({
      selectedSlot: 5,
      page: "battleMoves",
      mode: "SUMMARY_MODE_LOCK_MOVES",
      isOpen: true,
      moveSelect: null,
    });
    expect(restored.moveCloseSlide).toBeUndefined();
    expect(requestSummaryPageChange(restored, "left").pageTransition).toMatchObject({
      fromPage: "battleMoves",
      toPage: "skills",
    });
  });
});

describe("summaryScreen: shared LOCK_MOVES Contest Moves selector", () => {
  function contestMoves(slot = 0): SummaryScreenState {
    let page = run(openSummaryScreen(slot), SUMMARY_INPUT_READY_TICKS);
    for (let i = 0; i < 3; i += 1) {
      page = run(
        requestSummaryPageChange(page, "right"),
        SUMMARY_PAGE_TRANSITION_TICKS,
      );
    }
    return page;
  }

  it("reuses selector ownership without mutating rental, page, mode, or move order", () => {
    const page = contestMoves(4);
    const selected = requestSummaryMoveSelect(page);
    expect(page.moveSelect).toBeNull();
    expect(selected).toMatchObject({
      selectedSlot: 4,
      page: "contestMoves",
      mode: "SUMMARY_MODE_LOCK_MOVES",
      moveSelect: {
        phase: "open",
        selectedMoveIndex: 0,
        presentedMoveIndex: 0,
        elapsed: 0,
        selectorAnimationClock: 0,
      },
    });
    expect(["ROCK_SLIDE", "BIND", "DRAGON_BREATH", "SANDSTORM"]).toEqual([
      "ROCK_SLIDE",
      "BIND",
      "DRAGON_BREATH",
      "SANDSTORM",
    ]);
  });

  it("shares true readiness, index/presentation gates, and cursor-clock reset", () => {
    const selected = requestSummaryMoveSelect(contestMoves(0));
    expect(requestSummaryMoveSelectionChange(selected, "down")).toBe(selected);
    const ready = advanceSummaryScreen(selected);
    const down = requestSummaryMoveSelectionChange(ready, "down");
    expect(down.moveSelect).toMatchObject({
      selectedMoveIndex: 1,
      presentedMoveIndex: 0,
      selectorAnimationClock: 0,
      pendingPresentedMoveIndex: 1,
      pendingPresentationTicks: 2,
    });
    expect(advanceSummaryScreen(down).moveSelect).toMatchObject({
      presentedMoveIndex: 0,
      selectorAnimationClock: 1,
      pendingPresentationTicks: 1,
    });
    expect(run(down, 2).moveSelect).toMatchObject({
      selectedMoveIndex: 1,
      presentedMoveIndex: 1,
      selectorAnimationClock: 2,
      pendingPresentedMoveIndex: null,
      pendingPresentationTicks: 0,
    });
  });

  it("keeps locked A/B on the shared close route and restores ordinary Contest Moves at +4", () => {
    const ready = run(requestSummaryMoveSelect(contestMoves(2)), 8);
    const closing = requestSummaryMoveSelectClose(ready);
    expect(closing).toMatchObject({
      selectedSlot: 2,
      page: "contestMoves",
      mode: "SUMMARY_MODE_LOCK_MOVES",
      moveSelect: { phase: "closing", elapsed: 0 },
    });
    expect(requestSummaryMoveSelectionChange(closing, "down")).toBe(closing);
    expect(requestSummaryPageChange(closing, "left")).toBe(closing);
    const restored = run(closing, SUMMARY_MOVE_SELECT_CLOSE_TICKS);
    expect(restored).toMatchObject({
      selectedSlot: 2,
      page: "contestMoves",
      mode: "SUMMARY_MODE_LOCK_MOVES",
      isOpen: true,
      moveSelect: null,
    });
    expect(restored.moveCloseSlide).toBeUndefined();
    expect(requestSummaryPageChange(restored, "left").pageTransition).toMatchObject({
      fromPage: "contestMoves",
      toPage: "battleMoves",
    });
  });
});

describe("summaryScreen: slot-relative Info-page mon switching", () => {
  function settled(slot = 0): SummaryScreenState {
    return run(openSummaryScreen(slot), SUMMARY_INPUT_READY_TICKS);
  }

  it("DOWN transfers selected-slot ownership to the relative destination and records direction", () => {
    const switching = requestSummaryMonChange(settled(0), "down");
    expect(switching).toMatchObject({
      selectedSlot: 1,
      page: "info",
      onInfoPage: true,
      monTransition: {
        fromSlot: 0,
        toSlot: 1,
        direction: "down",
        elapsed: 0,
      },
    });
  });

  it("UP owns the inverse relative slot without changing page ownership", () => {
    const switching = requestSummaryMonChange(settled(4), "up");
    expect(switching).toMatchObject({
      selectedSlot: 3,
      page: "info",
      monTransition: {
        fromSlot: 4,
        toSlot: 3,
        direction: "up",
      },
    });
  });

  it("round-trips DOWN then UP with destination-local clocks and restores Info ownership", () => {
    const down = requestSummaryMonChange(settled(0), "down");
    const magby = run(down, SUMMARY_MON_TRANSITION_TICKS);
    expect(magby).toMatchObject({
      selectedSlot: 1,
      page: "info",
      onInfoPage: true,
      monTransition: null,
      monAnimClock: 0,
    });

    const up = requestSummaryMonChange(run(magby, 12), "up");
    expect(up).toMatchObject({
      selectedSlot: 0,
      page: "info",
      onInfoPage: true,
      monAnimClock: 12,
      monTransition: {
        fromSlot: 1,
        toSlot: 0,
        direction: "up",
        elapsed: 0,
      },
    });
    const inFlight = run(up, SUMMARY_MON_TRANSITION_TICKS - 1);
    expect(requestSummaryMonChange(inFlight, "down")).toBe(inFlight);
    expect(requestSummaryPageChange(inFlight, "right")).toBe(inFlight);

    const onix = advanceSummaryScreen(inFlight);
    expect(onix).toMatchObject({
      selectedSlot: 0,
      page: "info",
      onInfoPage: true,
      monTransition: null,
      monAnimClock: 0,
    });
    expect(requestSummaryScreenExit(onix)).toBe(onix);
    expect(requestSummaryScreenExit(run(onix, SUMMARY_MON_INPUT_TAIL_TICKS)).transition).toMatchObject({
      direction: "toDraft",
      phase: "fadingOut",
      elapsed: 0,
    });
  });

  it("rejects every input path in flight and restores readiness at DOWN+23", () => {
    const switching = requestSummaryMonChange(settled(0), "down");
    const inFlight = run(switching, SUMMARY_MON_TRANSITION_TICKS - 1);
    expect(inFlight.monTransition).toMatchObject({ elapsed: 19, toSlot: 1 });
    expect(requestSummaryMonChange(inFlight, "down")).toBe(inFlight);
    expect(requestSummaryPageChange(inFlight, "right")).toBe(inFlight);
    expect(requestSummaryScreenExit(inFlight)).toBe(inFlight);

    const done = advanceSummaryScreen(inFlight);
    expect(done).toMatchObject({
      selectedSlot: 1,
      monTransition: null,
      isOpen: true,
      onInfoPage: true,
      monAnimClock: 0,
    });
    expect(requestSummaryScreenExit(done)).toBe(done);
    expect(requestSummaryMonChange(run(done, SUMMARY_MON_INPUT_TAIL_TICKS - 1), "up").monTransition).toBeNull();
    const ready = run(done, SUMMARY_MON_INPUT_TAIL_TICKS);
    expect(requestSummaryScreenExit(ready).transition).toMatchObject({
      direction: "toDraft",
      phase: "fadingOut",
      elapsed: 0,
    });
  });

  it("clamps at both Info-page ends instead of wrapping the six-rental list", () => {
    const first = settled(0);
    expect(requestSummaryMonChange(first, "up")).toBe(first);

    const last = settled(5);
    expect(requestSummaryMonChange(last, "down")).toBe(last);
  });

  it("does not steal ownership during entry or page scrolling", () => {
    const entry = run(openSummaryScreen(2), 10);
    expect(requestSummaryMonChange(entry, "down")).toBe(entry);

    const scrolling = requestSummaryPageChange(settled(2), "right");
    expect(requestSummaryMonChange(scrolling, "down")).toBe(scrolling);

    const skills = run(scrolling, SUMMARY_PAGE_TRANSITION_TICKS);
    expect(requestSummaryMonChange(skills, "down").monTransition).toMatchObject({
      fromSlot: 2,
      toSlot: 3,
      direction: "down",
    });
  });

  it.each(["battleMoves", "contestMoves"] as const)(
    "switches generically on %s while preserving page, mode, and move order",
    (page) => {
      const base = { ...settled(0), page, onInfoPage: false } as SummaryScreenState;
      const switching = requestSummaryMonChange(base, "down");
      expect(switching).toMatchObject({
        selectedSlot: 1,
        page,
        mode: "SUMMARY_MODE_LOCK_MOVES",
        moveSelect: null,
        monTransition: { fromSlot: 0, toSlot: 1, elapsed: 0 },
      });
      const done = run(switching, SUMMARY_MON_TRANSITION_TICKS + 2);
      expect(done).toMatchObject({
        selectedSlot: 1,
        page,
        onInfoPage: false,
        monTransition: null,
        monAnimClock: 1,
      });
      expect(requestSummaryMonChange(done, "up")).toBe(done);
      const ready = run(done, SUMMARY_MON_MOVES_INPUT_TAIL_TICKS);
      expect(requestSummaryMonChange(ready, "up")).toMatchObject({
        selectedSlot: 0,
        page,
        monTransition: { fromSlot: 1, toSlot: 0, direction: "up" },
      });
    },
  );

  it("keeps Moves-page switching locked out while the move selector owns input", () => {
    const battle = { ...settled(0), page: "battleMoves", onInfoPage: false } as SummaryScreenState;
    const selecting = requestSummaryMoveSelect(battle);
    expect(requestSummaryMonChange(selecting, "down")).toBe(selecting);
  });

  it("does not let a live front-animation clock steal page, mon, selector, or close input", () => {
    const animatedInfo = {
      ...settled(1),
      openElapsed: 20,
      monAnimClock: 14,
    };
    expect(requestSummaryPageChange(animatedInfo, "right")).toMatchObject({
      page: "skills",
      monAnimClock: 14,
      pageTransition: { direction: "right" },
    });
    expect(requestSummaryMonChange(animatedInfo, "down")).toMatchObject({
      selectedSlot: 2,
      monAnimClock: 14,
      monTransition: { fromSlot: 1, toSlot: 2 },
    });
    const exiting = requestSummaryScreenExit(animatedInfo);
    expect(exiting.transition).toMatchObject({ direction: "toDraft" });
    expect(advanceSummaryScreen(exiting).monAnimClock).toBe(14);

    const contest = {
      ...animatedInfo,
      page: "contestMoves" as const,
      onInfoPage: false,
    };
    expect(requestSummaryMoveSelect(contest)).toMatchObject({
      selectedSlot: 1,
      page: "contestMoves",
      monAnimClock: 14,
      moveSelect: { phase: "open" },
    });
    expect(requestSummaryScreenExit(contest).transition).toMatchObject({
      direction: "toDraft",
    });
  });

  it("destroys the old animation during replacement and installs a fresh destination clock", () => {
    const replacing = requestSummaryMonChange(
      { ...settled(0), monAnimClock: 40 },
      "down",
    );
    expect(replacing.monAnimClock).toBe(40);
    expect(run(replacing, SUMMARY_MON_TRANSITION_TICKS)).toMatchObject({
      selectedSlot: 1,
      monTransition: null,
      monAnimClock: 0,
    });
  });
});

describe("summaryScreen: exit (B on the settled Info page)", () => {
  function settledOnInfoPage(slot: number): SummaryScreenState {
    return run(openSummaryScreen(slot), SUMMARY_INPUT_READY_TICKS);
  }

  it("B is a no-op while a transition is still in flight", () => {
    const midEntry = run(openSummaryScreen(0), 10);
    expect(requestSummaryScreenExit(midEntry)).toEqual(midEntry);
  });

  it("B on the settled Info page opens a toDraft fade-out", () => {
    const state = requestSummaryScreenExit(settledOnInfoPage(2));
    expect(state.transition).toEqual({ direction: "toDraft", phase: "fadingOut", elapsed: 0 });
    expect(state.onInfoPage).toBe(false);
    expect(state.selectedSlot).toBe(2);
  });

  it("settles back on the draft screen in exactly 53 ticks total from the B press, matching the oracle's B-press-tick+53", () => {
    const afterB = requestSummaryScreenExit(settledOnInfoPage(4));
    const state = run(afterB, 53);
    expect(state.transition).toBeNull();
    expect(state.onInfoPage).toBe(false);
  });

  it("uses the shorter exit fade-out/black-hold tick counts (18/20), not the entry ones (20/24)", () => {
    const afterB = requestSummaryScreenExit(settledOnInfoPage(0));
    const state = run(afterB, 17);
    expect(state.transition).toMatchObject({ phase: "fadingOut", elapsed: 17 });
    const black0 = advanceSummaryScreen(state); // tick 18: fadingOut -> black
    expect(black0.transition).toMatchObject({ direction: "toDraft", phase: "black", elapsed: 0 });
    const black19 = run(black0, 19);
    expect(black19.transition).toMatchObject({ phase: "black", elapsed: 19 });
    const fadingIn0 = advanceSummaryScreen(black19); // tick 18+20=38: black -> fadingIn
    expect(fadingIn0.transition).toMatchObject({ direction: "toDraft", phase: "fadingIn", elapsed: 0 });
  });

  it("holds black five extra callback-rebuild ticks for CB2_InitSwapScreen and settles at B+58", () => {
    const opened = run(
      openSummaryScreen(0, {
        mode: "SUMMARY_MODE_NORMAL",
        returnTarget: "factorySwap",
      }),
      SUMMARY_INPUT_READY_TICKS,
    );
    const afterB = requestSummaryScreenExit(opened);
    const before = run(afterB, 57);
    expect(before.transition).toMatchObject({
      direction: "toDraft",
      phase: "fadingIn",
      elapsed: 14,
    });
    const settled = advanceSummaryScreen(before);
    expect(settled.transition).toBeNull();
    expect(settled.onInfoPage).toBe(false);
    expect(settled.returnTarget).toBe("factorySwap");
  });
});
