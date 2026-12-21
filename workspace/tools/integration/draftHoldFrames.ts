// rpa1: the engine's own rental-screen hold, measured on the site's engine (the anchor draft of createInitialState, as draftSummaryFrames.ts plays it), for what the round replay's ROM drive
// measures from RAM state (romRoundDriver.py DraftHoldScript). Same frame convention as draftSummaryFrames.ts: the n-th advance carries the key; "advances" count from the press.
import "../../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick, type EngineState } from "../../src/engine/core.ts";
import { advanceRngValue } from "../../src/engine/rng.ts";
import { CURSOR_MOVE_LAG_MIN_WIDTH, CURSOR_MOVE_PHASE_MAX_WIDTH, CURSOR_MOVE_PHASE_MIN_WIDTH, cursorMoveWidth } from "../../src/engine/factoryDraftScreen.ts";
import type { GbaButton } from "../../src/input.ts";
import type { DraftHoldOption, EngineDraftHold } from "./draftHoldReplay.ts";
import frontierMons from "../../src/data/gen/battle-frontier-mons.json" with { type: "json" };
import speciesHeaders from "../../src/data/gen/draft-pool-header.json" with { type: "json" };

const NONE: ReadonlySet<GbaButton> = new Set();
const press = (st: EngineState, b?: GbaButton) => tick(st, b ? new Set([b]) : NONE);
const TAIL = 40; // romRoundDriver.py DraftHoldScript.TAIL

/** The first t >= 1 at which `probe`, pressed on the state after t advances (`st` is after 1), changes the draft screen. */
function firstTaken(st: EngineState, probe: GbaButton, max = 600): number {
  const sig = (s: EngineState) => JSON.stringify([s.draftScreen.mode, s.draftScreen.menuCursorPos, s.draftScreen.cursorPos, s.summaryScreen.isOpen]);
  let cur = st;
  for (let t = 1; t <= max; t += 1) {
    if (sig(press(cur, probe)) !== sig(press(cur))) return t;
    cur = press(cur);
  }
  throw new Error(`the engine's draft screen never took ${probe} within ${max} frames`);
}
function lcgDraws(a: number, b: number, limit = 20000): number | null {
  let v = a >>> 0;
  for (let i = 0; i <= limit; i += 1) {
    if (v === b >>> 0) return i;
    v = advanceRngValue(v);
  }
  return null;
}

/** The six rental slots (species name and category as the screen prints them) of the ROM's draft, from its rental set ids. */
export function slotsOfSetIds(ids: readonly number[]) {
  const mons = (frontierMons as unknown as { entries: { species: string }[] }).entries;
  const headers = new Map((speciesHeaders as unknown as { speciesHeaders: { species: string; name: string; category: string }[] }).speciesHeaders.map((h) => [h.species, h]));
  return ids.slice(0, 6).map((id) => {
    const h = headers.get(mons[id]!.species);
    if (h === undefined) throw new Error(`no species header for set ${id}`);
    return Object.freeze({ species: h.name, category: h.category });
  });
}

const sigOf = (s: EngineState) => JSON.stringify([s.draftScreen.mode, s.draftScreen.menuCursorPos, s.draftScreen.cursorPos, s.summaryScreen.isOpen, s.draftScreen.selectedIds]);
const accepts = (st: EngineState, b: GbaButton) => sigOf(press(st, b)) !== sigOf(press(st));
/** One exact press when the draft takes it, then 7 idle advances (the ROM script's >= 8 advances between presses). */
function pressWhenTaken(st: EngineState, b: GbaButton): EngineState {
  let cur = st;
  for (let t = 0; t < 600 && !accepts(cur, b); t += 1) cur = press(cur);
  if (!accepts(cur, b)) throw new Error(`the engine's draft screen never took ${b}`);
  cur = press(cur, b);
  for (let k = 0; k < 7; k += 1) cur = press(cur);
  return cur;
}
/** rpa1b: `rents` rentals before the hold, as romRoundDriver.py DraftHoldScript._rent_step plays them: A, DOWN, A on RENT for slot 0 (RIGHT first for the second rental). */
function rentFirst(st: EngineState, rents: number): EngineState {
  let cur = st;
  for (let k = 0; k < rents; k += 1) {
    if (k > 0) cur = pressWhenTaken(cur, "RIGHT");
    cur = pressWhenTaken(cur, "A");
    if (cur.draftScreen.menuCursorPos !== 1) cur = pressWhenTaken(cur, "DOWN");
    cur = pressWhenTaken(cur, "A");
  }
  return cur;
}

/** `rentalSetIds`: the ROM's six rental set ids; the engine's anchor draft takes their species and categories (a cursor move's cost depends on them), its other rental data stay the anchor's. */
export function measureEngineDraftHold(option: Pick<DraftHoldOption, "dir" | "frames" | "early"> & { rents?: number }, rentalSetIds?: readonly number[], rngAtHold?: number, romBalls?: readonly (readonly number[])[]): EngineDraftHold {
  let cur = createInitialState({ buttonMode: "lEqualsA" });
  // bal1: the ROM views are round >= 2 drafts
  cur = { ...cur, draftScreen: { ...cur.draftScreen, chainedDraft: true } };
  if (rentalSetIds !== undefined && rentalSetIds.length >= 6) cur = { ...cur, draftScreen: { ...cur.draftScreen, slots: slotsOfSetIds(rentalSetIds) } };
  // the first advance count at which the draft takes a cursor key (the ROM's first frame with the choose task in its input state)
  for (let n = 0; n < 600 && press(cur, "RIGHT").draftScreen.cursorPos === cur.draftScreen.cursorPos; n += 1) cur = press(cur);
  let slotAToMenuInput: number | null = null, readyAfterB: number | null = null;
  if ((option.rents ?? 0) > 0) {
    cur = rentFirst(cur, option.rents!);
    for (let n = 0; n < 600 && !accepts(cur, "RIGHT"); n += 1) cur = press(cur);
  }
  if (option.early !== null) {
    const a = press(cur, "A");
    slotAToMenuInput = firstTaken(a, "DOWN");
    let menu = a;
    for (let t = 1; t < slotAToMenuInput; t += 1) menu = press(menu);
    if (menu.draftScreen.mode !== "menu") throw new Error("the engine's draft menu did not open for the hold view");
    const b = press(menu, "B");
    readyAfterB = firstTaken(b, "RIGHT");
    cur = b;
    for (let k = 0; k < option.early; k += 1) cur = press(cur);
  }
  // the ROM's stream at the hold's start: a rented ball's first roll (two ticks after its rental) and the rolls of the hold succeed or fail by gRngValue, and the engine's anchor stream is another one:
  // each rented ball's rest (SpriteCB_Pokeball's data[0] = 32 after a successful roll, held while its first cycle runs) is the ROM's, and so is the stream
  if (rngAtHold !== undefined) cur = { ...cur, rngValue: rngAtHold >>> 0 };
  if (romBalls !== undefined) {
    const ballAnims = cur.draftScreen.ballAnims.slice();
    for (const [slot, data0] of romBalls) if (ballAnims[slot!] && ballAnims[slot!]!.phase === "moving") ballAnims[slot!] = { ...ballAnims[slot!]!, pendingRest: data0! > 0 ? 32 : 0 };
    cur = { ...cur, draftScreen: { ...cur.draftScreen, ballAnims } };
  }
  const cursorStart = cur.draftScreen.cursorPos, rng0 = cur.rngValue;
  const changes: [number, number][] = [];
  let last = cursorStart;
  const rolls: [number, number][] = [];
  let prevRng = rng0;
  for (let i = 1; i <= option.frames + TAIL; i += 1) {
    cur = press(cur, i - 1 < option.frames ? option.dir : undefined);
    const d = lcgDraws(prevRng, cur.rngValue);
    if (d !== 1) rolls.push([i, d as number]);
    prevRng = cur.rngValue;
    if (cur.draftScreen.cursorPos !== last) { last = cur.draftScreen.cursorPos; changes.push([i, last]); }
  }
  const widths = cur.draftScreen.slots.map((sl) => cursorMoveWidth(sl.species, sl.category));
  const phaseSlots = widths.flatMap((w, i) => (w >= CURSOR_MOVE_PHASE_MIN_WIDTH && w <= CURSOR_MOVE_PHASE_MAX_WIDTH ? [i] : []));
  const lagSlots = widths.flatMap((w, i) => (w >= CURSOR_MOVE_LAG_MIN_WIDTH ? [i] : []));
  return { cursorStart, changes, cursorEnd: cur.draftScreen.cursorPos, draws: lcgDraws(rng0, cur.rngValue), slotAToMenuInput, readyAfterB, phaseSlots, lagSlots, rolls };
}

if (process.argv[1]?.endsWith("draftHoldFrames.ts")) console.log(JSON.stringify(measureEngineDraftHold({ dir: (process.argv[2] ?? "RIGHT") as any, frames: Number(process.argv[3] ?? 100), early: process.argv[4] === undefined || process.argv[4] === "" ? null : Number(process.argv[4]), rents: Number(process.argv[5] ?? 0) })));
