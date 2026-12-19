// rwr3 (docs/parity-mac/round-replay.md, "The rental screen's SUMMARY"): the pure half of the opt-in round-replay option REPLAY_DRAFT_SUMMARY=R[:slot[:rents]]
// (--draft-summary): the option's parsing and the compare of what the engine's rental screen does with what the ROM's did (romRoundDriver.py DraftSummaryScript).
// No emulator and no engine import: tests/rwr3DraftSummaryReplay.test.ts. The engine's own measurement is draftSummaryFrames.ts.
import { romSummaryInputFrame } from "./swapScreenReplay.ts";

export type DraftSummaryOption = { round: number; slot: number; rents: number };

/** `--draft-summary=R[:slot[:rents]]`: the 1-based round (>= 2: only a chained run's next draft) whose draft shows the SUMMARY of candidate `slot` (0..5, default 0) once `rents` rentals
 * (0..2, default 0) are taken; null when the option is absent. */
export function parseDraftSummary(value: string | undefined): DraftSummaryOption | null {
  if (value === undefined || value === "") return null;
  const m = /^(\d+)(?::(\d+))?(?::(\d+))?$/.exec(value);
  const bad = () => new Error(`the draft-summary option wants R[:slot[:rents]] with round >= 2, slot 0..5, rents 0..2, got "${value}"`);
  if (m === null) throw bad();
  const out = { round: Number(m[1]), slot: m[2] === undefined ? 0 : Number(m[2]), rents: m[3] === undefined ? 0 : Number(m[3]) };
  if (out.round < 2 || out.slot > 5 || out.rents > 2) throw bad();
  return out;
}

/** `--draft-summary2=slot:rents` (rsd2, needs --draft-summary): a second view in the same draft, of candidate `slot` (0..5) once `rents` rentals (1..2, more than the first view's) are taken; null when absent. */
export function parseDraftSummary2(value: string | undefined, first: DraftSummaryOption | null): DraftSummaryOption | null {
  if (value === undefined || value === "") return null;
  const m = /^(\d+):(\d+)$/.exec(value);
  const bad = (why: string) => new Error(`the draft-summary2 option wants slot:rents with slot 0..5, rents 1..2 above the first view's, and --draft-summary (${why}), got "${value}"`);
  if (first === null) throw bad("no first view");
  if (m === null) throw bad("shape");
  const out = { round: first.round, slot: Number(m[1]), rents: Number(m[2]) };
  if (out.slot > 5 || out.rents < 1 || out.rents > 2 || out.rents <= first.rents) throw bad("range");
  return out;
}

/** The engine's own rental-screen timings (draftSummaryFrames.ts), in frames from the press (advance 0) to the first advance that takes a press, and the LCG steps its RNG took over the view. */
export type EngineDraftSummaryFrames = { slotAToMenuInput: number; summaryAToInput: number; summaryBToMenuInput: number; hold: number; advances: number; draws: number | null; menuCursorBack: number; summaryClosed: boolean; mode: string };

const row = (engine: unknown, rom: unknown) => ({ engine, rom, match: JSON.stringify(engine) === JSON.stringify(rom) });
const diff = (a: number | undefined, b: number | undefined) => (a === undefined || b === undefined ? null : a - b);

/** The ROM's frames from its A on SUMMARY to its B: how long the summary screen stayed open, which the engine is held to. */
export function romHoldFrames(rom: any): number | null {
  return diff(rom?.bFrame, rom?.aFrame);
}

/** The known classes (dsr1, rsd1, rsd2; round-replay.md), both ROM CPU-time lag frames the engine does not model, each accepted only as exactly that:
 * - way back (`LAG_FRAME_CLASS`): B to the menu's first input is ROM 56 against engine 57 (the first rebuild step of CB2_InitSelectScreen ends before VBlank instead of just after it), and with `rents` 0
 *   the ROM drew exactly one step fewer than the engine (with a rented ball the draws row is not compared);
 * - way in (`LAG_FRAME_IN_CLASS`, rsd2): A on SUMMARY to the summary's first input is ROM 64 against engine 63 (CB2_InitSummaryScreen's `while` loop runs every load state in one pass and ends a few scanlines
 *   after VBlank instead of before it, so the fade-in starts a frame later). The hold is anchored on the init callback's first frame, so this adds no draw to the view: the draws row must match.
 * Both at once is `LAG_FRAME_BOTH_CLASS`. Every other row must match and a lag of any other size, or the other way round, is a difference. */
export const LAG_FRAME_CLASS = "rom-cpu-lag-frame";
export const LAG_FRAME_IN_CLASS = "rom-cpu-lag-frame-in";
export const LAG_FRAME_BOTH_CLASS = "rom-cpu-lag-frame-in-out";
function lagFrameClass(option: DraftSummaryOption, rows: Record<string, any>): string | null {
  const a = rows.aToInput, b = rows.bToMenuInput;
  const lateIn = a !== undefined && !a.match && a.engine === 63 && a.rom === 64;
  const earlyOut = b !== undefined && !b.match && b.engine === 57 && b.rom === 56;
  if (!lateIn && !earlyOut) return null;
  for (const [k, r] of Object.entries(rows)) {
    if (k === "draws" || (k === "aToInput" && lateIn) || (k === "bToMenuInput" && earlyOut)) continue;
    if (!r.match) return null;
  }
  const d = rows.draws;
  if (earlyOut && option.rents === 0) {
    if (d === undefined || typeof d.engine !== "number" || typeof d.rom !== "number" || d.engine - d.rom !== 1) return null;
  } else if (d !== undefined && !d.match) return null;
  return lateIn && earlyOut ? LAG_FRAME_BOTH_CLASS : lateIn ? LAG_FRAME_IN_CLASS : LAG_FRAME_CLASS;
}

/** The compare of one round's draft SUMMARY view. `frames` null (no engine measurement): the timing and draw rows are left out and `timed` is false.
 * Draws: the ROM's LCG steps between the A on SUMMARY and the menu's first input against the engine's over the same advances; the engine draws one per frame in the draft, so with
 * `rents` > 0 (a rented ball sprite rolls Random() % 5 on its own cooldown, which the anchor draft has no ball for) the engine row is left out and the ROM's surplus is reported. */
export function draftSummaryCompare(option: DraftSummaryOption, rom: any, frames: EngineDraftSummaryFrames | null): Record<string, any> {
  if (rom === undefined || rom === null) return { checked: false, applies: false, match: true, matchExceptKnown: true, why: `the run did not reach the draft of round ${option.round}` };
  const done = rom.done === true && rom.openFrame !== undefined;
  const rows: Record<string, any> = {
    opened: row(true, done),
    slot: row(option.slot, rom.slot),
    slotBack: row(option.slot, rom.slotBack),
    menuCursorBack: row(0, rom.menuCursorBack),
    round: row(option.round, rom.round),
    rents: row(option.rents, rom.rents),
  };
  const romAdvances = diff(rom.menuInputFrame, rom.aFrame);
  const info: Record<string, any> = { romAdvances, romDraws: rom.draws ?? null, romDrawsMinusAdvances: rom.draws === undefined || romAdvances === null ? null : rom.draws - romAdvances };
  if (frames !== null) {
    rows.slotAToMenuInput = row(frames.slotAToMenuInput, diff(rom.menuInputFrame0, rom.slotAFrame));
    rows.aToInput = row(frames.summaryAToInput, romSummaryInputFrame(rom));
    rows.bToMenuInput = row(frames.summaryBToMenuInput, diff(rom.menuInputFrame, rom.bFrame));
    rows.menuAndClosed = row([0, true], [frames.menuCursorBack, frames.summaryClosed]);
    if (option.rents === 0) rows.draws = row(frames.draws, rom.draws ?? null);
  }
  const match = Object.values(rows).every((x) => x.match);
  const knownDifference = match ? null : lagFrameClass(option, rows);
  return { checked: true, applies: true, timed: frames !== null, ...rows, info, match, knownDifference, matchExceptKnown: match || knownDifference !== null };
}
