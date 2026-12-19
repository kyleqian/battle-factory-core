// Renders the Battle Factory rental-draft screen (reference/pokeemerald's
// battle_factory_screen.c Select_* state) into the shared framebuffer.
// Stage S1 only needs the static anchor frame: BG1 chrome, the four BG0 text
// windows that are visible before any input, and the OBJ layer (6 rental
// balls + the slot cursor arrow). Layout constants below are transcribed
// directly from sSelect_WindowTemplates and the CreateSprite call sites in
// battle_factory_screen.c, not eyeballed from pixels.

import { createFramebuffer, setPixel } from "./framebuffer.ts";
import { drawTileBg, type TileBg } from "./bg.ts";
import { drawSprite, type SpriteSheet } from "./sprites.ts";
import { drawText, expandRomGlyphCodes, measureText, rightAlignXOffset, type FontData } from "./font.ts";
import type { RgbColor } from "./bg.ts";
import { getMonPicVisual, INITIAL_MON_PIC_STATE, type MonPicState } from "./monPic.ts";
import { drawChosenMonPic, drawMonPic, drawMonPicFaded } from "./monPicRender.ts";
import { drawSpriteFaded, drawTextFaded, drawTileBgFaded } from "./fadeRender.ts";
import { ballAnimTile, type BallAnimState } from "./ballAnim.ts";
import {
  getConfirmRevealVisual,
  INITIAL_YES_NO_CURSOR_POS,
  REVEAL_FLASH_CENTERS,
  REVEAL_MON_CENTER_Y,
  REVEAL_MON_CENTERS_X,
  WIDE_WINDOW_LEFT,
  WIDE_WINDOW_RIGHT,
  type ConfirmRevealState,
} from "./confirmReveal.ts";
import { bg3ColorWide, blend8, FLASH_BLENDED_COLOR, target2Color } from "./monPicRender.ts";
import { ANCHOR_SPECIES_NAME_FADE_STATE, speciesNameColor, type SpeciesNameBase, type SpeciesNameFadeState } from "./speciesNameFade.ts";
import {
  type FactoryCorpusPartyInstance,
} from "./factoryCorpusParty.ts";
import {
  createFactoryRentalPresentation,
  rentalShiny,
  type FactoryRentalPresentation,
} from "./factoryRentalPresentation.ts";
import type { FactoryRentalParty } from "./battleScenario.ts";

import menuBgData from "../assets/gen/menu-bg.json" with { type: "json" };
import pokeballData from "../assets/gen/pokeball.json" with { type: "json" };
import arrowData from "../assets/gen/arrow.json" with { type: "json" };
import textPaletteData from "../assets/gen/text-palette.json" with { type: "json" };
import fontNormalData from "../data/gen/font-normal.json" with { type: "json" };
import charmapData from "../data/gen/charmap.json" with { type: "json" };
import anchorStateData from "../data/gen/anchor-state.json" with { type: "json" };
import menuHighlightData from "../assets/gen/menu-highlight.json" with { type: "json" };

const menuBg = menuBgData as unknown as TileBg;
const pokeball = pokeballData as {
  tileset: { columns: number; rows: number; tiles: number[][] };
  frameHeightInTiles: number;
  grayPalette: RgbColor[];
  selectedPalette: RgbColor[];
};
const arrow = arrowData as { tileset: { columns: number; rows: number; tiles: number[][] }; palette: RgbColor[] };
const textPalette = (textPaletteData as { colors: RgbColor[] }).colors;
const font = fontNormalData as unknown as FontData;
const charmap = new Map<string, number>((charmapData as { entries: [string, number][] }).entries);
const menuHighlight = menuHighlightData as {
  left: { tileset: { columns: number; rows: number; tiles: number[][] } };
  right: { tileset: { columns: number; rows: number; tiles: number[][] } };
  palette: RgbColor[];
};

// sSelect_WindowTemplates, tile coords * 8 for pixels.
const WIN_TITLE = { x: 0 * 8, y: 2 * 8, w: 12 * 8 };
const WIN_SPECIES = { x: 19 * 8, y: 2 * 8, w: 11 * 8 };
const WIN_INFO = { x: 0 * 8, y: 15 * 8, w: 20 * 8 };
const WIN_MON_CATEGORY = { x: 15 * 8, y: 0 * 8, w: 15 * 8 };
// SELECT_WIN_OPTIONS: tilemapLeft=22, tilemapTop=14 (tile coords * 8).
const WIN_OPTIONS = { x: 22 * 8, y: 14 * 8 };

const DEFAULT_TEXT_COLORS = { fg: 2, bg: 1, shadow: 3 };
const SPECIES_TEXT_COLORS = { fg: 4, bg: 0, shadow: 0 };
// sMenuOptionTextColors: {TEXT_COLOR_TRANSPARENT, TEXT_COLOR_DARK_GRAY, TEXT_COLOR_TRANSPARENT}.
const MENU_TEXT_COLORS = { fg: 2, bg: 0, shadow: 0 };
const MENU_OPTION_LABELS = ["SUMMARY", "RENT", "OTHERS"];

export interface RentalSlot {
  /** Species category text, e.g. "ROCK SNAKE" (rendered "<category> POKéMON"). */
  category: string;
  species: string;
}

/** "invalid" = Select_Task_HandleChooseMons' STATE_CHOOSE_MONS_INVALID (:1696): the same-species refusal waits for A with the mon pic still open. */
export type DraftScreenMode = "cursor" | "menu" | "invalid";

/** Select_MenuOptionFuncs order: SUMMARY, RENT/DESELECT, OTHERS. */
export const MENU_OPTION_COUNT = 3;
export const MENU_OPTION_SUMMARY = 0;
export const MENU_OPTION_RENT = 1;
export const MENU_OPTION_OTHERS = 2;

/** FRONTIER_PARTY_SIZE (include/constants/global.h:35). */
export const FRONTIER_PARTY_SIZE = 3;

const SELECT_MON_MESSAGES = [
  "",
  "Select the first POKéMON.",
  "Select the second POKéMON.",
  "Select the third POKéMON.",
];
const CONFIRM_MONS_MESSAGE = "Are these three POKéMON OK?";
/** gText_CantSelectSamePkmn (strings.c:1623). */
export const CANT_SELECT_SAME_MESSAGE = expandRomGlyphCodes("Can't select same {PKMN}.");

/**
 * Select_AreSpeciesValid (:2255-2276): renting `slot` is refused when an
 * already-picked ball (selectedId 1..selectingMonsState-1) holds its species.
 */
export function isSelectSpeciesValid(
  rentals: readonly { readonly species: string }[],
  selectedIds: readonly number[],
  selectingMonsState: number,
  slot: number,
): boolean {
  const species = rentals[slot]!.species;
  for (let rank = 1; rank < selectingMonsState; rank += 1) {
    const picked = selectedIds.indexOf(rank);
    if (picked !== -1 && rentals[picked]!.species === species) return false;
  }
  return true;
}

/** Select_PrintSelectMonString (battle_factory_screen.c:1893-1909). */
export function selectMonMessage(selectingMonsState: number): string {
  return SELECT_MON_MESSAGES[selectingMonsState] ?? CONFIRM_MONS_MESSAGE;
}

/**
 * Select_OptionRentDeselect's select branch (:1949-1970,
 * Select_HandleMonSelectionChange :1415-1433): stamps the next pick number
 * into the cursored slot and advances the counter.
 */
export function applySelect(
  selectedIds: readonly number[],
  selectingMonsState: number,
  slotIndex: number,
): { selectedIds: number[]; selectingMonsState: number } {
  const nextIds = selectedIds.slice();
  nextIds[slotIndex] = selectingMonsState;
  return { selectedIds: nextIds, selectingMonsState: selectingMonsState + 1 };
}

/**
 * Select_OptionRentDeselect's deselect branch (Select_HandleMonSelectionChange
 * :1415-1433): clears the cursored slot's pick number. Renumbering special
 * case (:1418-1430): deselecting the *first* pick while exactly two mons are
 * currently selected renumbers the 2nd pick down to 1, keeping the remaining
 * pick(s) numbered contiguously from 1.
 */
export function applyDeselect(
  selectedIds: readonly number[],
  selectingMonsState: number,
  slotIndex: number,
): { selectedIds: number[]; selectingMonsState: number } {
  const nextIds = selectedIds.slice();
  const deselectedRank = nextIds[slotIndex]!;
  nextIds[slotIndex] = 0;
  if (deselectedRank === 1 && selectingMonsState === FRONTIER_PARTY_SIZE) {
    const otherIndex = nextIds.findIndex((id) => id === FRONTIER_PARTY_SIZE - 1);
    if (otherIndex !== -1) nextIds[otherIndex] = 1;
  }
  return { selectedIds: nextIds, selectingMonsState: selectingMonsState - 1 };
}

/**
 * Select_UpdateBallCursorPosition/Select_PrintMonCategory/Select_PrintMonSpecies
 * redraw scheduling: `Select_Task_HandleChooseMons` applies a LEFT/RIGHT move
 * and prints both text windows atomically on the input tick, but
 * `CB2_SelectScreen` runs `BuildOamBuffer()`/`RunTextPrinters()` *before*
 * `RunTasks()` each frame, so the visible result lands piecemeal over the
 * next 3 ticks (dense-probed via a single-purpose LEFT-only oracle trace,
 * `bin/oracle run` + captureFrames every tick from the anchor): the move
 * tick itself still shows the old cursor slot everywhere; category text
 * (SELECT_WIN_MON_CATEGORY) catches up 1 tick later; species text
 * (SELECT_WIN_SPECIES) 2 ticks later; the ball-cursor arrow sprite (OAM,
 * gated an extra tick behind the window copies) 3 ticks later, at which
 * point it's fully settled and matches an instant apply. `elapsed` counts
 * ticks since the move (0 = the move's own tick).
 *
 * `fast` (ISSUES #7 remainder, oracle-verified via a dense 3-pick trace's
 * PNG captures - `rent-3picks.json`): when 2+ balls are already rented at
 * the move tick, the whole pipeline lands 1 tick sooner - species text
 * catches up alongside category (both `elapsed>=1`, not staggered) and the
 * arrow settles at `elapsed>=2` instead of `elapsed>=3`. Confirmed
 * NOT triggered by a single rented ball (a RIGHT move with exactly 1 ball
 * rented reproduces the original 3-tick-staggered timing exactly, byte-for-
 * byte against the oracle - see the app-vs-oracle species-text/arrow-position
 * crops from that investigation). Likely the extra rented ball's own
 * `ballAnimStall`-adjacent text/OAM cost shifts where in the frame the
 * cursor-move's own text printers finish relative to `BuildOamBuffer`, but
 * not re-derived from first principles - pinned from the oracle like this
 * screen's other redraw-timing quirks.
 */
export interface CursorRedrawState {
  fromCursorPos: number;
  elapsed: number;
  fast: boolean;
}

/**
 * Select_UpdateMenuCursorPosition redraw scheduling: unlike the cursor case
 * above, the SUMMARY/RENT/OTHERS highlight bar is a single OAM sprite
 * position (no separate text windows involved), so there's no piecemeal
 * reveal - dense oracle probing (single-purpose DOWN-only trace from a
 * settled open menu) showed the old row rendered for 2 full ticks after the
 * move before jumping straight to the new row on the 3rd.
 */
export interface MenuHighlightRedrawState {
  fromMenuCursorPos: number;
  elapsed: number;
}

/**
 * Select_OptionRentDeselect's own redraw scheduling: `Select_HandleMonSelectionChange`'s
 * ball palette swap is immediate (same tick), but the info-window message
 * text (Select_PrintSelectMonString) and the popup's own RENT/DESELECT label
 * lag - dense oracle probing (rent-slot1.json) found the info window still
 * shows the *previous* pick's message through this tick and the next
 * (elapsed 0-1), only catching up on elapsed 2; the popup itself is already
 * erased (monPic.ts's close animation) by elapsed 1, so the label only ever
 * needs `fromSelected` for elapsed 0.
 */
export interface RentConfirmRedrawState {
  fromMessage: string;
  fromSelected: boolean;
  elapsed: number;
  /** Ticks the old message stays (default 2); the same-species refusal reprints after 1. */
  messageLag?: number;
}

export interface DraftScreenState {
  mode: DraftScreenMode;
  cursorPos: number;
  menuCursorPos: number;
  slots: RentalSlot[];
  /** Six complete live rentals used by every summary page and mon switch. */
  rentals: readonly FactoryRentalPresentation[];
  message: string;
  monPic: MonPicState;
  /** Has any LEFT/RIGHT/UP/DOWN been processed yet - see monPic.ts's variant-selection comment. */
  hasActed: boolean;
  /** Has any ball-open happened yet this session - see monPic.ts's `blended` doc. */
  hasOpenedMonPic: boolean;
  /** In-flight cursor-move redraw (see `CursorRedrawState`); null once settled. */
  cursorRedraw: CursorRedrawState | null;
  /** In-flight menu-highlight redraw (see `MenuHighlightRedrawState`); null once settled. */
  menuHighlightRedraw: MenuHighlightRedrawState | null;
  /** mons[i].selectedId (:1415-1433): 0 = not rented, else this ball's 1-based pick number. */
  selectedIds: number[];
  /** Which pick we're on next (init 1); also the value stamped on select - see applySelect. */
  selectingMonsState: number;
  /** SpriteCB_Pokeball state per rented ball (ballAnim.ts); null for unselected slots. */
  ballAnims: (BallAnimState | null)[];
  /** In-flight RENT/DESELECT confirm redraw (see `RentConfirmRedrawState`); null once settled. */
  rentConfirmRedraw: RentConfirmRedrawState | null;
  /** The refusal already erased the popup (:1957), so the close after its dismissal has no menu to show. */
  popupPreErased: boolean;
  /**
   * Ball slots whose SpriteCB_Pokeball advance must be skipped THIS tick
   * (ISSUES #6, RAM-confirmed): a LEFT/RIGHT cursor move or a RENT/DESELECT
   * confirm on the *previous* tick calls a text-printer function
   * (Select_PrintMonCategory/Select_PrintMonSpecies for the cursor move,
   * Select_PrintSelectMonString for RENT/DESELECT via
   * Select_OptionRentDeselect) whose knock-on cost delays every OTHER
   * currently-rented ball's own AnimateSprite() advance by exactly one tick,
   * landing on the tick *after* the trigger (CB2_SelectScreen runs
   * AnimateSprites() before RunTasks() each frame, so a text-print call
   * processed this tick's RunTasks() can only affect next tick's
   * AnimateSprites() pass). RAM-confirmed NOT triggered by: opening/closing
   * a popup (Task_OpenMonPic/Task_CloseMonPic - no text print involved),
   * B/OTHERS-close, SUMMARY-open, or the popup's own internal DOWN/UP menu
   * move. The ball just rented/deselected THIS action is excluded (its own
   * settle timer isn't stalled by its own trigger - RAM-confirmed via a
   * second ball's fresh selection landing its first roll exactly
   * SETTLE_TICKS after its own selection tick, unaffected). Empty when no
   * trigger fired last tick. A LEFT/RIGHT move additionally only stalls
   * anyone when the entering slot's species isn't in
   * CURSOR_MOVE_STALL_SAFE_SPECIES (ISSUES #7, sixth update) - RENT/DESELECT
   * confirms have no such exception, always stalling every other active
   * ball regardless of species.
   */
  ballAnimStall: readonly number[];
  /**
   * The ROM's lost ReadKeys (rpa1): a costly LEFT/RIGHT move's main-loop pass overruns its frame, so the next frame has no
   * ReadKeys (no key-repeat count, no input). Set on the move's tick, consumed by the next tick (cursorMoveLagsKeys).
   */
  keyReadLost: boolean;
  /** Select_Task_HandleYesNo's reveal sub-machine (docs/confirm-flow-notes.md); null until the 3rd confirm's own popup close finishes - see confirmReveal.ts. */
  confirmReveal: ConfirmRevealState | null;
  /** Select_ShowYesNoOptions's yesNoCursorPos; meaningless until confirmReveal.phase === "shown"/"closing". */
  yesNoCursorPos: number;
  /** In-flight YES/NO cursor-move redraw (Select_UpdateYesNoCursorPosition - same OAM-move shape as MenuHighlightRedrawState); null once settled. */
  yesNoCursorRedraw: MenuHighlightRedrawState | null;
  /** Select_Task_FadeSpeciesName's perpetual species-name breathe (speciesNameFade.ts). */
  speciesNameFade: SpeciesNameFadeState;
  /**
   * True for exactly the one tick right after `confirmReveal`'s "closing"
   * phase ends (ISSUES #13 residual, oracle-pixel-verified via
   * `confirm-decline.json` frame 273): the 3 border-deco sprites' own
   * closing zoom-out anim's final width-1 flash pixel
   * (`FLASH_BLENDED_COLOR` at all 3 `REVEAL_FLASH_CENTERS`, y=64) is still
   * visible on screen one tick after `confirmReveal` itself goes null -
   * a pure OAM-teardown render lag, unrelated to (and NOT changing)
   * `confirmReveal`'s own already-RAM-verified 20-tick un-reveal duration
   * that gates cursor-input readiness. See `drawConfirmReveal`'s doc.
   */
  closingFlashResidual: boolean;
}

/** Select_OptionRentDeselect (:1965-1966): the 3rd confirm's own selectingMonsState++ crosses this - cursor/menu input never resumes past this point (see core.ts). */
export function isMonsConfirmed(selectingMonsState: number): boolean {
  return selectingMonsState > FRONTIER_PARTY_SIZE;
}

/** Select_CreateChosenMonsSprites: the 3 chosen mons in PICK order (selectedId 1/2/3), not slot order. */
export function chosenMonSpecies(state: DraftScreenState): string[] {
  const bySlot = new Map<number, string>();
  state.selectedIds.forEach((id, i) => {
    if (id > 0) bySlot.set(id, state.slots[i]!.species);
  });
  const result: string[] = [];
  for (let rank = 1; rank <= FRONTIER_PARTY_SIZE; rank += 1) {
    const species = bySlot.get(rank);
    if (species) result.push(species);
  }
  return result;
}

/**
 * spd2: the chosen mons' personalities in the same pick order as chosenMonSpecies - Select_CreateChosenMonsSprites hands each one to
 * CreateMonPicSprite_HandleDeoxys (:2067-2070), so SPINDA's spots follow it (monPicRender.ts frontSprite).
 */
export function chosenMonPersonalities(state: DraftScreenState): number[] {
  const bySlot = new Map<number, number>();
  state.selectedIds.forEach((id, i) => {
    const rental = state.rentals[i];
    if (id > 0 && rental !== undefined) bySlot.set(id, rental.personality);
  });
  const result: number[] = [];
  for (let rank = 1; rank <= FRONTIER_PARTY_SIZE; rank += 1) {
    const personality = bySlot.get(rank);
    if (personality !== undefined) result.push(personality);
  }
  return result;
}

/** shn2: the cursor rental's pic uses gMonShinyPaletteTable when IsMonShiny (CreateMonPicSprite_HandleDeoxys -> GetMonSpritePalFromSpeciesAndPersonality). */
function cursorRentalShiny(state: DraftScreenState): boolean {
  const rental = state.rentals[state.cursorPos];
  return rental !== undefined && rentalShiny(rental);
}

function personalityShiny(state: DraftScreenState, personality: number | undefined): boolean {
  return personality !== undefined && state.rentals.some((rental) => rental.personality === personality && rentalShiny(rental));
}

/**
 * The three exact compact rental records in source pick-rank order.
 *
 * `selectedIds` belongs to each pool slot and stores a one-based rank. Keep
 * this adapter at the draft boundary so routing never has to recover identity
 * by joining displayed species names.
 */
export function selectedRentalParty(state: DraftScreenState): FactoryRentalParty {
  const byRank: Array<FactoryRentalPresentation["source"] | undefined> =
    Array.from({ length: FRONTIER_PARTY_SIZE });
  state.selectedIds.forEach((rank, slot) => {
    if (rank === 0) return;
    if (rank < 1 || rank > FRONTIER_PARTY_SIZE || byRank[rank - 1]) {
      throw new Error(`invalid draft pick rank ${rank} at rental slot ${slot}`);
    }
    byRank[rank - 1] = state.rentals[slot]?.source;
  });
  if (byRank.some((record) => record === undefined)) {
    throw new Error("draft routing requires exactly three ranked rental picks");
  }
  return Object.freeze(byRank) as FactoryRentalParty;
}

/**
 * The three chosen rental-pool slot indexes (0..5) in pick-rank order -
 * `FactoryRoundBattleOrchestratorConfig`'s `generateInitial` rentals source
 * selects by slot index rather than by resolved record, so a caller
 * regenerating this same draft (byte-identical, same generation inputs)
 * needs the slots, not `selectedRentalParty`'s resolved records.
 */
export function selectedRentalSlotIndexes(
  state: DraftScreenState,
): readonly [number, number, number] {
  const bySlot: Array<number | undefined> = Array.from({ length: FRONTIER_PARTY_SIZE });
  state.selectedIds.forEach((rank, slot) => {
    if (rank === 0) return;
    if (rank < 1 || rank > FRONTIER_PARTY_SIZE || bySlot[rank - 1] !== undefined) {
      throw new Error(`invalid draft pick rank ${rank} at rental slot ${slot}`);
    }
    bySlot[rank - 1] = slot;
  });
  if (bySlot.some((slot) => slot === undefined)) {
    throw new Error("draft routing requires exactly three ranked rental picks");
  }
  return bySlot as unknown as readonly [number, number, number];
}

/**
 * ISSUES #7 (sixth worker update, RAM-derived, 12/12 data points across all
 * counts/directions/origins tried, zero exceptions): a LEFT/RIGHT cursor
 * move only stalls every other currently-active ball when the ENTERING
 * slot's species is NOT in this safe set - Select_PrintMonSpecies's
 * variable-width render cost for BAYLEEF/HAUNTER apparently stays under
 * whatever threshold steals the next tick's AnimateSprites() pass, unlike
 * MAGBY/BUTTERFREE/ONIX/QUILAVA. RENT/DESELECT confirms are unaffected by
 * this set (Select_PrintSelectMonString prints one of 4 fixed, species-
 * independent strings - see the RENT/DESELECT branch below, which keeps the
 * unconditional stall).
 */
const CURSOR_MOVE_STALL_SAFE_SPECIES = new Set(["BAYLEEF", "HAUNTER"]);

/** Whether a LEFT/RIGHT cursor move landing on this species stalls every other active ball - see CURSOR_MOVE_STALL_SAFE_SPECIES's doc. */
export function cursorMoveStallsBalls(enteringSpecies: string): boolean {
  return !CURSOR_MOVE_STALL_SAFE_SPECIES.has(enteringSpecies);
}

/**
 * rpa1 (ROM-measured, REPLAY_DRAFT_HOLD, 13 views, Scene on and off): a held LEFT/RIGHT repeats every 5 frames after a cheap landing and every 6 after a
 * costly one, and the first repeat comes at 41 frames instead of 40 when the first move lands on a costly slot. The price is the Select_PrintMonCategory +
 * Select_PrintMonSpecies text, measured here as the name's plus the category's pixel width: 87 px and more always lagged, 66 px (BAYLEEF/LEAF) and the
 * 72..78 px pairs mostly did not, and from 72 to 84 px a landing lags or not by the CPU time of the frame's VBlank handler and sound mixer (the music's voices; the same
 * landing at the same press phase went both ways; docs/parity-mac/round-replay.md, rsd2's class), which the engine does not model. The engine prices
 * 79 px and more as lagging; CURSOR_MOVE_PHASE_MIN_WIDTH..CURSOR_MOVE_PHASE_MAX_WIDTH is the band the replay compare lets the ROM differ by one frame in.
 */
export const CURSOR_MOVE_LAG_MIN_WIDTH = 79;
export const CURSOR_MOVE_PHASE_MIN_WIDTH = 66;
export const CURSOR_MOVE_PHASE_MAX_WIDTH = 84;

export function cursorMoveWidth(species: string, category: string): number {
  return measureText(font, charmap, species) + measureText(font, charmap, category);
}

export function cursorMoveLagsKeys(species: string, category: string): boolean {
  return cursorMoveWidth(species, category) >= CURSOR_MOVE_LAG_MIN_WIDTH;
}

/** Select_UpdateBallCursorPosition: wraps at both ends of the 6 slots. */
export function moveCursor(cursorPos: number, direction: 1 | -1): number {
  if (direction > 0) {
    return cursorPos === 5 ? 0 : cursorPos + 1;
  }
  return cursorPos === 0 ? 5 : cursorPos - 1;
}

/** Select_UpdateMenuCursorPosition: wraps at both ends of the 3 options. */
export function moveMenuCursor(menuCursorPos: number, direction: 1 | -1): number {
  if (direction > 0) {
    return menuCursorPos === MENU_OPTION_COUNT - 1 ? 0 : menuCursorPos + 1;
  }
  return menuCursorPos === 0 ? MENU_OPTION_COUNT - 1 : menuCursorPos - 1;
}

/** Advance an in-flight cursor-move redraw by one tick; call before applying this tick's input (a new move overrides the result). */
export function advanceCursorRedraw(state: CursorRedrawState | null): CursorRedrawState | null {
  if (!state) return null;
  const elapsed = state.elapsed + 1;
  const settleTicks = state.fast ? 2 : 3;
  return elapsed >= settleTicks ? null : { ...state, elapsed };
}

/** Advance an in-flight menu-highlight redraw by one tick; call before applying this tick's input (a new move overrides the result). */
export function advanceMenuHighlightRedraw(state: MenuHighlightRedrawState | null): MenuHighlightRedrawState | null {
  if (!state) return null;
  const elapsed = state.elapsed + 1;
  return elapsed >= 2 ? null : { ...state, elapsed };
}

/** Advance an in-flight RENT/DESELECT confirm redraw by one tick; call before applying this tick's input. */
export function advanceRentConfirmRedraw(state: RentConfirmRedrawState | null): RentConfirmRedrawState | null {
  if (!state) return null;
  const elapsed = state.elapsed + 1;
  return elapsed >= 2 ? null : { ...state, elapsed };
}

const BALL_SHEET: SpriteSheet = { tileset: pokeball.tileset };
const ARROW_SHEET: SpriteSheet = { tileset: arrow.tileset };

/** pokeball.json's 3 extracted 32x32 animation frames, tile 0/16/32 -> firstTileRow 0/frameHeightInTiles/2*frameHeightInTiles. */
function ballFirstTileRow(tile: number): number {
  return (tile / 16) * pokeball.frameHeightInTiles;
}

/** Per-slot palette/tile-frame for both the OBJ ball loop and monPicRender's window-blend target2 source (must agree). */
function ballVisuals(state: DraftScreenState): { palette: RgbColor[]; firstTileRow: number }[] {
  return state.slots.map((_, i) => {
    const selected = state.selectedIds[i] !== 0;
    const anim = state.ballAnims[i];
    return {
      palette: selected ? pokeball.selectedPalette : pokeball.grayPalette,
      firstTileRow: selected && anim ? ballFirstTileRow(ballAnimTile(anim)) : 0,
    };
  });
}

/** Select_PrintMenuOptions (:1918-1932): row 1 is RENT/DESELECT for the currently-cursored ball, SUMMARY/OTHERS never change. */
function menuOptionLabel(state: DraftScreenState, index: number): string {
  if (index === MENU_OPTION_RENT) {
    const redraw = state.rentConfirmRedraw;
    const selected = redraw && redraw.elapsed < 1 ? redraw.fromSelected : state.selectedIds[state.cursorPos] !== 0;
    return selected ? "DESELECT" : "RENT";
  }
  return MENU_OPTION_LABELS[index]!;
}

/** Select_ErasePopupMenu after a refusal reaches the screen a tick after the A press: text first, the highlight bar one tick later. */
function popupTextErased(state: DraftScreenState): boolean {
  return state.popupPreErased || (state.mode === "invalid" && !(state.rentConfirmRedraw && state.rentConfirmRedraw.elapsed < 1));
}

function popupBarErased(state: DraftScreenState): boolean {
  return state.popupPreErased || (state.mode === "invalid" && !(state.rentConfirmRedraw && state.rentConfirmRedraw.elapsed < 2));
}

/** Select_PrintSelectMonString's own window-redraw lag - see RentConfirmRedrawState doc. */
function currentMessage(state: DraftScreenState): string {
  const redraw = state.rentConfirmRedraw;
  return redraw && redraw.elapsed < (redraw.messageLag ?? 2) ? redraw.fromMessage : state.message;
}

/**
 * Select_Task_FadeSpeciesName's BlendPalettes(1 << PALNUM_FADE_TEXT, coeff, 0)
 * (speciesNameFade.ts doc): blends every entry of the species-name text
 * palette bank uniformly toward black - only entry 4 (TEXT_COLOR_RED, the
 * only non-transparent color `sSpeciesNameTextColors` ever selects) is ever
 * visible, but the real BlendPalette call touches the whole bank, so this
 * mirrors that rather than special-casing index 4.
 */
function speciesTextPalette(renderCoeff: number, base: SpeciesNameBase = "text"): RgbColor[] {
  if (renderCoeff === 0 && base === "text") return textPalette;
  const faded = textPalette.slice();
  faded[4] = speciesNameColor(renderCoeff, base);
  return faded;
}

const YES_NO_LABELS = ["YES", "NO"];

/** confirmReveal.ts's flash bars / wide window / 3 mon pics / YES-NO box, drawn on top of the base draft screen once the 3rd confirm's own popup close finishes. */
function drawConfirmReveal(
  fb: Uint8Array,
  state: DraftScreenState,
  cursorCenterX: number,
  balls: readonly { palette: RgbColor[]; firstTileRow: number }[],
): void {
  const reveal = state.confirmReveal;
  if (!reveal) {
    // ISSUES #13 residual (see DraftScreenState.closingFlashResidual's doc):
    // the closing zoom-out's final width-1 flash pixel outlives confirmReveal
    // itself by exactly 1 tick.
    if (state.closingFlashResidual) {
      for (const cx of REVEAL_FLASH_CENTERS) {
        setPixel(fb, cx, REVEAL_MON_CENTER_Y, FLASH_BLENDED_COLOR.r, FLASH_BLENDED_COLOR.g, FLASH_BLENDED_COLOR.b);
      }
    }
    return;
  }
  const visual = getConfirmRevealVisual(reveal);

  if (visual.flashWidths) {
    for (let i = 0; i < REVEAL_FLASH_CENTERS.length; i += 1) {
      const width = visual.flashWidths[i]!;
      const left = REVEAL_FLASH_CENTERS[i]! - Math.floor(width / 2);
      for (let dx = 0; dx < width; dx += 1) {
        setPixel(fb, left + dx, 64, FLASH_BLENDED_COLOR.r, FLASH_BLENDED_COLOR.g, FLASH_BLENDED_COLOR.b);
      }
    }
  }

  if (visual.window) {
    // ISSUES #12: during the same decliningSpecies hold above, the window's
    // background ball-grid layer keeps showing the declined slot as still-
    // selected (frozen on its last live frame) too - live `balls` already
    // reflects this tick's deselect, so swap in the frozen snapshot just for
    // this draw (see ConfirmRevealState.decliningBallAnim's doc).
    // ISSUES #14: accept's own elapsed-1 render needs EVERY active slot's
    // pre-closing snapshot instead (see ConfirmRevealState.preCloseBallAnims
    // doc) - mutually exclusive with decliningBallAnim (decline-only).
    const windowBalls = visual.decliningBallAnim
      ? balls.map((b, i) =>
          i === state.cursorPos
            ? { palette: pokeball.selectedPalette, firstTileRow: ballFirstTileRow(ballAnimTile(visual.decliningBallAnim!)) }
            : b,
        )
      : visual.ballAnimOverride
        ? balls.map((b, i) => {
            const anim = visual.ballAnimOverride![i];
            return anim ? { palette: b.palette, firstTileRow: ballFirstTileRow(ballAnimTile(anim)) } : b;
          })
        : balls;
    const { top, bottom } = visual.window;
    for (let y = top; y < bottom; y += 1) {
      for (let x = WIDE_WINDOW_LEFT; x < WIDE_WINDOW_RIGHT; x += 1) {
        const bg3 = bg3ColorWide(x, y);
        const t2 = target2Color(x, y, cursorCenterX, windowBalls);
        const color = bg3 ? blend8(bg3, t2) : (t2 ?? { r: 0, g: 0, b: 0 });
        setPixel(fb, x, y, color.r, color.g, color.b);
      }
    }
  }

  if (visual.monsVisible) {
    const species = visual.monsSpeciesOverride ?? chosenMonSpecies(state);
    const personalities = visual.monsSpeciesOverride
      ? visual.monsPersonalitiesOverride ?? []
      : chosenMonPersonalities(state);
    species.forEach((s, i) => drawChosenMonPic(fb, s, REVEAL_MON_CENTERS_X[i]!, REVEAL_MON_CENTER_Y, personalities[i], personalityShiny(state, personalities[i])));
  }
  // Highlight sprite drawn BEFORE the text (same order as the RENT/SUMMARY/
  // OTHERS menu above): the highlight is an OAM sprite under the BG0 text
  // layer, so "YES"/"NO" must stay legible over a highlighted row - drawing
  // the sprite after the text (as an earlier version of this function did)
  // blotted out "YES"'s own letters whenever the cursor sat on that row.
  if (visual.cursorVisible) {
    // yesNoCursorRedraw (see DraftScreenState doc): same old-row-then-jump
    // lag as MenuHighlightRedrawState, reusing its shape/advance function.
    const redraw = state.yesNoCursorRedraw;
    const cursorPos = redraw ? redraw.fromMenuCursorPos : state.yesNoCursorPos;
    const highlightY = cursorPos * 16 + 112;
    drawSprite(fb, { tileset: menuHighlight.left.tileset }, menuHighlight.palette, 176 + 16, highlightY + 8, 4, 2, 0);
    drawSprite(fb, { tileset: menuHighlight.right.tileset }, menuHighlight.palette, 208 + 16, highlightY + 8, 4, 2, 0);
  }
  if (visual.yesNoVisible) {
    for (let i = 0; i < YES_NO_LABELS.length; i += 1) {
      drawText(fb, font, charmap, YES_NO_LABELS[i]!, WIN_OPTIONS.x + 7, WIN_OPTIONS.y + 1 + i * 16, textPalette, MENU_TEXT_COLORS);
    }
  }
}

/**
 * S5 final slice: A-on-YES never calls Select_ErasePopupMenu(SELECT_WIN_YES_NO)
 * (source-confirmed, see confirmReveal.ts's "accepting" doc) - so the YES/NO
 * box + cursor highlight stay drawn (fading with everything else) all the way
 * through Select_Task_Exit's own palette fade, past the point confirmReveal
 * itself has gone null (prebattleRoom.ts's "fadingOut" phase). core.ts calls
 * this unconditionally during that phase - draftScreen state at the fade's
 * start always came from an accept (the only way prebattleRoom exists), so no
 * visibility flag is needed here.
 */
export function drawYesNoOverlayFaded(fb: Uint8Array, state: DraftScreenState, bgY: number, objY: number): void {
  const redraw = state.yesNoCursorRedraw;
  const cursorPos = redraw ? redraw.fromMenuCursorPos : state.yesNoCursorPos;
  const highlightY = cursorPos * 16 + 112;
  drawSpriteFaded(fb, { tileset: menuHighlight.left.tileset }, menuHighlight.palette, 176 + 16, highlightY + 8, 4, 2, 0, objY);
  drawSpriteFaded(fb, { tileset: menuHighlight.right.tileset }, menuHighlight.palette, 208 + 16, highlightY + 8, 4, 2, 0, objY);
  for (let i = 0; i < YES_NO_LABELS.length; i += 1) {
    drawTextFaded(fb, font, charmap, YES_NO_LABELS[i]!, WIN_OPTIONS.x + 7, WIN_OPTIONS.y + 1 + i * 16, textPalette, MENU_TEXT_COLORS, bgY);
  }
}

export function renderFactoryDraftScreen(state: DraftScreenState): Uint8Array {
  const fb = createFramebuffer();

  // BG1: the interface chrome (tilemapLeft/Top scroll reset to 0,0 - see
  // battle_factory_screen.c Select_InitBgs).
  drawTileBg(fb, menuBg, 0, 0);

  // BG0 text windows visible before any input.
  drawText(fb, font, charmap, "RENTAL POKéMON", WIN_TITLE.x + 2, WIN_TITLE.y + 1, textPalette, DEFAULT_TEXT_COLORS);

  // Cursor-move redraw scheduling (see CursorRedrawState doc): category
  // text, species text, and the arrow sprite each catch up to `cursorPos`
  // on their own tick during an in-flight move.
  const redraw = state.cursorRedraw;
  const categoryPos = !redraw || redraw.elapsed >= 1 ? state.cursorPos : redraw.fromCursorPos;
  const speciesPos =
    !redraw || redraw.elapsed >= (redraw.fast ? 1 : 2) ? state.cursorPos : redraw.fromCursorPos;
  const arrowPos = redraw ? redraw.fromCursorPos : state.cursorPos;

  const slot = state.slots[state.cursorPos];
  const categorySlot = state.slots[categoryPos];
  if (categorySlot) {
    const categoryText = `${categorySlot.category} POKéMON`;
    const categoryX = WIN_MON_CATEGORY.x + rightAlignXOffset(font, charmap, categoryText, 118);
    drawText(fb, font, charmap, categoryText, categoryX, WIN_MON_CATEGORY.y + 1, textPalette, DEFAULT_TEXT_COLORS);
  }
  const speciesSlot = state.slots[speciesPos];
  if (speciesSlot) {
    const speciesX = WIN_SPECIES.x + rightAlignXOffset(font, charmap, speciesSlot.species, 86);
    drawText(fb, font, charmap, speciesSlot.species, speciesX, WIN_SPECIES.y + 1, speciesTextPalette(state.speciesNameFade.renderCoeff, state.speciesNameFade.renderBase), SPECIES_TEXT_COLORS);
  }

  drawText(fb, font, charmap, currentMessage(state), WIN_INFO.x + 2, WIN_INFO.y + 5, textPalette, DEFAULT_TEXT_COLORS);

  // OBJ: 6 rental balls (CreateSprite(..., 35*i + 32, 64, 1)) then the slot
  // cursor arrow (CreateSprite(..., ball[cursorPos].x, 88, 0)).
  const balls = ballVisuals(state);
  for (let i = 0; i < 6; i += 1) {
    const centerX = 35 * i + 32;
    const { palette, firstTileRow } = balls[i]!;
    drawSprite(fb, BALL_SHEET, palette, centerX, 64, 4, 4, firstTileRow);
  }
  const cursorCenterX = 35 * state.cursorPos + 32;
  drawSprite(fb, ARROW_SHEET, arrow.palette, 35 * arrowPos + 32, 88, 2, 2, 0);

  // Select_ShowMenuOptions: SELECT_WIN_OPTIONS text (SUMMARY/RENT/OTHERS) +
  // the 2-sprite highlight bar (menuCursor1 left half, menuCursor2 right
  // half), both at the same row (menuCursorPos * 16 + 112). Gated on the
  // mon-pic reveal, not directly on `mode` - Select_Task_HandleMenu's
  // STATE_MENU_SHOW_OPTIONS delays this until OpenMonPic's animation ends,
  // and CloseMonPic's Select_ErasePopupMenu erases it a tick before `mode`
  // itself flips back to "cursor" - see monPic.ts.
  const monPicVisual = getMonPicVisual(state.monPic);
  // Select_ErasePopupMenu (:1957): the same-species refusal erases the popup but leaves the mon pic open.
  if (monPicVisual.menuHighlightVisible && !popupBarErased(state)) {
    // Menu-highlight redraw scheduling (see MenuHighlightRedrawState doc):
    // a single OAM sprite move, no piecemeal reveal - stays at the old row
    // for 2 ticks after the input, then jumps straight to the new one.
    const highlightMenuCursorPos = state.menuHighlightRedraw
      ? state.menuHighlightRedraw.fromMenuCursorPos
      : state.menuCursorPos;
    const highlightY = highlightMenuCursorPos * 16 + 112;
    drawSprite(
      fb,
      { tileset: menuHighlight.left.tileset },
      menuHighlight.palette,
      176 + 16,
      highlightY + 8,
      4,
      2,
      0,
    );
    drawSprite(
      fb,
      { tileset: menuHighlight.right.tileset },
      menuHighlight.palette,
      208 + 16,
      highlightY + 8,
      4,
      2,
      0,
    );
  }
  if (monPicVisual.menuTextVisible && !popupTextErased(state)) {
    for (let i = 0; i < MENU_OPTION_LABELS.length; i += 1) {
      drawText(
        fb,
        font,
        charmap,
        menuOptionLabel(state, i),
        WIN_OPTIONS.x + 7,
        WIN_OPTIONS.y + 1 + i * 16,
        textPalette,
        MENU_TEXT_COLORS,
      );
    }
  }

  // Select_CreateMonSprite / Select_ReshowMonSprite (:2014-2053): the cursor mon's personality (spd2).
  if (slot) drawMonPic(fb, monPicVisual, slot.species, cursorCenterX, balls, state.rentals[state.cursorPos]?.personality, cursorRentalShiny(state));
  drawConfirmReveal(fb, state, cursorCenterX, balls);

  return fb;
}

/**
 * S4 entry/exit fade variant of renderFactoryDraftScreen: identical
 * composition (see that function), but BG1 chrome + all BG0 text fade on
 * `bgY` while the OBJ layer (balls, cursor arrow, menu highlight, monPic's
 * sprite/OBJ portion of its blend window) fades on `objY` - see
 * fadeRender.ts/monPicRender.ts's drawMonPicFaded for why these can't share
 * one curve. bgY=objY=0 reproduces renderFactoryDraftScreen exactly.
 */
export function renderFactoryDraftScreenFaded(state: DraftScreenState, bgY: number, objY: number): Uint8Array {
  const fb = createFramebuffer();

  drawTileBgFaded(fb, menuBg, bgY, 0, 0);

  drawTextFaded(fb, font, charmap, "RENTAL POKéMON", WIN_TITLE.x + 2, WIN_TITLE.y + 1, textPalette, DEFAULT_TEXT_COLORS, bgY);

  const redraw = state.cursorRedraw;
  const categoryPos = !redraw || redraw.elapsed >= 1 ? state.cursorPos : redraw.fromCursorPos;
  const speciesPos =
    !redraw || redraw.elapsed >= (redraw.fast ? 1 : 2) ? state.cursorPos : redraw.fromCursorPos;
  const arrowPos = redraw ? redraw.fromCursorPos : state.cursorPos;

  const slot = state.slots[state.cursorPos];
  const categorySlot = state.slots[categoryPos];
  if (categorySlot) {
    const categoryText = `${categorySlot.category} POKéMON`;
    const categoryX = WIN_MON_CATEGORY.x + rightAlignXOffset(font, charmap, categoryText, 118);
    drawTextFaded(fb, font, charmap, categoryText, categoryX, WIN_MON_CATEGORY.y + 1, textPalette, DEFAULT_TEXT_COLORS, bgY);
  }
  const speciesSlot = state.slots[speciesPos];
  if (speciesSlot) {
    const speciesX = WIN_SPECIES.x + rightAlignXOffset(font, charmap, speciesSlot.species, 86);
    drawTextFaded(fb, font, charmap, speciesSlot.species, speciesX, WIN_SPECIES.y + 1, speciesTextPalette(state.speciesNameFade.renderCoeff, state.speciesNameFade.renderBase), SPECIES_TEXT_COLORS, bgY);
  }

  drawTextFaded(fb, font, charmap, currentMessage(state), WIN_INFO.x + 2, WIN_INFO.y + 5, textPalette, DEFAULT_TEXT_COLORS, bgY);

  const balls = ballVisuals(state);
  for (let i = 0; i < 6; i += 1) {
    const centerX = 35 * i + 32;
    const { palette, firstTileRow } = balls[i]!;
    drawSpriteFaded(fb, BALL_SHEET, palette, centerX, 64, 4, 4, firstTileRow, objY);
  }
  const cursorCenterX = 35 * state.cursorPos + 32;
  drawSpriteFaded(fb, ARROW_SHEET, arrow.palette, 35 * arrowPos + 32, 88, 2, 2, 0, objY);

  const monPicVisual = getMonPicVisual(state.monPic);
  if (monPicVisual.menuHighlightVisible && !popupBarErased(state)) {
    const highlightMenuCursorPos = state.menuHighlightRedraw
      ? state.menuHighlightRedraw.fromMenuCursorPos
      : state.menuCursorPos;
    const highlightY = highlightMenuCursorPos * 16 + 112;
    drawSpriteFaded(fb, { tileset: menuHighlight.left.tileset }, menuHighlight.palette, 176 + 16, highlightY + 8, 4, 2, 0, objY);
    drawSpriteFaded(fb, { tileset: menuHighlight.right.tileset }, menuHighlight.palette, 208 + 16, highlightY + 8, 4, 2, 0, objY);
  }
  if (monPicVisual.menuTextVisible && !popupTextErased(state)) {
    for (let i = 0; i < MENU_OPTION_LABELS.length; i += 1) {
      drawTextFaded(
        fb,
        font,
        charmap,
        menuOptionLabel(state, i),
        WIN_OPTIONS.x + 7,
        WIN_OPTIONS.y + 1 + i * 16,
        textPalette,
        MENU_TEXT_COLORS,
        bgY,
      );
    }
  }

  if (slot) drawMonPicFaded(fb, monPicVisual, slot.species, cursorCenterX, bgY, objY, balls, state.rentals[state.cursorPos]?.personality, cursorRentalShiny(state));

  return fb;
}

type AnchorRental = Readonly<{
  frontierMonIndex: number;
  personality: number;
  otId: number;
  ivs: Readonly<Record<"hp" | "attack" | "defense" | "speed" | "spAttack" | "spDefense", number>>;
  abilityNum: 0 | 1;
}>;

const anchorRentals = (anchorStateData as { rentals: AnchorRental[] }).rentals;

/** The six source rental identities behind the recorded draft anchor. */
export const ANCHOR_DRAFT_RENTAL_RECORDS: readonly FactoryCorpusPartyInstance[] =
  Object.freeze(anchorRentals.map((rental, index) => {
    const ivs = Object.values(rental.ivs);
    if (!ivs.every((iv) => iv === ivs[0])) {
      throw new Error(`canonical draft rental ${index} does not have uniform IVs`);
    }
    return Object.freeze({
      setId: rental.frontierMonIndex,
      personality: rental.personality,
      fixedIv: ivs[0]!,
      abilitySlot: rental.abilityNum,
      otId: rental.otId,
    });
  }));

/**
 * Presentation-boundary adapter for GenerateInitialRentalMons output.
 *
 * This constructs state only. The renderer's arbitrary-species sprite/art
 * breadth remains a separate asset slice.
 */
export function createDraftScreenStateFromRentalRecords(
  rentalRecords: readonly FactoryCorpusPartyInstance[],
): DraftScreenState {
  if (rentalRecords.length !== 6) {
    throw new Error(`Factory draft screen requires exactly 6 rental records, got ${rentalRecords.length}`);
  }
  const rentals = Object.freeze(rentalRecords.map(createFactoryRentalPresentation));
  const slots = rentals.map((rental): RentalSlot =>
    Object.freeze({ species: rental.name, category: rental.category })
  );

  return {
    mode: "cursor",
    cursorPos: 0,
    menuCursorPos: 0,
    slots,
    rentals,
    message: "Select the first POKéMON.",
    monPic: INITIAL_MON_PIC_STATE,
    hasActed: false,
    hasOpenedMonPic: false,
    cursorRedraw: null,
    menuHighlightRedraw: null,
    selectedIds: [0, 0, 0, 0, 0, 0],
    selectingMonsState: 1,
    ballAnims: [null, null, null, null, null, null],
    rentConfirmRedraw: null,
    popupPreErased: false,
    ballAnimStall: [],
    keyReadLost: false,
    confirmReveal: null,
    yesNoCursorPos: INITIAL_YES_NO_CURSOR_POS,
    yesNoCursorRedraw: null,
    speciesNameFade: ANCHOR_SPECIES_NAME_FADE_STATE,
    closingFlashResidual: false,
  };
}

export const ANCHOR_DRAFT_SCREEN_STATE =
  createDraftScreenStateFromRentalRecords(ANCHOR_DRAFT_RENTAL_RECORDS);
