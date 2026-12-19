// rpa1 (docs/parity-mac/round-replay.md, "The rental screen's held cursor"): the pure half of the opt-in round-replay option REPLAY_DRAFT_HOLD=R:dir:frames[:early]
// (--draft-hold): the option's parsing and the compare of what the engine's rental screen does with what the ROM's did (romRoundDriver.py DraftHoldScript).
// No emulator and no engine import: tests/rpa1DraftHoldReplay.test.ts. The engine's own measurement is draftHoldFrames.ts.

export type DraftHoldDir = "LEFT" | "RIGHT" | "UP" | "DOWN";
export type DraftHoldOption = { round: number; dir: DraftHoldDir; frames: number; early: number | null };

/** `--draft-hold=R:dir:frames[:early]`: the 1-based round (>= 2) whose draft gets `dir` held for `frames` advances (1..300) before any rental; `early` (0..60), when given, first opens the menu (A) and closes
 * it (B) and starts the hold that many advances after the B, while the mon pic still closes. Null when the option is absent. */
export function parseDraftHold(value: string | undefined): DraftHoldOption | null {
  if (value === undefined || value === "") return null;
  const m = /^(\d+):([A-Za-z]+):(\d+)(?::(\d+))?$/.exec(value);
  const bad = () => new Error(`the draft-hold option wants R:dir:frames[:early] with round >= 2, LEFT|RIGHT|UP|DOWN, frames 1..300, early 0..60, got "${value}"`);
  if (m === null) throw bad();
  const dir = m[2]!.toUpperCase();
  if (!["LEFT", "RIGHT", "UP", "DOWN"].includes(dir)) throw bad();
  const out = { round: Number(m[1]), dir: dir as DraftHoldDir, frames: Number(m[3]), early: m[4] === undefined ? null : Number(m[4]) };
  if (out.round < 2 || out.frames < 1 || out.frames > 300 || (out.early !== null && out.early > 60)) throw bad();
  return out;
}

/** The engine's own rental-screen hold (draftHoldFrames.ts): the cursor changes (advance of the hold, 1-based, and the new cursor), the cursor at the end, the LCG steps over the hold and tail, and with
 * `early` the advances from the menu's first input to its B and from the B to the first advance that takes a cursor key. */
export type EngineDraftHold = { cursorStart: number; changes: [number, number][]; cursorEnd: number; draws: number | null; slotAToMenuInput: number | null; readyAfterB: number | null;
  /** The slots whose name + category width is in the phase-dependent band (factoryDraftScreen.ts CURSOR_MOVE_PHASE_MIN_WIDTH..CURSOR_MOVE_LAG_MIN_WIDTH - 1): the ROM's repeat interval after landing there is 5 or 6. */
  phaseSlots: number[] };

/** Class `rom-key-lag-frame-phase`: the ROM's cursor changes are the engine's, in the same order, and every interval is the engine's, or one frame longer after landing on a phase-band slot (the ROM's mixer-phase lag
 * frame; a lag nowhere else, and never a shorter interval). The ROM may stop earlier than the engine by what the lags add (the engine's extra changes fall after the hold's end once shifted). */
export function holdLagClass(engine: [number, number][], rom: [number, number][], phaseSlots: readonly number[], frames: number): { accepted: boolean; lags: number } {
  if (rom.length > engine.length) return { accepted: false, lags: 0 };
  let lags = 0, prevE = 0, prevR = 0;
  for (let k = 0; k < rom.length; k += 1) {
    if (engine[k]![1] !== rom[k]![1]) return { accepted: false, lags };
    const d = (rom[k]![0] - prevR) - (engine[k]![0] - prevE);
    if (k === 0 ? d !== 0 : d !== 0 && !(d === 1 && phaseSlots.includes(rom[k - 1]![1]))) return { accepted: false, lags };
    if (d === 1) lags += 1;
    prevE = engine[k]![0]; prevR = rom[k]![0];
  }
  for (let k = rom.length; k < engine.length; k += 1) if (engine[k]![0] + lags <= frames) return { accepted: false, lags };
  return { accepted: true, lags };
}

const row = (engine: unknown, rom: unknown) => ({ engine, rom, match: JSON.stringify(engine) === JSON.stringify(rom) });
const diff = (a: number | undefined, b: number | undefined) => (a === undefined || b === undefined ? null : a - b);

/** The compare of one round's draft hold. `frames` null (no engine measurement): the timing rows are left out and `timed` is false.
 * Draws: the ROM's LCG steps over the hold and the tail against the engine's; the engine draws one per frame in the draft and no rented ball rolls at rents 0 (the option holds before any rental). */
export function draftHoldCompare(option: DraftHoldOption, rom: any, frames: EngineDraftHold | null): Record<string, any> {
  if (rom === undefined || rom === null) return { checked: false, applies: false, match: true, matchExceptKnown: true, why: `the run did not reach the draft of round ${option.round}` };
  const rows: Record<string, any> = {
    done: row(true, rom.done === true),
    dir: row(option.dir, rom.dir),
    frames: row(option.frames, rom.frames),
    early: row(option.early, rom.early ?? null),
  };
  if (frames !== null) {
    rows.cursorStart = row(frames.cursorStart, rom.cursorStart);
    rows.changes = row(frames.changes, rom.changes);
    rows.cursorEnd = row(frames.cursorEnd, Array.isArray(rom.cursors) ? rom.cursors[rom.cursors.length - 1] : null);
    rows.draws = row(frames.draws, rom.draws ?? null);
    if (option.early !== null) {
      rows.slotAToMenuInput = row(frames.slotAToMenuInput, diff(rom.menuInputFrame0, rom.aFrame));
      rows.readyAfterB = row(frames.readyAfterB, rom.readyAfterB ?? null);
    }
  }
  const match = Object.values(rows).every((x) => x.match);
  let knownDifference: string | null = null;
  if (!match && frames !== null && !rows.changes.match && Array.isArray(rom.changes) && rows.draws.match) {
    const cls = holdLagClass(frames.changes, rom.changes, frames.phaseSlots, option.frames);
    const others = Object.entries(rows).every(([k, x]) => x.match || k === "changes" || k === "cursorEnd");
    const endOk = rows.cursorEnd.match || rows.cursorEnd.rom === (rom.changes.length > 0 ? rom.changes[rom.changes.length - 1][1] : frames.cursorStart);
    if (cls.accepted && others && endOk) knownDifference = "rom-key-lag-frame-phase";
  }
  return { checked: true, applies: true, timed: frames !== null, ...rows, match, knownDifference, matchExceptKnown: match || knownDifference !== null };
}
