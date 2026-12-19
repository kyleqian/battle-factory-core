// rpa1 (docs/parity-mac/round-replay.md, "The rental screen's held cursor"): the pure half of the opt-in round-replay option REPLAY_DRAFT_HOLD=R:dir:frames[:early]
// (--draft-hold): the option's parsing and the compare of what the engine's rental screen does with what the ROM's did (romRoundDriver.py DraftHoldScript).
// No emulator and no engine import: tests/rpa1DraftHoldReplay.test.ts. The engine's own measurement is draftHoldFrames.ts.

export type DraftHoldDir = "LEFT" | "RIGHT" | "UP" | "DOWN";
export type DraftHoldOption = { round: number; dir: DraftHoldDir; frames: number; early: number | null; rents: number };

/** `--draft-hold=R:dir:frames[:early[:rents]]`: the 1-based round (>= 2) whose draft gets `dir` held for `frames` advances (1..300) before any rental; `early` (0..60), when given, first opens the menu (A) and closes
 * it (B) and starts the hold that many advances after the B, while the mon pic still closes; `rents` (0..2, rpa1b; not with `early`) rents slot 0 (and slot 1) first, so the rented balls roll while the cursor
 * moves. Null when the option is absent. */
export function parseDraftHold(value: string | undefined): DraftHoldOption | null {
  if (value === undefined || value === "") return null;
  const m = /^(\d+):([A-Za-z]+):(\d+)(?::(\d*)(?::(\d+))?)?$/.exec(value);
  const bad = () => new Error(`the draft-hold option wants R:dir:frames[:early[:rents]] with round >= 2, LEFT|RIGHT|UP|DOWN, frames 1..300, early 0..60, rents 0..2 (not with early), got "${value}"`);
  if (m === null) throw bad();
  const dir = m[2]!.toUpperCase();
  if (!["LEFT", "RIGHT", "UP", "DOWN"].includes(dir)) throw bad();
  const out = { round: Number(m[1]), dir: dir as DraftHoldDir, frames: Number(m[3]), early: m[4] === undefined || m[4] === "" ? null : Number(m[4]), rents: m[5] === undefined ? 0 : Number(m[5]) };
  if (out.round < 2 || out.frames < 1 || out.frames > 300 || (out.early !== null && out.early > 60) || out.rents > 2 || (out.rents > 0 && out.early !== null)) throw bad();
  return out;
}

/** The engine's own rental-screen hold (draftHoldFrames.ts): the cursor changes (advance of the hold, 1-based, and the new cursor), the cursor at the end, the LCG steps over the hold and tail, and with
 * `early` the advances from the menu's first input to its B and from the B to the first advance that takes a cursor key. */
export type EngineDraftHold = { cursorStart: number; changes: [number, number][]; cursorEnd: number; draws: number | null; slotAToMenuInput: number | null; readyAfterB: number | null;
  /** The slots whose name + category width is in the phase-dependent band (factoryDraftScreen.ts CURSOR_MOVE_PHASE_MIN_WIDTH..MAX_WIDTH): the ROM's repeat interval after landing there is 5 or 6 by the frame's VBlank/mixer CPU time. */
  phaseSlots: number[];
  /** The slots the engine prices as lagging (width >= CURSOR_MOVE_LAG_MIN_WIDTH): its interval after landing there is 6. */
  lagSlots: number[];
  /** rpa1b: the advances of the hold and tail at which the LCG moved other than once (a rented ball's Random() roll rides on the frame's own draw), as [advance, steps]; empty without rented balls. */
  rolls: [number, number][] };

/** Class `rom-key-lag-frame-phase`: the ROM's cursor changes go the engine's way (same cursors in the same order, the same first press), and every interval is the engine's, or after landing on a phase-band slot one frame
 * longer where the engine prices the slot cheap / one frame shorter where it prices it costly (the ROM's VBlank-handler / mixer CPU time moved the lag frame); no other interval differs. The two lists may end apart by
 * what the shifts add up to: the engine's extra changes fall after the hold's end once shifted, the ROM's extra changes continue the cursor's way at 5 or 6 frames. */
export function holdLagClass(engine: [number, number][], rom: [number, number][], phaseSlots: readonly number[], lagSlots: readonly number[], frames: number, dir: "LEFT" | "RIGHT" = "RIGHT"): { accepted: boolean; shift: number } {
  let shift = 0, prevE = 0, prevR = 0;
  const n = Math.min(engine.length, rom.length);
  for (let k = 0; k < n; k += 1) {
    if (engine[k]![1] !== rom[k]![1]) return { accepted: false, shift };
    const d = (rom[k]![0] - prevR) - (engine[k]![0] - prevE);
    const slot = k > 0 ? rom[k - 1]![1] : -1;
    const allowed = k === 0 || !phaseSlots.includes(slot) ? [0] : lagSlots.includes(slot) ? [0, -1] : [0, 1];
    if (!allowed.includes(d)) return { accepted: false, shift };
    shift += d;
    prevE = engine[k]![0]; prevR = rom[k]![0];
  }
  for (let k = n; k < engine.length; k += 1) if (engine[k]![0] + shift <= frames) return { accepted: false, shift };
  let cursor = n > 0 ? rom[n - 1]![1] : -1, prev = n > 0 ? rom[n - 1]![0] : 0;
  for (let k = n; k < rom.length; k += 1) {
    const next = (cursor + (dir === "RIGHT" ? 1 : 5)) % 6;
    const iv = rom[k]![0] - prev;
    if (cursor < 0 || rom[k]![1] !== next || (iv !== 5 && iv !== 6) || rom[k]![0] > frames) return { accepted: false, shift };
    cursor = next; prev = rom[k]![0];
  }
  return { accepted: true, shift };
}

/** The ROM's rolls: the trace's gRngValue per advance against the one before (the hold's first advance follows `rngAtHold`), the advances with other than one LCG step. */
export function romRolls(rom: any, limit = 64): [number, number][] | null {
  if (!Array.isArray(rom.trace) || typeof rom.rngAtHold !== "number") return null;
  const out: [number, number][] = [];
  let prev = rom.rngAtHold >>> 0;
  for (const t of rom.trace) {
    let v = prev, d = -1;
    for (let k = 0; k <= limit; k += 1) { if (v === (t[3] >>> 0)) { d = k; break; } v = (Math.imul(v, 0x41C64E6D) + 0x6073) >>> 0; }
    if (d !== 1) out.push([t[0], d]);
    prev = t[3] >>> 0;
  }
  return out;
}

/** The engine's rolls moved by the shift of the lag frames the two place differently: an interval's lag frame is the advance after its landing, and the interval's extra (or missing) frame, which the next change shows, moves the ball's frozen frame, and so each later roll, by as much. */
export function shiftRolls(rolls: [number, number][], engine: [number, number][], rom: [number, number][], advances = Infinity): [number, number][] {
  const n = Math.min(engine.length, rom.length);
  const delta: number[] = [];
  for (let k = 0; k < n; k += 1) delta.push((rom[k]![0] - (k > 0 ? rom[k - 1]![0] : 0)) - (engine[k]![0] - (k > 0 ? engine[k - 1]![0] : 0)));
  return rolls.map(([a, d]): [number, number] => {
    let landed = 0;
    while (landed < engine.length && engine[landed]![0] <= a - 1) landed += 1;
    let shift = 0;
    for (let k = 0; k <= landed && k < n; k += 1) shift += delta[k]!;
    return [a + shift, d];
  }).filter(([a]) => a <= advances);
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
    ...(option.rents > 0 ? { rents: row(option.rents, rom.rents ?? 0) } : {}),
  };
  if (frames !== null) {
    rows.cursorStart = row(frames.cursorStart, rom.cursorStart);
    rows.changes = row(frames.changes, rom.changes);
    rows.cursorEnd = row(frames.cursorEnd, Array.isArray(rom.cursors) ? rom.cursors[rom.cursors.length - 1] : null);
    rows.draws = row(frames.draws, rom.draws ?? null);
    if (option.rents > 0) rows.rolls = row(frames.rolls, romRolls(rom));
    if (option.early !== null) {
      rows.slotAToMenuInput = row(frames.slotAToMenuInput, diff(rom.menuInputFrame0, rom.aFrame));
      // the ROM's own readyAfterB (the choose task in state 1, no pic animation flag) comes before it takes a key (a press 6 advances after B is dead, ROM and engine), so it is reported beside the rows
      // (romReadyAfterB, engineReadyAfterB), not compared: whether the hold's first press (early + 1 advances after B) moves the cursor is the first entry of the `changes` row.
    }
  }
  const match = Object.values(rows).every((x) => x.match);
  let knownDifference: string | null = null;
  if (!match && frames !== null && !rows.changes.match && Array.isArray(rom.changes)) {
    const cls = holdLagClass(frames.changes, rom.changes, frames.phaseSlots, frames.lagSlots, option.frames, option.dir === "LEFT" ? "LEFT" : "RIGHT");
    // rolls the shift moves past the ROM's last advance are not in its draws
    const shifted = rows.rolls === undefined ? null : shiftRolls(frames.rolls, frames.changes, rom.changes, Array.isArray(rom.trace) ? rom.trace.length : Infinity);
    const rollsShifted = shifted === null || JSON.stringify(shifted) === JSON.stringify(rows.rolls.rom);
    const drawsOk = rows.draws.match || (shifted !== null && frames.draws !== null && frames.draws - (frames.rolls.length - shifted.length) === rom.draws);
    const others = rollsShifted && drawsOk && Object.entries(rows).every(([k, x]) => x.match || k === "changes" || k === "cursorEnd" || k === "rolls" || k === "draws");
    const endOk = rows.cursorEnd.match || rows.cursorEnd.rom === (rom.changes.length > 0 ? rom.changes[rom.changes.length - 1][1] : frames.cursorStart);
    if (cls.accepted && others && endOk) knownDifference = "rom-key-lag-frame-phase";
  }
  return { checked: true, applies: true, timed: frames !== null, ...rows, romReadyAfterB: rom.readyAfterB ?? null, engineReadyAfterB: frames?.readyAfterB ?? null, match, knownDifference, matchExceptKnown: match || knownDifference !== null };
}
