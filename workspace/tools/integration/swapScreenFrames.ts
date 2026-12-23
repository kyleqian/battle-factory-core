// rwr2: the engine's own swap-screen timings, measured on the site's engine (a FactorySession played to its first swap screen, as tests/srt1SwapSummaryReturnInput.test.ts
// does), for the pieces the round replay's ROM drive measures from RAM state: the SUMMARY of an own Pokemon and a refused pick. Frames count from the press (advance 0) to the
// first advance that takes a press ("taken": the engine state differs from the no-press one). Independent of the round's Pokemon, so one measurement serves a whole compare.
import "../../src/engine/monPicPixelsInstall.ts";
import { render, tick, type EngineState } from "../../src/engine/core.ts";
import { healFactoryKernelParty } from "../../src/engine/battleScenario.ts";
import { FactorySession } from "../../src/factorySession.ts";
import type { GbaButton } from "../../src/input.ts";
import { ActionLog, RandomPlayer, Rng } from "../soak/randomRoundSoakDriver.ts";
import type { EngineScreenFrames } from "./swapScreenReplay.ts";
import type { RomSummaryKey } from "./draftSummaryReplay.ts";
import { playKey, takesInput } from "./draftSummaryFrames.ts";

const NONE: ReadonlySet<GbaButton> = new Set();
const mix = (v: number) => {
  let x = Math.imul(v ^ (v >>> 16), 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
};
const press = (st: EngineState, b?: GbaButton) => tick(st, b ? new Set([b]) : NONE);
const ctl = (st: EngineState) => st.factorySwap!.controller;
const ready = (st: EngineState) => st.factorySwap?.controller.inputReady === true;
const sig = (st: EngineState) => {
  const c = st.factorySwap?.controller;
  return JSON.stringify([c?.phase, c?.playerOptionCursor, c?.cursor, c?.yesNoCursor, st.summaryScreen.isOpen, st.summaryScreen.transition?.direction ?? null]);
};

/** The first advance t >= 1 at which `probe` is taken from `st` (the state after the press at advance 0); the probe is one frame, nothing else pressed. */
function firstTaken(st: EngineState, probe: GbaButton, max = 600): number {
  let cur = st;
  for (let t = 1; t <= max; t += 1) {
    if (sig(press(cur, probe)) !== sig(press(cur))) return t;
    cur = press(cur);
  }
  throw new Error(`the engine's swap screen never took ${probe} within ${max} frames`);
}
/** The state after `n` advances with `b` pressed on the first. */
function after(st: EngineState, b: GbaButton, n: number): EngineState {
  let cur = press(st, b);
  for (let t = 1; t < n; t += 1) cur = press(cur);
  return cur;
}
function waitFor(st: EngineState, ok: (s: EngineState) => boolean, what: string, max = 600): EngineState {
  let cur = st;
  for (let i = 0; i < max; i += 1) {
    if (ok(cur)) return cur;
    cur = press(cur);
  }
  throw new Error(`the engine's swap screen did not reach ${what}`);
}

/** Plays seed 28 (the srt1 seed) to its first swap screen's own list at input. */
function firstSwapScreen(seed = 28): EngineState {
  const session = new FactorySession({ battleScene: "on", gameplaySeed: mix(seed * 2 + 1), presentationSeed: mix(seed * 2 + 2), start: "draft", challengeRequest: "hold", buttonMode: "lEqualsA" });
  const player = new RandomPlayer(new Rng(seed), new ActionLog(false), "winning-swap");
  for (let f = 0; f < 60_000; f += 1) {
    const st = session.state;
    if (st.factorySwap && ready(st) && ctl(st).phase === "playerPicker") return st;
    session.tick(st.factorySwap ? NONE : player.decide(st));
  }
  throw new Error(`seed ${seed} did not reach a swap screen`);
}

/** rpa20 (REPLAY_SUMMARY_KEYS): `keys` = the ROM's presses on the open swap summary at their advances from the A on SUMMARY, `holdFrames` = the ROM's frames from that A to its B, `slot` = the own Pokemon the
 * view opens on, `rentalRecords` = the round's own rental records (the move descriptions the select's read loss follows are theirs, not seed 28's). */
export type SwapSummaryKeysOption = { keys: readonly RomSummaryKey[]; holdFrames: number; slot: number; rentalRecords?: unknown };

/** The first swap screen's own list with the round's slot and rentals seated (without them: seed 28's own, slot 0). */
function seatedPicker(withKeys?: { slot: number; rentalRecords?: unknown }): EngineState {
  let picker = firstSwapScreen();
  if (withKeys !== undefined) {
    const c = ctl(picker);
    const o = picker.factoryRoundBattleOrchestrator;
    picker = {
      ...picker,
      factorySwap: { ...picker.factorySwap!, controller: { ...c, cursor: withKeys.slot as 0 | 1 | 2 } },
      ...(withKeys.rentalRecords !== undefined && o !== null && o !== undefined ? { factoryRoundBattleOrchestrator: { ...o, round: { ...o.round, rules: { ...o.round.rules, playerRentalRecords: withKeys.rentalRecords as never, playerKernelParty: healFactoryKernelParty(withKeys.rentalRecords as never) } } } } : {}),
    };
  } else if (ctl(picker).cursor !== 0) throw new Error("the swap screen's own list does not start on slot 0");
  return picker;
}

/** rpa23: the round's own rentals after `keys` (`K` or `K+N`: N idle advances after the first input-ready one) pressed on the open swap SUMMARY of `slot`, each when the engine takes input. The
 * engine's side of the round compare: a move switch in the summary changes the party the next battle is built from (moveOrder in the records, moves / PP in the kernel party). */
export function pumpEngineSwapSummary(keys: readonly string[], slot: number, rentalRecords: unknown): { records: unknown; kernelParty: unknown; slotBack: number; replacedSlot: number } {
  const picker = seatedPicker({ slot, rentalRecords });
  const options = waitFor(press(picker, "A"), (s) => ready(s) && ctl(s).phase === "playerOptions" && ctl(s).playerOptionCursor === 0, "the option popup");
  let cur = press(options, "A");
  if (ctl(cur).phase !== "summaryFade") throw new Error(`A on SUMMARY gave phase ${ctl(cur).phase}`);
  let n = 1;
  for (const raw of keys) {
    const [key, delay] = raw.split("+");
    let waited = 0;
    while (!takesInput(cur) && waited < 600) { cur = press(cur); n += 1; waited += 1; }
    for (let d = 0; d < Number(delay ?? 0); d += 1) { cur = press(cur); n += 1; }
    const played = playKey(cur, { key: key!, at: n });
    cur = played.next;
    n += played.row.advances ?? 0;
  }
  const rules = cur.factoryRoundBattleOrchestrator!.round.rules;
  // rpa27: leave the summary (B until the option popup takes input), then SWAP: the slot the swap replaces is the swap screen's own playerMonId (cursorPos after the summary,
  // battle_factory_screen.c:3353 / :3992), which follows the last viewed mon, not the policy's slot.
  let menu = cur;
  for (let i = 0; i < 1500 && !(ready(menu) && ctl(menu).phase === "playerOptions"); i += 1) menu = press(menu, menu.summaryScreen.isOpen && menu.summaryScreen.transition == null && takesInput(menu, "A") ? "B" : undefined);
  if (!(ready(menu) && ctl(menu).phase === "playerOptions")) throw new Error(`the engine's swap SUMMARY did not return to the option popup ${sig(menu)} ready=${ready(menu)} takes=${takesInput(menu, "A")}`);
  const slotBack = ctl(menu).cursor;
  const swapRow = waitFor(press(menu, "DOWN"), (s) => ready(s) && ctl(s).phase === "playerOptions" && ctl(s).playerOptionCursor === 1, "SWAP in the popup");
  const enemy = waitFor(press(swapRow, "A"), (s) => ready(s) && ctl(s).phase === "enemyPicker", "the beaten trainer's list");
  return { records: rules.playerRentalRecords, kernelParty: rules.playerKernelParty, slotBack, replacedSlot: ctl(enemy).playerMonId! };
}

/** rpa23b: the engine's swap SUMMARY rendered after every advance 1..`frames` (advance 0 = the A on SUMMARY) with the ROM's presses (`at` = pressFrame - aFrame) sent at their own advances; `onFrame(t, rgba)`. */
export function renderEngineSwapSummary(keys: readonly { key: string; at: number }[], frames: number, slot: number, rentalRecords: unknown, onFrame: (t: number, fb: Uint8Array) => void): void {
  const picker = seatedPicker({ slot, rentalRecords });
  const options = waitFor(press(picker, "A"), (s) => ready(s) && ctl(s).phase === "playerOptions" && ctl(s).playerOptionCursor === 0, "the option popup");
  let cur = press(options, "A");
  onFrame(0, render(cur));
  for (let t = 1; t <= frames; t += 1) {
    const k = keys.find((x) => x.at === t);
    cur = press(cur, k ? (k.key as GbaButton) : undefined);
    onFrame(t, render(cur));
  }
}

export function measureEngineSwapScreen(withKeys?: SwapSummaryKeysOption): EngineScreenFrames {
  const picker = seatedPicker(withKeys);
  // own slot 0, A -> the option popup, at input with the cursor on SUMMARY
  const options = waitFor(press(picker, "A"), (s) => ready(s) && ctl(s).phase === "playerOptions" && ctl(s).playerOptionCursor === 0, "the option popup");
  // SUMMARY: A at advance 0 -> the summary screen takes its first press; that B; the popup takes its first press
  const summaryA = press(options, "A");
  if (ctl(summaryA).phase !== "summaryFade") throw new Error(`A on SUMMARY gave phase ${ctl(summaryA).phase}`);
  const summaryAToInput = firstTaken(summaryA, "B");
  let summaryBToMenuInput = firstTaken(press(after(options, "A", summaryAToInput), "B") /* B at t = summaryAToInput */, "DOWN");
  let keyed: Pick<EngineScreenFrames, "keys" | "slotBack" | "heldLate" | "menuCursorBack"> = {};
  if (withKeys !== undefined) {
    // the same walk as measureEngineDraftSummary's: the A, then each key at the ROM's advance, then the B at the ROM's hold (later when the engine's keys ran past it)
    let cur = summaryA;
    let n = 1;
    const rows = [];
    for (const k of withKeys.keys) {
      while (n < k.at) { cur = press(cur); n += 1; }
      const played = playKey(cur, k);
      rows.push({ ...played.row, late: n - k.at });
      cur = played.next;
      n += played.row.lagAdvances ?? played.row.advances ?? 0;
    }
    while (n < withKeys.holdFrames) { cur = press(cur); n += 1; }
    summaryBToMenuInput = firstTaken(press(cur, "B"), "DOWN");
    const back = after(cur, "B", summaryBToMenuInput);
    keyed = { keys: rows, slotBack: ctl(back).cursor, heldLate: n - withKeys.holdFrames, menuCursorBack: ctl(back).playerOptionCursor };
  }
  // SWAP: DOWN, A -> the beaten trainer's list at input; its first Pokemon is made a species a kept own Pokemon holds
  const swapRow = waitFor(press(options, "DOWN"), (s) => ready(s) && ctl(s).phase === "playerOptions" && ctl(s).playerOptionCursor === 1, "SWAP in the popup");
  const enemy = waitFor(press(swapRow, "A"), (s) => ready(s) && ctl(s).phase === "enemyPicker", "the beaten trainer's list");
  const c = ctl(enemy);
  const kept = c.playerParty.find((_, i) => i !== c.playerMonId)!;
  const enemyParty = c.enemyParty.map((m, i) => (i === c.cursor ? { ...m, species: kept.species } : m)) as unknown as typeof c.enemyParty;
  const patched: EngineState = { ...enemy, factorySwap: { ...enemy.factorySwap!, controller: { ...c, enemyParty } } };
  const refusedA = press(patched, "A");
  if (ctl(refusedA).phase !== "duplicateSpecies") throw new Error(`A on a same-species pick gave phase ${ctl(refusedA).phase}`);
  const refuseAToInput = firstTaken(refusedA, "A");
  const dismissed = press(after(patched, "A", refuseAToInput), "A");
  const refuseDismissToPicker = firstTaken(dismissed, "RIGHT");
  return { summaryAToInput, summaryBToMenuInput, refuseAToInput, refuseDismissToPicker, ...keyed };
}

if (process.argv[1]?.endsWith("swapScreenFrames.ts")) console.log(JSON.stringify(measureEngineSwapScreen()));
