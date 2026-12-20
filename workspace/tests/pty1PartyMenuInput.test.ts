// pty1: the battle party menu's input gates against the ROM (docs/pty1-party-menu-input.md).
//  (b) B / CANCEL back to the action menu: the ROM takes the next key 78 frames after the B, the redraw is at 79 (pic6).
import { describe, expect, it } from "vitest";
import { createStartCarryState, runSeed } from "../tools/soak/randomRoundSoakDriver.ts";
import { tick, type EngineState } from "../src/engine/core.ts";
import { PARTY_SELECT_OPEN_INPUT_FRAMES } from "../src/engine/battlePartySelect.ts";
import type { GbaButton } from "../src/input.ts";

const NONE: ReadonlySet<GbaButton> = new Set();
const press = (state: EngineState, button: GbaButton): EngineState => tick(state, new Set([button]));
const idle = (state: EngineState, n: number): EngineState => {
  let s = state;
  for (let i = 0; i < n; i += 1) s = tick(s, NONE);
  return s;
};
const orch = (state: EngineState) => state.factoryRoundBattleOrchestrator!;

function actionMenuState(): EngineState {
  let captured: EngineState | null = null;
  runSeed(0, {
    policy: "winning", scene: "on", renderEvery: 1, maxFrames: 40_000,
    stateFactory: (seed) => createStartCarryState(0, seed * 7 + 1, "on"),
    drawCheck: { check: (state) => {
      const command = state.factoryRoundBattleOrchestrator?.battleCommandPresentation;
      if (captured === null && command?.lifecycle.phase === "action-menu"
        && state.factoryRoundBattleOrchestrator!.battlePartySelect === null && command.actionCursor === 0) {
        captured = state;
        throw new Error("captured");
      }
    } },
  });
  if (captured === null) throw new Error("no action menu reached");
  return captured;
}

/** POKEMON's menu opened from the action menu and idled until it reads input, then B at tick 0. */
function afterPartyB(): EngineState {
  let state = idle(actionMenuState(), 60);
  state = idle(press(state, "DOWN"), 1);
  state = idle(press(state, "A"), 1);
  for (let i = 0; i < 400 && orch(state).battlePartySelect!.openElapsed < PARTY_SELECT_OPEN_INPUT_FRAMES; i += 1) state = idle(state, 1);
  return press(state, "B");
}

describe("pty1 (b): the action menu takes a key on the tick that restores it after the party menu", () => {
  it("a key 77 ticks after the B is lost, the key at 78 moves the cursor (ROM 78, was 79)", () => {
    const early = press(idle(afterPartyB(), 76), "UP");
    expect(orch(early).battlePartySelect).not.toBeNull();
    expect(orch(idle(early, 1)).battleCommandPresentation!.actionCursor).toBe(2);
    const restored = idle(afterPartyB(), 77);
    expect(orch(restored).battlePartySelect).not.toBeNull();
    const keyed = press(restored, "UP");
    expect(orch(keyed).battlePartySelect).toBeNull();
    expect(orch(keyed).battleCommandPresentation!.lifecycle.phase).toBe("action-menu");
    expect(orch(keyed).battleCommandPresentation!.actionCursor).toBe(0);
    const unkeyed = tick(restored, NONE);
    expect(orch(unkeyed).battleCommandPresentation!.actionCursor).toBe(2);
  }, 120_000);

  it("the restoring tick keeps its drawn clock: a keyed tick does not advance the bounce or phase elapsed", () => {
    const restored = idle(afterPartyB(), 77);
    const keyed = orch(press(restored, "UP")).battleCommandPresentation!;
    const unkeyed = orch(tick(restored, NONE)).battleCommandPresentation!;
    expect(keyed.lifecycle.phaseElapsed).toBe(unkeyed.lifecycle.phaseElapsed);
    expect(keyed.idleBounceElapsed).toBe(unkeyed.idleBounceElapsed);
  }, 120_000);
});
