/**
 * Visible tile-buffer state while pokemon_summary_screen.c's speed-0
 * PrintMoveNameAndPP loop overlaps VBlank's ProcessDma3Requests.
 *
 * CopyWindowToVram queues the whole window but retains a pointer to its live
 * RAM tile buffer. VBlank can therefore copy that buffer between row printers,
 * or while CopyGlyphToWindow is partway through a glyph. This describes that
 * generic text-window state without referring to framebuffer coordinates.
 */
export interface TextWindowTransfer {
  /** Fully copied 16px text rows, in source print order. */
  readonly completeRows: number;
  /** Optional in-progress row copied while its next glyph was being blitted. */
  readonly partialRow?: {
    readonly row: number;
    readonly completeGlyphs: number;
    readonly partialGlyphRows: number;
    /** Columns copied on the final partial glyph row; omitted means full. */
    readonly partialGlyphLastRowColumns?: number;
    /** Optional widths for multiple trailing DMA-fragment rows. */
    readonly partialGlyphTrailingRowColumns?: readonly number[];
  };
  /**
   * Region still exposing the cleared BG handoff while the initial live
   * window buffer and its queued VRAM copy overlap.
   */
  readonly clearHandoff?: {
    readonly row: number;
    readonly glyphX: number;
    readonly glyphY: number;
    readonly width: number;
    readonly height: number;
  };
}

export interface MovesWindowTransfer {
  readonly names: TextWindowTransfer;
  readonly pp: TextWindowTransfer;
  /** Which rental's live text buffers are currently installed in BG0. */
  readonly textOwner?: "source" | "destination";
}

const FULL_MOVES_WINDOW: MovesWindowTransfer = {
  names: { completeRows: 4 },
  pp: { completeRows: 4 },
};

/**
 * Task_ChangeSummaryMon state 11 becomes visible at elapsed 19. The first
 * replacement after page construction inherits that page's outstanding copy
 * queue; later replacements begin with the two move windows already installed.
 */
export function movesWindowTransferAt(
  elapsed: number,
  sourceIsReplacement: boolean,
  page: "battleMoves" | "contestMoves" = "battleMoves",
): MovesWindowTransfer {
  if (page === "contestMoves") {
    if (!sourceIsReplacement && elapsed === 19) {
      return {
        ...FULL_MOVES_WINDOW,
        textOwner: "source",
      };
    }
    if (!sourceIsReplacement && elapsed === 20) {
      return {
        names: { completeRows: 2 },
        pp: {
          completeRows: 1,
          partialRow: {
            row: 1,
            completeGlyphs: 1,
            partialGlyphRows: 13,
          },
        },
        textOwner: "destination",
      };
    }
    if (!sourceIsReplacement && elapsed === 21) {
      return {
        names: { completeRows: 4 },
        pp: {
          completeRows: 3,
          partialRow: {
            row: 3,
            completeGlyphs: 4,
            partialGlyphRows: 0,
          },
        },
        textOwner: "destination",
      };
    }
  }
  if (elapsed < 19) {
    // No destination print has started; VRAM still owns the complete source
    // rental windows selected by pageTextSlot.
    return FULL_MOVES_WINDOW;
  }
  if (elapsed === 19) {
    return {
      names: { completeRows: 2 },
      pp: sourceIsReplacement
        ? { completeRows: 2 }
        : {
            completeRows: 1,
            clearHandoff: {
              row: 3,
              glyphX: 5,
              glyphY: 8,
              width: 6,
              height: 10,
            },
          },
    };
  }
  if (elapsed === 20) {
    if (page === "contestMoves" && sourceIsReplacement) {
      return {
        names: { completeRows: 4 },
        pp: {
          completeRows: 3,
          partialRow: {
            row: 3,
            completeGlyphs: 0,
            partialGlyphRows: 7,
            partialGlyphTrailingRowColumns: [8, 7],
          },
        },
        textOwner: "destination",
      };
    }
    return {
      names: { completeRows: 4 },
      pp: {
        completeRows: 3,
        partialRow: {
          row: 3,
          completeGlyphs: 1,
          partialGlyphRows: sourceIsReplacement ? 5 : 8,
          partialGlyphLastRowColumns: sourceIsReplacement ? undefined : 4,
        },
      },
    };
  }
  return FULL_MOVES_WINDOW;
}

export function glyphRasterRowsForTransfer(
  transfer: TextWindowTransfer,
  row: number,
  glyphIndex: number,
  glyphHeight: number,
): number {
  if (row < transfer.completeRows) return glyphHeight;
  const partial = transfer.partialRow;
  if (!partial || row !== partial.row) return 0;
  if (glyphIndex < partial.completeGlyphs) return glyphHeight;
  if (glyphIndex === partial.completeGlyphs) {
    return Math.min(glyphHeight, partial.partialGlyphRows);
  }
  return 0;
}

export function glyphLastRowColumnsForTransfer(
  transfer: TextWindowTransfer,
  row: number,
  glyphIndex: number,
): number | undefined {
  const partial = transfer.partialRow;
  return partial && row === partial.row && glyphIndex === partial.completeGlyphs
    ? partial.partialGlyphLastRowColumns
    : undefined;
}

export function glyphTrailingRowColumnsForTransfer(
  transfer: TextWindowTransfer,
  row: number,
  glyphIndex: number,
): readonly number[] | undefined {
  const partial = transfer.partialRow;
  return partial && row === partial.row && glyphIndex === partial.completeGlyphs
    ? partial.partialGlyphTrailingRowColumns
    : undefined;
}

/** rpa26: glyphs of PrintMoveNameAndPP's PP text: the {PP} glyph, two digit cells, "/" and two more cells. */
export const MOVE_PP_TEXT_GLYPHS = 6;
/**
 * rpa26: glyph budget the swap SUMMARY's speed-0 PrintBattleMoves gets before the first VBlank that copies its windows. Fitted
 * to six ROM frames (seeds 3026001..3, first and second replacement; the cut sat at 27 .. 31.5 glyphs), not derived from cycles.
 */
export const SWAP_SUMMARY_MOVES_COPY_GLYPH_BUDGET = 29;

/**
 * Task_ChangeSummaryMon's PrintPageSpecificText on the swap SUMMARY's Moves page: the ROM shows the outgoing windows through the
 * state's own frame (elapsed 19), the first VBlank copy at 20 holds the rows printed by then (print order: name, PP, per move),
 * and the full windows arrive at 21. `nameGlyphs[i]` is the glyph count of move i's name (an empty slot prints "-": 1).
 */
export function swapMovesWindowTransferAt(
  elapsed: number,
  nameGlyphs: readonly number[],
  budgetGlyphs: number = SWAP_SUMMARY_MOVES_COPY_GLYPH_BUDGET,
): MovesWindowTransfer {
  if (elapsed < 19) return FULL_MOVES_WINDOW;
  if (elapsed === 19) return { ...FULL_MOVES_WINDOW, textOwner: "source" };
  if (elapsed > 20) return FULL_MOVES_WINDOW;
  let left = budgetGlyphs;
  const rows = { names: { completeRows: 0 } as { completeRows: number; partialRow?: NonNullable<TextWindowTransfer["partialRow"]> }, pp: { completeRows: 0 } as { completeRows: number; partialRow?: NonNullable<TextWindowTransfer["partialRow"]> } };
  const take = (kind: "names" | "pp", row: number, glyphs: number): boolean => {
    if (left >= glyphs) {
      left -= glyphs;
      rows[kind].completeRows = row + 1;
      return true;
    }
    const whole = Math.floor(left);
    // the glyph being blitted at the VBlank shows its first rows (a glyph is 15 raster rows)
    rows[kind].partialRow = { row, completeGlyphs: whole, partialGlyphRows: Math.floor((left - whole) * 15) };
    left = 0;
    return false;
  };
  for (let row = 0; row < nameGlyphs.length; row += 1) {
    if (!take("names", row, nameGlyphs[row]!) || !take("pp", row, MOVE_PP_TEXT_GLYPHS)) break;
  }
  return { names: rows.names, pp: rows.pp, textOwner: "destination" };
}
