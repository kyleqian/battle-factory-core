// fla1: the swap screen's first picker input after the swap prompt's YES (docs/parity-mac/fade-input-audit.md). ROM key-poll (Battle Scene off): Swap_Task_HandleChooseMons
// reaches STATE_CHOOSE_MONS_HANDLE_INPUT at +63, so the first A taken is advance 64 (the YES is advance 0). The engine took it at 99 before.
import { describe, expect, it } from "vitest";
import { tick, type EngineState } from "../src/engine/core.ts";
import "../src/engine/monPicPixelsInstall.ts";
import { FACTORY_SWAP_ENTRY_READY_DELAY } from "../src/engine/factorySwapPresentation.ts";
import { FactorySession } from "../src/factorySession.ts";
import type { GbaButton } from "../src/input.ts";
import { ActionLog, RandomPlayer, Rng } from "../tools/soak/randomRoundSoakDriver.ts";

const NONE: ReadonlySet<GbaButton> = new Set();
const mix = (v: number) => {
  let x = Math.imul(v ^ (v >>> 16), 0x45d9f3b) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
  return (x ^ (x >>> 16)) >>> 0;
};
const press = (st: EngineState, b?: GbaButton) => tick(st, b ? new Set([b]) : NONE);
const sig = (st: EngineState) => JSON.stringify([st.factorySwap?.controller.phase, st.factorySwap?.controller.playerOptionCursor]);

function swapEntry(scene: "on" | "off"): EngineState {
  const seed = 28;
  const session = new FactorySession({ battleScene: scene, gameplaySeed: mix(seed * 2 + 1), presentationSeed: mix(seed * 2 + 2), start: "draft", challengeRequest: "hold" });
  const player = new RandomPlayer(new Rng(seed), new ActionLog(false), "winning-swap");
  let prevHad = false;
  for (let f = 0; f < 60_000; f += 1) {
    const st = session.state;
    if (st.factorySwap && !prevHad) return st;
    prevHad = Boolean(st.factorySwap);
    session.tick(st.factorySwap ? NONE : player.decide(st));
  }
  throw new Error("no swap screen");
}

/** The first advance t >= 1 at which A is taken, counted from the entry state (the state right after the YES). */
function firstA(entry: EngineState): number {
  let cur = entry;
  for (let t = 1; t <= 300; t += 1) {
    if (sig(press(cur, "A")) !== sig(press(cur))) return t;
    cur = press(cur);
  }
  throw new Error("A never taken");
}

describe("fla1 the swap screen's entry input gate", () => {
  it("takes the first picker A 64 frames after the swap prompt's YES, as the ROM (was 99)", () => {
    expect(FACTORY_SWAP_ENTRY_READY_DELAY).toBe(64);
    for (const scene of ["off", "on"] as const) expect(firstA(swapEntry(scene))).toBe(64);
  });
});
