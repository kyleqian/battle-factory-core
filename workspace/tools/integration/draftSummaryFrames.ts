// rwr3: the engine's own rental-screen SUMMARY timings and RNG draws, measured on the site's engine (the anchor draft of createInitialState, as tests/nmc1DraftNameColourAfterSummary.test.ts
// plays it), for the pieces the round replay's ROM drive measures from RAM state (romRoundDriver.py DraftSummaryScript). Frames count from the press (advance 0) to the first advance that
// takes a press ("taken": the engine state differs from the no-press one), as swapScreenFrames.ts does for the swap screen. The anchor draft has no rented ball, so this is the
// `rents` = 0 view: the draws are the per-frame VBlank Random() alone.
import "../../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick, type EngineState } from "../../src/engine/core.ts";
import { advanceRngValue } from "../../src/engine/rng.ts";
import type { GbaButton } from "../../src/input.ts";
import type { EngineDraftSummaryFrames, EngineSummaryKey, RomSummaryKey } from "./draftSummaryReplay.ts";
import { SUMMARY_PAGE_INDEX, monChangeSlipAllowed } from "./draftSummaryReplay.ts";

const NONE: ReadonlySet<GbaButton> = new Set();
const press = (st: EngineState, b?: GbaButton) => tick(st, b ? new Set([b]) : NONE);
const sig = (st: EngineState) => JSON.stringify([st.factorySwap?.controller.phase ?? null, st.draftScreen.mode, st.draftScreen.menuCursorPos, st.draftScreen.cursorPos, st.summaryScreen.isOpen, st.summaryScreen.transition?.direction ?? null, ...(st.summaryScreen.moveSelect === null ? [] : [st.summaryScreen.moveSelect.phase, st.summaryScreen.moveSelect.positionSwitch !== undefined])]);

/** The first advance t >= 1 at which `probe` is taken from `st` (the state after the press at advance 0). */
function firstTaken(st: EngineState, probe: GbaButton, max = 600): number {
  let cur = st;
  for (let t = 1; t <= max; t += 1) {
    if (sig(press(cur, probe)) !== sig(press(cur))) return t;
    cur = press(cur);
  }
  throw new Error(`the engine's draft screen never took ${probe} within ${max} frames`);
}
/** The state after `n` advances with `b` pressed on the first (n = 0: `st`). */
function after(st: EngineState, b: GbaButton, n: number): EngineState {
  if (n === 0) return st;
  let cur = press(st, b);
  for (let t = 1; t < n; t += 1) cur = press(cur);
  return cur;
}
/** LCG steps from `a` to `b`, or null past `limit`. */
function lcgDraws(a: number, b: number, limit = 20000): number | null {
  let v = a >>> 0;
  for (let i = 0; i <= limit; i += 1) {
    if (v === b >>> 0) return i;
    v = advanceRngValue(v);
  }
  return null;
}

const KEY_BUTTON: Record<string, GbaButton> = { LEFT: "LEFT", RIGHT: "RIGHT", UP: "UP", DOWN: "DOWN", A: "A", B: "B", SELECT: "SELECT", START: "START" };
/** Task_HandleInput would take a key now: a B (the close) is accepted from every settled page, and refused while a page slides, a mon changes or the fade-in runs.
 * rpa19: after a B key the probe is an A (a Moves page's select open, taken at once after the select's close): a B probe repeats the held B, which is no new press (JOY_NEW), so it read the close's input one advance late (engine 2, ROM 1: a tool artefact). */
export const takesInput = (st: EngineState, heldKey?: string) => sig(press(st, heldKey === "B" ? "A" : "B")) !== sig(press(st));

/** rpa23: the three party mons' moves (gPlayerParty order) as the next battle would build them; null without a round. */
const partyMoves = (st: EngineState): number[][] | null => st.factoryRoundBattleOrchestrator?.round.rules.playerKernelParty?.map((m) => [...m.moves]) ?? null;

/** rpa6: the engine's side of one page / mon press. The press goes in at the ROM's advance `at` (counted from the A on SUMMARY); the advances to the next input count from it, as the ROM's driver counts them. */
export function playKey(cur: EngineState, key: RomSummaryKey): { next: EngineState; row: EngineSummaryKey } {
  const before = cur;
  const afterPress = press(cur, KEY_BUTTON[key.key]);
  // rpa21: a key that closes the move select (B, A on CANCEL) changed the input task: accepted, as the ROM's modeAtPress != modeAfter reads it (the engine's closing select takes the probe B, so `takesInput` alone said refused for the A)
  // rpa23: the ROM's three input tasks (Task_HandleInput / _MoveSelect / _MovePositionSwitch): a key that changed which one runs is accepted
  const inputTask = (st: EngineState) => { const m = st.summaryScreen.moveSelect; return m === null || m.phase === "closing" ? "summary" : m.positionSwitch !== undefined ? "swit" : "msel"; };
  // rpa24: a key that moved the select's cursor (or the switch's second cursor) took effect, even when its details redraw costs no ReadKeys pass (the step onto CANCEL): the ROM pump reads that by the cursor change
  const selectCursor = (st: EngineState) => { const m = st.summaryScreen.moveSelect; return m === null || m.phase === "closing" ? null : [m.selectedMoveIndex, m.positionSwitch?.secondMoveIndex ?? null]; };
  const cursorMoved = selectCursor(before) !== null && JSON.stringify(selectCursor(before)) !== JSON.stringify(selectCursor(afterPress));
  const accepted = !takesInput(afterPress) || inputTask(before) !== inputTask(afterPress) || cursorMoved;
  const run = (shift: number) => {
    let st = afterPress;
    let seen = st.summaryScreen.monTransition !== null;
    for (let t = 1; t <= 200; t += 1) {
      if (takesInput(st, key.key)) return { st, advances: t, monChange: seen };
      const prev = st.summaryScreen.monTransition !== null;
      st = press(st);
      if (prev && st.summaryScreen.monTransition === null && shift !== 0) {
        const s = st.summaryScreen;
        st = { ...st, summaryScreen: { ...s, inputLockTicks: Math.max(0, s.inputLockTicks + shift) } };
      }
      seen = seen || st.summaryScreen.monTransition !== null;
    }
    return { st, advances: null as number | null, monChange: seen };
  };
  let r = run(0);
  const natural = r.advances;
  let lag = 0;
  // rpa6b: a mon change the ROM took at 22 / 24 (the CPU-time lag frame, docs/parity-mac/round-replay.md "rpa6b") is replayed with the input lock shifted by that, so the presses after it land on the ROM's advances.
  const page = SUMMARY_PAGE_INDEX[r.st.summaryScreen.page] ?? -1;
  if (r.monChange && natural !== null && key.romAdvances !== undefined && key.romAdvances !== natural && monChangeSlipAllowed(page, key.romAdvances) && Math.abs(key.romAdvances - natural) <= 1) {
    const shifted = run(key.romAdvances - natural);
    if (shifted.advances === key.romAdvances) { r = shifted; lag = key.romAdvances - natural; }
  }
  const st = r.st;
  return { next: st, row: { key: key.key, at: key.at, readyAtPress: takesInput(before) || (before.summaryScreen.moveSelect?.phase === "closing" && takesInput(before, "B")), accepted, advances: natural, page: SUMMARY_PAGE_INDEX[st.summaryScreen.page] ?? -1, mon: st.summaryScreen.selectedSlot, move: st.summaryScreen.moveSelect === null || st.summaryScreen.moveSelect.phase === "closing" ? null : st.summaryScreen.moveSelect.selectedMoveIndex, ...(st.summaryScreen.moveSelect?.positionSwitch === undefined ? {} : { move2: st.summaryScreen.moveSelect.positionSwitch.secondMoveIndex }), party: partyMoves(st), draws: lcgDraws(before.rngValue, st.rngValue), ...(lag !== 0 && r.advances !== null ? { lag, lagAdvances: r.advances } : {}) } };
}

/** `holdFrames`: the ROM drive's frames from its A on SUMMARY to its B (the summary screen stays open that long); the engine's B comes at the same advance (later, `heldLate`, when its presses ran past it).
 * `romKeys` (rpa6): the page / mon presses the ROM sent, each at its advance counted from the A (`at`); the engine sends the same keys at the same advances. */
export function measureEngineDraftSummary(holdFrames: number, romKeys: readonly RomSummaryKey[] = [], slot = 0): EngineDraftSummaryFrames {
  const idle = after(createInitialState({ buttonMode: "lEqualsA" }), "UP", 0);
  let draft = romKeys.length > 0 && slot !== 0 ? { ...idle, draftScreen: { ...idle.draftScreen, cursorPos: slot } } : idle;
  for (let i = 0; i < 10; i += 1) draft = press(draft);
  const slotAToMenuInput = firstTaken(press(draft, "A"), "DOWN");
  const menu = after(draft, "A", slotAToMenuInput);
  if (menu.draftScreen.mode !== "menu" || menu.draftScreen.menuCursorPos !== 0) throw new Error("the engine's draft menu does not start on SUMMARY");
  const summaryA = press(menu, "A");
  const summaryAToInput = firstTaken(summaryA, "B");
  if (holdFrames < summaryAToInput) throw new Error(`the ROM held the summary ${holdFrames} frames, before the engine's input at ${summaryAToInput}`);
  let beforeB = after(menu, "A", holdFrames);
  const keyRows: EngineSummaryKey[] = [];
  let heldLate = 0;
  if (romKeys.length > 0) {
    // advances 0..hold-1 carry the A, then each key at its own advance; the settled state before the B is what the plain view's `after` gives
    let cur = press(menu, "A");
    let n = 1;
    for (const k of romKeys) {
      while (n < k.at) { cur = press(cur); n += 1; }
      const played = playKey(cur, k);
      keyRows.push({ ...played.row, late: n - k.at });
      cur = played.next;
      n += played.row.lagAdvances ?? played.row.advances ?? 0;
    }
    while (n < holdFrames) { cur = press(cur); n += 1; }
    beforeB = cur;
    heldLate = n - holdFrames;
  }
  const summaryBToMenuInput = firstTaken(press(beforeB, "B"), "DOWN");
  const back = after(beforeB, "B", summaryBToMenuInput);
  const total = holdFrames + heldLate + summaryBToMenuInput;
  const draws = lcgDraws(menu.rngValue, back.rngValue);
  return { slotAToMenuInput, summaryAToInput, summaryBToMenuInput, hold: holdFrames, advances: total, draws, menuCursorBack: back.draftScreen.menuCursorPos, summaryClosed: !back.summaryScreen.isOpen, mode: back.draftScreen.mode,
    ...(romKeys.length > 0 ? { keys: keyRows, slotBack: back.draftScreen.cursorPos, heldLate } : {}) };
}

if (process.argv[1]?.endsWith("draftSummaryFrames.ts")) {
  // by hand: draftSummaryFrames.ts [HOLD [KEY@AT,...]] (rpa6), e.g. 200 RIGHT@70,LEFT@90
  const keys = (process.argv[3] ?? "").split(",").filter((x) => x !== "").map((x) => ({ key: x.split("@")[0]!, at: Number(x.split("@")[1]) }));
  console.log(JSON.stringify(measureEngineDraftSummary(Number(process.argv[2] ?? 150), keys)));
}
