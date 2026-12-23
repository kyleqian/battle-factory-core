// S4 slice-1 summary-screen state machine: entry (A on the draft menu's
// SUMMARY option) through the settled static Info page, and B-exit back to
// the draft screen. Reproduces battle_factory_screen.c's
// Select_Task_OpenSummaryScreen (STATE_SUMMARY_FADE/CLEAN/SHOW, :1456-1493)
// and pokemon_summary_screen.c's fade-in/close tasks as three fixed-length
// phases per direction, using paletteFade.ts's oracle-pinned tick counts -
// see docs/summary-screen-notes.md §1/§4 and paletteFade.ts's module doc.
//
// Rendering the destination screens (draft chrome during the entry
// fade-out/exit fade-in, the static Info page during the entry fade-in/exit
// fade-out) is NOT wired up yet - this module only pins the mode/phase/tick
// state machine and the selected-slot/page bookkeeping that S4's next slice
// renders against. See PROGRESS.md for the exact reported remainder.

import {
  ENTRY_BLACK_HOLD_TICKS,
  ENTRY_FADE_OUT_TICKS,
  EXIT_BLACK_HOLD_TICKS,
  EXIT_FADE_OUT_TICKS,
  FADE_IN_TICKS,
} from "./paletteFade.ts";
import { playSelectSe } from "./screenSounds.ts";
import { SUMMARY_MOVE_SELECT_OPEN_READ_LOSS } from "./summaryMoveSelectLag.ts";

/**
 * pokemon_summary_screen.c Task_HandleInput (:1534) and SpriteCB_Pokemon (:3998) wait for !gPaletteFade.active. palette.c
 * UpdateNormalPaletteFade clears `active` only after the last blend: that call sets softwareFadeFinishing, then
 * IsSoftwarePaletteFadeFinishing spends 5 more UpdatePaletteFade calls (counter 0..4) before `active = FALSE`, and the task
 * (RunTasks precedes UpdatePaletteFade in MainCB2) sees it the frame after. FADE_IN_TICKS ends at the visible OBJ settle, so
 * the keys stay ignored this many more ticks; ROM measured: input and the open cry both at P+63 = 20 + 24 + 15 + 4.
 */
export const SUMMARY_FADE_FINISH_TICKS = 4;
/**
 * dsr1: the way back to the rental screen has the same latency. CB2_InitSelectScreen's BeginNormalPaletteFade (battle_factory_screen.c:1215)
 * is waited on by Select_Task_HandleMenu's STATE_MENU_REINIT (`!gPaletteFade.active`, :1651) before STATE_MENU_HANDLE_INPUT, so the
 * draft menu ignores keys SUMMARY_FADE_FINISH_TICKS more ticks after the visible fade-in: ROM measured B to menu input 57 on the canonical
 * draft (12 / 12 views, both scenes) and in 10 of 12 next-round drafts (docs/parity-mac/draft-summary-return.md). The other ROM
 * value, 56, is a CPU-time lag frame the engine does not model: CB2_InitSelectScreen case 0 (the VRAM clear + InitWindows) ends a few
 * scanlines before VBlank or just after it. The engine's 53-tick visible timeline is the lag-frame one the summary compare traces pin.
 */
export const SUMMARY_DRAFT_RETURN_INPUT_TICKS = EXIT_FADE_OUT_TICKS + EXIT_BLACK_HOLD_TICKS + FADE_IN_TICKS + SUMMARY_FADE_FINISH_TICKS;
/** Ticks from the accepted A (open) to the first tick Task_HandleInput reads keys: P+63. */
export const SUMMARY_INPUT_READY_TICKS =
  ENTRY_FADE_OUT_TICKS + ENTRY_BLACK_HOLD_TICKS + FADE_IN_TICKS + SUMMARY_FADE_FINISH_TICKS;

/**
 * pty1 (c): the in-battle party menu's rebuild behind the summary's exit fade. CloseSummaryScreen runs the 22-frame exit fade
 * (palette.c, gPaletteFade.active), then CB2_ReturnToPartyMenuFromSummaryScreen -> InitPartyMenu (party_menu.c:2790-2795,
 * 21 frames, the same rebuild as the menu's open) before its own BeginNormalPaletteFade; the screen stays black until that fade
 * is visible. ROM lab tools/compare/traces/pty1-party-summary-exit-on.json: fade-out b+1..b+17, black b+18..b+49 (32 frames,
 * the draft's callback is 20 and CB2_InitSwapScreen's 25), fade-in b+50..b+65, first menu input b+69 (= end of the fade + 4).
 */
export const SUMMARY_PARTY_RETURN_BLACK_HOLD_TICKS = 32;

export type SummaryPhase = "fadingOut" | "black" | "fadingIn";

/** SUMMARY_MODE_LOCK_MOVES's reachable pages (pokemon_summary_screen.c:1121). */
export type SummaryPage = "info" | "skills" | "battleMoves" | "contestMoves";
export type SummaryMode = "SUMMARY_MODE_LOCK_MOVES" | "SUMMARY_MODE_NORMAL";
/** Callback destination: the draft screen, the post-win swap screen, or (sum241) the in-battle party menu (CB2_ReturnToPartyMenuFromSummaryScreen). */
export type SummaryReturnTarget = "draft" | "factorySwap" | "battleParty";
export type SummaryPageDirection = "left" | "right";

export interface SummaryPageTransition {
  readonly fromPage: SummaryPage;
  readonly toPage: SummaryPage;
  readonly direction: SummaryPageDirection;
  /** Source-relative clock: 0 is the accepted input tick, 10 is settled. */
  readonly elapsed: number;
}

export type SummaryMonDirection = "up" | "down";

export interface SummaryMonTransition {
  readonly fromSlot: number;
  readonly toSlot: number;
  readonly direction: SummaryMonDirection;
  /** Source-relative clock: 0 is the accepted input tick, 20 is input-ready. */
  readonly elapsed: number;
}

export type SummaryMoveSelectPhase = "open" | "closing";

/**
 * SwitchToMoveSelection / Task_HandleInput_MoveSelect. LOCK_MOVES still
 * reaches this inspection mode, but A and B both close it before the
 * move-position-switch task can be installed.
 */
export interface SummaryMoveSelectState {
  readonly phase: SummaryMoveSelectPhase;
  /** Source firstMoveIndex; 0..3 are moves and 4 is the CANCEL row. */
  readonly selectedMoveIndex: number;
  /** One-VBlank-lagged index owned by BG/OAM presentation. */
  readonly presentedMoveIndex: number;
  /** Ticks since entry or close was accepted (0 is the accepting tick). */
  readonly elapsed: number;
  /** SpriteCB_MoveSelector's local 0..31 blink clock; navigation resets it. */
  readonly selectorAnimationClock: number;
  /** Non-null through the source's two-tick BG/OAM handoff after navigation. */
  readonly pendingPresentedMoveIndex: number | null;
  readonly pendingPresentationTicks: number;
  /** Main-loop iterations still without a ReadKeys after the accepted key's pass overran its frame (rpa18); absent = 0. */
  readonly readLossTicks?: number;
  /**
   * ChangeSelectedMove's CANCEL-row branches restart Task_SlidePowerAccWindow:
   * a move -> CANCEL step slides the effect panel out (0, +3) and clears the
   * POWER/ACCURACY + description windows; CANCEL -> a move slides it back in
   * (9, -3) and re-puts the label window when the slide ends. Absent/null
   * until the cursor first enters or leaves the CANCEL row.
   */
  readonly cancelSlide?: SummaryMoveCancelSlide | null;
  /**
   * rpa23: SwitchToMovePositionSwitchMode's second selector (Task_HandleInput_MovePositionSwitch, SUMMARY_MODE_NORMAL only).
   * `selectedMoveIndex` stays the source's firstMoveIndex; this is secondMoveIndex (0..3, never the CANCEL row). Absent = not switching.
   */
  readonly positionSwitch?: SummaryMovePositionSwitch;
  /** rpa23b: SwitchToMoveSelection puts the "A SWITCH" prompt window over "A INFO" unless lockMovesFlag (SUMMARY_MODE_NORMAL only). */
  readonly promptSwitch?: boolean;
  /**
   * rpa23b: ExitMovePositionSwitchMode(TRUE)'s redraw. The party's moves swap at once, but the ROM's windows catch up over the next frames
   * (SwapMovesNamesPP, PrintMoveDetails, SwapMovesTypeSprites, the selectors): `elapsed` counts the ticks from the accepting one (capped at SUMMARY_MOVE_SWAP_DONE_TICKS),
   * the page draws the rows as they were until each stage; `first` / `second` are the rows swapped, the clocks the two selectors' blink clocks at the exit.
   */
  readonly swapRedraw?: SummaryMoveSwapRedraw;
}

export interface SummaryMoveSwapRedraw {
  /** false: ExitMovePositionSwitchMode(FALSE) (B, or A on the same row): nothing swapped, but the selectors and details still catch up SUMMARY_MOVE_NOSWAP_DONE_TICKS ticks after the press. */
  readonly swapped: boolean;
  readonly first: number;
  readonly second: number;
  readonly elapsed: number;
  readonly mainClock: number;
  readonly secondClock: number;
}

/** Ticks (from the accepting one) at which the swap's names + PP, POWER/ACCURACY, description, and icons + selectors reach the screen (ROM frames A+3 / +4 / +5 / +6 of a press at A+0). */
export const SUMMARY_MOVE_SWAP_NAMES_TICKS = 2;
export const SUMMARY_MOVE_SWAP_POWER_TICKS = 3;
export const SUMMARY_MOVE_SWAP_DESCRIPTION_TICKS = 4;
export const SUMMARY_MOVE_SWAP_DONE_TICKS = 5;
export const SUMMARY_MOVE_NOSWAP_POWER_TICKS = 1;
export const SUMMARY_MOVE_NOSWAP_DESCRIPTION_TICKS = 2;
export const SUMMARY_MOVE_NOSWAP_DONE_TICKS = 3;
/** Two ROM captures (rpa23b): rows one apart finish a tick later (the second row's PP at +3, the icons and selectors at +5) than rows two apart (PP with the names at +2, icons and selectors at +4). */
export const summaryMoveSwapIsAdjacent = (redraw: SummaryMoveSwapRedraw): boolean => Math.abs(redraw.second - redraw.first) === 1;
export const summaryMoveSwapRedrawDoneTicks = (redraw: SummaryMoveSwapRedraw): number => (redraw.swapped ? (summaryMoveSwapIsAdjacent(redraw) ? SUMMARY_MOVE_SWAP_DONE_TICKS : SUMMARY_MOVE_SWAP_DONE_TICKS - 1) : SUMMARY_MOVE_NOSWAP_DONE_TICKS);

export interface SummaryMovePositionSwitch {
  readonly secondMoveIndex: number;
  /** rpa23b: the second selector's own SpriteCB_MoveSelector blink clock (KeepMoveSelectorVisible(SELECTOR2) resets it on UP / DOWN). */
  readonly selectorAnimationClock: number;
  /** rpa23b: the details pane and the second selector's row, behind secondMoveIndex by ChangeSelectedMove's two-tick handoff (as presentedMoveIndex is for the first). */
  readonly presentedMoveIndex: number;
  readonly pendingPresentedMoveIndex: number | null;
  readonly pendingPresentationTicks: number;
}

export interface SummaryMoveCancelSlide {
  readonly toCancel: boolean;
  /** First render (in `elapsed`) that shows a CANCEL -> move step. */
  readonly revealAt: number;
  /** Ticks since the accepting tick (0 renders the prior panel). */
  readonly elapsed: number;
  /** Panel presentation the accepting tick would have rendered without the step. */
  readonly prior: SummaryMovePanelPresentation;
}

/** BG0/BG1-2 state of the move-effect sliding panel for one render. */
export interface SummaryMovePanelPresentation {
  /** CopyNColumnsToTilemap's tVisibleColumns (0 = fully shown, 10 = gone). */
  readonly hiddenColumns: number;
  /** PSS_LABEL_WINDOW_MOVES_POWER_ACC / APPEAL_JAM tilemap is put. */
  readonly labelsShown: boolean;
  /** PSS_LABEL_WINDOW_PORTRAIT_SPECIES tilemap is put. */
  readonly speciesShown: boolean;
}

const SLIDING_WINDOW_WIDTH = 10; // sPowerAccSlidingWindow / sAppealJamSlidingWindow .width

function cancelSlidePanel(slide: SummaryMoveCancelSlide): SummaryMovePanelPresentation {
  const n = slide.elapsed;
  if (n === 0) return slide.prior;
  if (slide.toCancel) {
    // PositionPowerAccSlidingWindow(0, 3): the task's first step runs on the
    // accepting tick; each step reaches the screen on the following render.
    // Reaching the width re-puts the portrait species window.
    const hiddenColumns = Math.min(SLIDING_WINDOW_WIDTH, n * 3);
    return { hiddenColumns, labelsShown: false, speciesShown: hiddenColumns >= SLIDING_WINDOW_WIDTH };
  }
  // PositionPowerAccSlidingWindow(9, -3) after the species window is cleared;
  // reaching 0 re-puts the POWER/ACCURACY (APPEAL/JAM) label window. Oracle
  // (summary-{battle,contest}-move-select-cancel-row): the step reaches the
  // screen with the ordinary two-render selector handoff on Contest and one
  // render later on Battle (PrintMovePowerAndAccuracy's extra print), then
  // slides 6 / 3 / 0.
  if (n < slide.revealAt) return slide.prior;
  const hiddenColumns = Math.max(0, 6 - (n - slide.revealAt) * 3);
  return { hiddenColumns, labelsShown: hiddenColumns === 0, speciesShown: false };
}

/**
 * The move-effect panel for a move-select render, or null when the ordinary
 * page panel (no move-select tilemap) is shown.
 */
export function summaryMovePanelPresentation(
  select: SummaryMoveSelectState,
): SummaryMovePanelPresentation | null {
  if (select.phase === "closing") {
    // CloseMoveSelectMode only restarts the slide-out when the cursor is on a
    // move; from CANCEL the earlier slide-out keeps running untouched.
    if (select.selectedMoveIndex === SUMMARY_MOVE_CANCEL_INDEX && select.cancelSlide) {
      const panel = cancelSlidePanel(select.cancelSlide);
      return { ...panel, labelsShown: false };
    }
    // The accepting tick still renders the panel the open phase left.
    if (select.elapsed === 0 && select.cancelSlide) return cancelSlidePanel(select.cancelSlide);
    return {
      hiddenColumns: Math.min(SLIDING_WINDOW_WIDTH, select.elapsed * 3),
      labelsShown: select.elapsed === 0,
      speciesShown: false,
    };
  }
  if (select.cancelSlide) return cancelSlidePanel(select.cancelSlide);
  if (select.elapsed < SUMMARY_MOVE_SELECT_INSTALL_TICKS) return null;
  const hiddenColumns = Math.max(0, 9 - (select.elapsed - 2) * 3);
  return { hiddenColumns, labelsShown: select.elapsed >= 5, speciesShown: false };
}

/** Render-time move index whose details (POWER/ACCURACY, description) are drawn, or null. */
export function summaryMoveDetailIndex(select: SummaryMoveSelectState): number | null {
  // PrintMovePowerAndAccuracy's already-mapped label window reaches VRAM one
  // tick before the description/selector OAM handoff.
  const sw = select.positionSwitch ?? pendingNoSwapExit(select, SUMMARY_MOVE_NOSWAP_POWER_TICKS);
  const index = sw
    ? sw.pendingPresentationTicks > 1 ? sw.presentedMoveIndex : sw.secondMoveIndex
    : select.pendingPresentationTicks > 1 ? select.presentedMoveIndex : select.selectedMoveIndex;
  // PrintMoveDetails(MOVE_NONE) clears the description window on CANCEL.
  if (index === SUMMARY_MOVE_CANCEL_INDEX || (sw ?? select).presentedMoveIndex === SUMMARY_MOVE_CANCEL_INDEX) {
    return null;
  }
  return index;
}

export const SUMMARY_MOVE_CANCEL_INDEX = 4;
/** Renders until a CANCEL -> move step reaches the selector, description and panel. */
export function summaryMoveCancelLeaveTicks(page: SummaryPage): number {
  return page === "battleMoves" ? 3 : 2;
}

/**
 * Selector row for a move-select render. A move -> CANCEL step only clears
 * windows, so its selector lands one render before the ordinary two-tick
 * handoff (oracle: summary-battle-move-select-cancel-row frame 200).
 */
/** rpa23b: the row the description is printed for (the second selector's move while the position switch runs). */
export function summaryMovePresentedDetailIndex(select: SummaryMoveSelectState): number {
  return (select.positionSwitch ?? pendingNoSwapExit(select, SUMMARY_MOVE_NOSWAP_DESCRIPTION_TICKS) ?? select).presentedMoveIndex;
}

/** rpa23b: until its redraw tick a no-swap exit still shows the second selector's row (POWER / ACCURACY until tick 1, the description until 2, the selectors until 3). */
function pendingNoSwapExit(select: SummaryMoveSelectState, untilTicks: number): SummaryMovePositionSwitch | undefined {
  const redraw = select.swapRedraw;
  if (redraw === undefined || redraw.swapped || redraw.elapsed >= untilTicks) return undefined;
  return { secondMoveIndex: redraw.second, selectorAnimationClock: redraw.secondClock, presentedMoveIndex: redraw.second, pendingPresentedMoveIndex: null, pendingPresentationTicks: 0 };
}

export function summaryMoveSelectorRow(select: SummaryMoveSelectState): number {
  return select.selectedMoveIndex === SUMMARY_MOVE_CANCEL_INDEX && select.pendingPresentationTicks <= 1
    ? SUMMARY_MOVE_CANCEL_INDEX
    : select.presentedMoveIndex;
}
export const SUMMARY_MOVE_SELECT_INSTALL_TICKS = 3;
/** Renders of the close slide: 3 / 6 / 9 columns hidden, then the ordinary page at the fourth (the slide task ends at width 10). */
export const SUMMARY_MOVE_SELECT_CLOSE_TICKS = 4;

/**
 * The select the Moves page draws: the open / accepting select, else the close slide still running beside input. A mon change
 * or page change that took the key mid-slide draws its own transition with the slide composed in (renderSummaryMonTransition's /
 * renderSummaryPageTransition's closeSlide).
 */
export function summaryMoveSelectView(state: SummaryScreenState): SummaryMoveSelectState | null {
  if (state.moveSelect) return state.moveSelect;
  return state.pageTransition || state.monTransition ? null : state.moveCloseSlide ?? null;
}

function withoutMonChangeTail(state: SummaryScreenState): SummaryScreenState {
  if (state.monChangeTail === undefined) return state;
  const { monChangeTail: _tail, ...rest } = state;
  return rest;
}

function withoutCloseSlide(state: SummaryScreenState): SummaryScreenState {
  if (state.moveCloseSlide === undefined) return state;
  const { moveCloseSlide: _slide, ...rest } = state;
  return rest;
}

/**
 * Task_ChangeSummaryMon returns Task_HandleInput on DOWN+21. The visible
 * replacement is staged before then (old portrait removal at +4, new
 * portrait at +16, types at +17, mon info at +18, page text at +19/+20).
 */
export const SUMMARY_MON_TRANSITION_TICKS = 20;
/**
 * rpa6: Task_ChangeSummaryMon keeps the task after the last visible change:
 * state 11's page text finishes, state 12 clears the portrait's wait flag and
 * the default state hands back to Task_HandleInput one frame later. The ROM
 * (15 mon changes, 11 views) takes the next key 23 advances after the press
 * on the Info and Skills pages (22 / 24 in ~1 of 5: CPU-time slips) and 24 on
 * the Moves pages, the engine's visible replacement being done at 20 / 22.
 */
export const SUMMARY_MON_INPUT_TAIL_TICKS = 3;
export const SUMMARY_MON_MOVES_INPUT_TAIL_TICKS = 2;
export const SUMMARY_MON_MAX_SLOT = 5;

/**
 * Task_HandleInput -> ChangePage -> PssScroll{Right,Left} observed clock.
 * The task handoff/window clear becomes visible at +4; seven 32px scroll
 * steps follow and the destination owns input at +10.
 */
export const SUMMARY_PAGE_TRANSITION_TICKS = 10;
export const SUMMARY_PAGE_SCROLL_STEP_PX = 32;
export const SUMMARY_PAGE_SCROLL_STEPS = 8;

export interface SummaryPageLayerOffsets {
  /** Page carried by the moving BG1/BG2 layer. */
  readonly movingPage: SummaryPage;
  /** Screen-space X offset of that page's 256px screen block. */
  readonly movingX: number;
  /** Page exposed below the moving layer (BG3 for Info↔Skills). */
  readonly fixedPage: SummaryPage;
}

/**
 * Source-equivalent BG1/BG2 page-block placement during ChangePage.
 *
 * RIGHT points the destination tilemap at the second 32x32 screen block and
 * advances HOFS by 32px per callback, sliding that block in from x=256.
 * LEFT keeps the outgoing block in front and slides it back toward x=256.
 * BG3/OBJ never move.
 */
export function summaryPageLayerOffsets(
  transition: SummaryPageTransition,
): SummaryPageLayerOffsets {
  if (transition.direction === "right") {
    const steps = Math.min(SUMMARY_PAGE_SCROLL_STEPS, transition.elapsed);
    return {
      movingPage: transition.toPage,
      movingX: 256 - steps * SUMMARY_PAGE_SCROLL_STEP_PX,
      fixedPage: transition.fromPage,
    };
  }
  const steps = Math.min(SUMMARY_PAGE_SCROLL_STEPS, transition.elapsed);
  return {
    movingPage: transition.fromPage,
    movingX: steps * SUMMARY_PAGE_SCROLL_STEP_PX,
    fixedPage: transition.toPage,
  };
}

export interface SummaryTransition {
  direction: "toSummary" | "toDraft";
  phase: SummaryPhase;
  /** Ticks since this phase started (0 = the tick the phase became active). */
  elapsed: number;
}

export interface SummaryScreenState {
  /** null once settled on the draft screen (factoryDraftScreen.ts owns rendering); a transition is in flight otherwise. */
  transition: SummaryTransition | null;
  /** True whenever the summary callback owns the screen, including non-Info pages. */
  isOpen: boolean;
  /** True once the entry transition has fully settled on the static Info page. */
  onInfoPage: boolean;
  /** Non-null while ChangePage's input handler is replaced by a scroll task. */
  pageTransition: SummaryPageTransition | null;
  /** Non-null while Task_ChangeSummaryMon owns input and replaces slot data. */
  monTransition: SummaryMonTransition | null;
  /** Non-null while the Moves-page selector (or its accepting tick) owns input and presentation. */
  moveSelect: SummaryMoveSelectState | null;
  /**
   * rpa14b: CloseMoveSelectMode hands the task back to Task_HandleInput at once, so the close's panel slide
   * (Task_SlidePowerAccWindow) only draws beside ordinary input. Holds the closing select from the tick after the
   * accepting one until the slide's last render; absent otherwise. Never read by input.
   */
  moveCloseSlide?: SummaryMoveSelectState;
  /**
   * pxr1: render-only, the first settled tick after a mon change on the swap SUMMARY's Info page. The ROM's memo window (the last
   * PrintMonInfo-order copy) still shows the outgoing mon there; `fromSlot` is that mon. Cleared by the next advance; never read by input.
   */
  monChangeTail?: { readonly fromSlot: number };
  /**
   * Ticks of gPaletteFade.active still to run after the entry fade-in is visibly done (SUMMARY_FADE_FINISH_TICKS);
   * Task_HandleInput ignores every key until it reaches 0.
   */
  inputLockTicks: number;
  /** Ticks since the entry fade settled; presentation-only, page changes do not reset it. */
  openElapsed: number;
  /** Replacement-local front-sprite clock; null before the first mon switch. */
  monAnimClock: number | null;
  /** SELECTABLE_MONS_COUNT - 1 = 5 max; the draft cursor slot the summary opened on / is currently viewing. */
  selectedSlot: number;
  page: SummaryPage;
  /** Exact ShowPokemonSummaryScreen mode supplied by the originating screen. */
  mode: SummaryMode;
  /** Callback destination invoked by CloseSummaryScreen. */
  returnTarget: SummaryReturnTarget;
}

export const CLOSED_SUMMARY_SCREEN_STATE: SummaryScreenState = {
  transition: null,
  isOpen: false,
  onInfoPage: false,
  pageTransition: null,
  monTransition: null,
  moveSelect: null,
  inputLockTicks: 0,
  openElapsed: 0,
  monAnimClock: null,
  selectedSlot: 0,
  page: "info",
  mode: "SUMMARY_MODE_LOCK_MOVES",
  returnTarget: "draft",
};

function fadeOutTicks(direction: SummaryTransition["direction"]): number {
  return direction === "toSummary" ? ENTRY_FADE_OUT_TICKS : EXIT_FADE_OUT_TICKS;
}

function blackHoldTicks(direction: SummaryTransition["direction"]): number {
  return direction === "toSummary" ? ENTRY_BLACK_HOLD_TICKS : EXIT_BLACK_HOLD_TICKS;
}

/** Select_Task_OpenSummaryScreen's STATE_SUMMARY_FADE, triggered by A on the draft menu's SUMMARY option. `cursorPos` is the draft screen's currMonId (battle_factory_screen.c:1491). */
export function openSummaryScreen(
  cursorPos: number,
  options: {
    readonly mode?: SummaryMode;
    readonly returnTarget?: SummaryReturnTarget;
  } = {},
): SummaryScreenState {
  return {
    transition: { direction: "toSummary", phase: "fadingOut", elapsed: 0 },
    isOpen: false,
    onInfoPage: false,
    pageTransition: null,
    monTransition: null,
    moveSelect: null,
    inputLockTicks: 0,
    openElapsed: 0,
    monAnimClock: null,
    selectedSlot: cursorPos,
    page: "info",
    mode: options.mode ?? "SUMMARY_MODE_LOCK_MOVES",
    returnTarget: options.returnTarget ?? "draft",
  };
}

/** pokemon_summary_screen.c's close path, triggered by B on the (unlocked, per SUMMARY_MODE_LOCK_MOVES) Info page. */
export function requestSummaryScreenExit(state: SummaryScreenState): SummaryScreenState {
  if (!state.isOpen || state.inputLockTicks > 0 || state.pageTransition || state.monTransition || state.moveSelect) return state;
  playSelectSe(); // pokemon_summary_screen.c:1559 / :1572
  return {
    ...withoutCloseSlide(state),
    transition: { direction: "toDraft", phase: "fadingOut", elapsed: 0 },
    isOpen: false,
    onInfoPage: false,
  };
}

const PAGE_ORDER: readonly SummaryPage[] = ["info", "skills", "battleMoves", "contestMoves"];

/** ChangePage: accepts a fresh LEFT/RIGHT only while Task_HandleInput owns a settled page. */
export function requestSummaryPageChange(
  state: SummaryScreenState,
  direction: SummaryPageDirection,
): SummaryScreenState {
  if (!state.isOpen || state.inputLockTicks > 0 || state.transition || state.pageTransition || state.monTransition || state.moveSelect) return state;
  const fromIndex = PAGE_ORDER.indexOf(state.page);
  const delta = direction === "right" ? 1 : -1;
  const toPage = PAGE_ORDER[fromIndex + delta];
  if (!toPage) return state;
  playSelectSe(); // ChangePage: only when the page changes
  return {
    ...state,
    page: toPage,
    onInfoPage: toPage === "info",
    pageTransition: {
      fromPage: state.page,
      toPage,
      direction,
      elapsed: 0,
    },
  };
}

/**
 * Task_HandleInput -> ChangeSummaryPokemon -> AdvanceMonIndex.
 *
 * The six-rental party is a normal (non-box, non-multi) mon list. Every
 * unlocked page clamps at both ends: UP on slot 0 and DOWN on slot 5 are rejected,
 * with no wrap. Ownership transfers to the destination slot immediately when
 * the replacement task is installed.
 */
export function requestSummaryMonChange(
  state: SummaryScreenState,
  direction: SummaryMonDirection,
  /** maxMonIndex: the draft's six rentals by default; an in-battle summary lists the three party rows (sum241). */
  maxSlot: number = SUMMARY_MON_MAX_SLOT,
): SummaryScreenState {
  if (
    !state.isOpen ||
    state.inputLockTicks > 0 ||
    state.transition ||
    state.pageTransition ||
    state.monTransition ||
    state.moveSelect
  ) {
    return state;
  }
  const delta = direction === "down" ? 1 : -1;
  const toSlot = state.selectedSlot + delta;
  if (toSlot < 0 || toSlot > maxSlot) return state;
  playSelectSe(); // ChangeSummaryPokemon: only when the mon changes
  return {
    ...state,
    selectedSlot: toSlot,
    monTransition: {
      fromSlot: state.selectedSlot,
      toSlot,
      direction,
      elapsed: 0,
    },
  };
}

/** Task_HandleInput's shared A branch on either Moves page. */
export function requestSummaryMoveSelect(
  state: SummaryScreenState,
  /** Lost ReadKeys after this opening A (summaryMoveSelectOpenReadLoss); omitted = the Battle Moves page's 2. */
  readLoss: number = SUMMARY_MOVE_SELECT_OPEN_READ_LOSS,
): SummaryScreenState {
  if (
    !state.isOpen ||
    state.inputLockTicks > 0 ||
    state.transition ||
    state.pageTransition ||
    state.monTransition ||
    state.moveSelect ||
    (state.page !== "battleMoves" && state.page !== "contestMoves")
  ) {
    return state;
  }
  playSelectSe(); // :1565 SwitchToMoveSelection
  return {
    ...withoutCloseSlide(state),
    moveSelect: {
      phase: "open",
      selectedMoveIndex: 0,
      presentedMoveIndex: 0,
      elapsed: 0,
      selectorAnimationClock: 0,
      pendingPresentedMoveIndex: null,
      pendingPresentationTicks: 0,
      readLossTicks: readLoss,
      ...(state.mode === "SUMMARY_MODE_NORMAL" ? { promptSwitch: true } : {}),
    },
  };
}

/** True while the move selector's last key pass keeps the ROM's next ReadKeys from running (the engine skips that tick's key read). */
export function summaryMoveSelectReadLost(state: SummaryScreenState | null | undefined): boolean {
  return (state?.moveSelect?.readLossTicks ?? 0) > 0;
}

/** ChangeSelectedMove; all four anchor moves are populated, followed by CANCEL. */
export function requestSummaryMoveSelectionChange(
  state: SummaryScreenState,
  direction: SummaryMonDirection,
  /** Per move slot: summary.moves[i] != MOVE_NONE (default: all four). */
  populatedMoves: readonly boolean[] = [true, true, true, true],
  /** Lost ReadKeys after a step onto move `index` (summaryMoveStepReadLoss); omitted = none. */
  moveReadLoss?: (index: number) => number,
): SummaryScreenState {
  const select = state.moveSelect;
  if (!select || select.phase !== "open" || select.elapsed < 1) return state;
  const delta = direction === "down" ? 1 : -1;
  // ChangeSelectedMove: step past MOVE_NONE slots (at most MAX_MON_MOVES
  // steps); CANCEL (newMove == MOVE_NONE) always stops the walk.
  let selectedMoveIndex = select.selectedMoveIndex;
  for (let i = 0; i < SUMMARY_MOVE_CANCEL_INDEX; i += 1) {
    selectedMoveIndex =
      (selectedMoveIndex + delta + SUMMARY_MOVE_CANCEL_INDEX + 1) % (SUMMARY_MOVE_CANCEL_INDEX + 1);
    if (selectedMoveIndex === SUMMARY_MOVE_CANCEL_INDEX || populatedMoves[selectedMoveIndex] !== false) break;
  }
  playSelectSe(); // ChangeSelectedMove
  const leavesCancel = select.selectedMoveIndex === SUMMARY_MOVE_CANCEL_INDEX;
  const leaveTicks = summaryMoveCancelLeaveTicks(state.page);
  const entersCancel = selectedMoveIndex === SUMMARY_MOVE_CANCEL_INDEX;
  // Before the install render the ordinary page (no panel, species shown) is up.
  const prior = summaryMovePanelPresentation(select) ?? {
    hiddenColumns: SLIDING_WINDOW_WIDTH,
    labelsShown: false,
    speciesShown: true,
  };
  const cancelSlide =
    leavesCancel || entersCancel
      ? { toCancel: entersCancel, revealAt: entersCancel ? 1 : leaveTicks, elapsed: 0, prior }
      : select.cancelSlide ?? null;
  return {
    ...state,
    moveSelect: {
      ...select,
      selectedMoveIndex,
      ...(cancelSlide ? { cancelSlide } : {}),
      selectorAnimationClock: 0,
      pendingPresentedMoveIndex: selectedMoveIndex,
      pendingPresentationTicks: leavesCancel ? leaveTicks : 2,
      readLossTicks: entersCancel ? 0 : moveReadLoss?.(selectedMoveIndex) ?? 0,
    },
  };
}

/** LOCK_MOVES makes both A and B select CloseMoveSelectMode. */
export function requestSummaryMoveSelectClose(state: SummaryScreenState): SummaryScreenState {
  const select = state.moveSelect;
  if (!select || select.phase !== "open" || select.elapsed < 1) return state;
  playSelectSe(); // CloseMoveSelectMode
  return {
    ...state,
    moveSelect: {
      ...select,
      phase: "closing",
      elapsed: 0,
      pendingPresentedMoveIndex: null,
      pendingPresentationTicks: 0,
      readLossTicks: 0,
    },
  };
}

/** Task_HandleInput_MoveSelect's A on a move outside LOCK_MOVES: SwitchToMovePositionSwitchMode (secondMoveIndex = firstMoveIndex). */
export function requestSummaryMovePositionSwitch(state: SummaryScreenState): SummaryScreenState {
  const select = state.moveSelect;
  if (!select || select.phase !== "open" || select.elapsed < 1 || select.positionSwitch || select.selectedMoveIndex === SUMMARY_MOVE_CANCEL_INDEX) return state;
  playSelectSe();
  return { ...state, moveSelect: { ...select, positionSwitch: { secondMoveIndex: select.selectedMoveIndex, selectorAnimationClock: 0, presentedMoveIndex: select.selectedMoveIndex, pendingPresentedMoveIndex: null, pendingPresentationTicks: 0 }, readLossTicks: 0 } };
}

/** Task_HandleInput_MovePositionSwitch's UP / DOWN: ChangeSelectedMove over the four move rows only (taskData[0] = 3: it wraps 3 <-> 0, no CANCEL). */
export function requestSummaryMovePositionSwitchChange(
  state: SummaryScreenState,
  direction: SummaryMonDirection,
  populatedMoves: readonly boolean[] = [true, true, true, true],
  /** Lost ReadKeys after a step onto move `index` (summaryMoveStepReadLoss): the second selector's step runs the same PrintMoveDetails (rpa25); omitted = none. */
  moveReadLoss?: (index: number) => number,
): SummaryScreenState {
  const select = state.moveSelect;
  if (!select || select.phase !== "open" || select.elapsed < 1 || !select.positionSwitch) return state;
  const delta = direction === "down" ? 1 : -1;
  let secondMoveIndex = select.positionSwitch.secondMoveIndex;
  for (let i = 0; i < SUMMARY_MOVE_CANCEL_INDEX; i += 1) {
    secondMoveIndex = (secondMoveIndex + delta + SUMMARY_MOVE_CANCEL_INDEX) % SUMMARY_MOVE_CANCEL_INDEX;
    if (populatedMoves[secondMoveIndex] !== false) break;
  }
  playSelectSe();
  return { ...state, moveSelect: { ...select, positionSwitch: { ...select.positionSwitch, secondMoveIndex, selectorAnimationClock: 0, pendingPresentedMoveIndex: secondMoveIndex, pendingPresentationTicks: 2 }, readLossTicks: moveReadLoss?.(secondMoveIndex) ?? 0 } };
}

/**
 * ExitMovePositionSwitchMode: back to the first selector. `swapMoves` (A on another row) moves firstMoveIndex onto the second row;
 * the caller applies SwapMonMoves to the party (summaryMoveSwitchSwap reads the pair back from the states).
 */
export function requestSummaryMovePositionSwitchExit(state: SummaryScreenState, swapMoves: boolean, readLoss: number): SummaryScreenState {
  const select = state.moveSelect;
  if (!select || select.phase !== "open" || select.elapsed < 1 || !select.positionSwitch) return state;
  playSelectSe();
  const { positionSwitch, ...rest } = select;
  const moveIndex = swapMoves ? positionSwitch.secondMoveIndex : select.selectedMoveIndex;
  const swapRedraw = { swapRedraw: { swapped: swapMoves, first: select.selectedMoveIndex, second: positionSwitch.secondMoveIndex, elapsed: 0, mainClock: select.selectorAnimationClock, secondClock: positionSwitch.selectorAnimationClock } };
  return { ...state, moveSelect: { ...rest, ...swapRedraw, selectedMoveIndex: moveIndex, presentedMoveIndex: moveIndex, pendingPresentedMoveIndex: null, pendingPresentationTicks: 0, selectorAnimationClock: 0, readLossTicks: readLoss } };
}

/** The (first, second) move rows a tick's ExitMovePositionSwitchMode(TRUE) swapped, or null. */
export function summaryMoveSwitchSwap(before: SummaryScreenState, after: SummaryScreenState): { first: number; second: number } | null {
  const was = before.moveSelect;
  const now = after.moveSelect;
  if (!was?.positionSwitch || !now || now.positionSwitch || now.selectedMoveIndex === was.selectedMoveIndex) return null;
  return { first: was.selectedMoveIndex, second: now.selectedMoveIndex };
}

function advancedCancelSlide(select: SummaryMoveSelectState): { cancelSlide?: SummaryMoveCancelSlide } {
  const slide = select.cancelSlide;
  if (!slide) return {};
  // The slide task stops at its end column; cap the clock there.
  return { cancelSlide: { ...slide, elapsed: Math.min(slide.elapsed + 1, 8) } };
}

/** Advance entry/exit and page-scroll state machines by one tick. Call every engine tick. */
export function advanceSummaryScreen(state: SummaryScreenState): SummaryScreenState {
  const slide = state.moveCloseSlide;
  const next = advanceSummaryScreenTask(withoutMonChangeTail(state));
  if (!slide) return next;
  const elapsed = slide.elapsed + 1;
  if (elapsed >= SUMMARY_MOVE_SELECT_CLOSE_TICKS) return withoutCloseSlide(next);
  return { ...next, moveCloseSlide: { ...slide, elapsed, ...advancedCancelSlide(slide) } };
}

function advanceSummaryScreenTask(state: SummaryScreenState): SummaryScreenState {
  if (state.moveSelect) {
    const select = state.moveSelect;
    if (select.phase === "closing") {
      // The accepting tick is the select's last: the task is Task_HandleInput from the next one, the slide runs on in moveCloseSlide.
      return {
        ...state,
        moveSelect: null,
        moveCloseSlide: { ...select, elapsed: select.elapsed + 1, ...advancedCancelSlide(select) },
        openElapsed: state.openElapsed + 1,
        monAnimClock: state.monAnimClock === null ? null : state.monAnimClock + 1,
      };
    }
    const elapsed = select.elapsed + 1;
    // SwitchToMoveSelection's synchronous window/tilemap/sprite setup keeps
    // the already-running mon callback two frames behind its ordinary-page
    // cadence. The first visible selector/effect update is the third tick.
    const advanceMonClock = elapsed >= SUMMARY_MOVE_SELECT_INSTALL_TICKS;
    const pendingPresentationTicks = Math.max(0, select.pendingPresentationTicks - 1);
    const installPending =
      select.pendingPresentedMoveIndex !== null && pendingPresentationTicks === 0;
    const sw = select.positionSwitch;
    const swTicks = sw ? Math.max(0, sw.pendingPresentationTicks - 1) : 0;
    const swInstall = sw !== undefined && sw.pendingPresentedMoveIndex !== null && swTicks === 0;
    return {
      ...state,
      moveSelect: {
        ...select,
        ...(sw === undefined ? {} : { positionSwitch: { ...sw, selectorAnimationClock: sw.selectorAnimationClock + 1, pendingPresentationTicks: swTicks,
          presentedMoveIndex: swInstall ? sw.pendingPresentedMoveIndex! : sw.presentedMoveIndex, pendingPresentedMoveIndex: swInstall ? null : sw.pendingPresentedMoveIndex } }),
        ...(select.swapRedraw === undefined ? {} : { swapRedraw: { ...select.swapRedraw, elapsed: Math.min(select.swapRedraw.elapsed + 1, SUMMARY_MOVE_SWAP_DONE_TICKS), mainClock: select.swapRedraw.mainClock + 1, secondClock: select.swapRedraw.secondClock + 1 } }),
        elapsed,
        selectorAnimationClock: select.selectorAnimationClock + 1,
        presentedMoveIndex:
          installPending ? select.pendingPresentedMoveIndex! : select.presentedMoveIndex,
        pendingPresentedMoveIndex:
          installPending ? null : select.pendingPresentedMoveIndex,
        pendingPresentationTicks,
        readLossTicks: Math.max(0, (select.readLossTicks ?? 0) - 1),
        ...advancedCancelSlide(select),
      },
      openElapsed: state.openElapsed + (advanceMonClock ? 1 : 0),
      monAnimClock:
        state.monAnimClock === null
          ? null
          : state.monAnimClock + (advanceMonClock ? 1 : 0),
    };
  }
  if (state.monTransition) {
    const elapsed = state.monTransition.elapsed + 1;
    // Moves pages briefly expose the source window-copy queue after
    // PrintPageSpecificText: row 1, then rows 1-2, before the full window.
    const transitionTicks =
      state.page === "battleMoves" || state.page === "contestMoves"
        ? SUMMARY_MON_TRANSITION_TICKS + 2
        : SUMMARY_MON_TRANSITION_TICKS;
    if (elapsed >= transitionTicks) {
      return {
        ...state,
        monTransition: null,
        ...(state.page === "info" && state.returnTarget === "factorySwap" ? { monChangeTail: { fromSlot: state.monTransition.fromSlot } } : {}),
        inputLockTicks:
          state.page === "battleMoves" || state.page === "contestMoves"
            ? SUMMARY_MON_MOVES_INPUT_TAIL_TICKS
            : SUMMARY_MON_INPUT_TAIL_TICKS,
        isOpen: true,
        onInfoPage: state.page === "info",
        openElapsed: state.openElapsed + 1,
        monAnimClock:
          state.page === "battleMoves" || state.page === "contestMoves" ? 1 : 0,
      };
    }
    return {
      ...state,
      monTransition: { ...state.monTransition, elapsed },
      openElapsed: state.openElapsed + 1,
    };
  }
  if (state.pageTransition) {
    const elapsed = state.pageTransition.elapsed + 1;
    if (elapsed >= SUMMARY_PAGE_TRANSITION_TICKS) {
      return {
        ...state,
        pageTransition: null,
        isOpen: true,
        onInfoPage: state.page === "info",
        openElapsed: state.openElapsed + 1,
      };
    }
    return {
      ...state,
      pageTransition: { ...state.pageTransition, elapsed },
      openElapsed: state.openElapsed + 1,
    };
  }
  const t = state.transition;
  if (!t) {
    if (!state.isOpen) return state.inputLockTicks > 0 ? { ...state, inputLockTicks: state.inputLockTicks - 1 } : state;
    return {
      ...state,
      inputLockTicks: Math.max(0, state.inputLockTicks - 1),
      openElapsed: state.openElapsed + 1,
      monAnimClock: state.monAnimClock === null ? null : state.monAnimClock + 1,
    };
  }
  const elapsed = t.elapsed + 1;

  if (t.phase === "fadingOut") {
    if (elapsed >= fadeOutTicks(t.direction)) {
      return { ...state, transition: { direction: t.direction, phase: "black", elapsed: 0 } };
    }
    return { ...state, transition: { ...t, elapsed } };
  }

  if (t.phase === "black") {
    const holdTicks =
      t.direction === "toDraft" && state.returnTarget === "factorySwap"
        // CloseSummaryScreen -> CB2_InitSwapScreen rebuilds through gMain
        // states 0..15 before the destination fade. Oracle: first rebuilt
        // popup fade frame is B+42, versus B+37 for the draft callback.
        ? 25
        : t.direction === "toDraft" && state.returnTarget === "battleParty"
          ? SUMMARY_PARTY_RETURN_BLACK_HOLD_TICKS
          : blackHoldTicks(t.direction);
    if (elapsed >= holdTicks) {
      return { ...state, transition: { direction: t.direction, phase: "fadingIn", elapsed: 0 } };
    }
    return { ...state, transition: { ...t, elapsed } };
  }

  // fadingIn
  if (elapsed >= FADE_IN_TICKS) {
    const isOpen = t.direction === "toSummary";
    return {
      ...state,
      transition: null,
      isOpen,
      onInfoPage: isOpen && state.page === "info",
      inputLockTicks: isOpen || state.returnTarget === "draft" ? SUMMARY_FADE_FINISH_TICKS : 0,
    };
  }
  return { ...state, transition: { ...t, elapsed } };
}
