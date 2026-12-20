// pty1: the battle party menu's input gates against the ROM (docs/pty1-party-menu-input.md).
//  (a) the first press after the menu opens is in battlePartySelect.test.ts.
//  (b) B / CANCEL back to the action menu: the ROM takes the next key 78 frames after the B, the redraw is at 79 (pic6).
//  (c) B on SUMMARY: the party menu's rebuild keeps the screen black b+18..b+49 and reads its first key at b+69
//      (ROM lab tools/compare/traces/pty1-party-summary-exit-on.json; engine was b+54 with a black hold of 20).
import { describe, expect, it } from "vitest";
import { createStartCarryState, runSeed } from "../tools/soak/randomRoundSoakDriver.ts";
import { render, tick, type EngineState } from "../src/engine/core.ts";
import { PARTY_SELECT_OPEN_INPUT_FRAMES } from "../src/engine/battlePartySelect.ts";
import { advancePartySelect, INITIAL_PARTY_SELECT_STATE, PARTY_ENTRY_SETTLED_START, PARTY_LIST_INPUT_ELAPSED, type PartySelectState } from "../src/engine/partySelect.ts";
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

/** The window row's party menu, A on its row, DOWN to SUMMARY, A, idled until the summary reads keys, then B at tick 0. */
function afterSummaryB(): EngineState {
  let state = idle(actionMenuState(), 60);
  state = idle(press(state, "DOWN"), 1);
  state = idle(press(state, "A"), 1);
  for (let i = 0; i < 400 && orch(state).battlePartySelect!.openElapsed < PARTY_SELECT_OPEN_INPUT_FRAMES; i += 1) state = idle(state, 1);
  state = idle(press(state, "A"), 10);
  state = idle(press(state, "DOWN"), 10);
  state = idle(press(state, "A"), 1);
  for (let i = 0; i < 300 && !(orch(state).battlePartySelect!.summary?.isOpen && orch(state).battlePartySelect!.summary!.inputLockTicks === 0); i += 1) state = idle(state, 1);
  return press(state, "B");
}

const meanOf = (fb: Uint8Array): number => {
  let sum = 0;
  for (let p = 0; p < fb.length; p += 4) sum += fb[p]! + fb[p + 1]! + fb[p + 2]!;
  return sum / (fb.length / 4) / 3;
};

describe("pty1 (c): the party menu behind the summary's exit", () => {
  it("the first key is read 69 ticks after the B (ROM b+69), not 54", () => {
    const closing = afterSummaryB();
    expect(orch(closing).battlePartySelect!.summary!.transition?.direction).toBe("toDraft");
    for (const [k, taken] of [[53, false], [54, false], [60, false], [68, false], [69, true]] as const) {
      const probe = press(idle(closing, k - 1), "DOWN");
      expect(orch(probe).battlePartySelect!.actionCursor, `DOWN at b+${k}`).toBe(taken ? 1 : 0);
    }
  }, 120_000);

  it("the screen is black from b+18 to b+49 and the menu fade-in opens at b+50 (ROM mean 0.0 .. 15.6)", () => {
    let state = afterSummaryB();
    const means: number[] = [meanOf(Buffer.from(render(state)))];
    for (let k = 1; k <= 52; k += 1) {
      state = idle(state, 1);
      means.push(meanOf(Buffer.from(render(state))));
    }
    // means[i] is the render after the i-th tick past the B's tick, the compare harness's capture b+i+1
    expect(means[16]).toBeLessThan(1);
    for (let i = 17; i <= 48; i += 1) expect(means[i], `capture b+${i + 1}`).toBe(0);
    expect(means[49]).toBeGreaterThan(10);
    expect(means[49]).toBeLessThan(20);
  }, 120_000);
});

// Forced replacement menu (advancePartySelect, B10): the same two gates, ROM lab tools/compare/traces/pty1-forced-party-mash-on.json (first press) and
// pty1-forced-summary-exit-on.json (SUMMARY return).
describe("pty1 forced replacement menu", () => {
  const keys = (b?: GbaButton): ReadonlySet<GbaButton> => (b === undefined ? NONE : new Set([b]));
  const at = (elapsed: number): PartySelectState => ({ ...INITIAL_PARTY_SELECT_STATE, elapsed });

  it("a: a DOWN before settled + 4 is ignored, the one on the settled + 4 tick moves the cursor", () => {
    expect(PARTY_LIST_INPUT_ELAPSED).toBe(PARTY_ENTRY_SETTLED_START + 4);
    const early = advancePartySelect(at(PARTY_LIST_INPUT_ELAPSED - 3), keys("DOWN"));
    expect(early.cursor).toBe(INITIAL_PARTY_SELECT_STATE.cursor);
    const live = advancePartySelect(at(PARTY_LIST_INPUT_ELAPSED - 1), keys("DOWN"));
    expect(live.cursor).not.toBe(INITIAL_PARTY_SELECT_STATE.cursor);
  });

  it("c: after B on SUMMARY the re-inited menu reads its first key 4 ticks after the summary hands back", () => {
    let s: PartySelectState = at(PARTY_LIST_INPUT_ELAPSED + 10);
    s = advancePartySelect(s, keys("A"));
    expect(s.submenuOpen).toBe(true);
    s = advancePartySelect(s, keys("DOWN"));
    s = advancePartySelect(s, keys("A"));
    expect(s.summary).not.toBeNull();
    for (let i = 0; i < 80; i += 1) s = advancePartySelect(s, NONE);
    s = advancePartySelect(s, keys("B"));
    let guard = 0;
    while (s.summary !== null && guard++ < 400) s = advancePartySelect(s, NONE);
    expect(s.summary).toBeNull();
    expect(s.summaryReturnLock).toBeDefined();
    const before = s.actionCursor;
    let ignored = 0;
    while (advancePartySelect(s, keys("DOWN")).actionCursor === before && ignored < 10) { s = advancePartySelect(s, NONE); ignored += 1; }
    expect(ignored).toBe(3);
  });
});
