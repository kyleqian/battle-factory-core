import { measureText, type FontData } from "./font.ts";
import fontNormalData from "../data/gen/font-normal.json" with { type: "json" };
import charmapData from "../data/gen/charmap.json" with { type: "json" };
import type { SummaryPage } from "./summaryScreen.ts";

const font = fontNormalData as unknown as FontData;
const charmap = new Map<string, number>((charmapData as { entries: [string, number][] }).entries);

/**
 * ReadKeys passes the ROM loses after SwitchToMoveSelection's pass (rpa18, 18/18 Battle Moves opens, ROM-traced on the battle
 * party, rental draft and swap summaries): the pass runs 3 frames, so the next two main-loop iterations never reach ReadKeys.
 */
export const SUMMARY_MOVE_SELECT_OPEN_READ_LOSS = 2;

/**
 * A move step's PrintMoveDetails pass (FillWindowPixelBuffer + 2 description lines) costs 2 frames for a short description
 * and 3 for a long one; the summed pixel width of the two lines decides (rpa18 sweep: <= 219 px always 2 frames over 7 rows,
 * >= 240 px always 3 over 29 rows, 227..239 px 9 of 15 rows 3 frames - phase-dependent, the named D4 residual).
 */
export const SUMMARY_MOVE_STEP_LONG_MIN_WIDTH = 227;

/** rpa23: ReadKeys passes lost after ExitMovePositionSwitchMode: the confirming A (SwapMonMoves + CopyMonToSummaryStruct + PrintMoveDetails) takes the next key 4 advances after it, an exit that swaps nothing (A on the same row, B) 2 (ROM, seeds 3026001..3). */
export const SUMMARY_MOVE_SWITCH_EXIT_READ_LOSS = 3;
export const SUMMARY_MOVE_SWITCH_EXIT_NO_SWAP_READ_LOSS = 1;

export interface SummaryMoveDescriptions {
  readonly description: string;
  readonly contest: Readonly<{ description: string }>;
}

function descriptionWidth(text: string): number {
  return text.split("\n").reduce((sum, line) => sum + measureText(font, charmap, line), 0);
}

/** Lost ReadKeys after a step onto `move`; a step onto CANCEL (PrintMoveDetails(MOVE_NONE) only clears) loses none. */
export function summaryMoveStepReadLoss(move: SummaryMoveDescriptions | undefined, page: SummaryPage): number {
  if (move === undefined) return 0;
  const text = page === "contestMoves" ? move.contest.description : move.description;
  return descriptionWidth(text) >= SUMMARY_MOVE_STEP_LONG_MIN_WIDTH ? 2 : 1;
}

/**
 * The opening A: the Battle Moves page always runs 3 frames (18/18, move names + PP + icons + the first move's details); the Contest
 * Moves page costs what its step would: one-line contest text (124 px) 2 frames (7 of 15), two lines (>= 237 px) 3 (8 of 15).
 */
export function summaryMoveSelectOpenReadLoss(firstMove: SummaryMoveDescriptions | undefined, page: SummaryPage): number {
  return page === "contestMoves" ? Math.max(1, summaryMoveStepReadLoss(firstMove, page)) : SUMMARY_MOVE_SELECT_OPEN_READ_LOSS;
}
