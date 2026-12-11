// fla2: the swap screen's lists after the quit prompt's NO (docs/parity-mac/fade-input-audit.md, rows Q1 / Q2). ROM key-poll (tools/probe/romKeyPoll.py, Battle Scene off,
// 7 dwell variants, spread 0): the player's list takes its first press 39 frames after the NO (B, or DOWN then A) and the beaten trainer's list 50. The engine took 38 / 49.
import { describe, expect, it } from "vitest";
import { tick, type EngineState } from "../src/engine/core.ts";
import "../src/engine/monPicPixelsInstall.ts";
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
const ctl = (st: EngineState) => st.factorySwap!.controller;
const ready = (st: EngineState) => st.factorySwap?.controller.inputReady === true;
const waitFor = (st: EngineState, ok: (s: EngineState) => boolean): EngineState => {
  let cur = st;
  for (let i = 0; i < 900 && !ok(cur); i += 1) cur = press(cur);
  if (!ok(cur)) throw new Error("state not reached");
  return cur;
};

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

/** The first advance t >= 1 at which RIGHT moves the list's cursor, counted from `st` (the state after the press that started the return). */
function firstRight(st: EngineState): number {
  let cur = st;
  for (let t = 1; t <= 400; t += 1) {
    if (ctl(press(cur, "RIGHT")).cursor !== ctl(press(cur)).cursor) return t;
    cur = press(cur);
  }
  throw new Error("RIGHT never taken");
}

describe("fla2 the lists after the quit prompt's NO", () => {
  for (const scene of ["off", "on"] as const) {
    it(`Scene ${scene}: the player's list takes RIGHT 39 frames after B / DOWN+A on NO, the beaten trainer's list 50 (was 38 / 49)`, () => {
      const picker = waitFor(swapEntry(scene), (s) => ready(s) && ctl(s).phase === "playerPicker");
      const quitP = waitFor(press(picker, "B"), (s) => ready(s) && ctl(s).phase === "quitPrompt");
      expect(firstRight(press(quitP, "B"))).toBe(39);
      const noRow = waitFor(press(quitP, "DOWN"), (s) => ready(s) && ctl(s).yesNoCursor === 1);
      expect(firstRight(press(noRow, "A"))).toBe(39);
      const popup = waitFor(press(picker, "A"), (s) => ready(s) && ctl(s).phase === "playerOptions");
      const swapRow = waitFor(press(popup, "DOWN"), (s) => ready(s) && ctl(s).playerOptionCursor === 1);
      const enemy = waitFor(press(swapRow, "A"), (s) => ready(s) && ctl(s).phase === "enemyPicker");
      const quitE = waitFor(press(enemy, "B"), (s) => ready(s) && ctl(s).phase === "quitPrompt");
      expect(firstRight(press(quitE, "B"))).toBe(50);
    });
  }

  it("keeps the handoff's own tick: the list is back on screen one frame before it takes a press", () => {
    const picker = waitFor(swapEntry("off"), (s) => ready(s) && ctl(s).phase === "playerPicker");
    const quitP = waitFor(press(picker, "B"), (s) => ready(s) && ctl(s).phase === "quitPrompt");
    let cur = press(quitP, "B");
    for (let t = 1; t < 38; t += 1) cur = press(cur);
    expect(ctl(cur).phase).toBe("quitReturn");
    cur = press(cur);
    expect(ctl(cur).phase).toBe("playerPicker");
    expect(ctl(cur).inputReady).toBe(false);
    cur = press(cur);
    expect(ctl(cur).inputReady).toBe(true);
  });
});
