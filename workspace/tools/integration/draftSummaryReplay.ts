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

/** `--draft-summary-keys=K[+N],K[+N],...` (rpa6, needs --draft-summary): 1..12 page (LEFT / RIGHT) and mon (UP / DOWN) presses on the first view's open summary screen, each optionally N (0..13) idle advances after the input is ready (a press-phase sweep); [] when absent.
 * rpa16: also A (on a Moves page: the move select opens), B (in the select: it closes), SELECT and START (no-ops); UP / DOWN in the select move its cursor; the keys must leave the select closed (the ROM drive refuses an A on another page, a B outside the select and an open select at the end). */
export function parseDraftSummaryKeys(value: string | undefined, first: DraftSummaryOption | null): string[] {
  if (value === undefined || value === "") return [];
  const keys = value.split(",").map((x) => x.trim().toUpperCase());
  const bad = (why: string) => new Error(`the draft-summary-keys option wants 1..12 of LEFT|RIGHT|UP|DOWN|A|B|SELECT|START[+0..13] separated by commas, and --draft-summary (${why}), got "${value}"`);
  if (first === null) throw bad("no first view");
  if (keys.length < 1 || keys.length > 12 || keys.some((k) => !/^(LEFT|RIGHT|UP|DOWN|A|B|SELECT|START)(\+([0-9]|1[0-3]))?$/.test(k))) throw bad("keys");
  return keys;
}
/** The summary screen's currPageIndex (pokemon_summary_screen.c PSS_PAGE_*) of the engine's page names. */
export const SUMMARY_PAGE_INDEX: Record<string, number> = { info: 0, skills: 1, battleMoves: 2, contestMoves: 3 };

/** One page / mon press as the ROM's drive logged it (romRoundDriver.py DraftSummaryScript): `at` = advances from the A on SUMMARY to the advance that carried the key. */
export type RomSummaryKey = { key: string; at: number; romAdvances?: number };
/** The engine's side of the same press: sent at the ROM's advance, `accepted` = the screen left its input state, `advances` = from the press to the next input (the ROM driver's count), the page and mon shown, the LCG draws over them. */
export type EngineSummaryKey = { key: string; at: number; readyAtPress: boolean; accepted: boolean; advances: number | null; page: number; mon: number; move?: number | null; move2?: number; party?: number[][] | null; draws: number | null; late?: number; lag?: number; lagAdvances?: number };

/** The engine's own rental-screen timings (draftSummaryFrames.ts), in frames from the press (advance 0) to the first advance that takes a press, and the LCG steps its RNG took over the view. */
export type EngineDraftSummaryFrames = { slotAToMenuInput: number; summaryAToInput: number; summaryBToMenuInput: number; hold: number; advances: number; draws: number | null; menuCursorBack: number; summaryClosed: boolean; mode: string; keys?: EngineSummaryKey[]; slotBack?: number; heldLate?: number };

const row = (engine: unknown, rom: unknown) => ({ engine, rom, match: JSON.stringify(engine) === JSON.stringify(rom) });
const diff = (a: number | undefined, b: number | undefined) => (a === undefined || b === undefined ? null : a - b);

/** rpa6: the ROM's logged page / mon presses with their advance counted from the A on SUMMARY; [] without keys. */
export function romKeyPresses(rom: any): RomSummaryKey[] {
  const a = rom?.aFrame as number | undefined;
  if (a === undefined || !Array.isArray(rom?.keyLog)) return [];
  return (rom.keyLog as any[]).filter((k) => k.unfinished !== true && typeof k.pressFrame === "number").map((k) => ({ key: String(k.key), at: k.pressFrame - a, ...(typeof k.nextFrame === "number" ? { romAdvances: k.nextFrame - k.pressFrame } : {}) }));
}

/** rpa6b: the advances from a mon change (UP / DOWN that shows another mon) to the next input that the ROM may take instead of the engine's modal 23 (Info / Skills) or 24 (Moves): its heavy PrintMonInfo /
 * PrintPageSpecificText iterations end within ~15k cycles of the VBlank and the sound mixer's cost (~28k against ~37k cycles per VBlank) decides which side (docs/parity-mac/round-replay.md "rpa6b").
 * Info / Skills: 22, 23 or 24; Moves pages: 23 or 24. Anything else is a difference. */
export const MON_CHANGE_SLIP_CLASS = "rom-cpu-lag-frame-mon";
export function monChangeSlipAllowed(page: number, romAdvances: number): boolean {
  return page >= 2 ? romAdvances === 23 || romAdvances === 24 : romAdvances >= 22 && romAdvances <= 24;
}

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
function lagFrameClass(option: DraftSummaryOption, rows: Record<string, any>, slips: readonly { i: number; delta: number }[] = []): string | null {
  const a = rows.aToInput, b = rows.bToMenuInput;
  const lateIn = a !== undefined && !a.match && a.engine === 63 && a.rom === 64;
  const earlyOut = b !== undefined && !b.match && b.engine === 57 && b.rom === 56;
  if (!lateIn && !earlyOut && slips.length === 0) return null;
  const excused = new Set(slips.flatMap((x) => [`key${x.i}Advances`, `key${x.i}Draws`]));
  for (const [k, r] of Object.entries(rows)) {
    if (k === "draws" || excused.has(k) || (k === "aToInput" && lateIn) || (k === "bToMenuInput" && earlyOut)) continue;
    if (!r.match) return null;
  }
  const d = rows.draws;
  if (earlyOut && option.rents === 0) {
    if (d === undefined || typeof d.engine !== "number" || typeof d.rom !== "number" || d.engine - d.rom !== 1) return null;
  } else if (d !== undefined && !d.match) return null;
  const lag = lateIn && earlyOut ? LAG_FRAME_BOTH_CLASS : lateIn ? LAG_FRAME_IN_CLASS : earlyOut ? LAG_FRAME_CLASS : null;
  return [lag, slips.length > 0 ? MON_CHANGE_SLIP_CLASS : null].filter((x) => x !== null).join("+");
}

/** rpa21: a ROM summary key is accepted when it took the screen out of its input state: more than one advance to the next input (a page slide, a mon change, the select opening), or the input task changed
 * (modeAtPress != modeAfter: the move select's close by B / A on CANCEL reads the next input after 1 advance since rpa19's probe fix, which the old "gap > 1" call took for a refusal). A move-select cursor move
 * (msel to msel) and a refused key (no state change, 1 advance) stay not accepted (rpa24: the ROM pump now reads a select key's own `accepted`, the cursor changing after its ReadKeys): the engine's `accepted` (the screen no longer takes input after the press) says the same. null: the key's next input was not seen. */
export function romKeyAccepted(rk: { pressFrame: number; nextFrame?: number; modeAtPress?: string; modeAfter?: string; accepted?: boolean }): boolean | null {
  if (rk.nextFrame === undefined) return null;
  // rpa24: a key that stays inside the select (UP / DOWN / ...) carries the pump's own reading: its ReadKeys ran and the cursor changed
  if (typeof rk.accepted === "boolean") return rk.accepted;
  return rk.nextFrame - rk.pressFrame > 1 || (rk.modeAtPress !== undefined && rk.modeAfter !== undefined && rk.modeAtPress !== rk.modeAfter);
}

/** rpa6 / rpa16 / rpa20: the per-key rows of a summary view (the rental screen's and, rpa20, the swap screen's): the ROM's logged presses against the engine's replay of them at the same advances.
 * `withDraws`: the LCG draws are compared (the rental view with no rented ball; the swap view leaves them out). Returns the mon-change slips (rpa6b) the rows allow. */
export function summaryKeyRows(romKeys: readonly any[], ek: readonly EngineSummaryKey[], withDraws: boolean, rows: Record<string, any>): { i: number; delta: number }[] {
  const slips: { i: number; delta: number }[] = [];
  romKeys.forEach((rk, i) => {
    const e = ek[i];
    const n = `key${i}`;
    rows[`${n}Accepted`] = row(e?.accepted ?? null, romKeyAccepted(rk));
    // rpa24: a select key carries `readSpan` (its release read minus its press read: the ReadKeys spacing the engine's `advances` counts; the ROM reads a press one advance after it is sent, the engine in its tick)
    rows[`${n}Advances`] = row(e?.advances ?? null, rk.nextFrame === undefined ? null : typeof rk.readSpan === "number" ? rk.readSpan : rk.nextFrame - rk.pressFrame);
    // rpa16: in the move select (the ROM's input task is Task_HandleInput_MoveSelect after the key) the shown row also carries the select's cursor (firstMoveIndex, CANCEL 4)
    rows[`${n}Shown`] = row(e === undefined ? null : e.move == null ? [e.page, e.mon] : e.move2 === undefined ? [e.page, e.mon, e.move] : [e.page, e.mon, e.move, e.move2], rk.page === undefined ? null : rk.modeAfter === "swit" ? [rk.page, rk.mon, rk.move, rk.move2] : rk.modeAfter === "msel" ? [rk.page, rk.mon, rk.move] : [rk.page, rk.mon]);
    // rpa23: a ROM key that carries the party reading (the swap view's position switch) also compares the party's move order after it
    if (Array.isArray(rk.party) && e?.party != null) rows[`${n}Party`] = row(e.party, rk.party.map((m: { moves: number[] }) => m.moves));
    if (withDraws) rows[`${n}Draws`] = row(e?.draws ?? null, rk.draws ?? null);
    if (e !== undefined && !e.readyAtPress) rows[`${n}EngineReady`] = row(true, false);
    if (e?.late) rows[`${n}Late`] = row(e.late, 0);
    // rpa6b: a mon change whose ROM advances sit in the allowed slip set (the engine replayed it with the lag frame, `lag`) is known when its draws equal the ROM's or are short by exactly the lag frames.
    const romAdv = rk.nextFrame === undefined ? null : rk.nextFrame - rk.pressFrame;
    if (e?.lag && romAdv !== null && e.advances !== null && monChangeSlipAllowed(e.page, romAdv) && romAdv === e.advances + e.lag && !rows[`${n}Advances`].match) {
      const dd = rows[`${n}Draws`];
      if (dd === undefined || dd.match || (typeof dd.engine === "number" && typeof dd.rom === "number" && dd.engine - dd.rom === -e.lag)) slips.push({ i, delta: e.lag });
    }
  });
  return slips;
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
    slotBack: row(frames?.slotBack ?? option.slot, rom.slotBack),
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
  // rpa6: the page / mon presses. The ROM pressed each at the first advance its input task took keys; the engine got the same keys at the same advances.
  const romKeys: any[] = Array.isArray(rom.keyLog) ? rom.keyLog : [];
  const slips: { i: number; delta: number }[] = [];
  if (Array.isArray(rom.keys)) {
    rows.keys = row(rom.keys, romKeys.filter((k) => k.unfinished !== true).map((k) => k.key));
    if (frames?.heldLate) rows.heldLate = row(frames.heldLate, 0);
    rows.keysStart = row([0, option.slot], [rom.pageAtOpen ?? null, rom.monAtOpen ?? null]);
    const ek = frames?.keys ?? [];
    slips.push(...summaryKeyRows(romKeys, ek, option.rents === 0, rows));
    if (slips.length > 0) info.monChangeSlips = slips.map((x) => ({ key: x.i, engineAdvances: ek[x.i]!.advances, romAdvances: ek[x.i]!.advances! + x.delta }));
  }
  const match = Object.values(rows).every((x) => x.match);
  const knownDifference = match ? null : lagFrameClass(option, rows, slips);
  return { checked: true, applies: true, timed: frames !== null, ...rows, info, match, knownDifference, matchExceptKnown: match || knownDifference !== null };
}
