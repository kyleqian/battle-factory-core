// rwr2: the engine's own swap-screen timings, measured on the site's engine (a FactorySession played to its first swap screen, as tests/srt1SwapSummaryReturnInput.test.ts
// does), for the pieces the round replay's ROM drive measures from RAM state: the SUMMARY of an own Pokemon and a refused pick. Frames count from the press (advance 0) to the
// first advance that takes a press ("taken": the engine state differs from the no-press one). Independent of the round's Pokemon, so one measurement serves a whole compare.
import "../../src/engine/monPicPixelsInstall.ts";
import { tick, type EngineState } from "../../src/engine/core.ts";
import { FactorySession } from "../../src/factorySession.ts";
import type { GbaButton } from "../../src/input.ts";
import { ActionLog, RandomPlayer, Rng } from "../soak/randomRoundSoakDriver.ts";
import type { EngineScreenFrames } from "./swapScreenReplay.ts";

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

export function measureEngineSwapScreen(): EngineScreenFrames {
  const picker = firstSwapScreen();
  if (ctl(picker).cursor !== 0) throw new Error("the swap screen's own list does not start on slot 0");
  // own slot 0, A -> the option popup, at input with the cursor on SUMMARY
  const options = waitFor(press(picker, "A"), (s) => ready(s) && ctl(s).phase === "playerOptions" && ctl(s).playerOptionCursor === 0, "the option popup");
  // SUMMARY: A at advance 0 -> the summary screen takes its first press; that B; the popup takes its first press
  const summaryA = press(options, "A");
  if (ctl(summaryA).phase !== "summaryFade") throw new Error(`A on SUMMARY gave phase ${ctl(summaryA).phase}`);
  const summaryAToInput = firstTaken(summaryA, "B");
  const summaryBToMenuInput = firstTaken(press(after(options, "A", summaryAToInput), "B") /* B at t = summaryAToInput */, "DOWN");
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
  return { summaryAToInput, summaryBToMenuInput, refuseAToInput, refuseDismissToPicker };
}

if (process.argv[1]?.endsWith("swapScreenFrames.ts")) console.log(JSON.stringify(measureEngineSwapScreen()));
