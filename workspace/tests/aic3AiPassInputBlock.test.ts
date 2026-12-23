// aic3 (ISSUES #248, docs/aic1-ai-pass-input-block.md "aic3"): the action menu after a resolved turn is drawn in the main-loop pass that then runs the foe's
// AI script (OpponentHandleChooseMove -> BattleAI_ChooseMoveOrAction), so for B frames the ROM reads no key and runs no AnimateSprites. B comes from the AI mask
// and rls1's damaging-move count (the mode of 451 ROM turns, aic2's aic1 traces). Labs ais4-m2-s1-off (challenge 2, mask 1: Acid / Sleep Talk / Growl / Tackle,
// two damaging moves, B = 1) and ais4-m7-s1-off (challenge 7, mask 7). The player's moves are Splash. No emulator.
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick, type EngineState } from "../src/engine/core.ts";
import { labBackedStage } from "../tools/compare/appTrace.ts";
import { advanceBattleCommandPresentation, type BattleCommandPresentationState } from "../src/engine/battleCommandPresentation.ts";
import { actionMenuFoeAiPassInputBlockFrames, foeAiDamagingMoveCount, lockedHandoffFoeAiChoiceDelta } from "../src/engine/battleResolutionPresentation.ts";
import type { GbaButton } from "../src/input.ts";
import { AI_PASS_DRAWS_CLASS, aiPassDrawsOnlyRows, battleActionCompare, type ActionPress } from "../tools/integration/actionReplay.ts";

const foe = (moves: number[], status2 = 0, pp = moves.map(() => 10)) => ({ moves, pp, status2 });
const PSYCHIC = 94, GROWL = 45, MIRROR_COAT = 243, FOCUS_PUNCH = 264;
const keys = (...k: GbaButton[]) => new Set<GbaButton>(k);

function stage(lab: string): EngineState {
  return labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" } as never), undefined, "off", true);
}
const command = (state: EngineState): BattleCommandPresentationState | null => state.factoryRoundBattleOrchestrator?.battleCommandPresentation ?? null;
/** Mash A (Splash) until the action menu after the first resolved turn: the handoff tick has run, no key read on it yet. */
function postTurnMenu(lab: string): EngineState {
  let state = stage(lab);
  let resolved = false;
  for (let f = 0; f < 4000; f += 1) {
    if (state.factoryRoundBattleOrchestrator?.battleResolutionPresentation) resolved = true;
    if (resolved && command(state)?.lifecycle.phase === "action-menu") return state;
    state = tick(state, f % 2 === 0 ? keys("A") : keys());
  }
  throw new Error(`${lab}: no post-turn action menu`);
}
/** The same state with the block cleared: the engine before aic3. */
function withoutBlock(state: EngineState): EngineState {
  const orchestrator = state.factoryRoundBattleOrchestrator!;
  return { ...state, factoryRoundBattleOrchestrator: { ...orchestrator, battleCommandPresentation: { ...orchestrator.battleCommandPresentation!, aiPassInputBlockFrames: 0 } } } as EngineState;
}

describe("aic3: the foe AI pass blocks the next action menu's input", () => {
  it("B per AI mask and rls1 damaging count (power > 1, PP > 0, not Focus Punch); mask 0 and a locked foe 0", () => {
    const mask1 = [0, 1, 2, 3, 4].map((n) => actionMenuFoeAiPassInputBlockFrames(foe([...Array(n).fill(PSYCHIC), ...Array(4 - n).fill(GROWL)]), 1));
    expect(mask1).toEqual([0, 1, 1, 2, 1]);
    const mask7 = [0, 1, 2, 3, 4].map((n) => actionMenuFoeAiPassInputBlockFrames(foe([...Array(n).fill(PSYCHIC), ...Array(4 - n).fill(GROWL)]), 7));
    expect(mask7).toEqual([1, 1, 2, 5, 4]);
    expect(actionMenuFoeAiPassInputBlockFrames(foe([PSYCHIC, PSYCHIC, PSYCHIC, PSYCHIC]), 0)).toBe(0);
    expect(actionMenuFoeAiPassInputBlockFrames(foe([PSYCHIC, PSYCHIC, PSYCHIC, PSYCHIC], 0x0000_1000), 7)).toBe(0);
    expect(actionMenuFoeAiPassInputBlockFrames(undefined, 7)).toBe(0);
    // the count is rls1's: Mirror Coat (power 1), Focus Punch and an empty PP slot do not count
    expect(foeAiDamagingMoveCount(foe([PSYCHIC, MIRROR_COAT, FOCUS_PUNCH, PSYCHIC], 0, [10, 10, 10, 0]))).toBe(1);
    expect(lockedHandoffFoeAiChoiceDelta(76, foe([PSYCHIC, PSYCHIC, PSYCHIC, PSYCHIC]), 1)).toBe(6); // rls1 unchanged by the extraction
  });

  it("presentation: inside the block the bounce does not step (the key read is the engine tick's: a direct key still lands)", () => {
    const entry = command(postTurnMenu("ais4-m2-s1-off"))!;
    const blocked = { ...entry, aiPassInputBlockFrames: 2 } as BattleCommandPresentationState;
    const t0 = advanceBattleCommandPresentation(blocked, keys());
    const t1 = advanceBattleCommandPresentation(t0, keys());
    expect([t0.idleBounceElapsed, t1.idleBounceElapsed]).toEqual([entry.idleBounceElapsed, entry.idleBounceElapsed]);
    expect([t0.aiPassInputBlockFrames, t1.aiPassInputBlockFrames]).toEqual([1, 0]);
    expect(advanceBattleCommandPresentation(t1, keys()).idleBounceElapsed).toBe(entry.idleBounceElapsed + 1);
    expect(advanceBattleCommandPresentation({ ...entry, aiPassInputBlockFrames: 0 }, keys()).idleBounceElapsed).toBe(entry.idleBounceElapsed + 1);
  }, 120000);

  it("engine, challenge 2 (B = 1): the menu after a turn carries the block; a tap inside it is dropped, a key held through it registers on the next tick", () => {
    const menu = postTurnMenu("ais4-m2-s1-off");
    expect(command(menu)!.aiPassInputBlockFrames).toBe(1);
    // tap RIGHT on the blocked tick, released after: dropped (before aic3 it moved the cursor)
    const tapped = tick(tick(menu, keys("RIGHT")), keys());
    expect(command(tapped)!.actionCursor).toBe(0);
    expect(command(tick(tick(withoutBlock(menu), keys("RIGHT")), keys()))!.actionCursor).toBe(1);
    // RIGHT held from the blocked tick: ReadKeys's first sample after the pass sees it as new
    const held = tick(tick(menu, keys("RIGHT")), keys("RIGHT"));
    expect(command(held)!.actionCursor).toBe(1);
    // the bounce freezes on the blocked tick only
    const bounce0 = command(menu)!.idleBounceElapsed;
    const b1 = tick(menu, keys());
    expect(command(b1)!.idleBounceElapsed).toBe(bounce0);
    expect(command(tick(b1, keys()))!.idleBounceElapsed).toBe(bounce0 + 1);
  }, 120000);

  it("engine, challenge 7 (mask 7): the block follows the foe's damaging count", () => {
    const menu = postTurnMenu("ais4-m7-s1-off");
    const foeMon = menu.factoryRoundBattleOrchestrator!.battle!.rules.rulesContext.battlers[1]!;
    expect(command(menu)!.aiPassInputBlockFrames).toBe([1, 1, 2, 5, 4][foeAiDamagingMoveCount(foeMon)]);
  }, 120000);

  it("no RNG / decision / outcome change: the same presses after the block give the same kernel state as the engine without it", () => {
    const menu = postTurnMenu("ais4-m2-s1-off");
    const run = (start: EngineState) => {
      let state = start;
      const trace: string[] = [];
      for (let f = 0; f < 900; f += 1) {
        state = tick(state, f >= 4 && f % 2 === 0 ? keys("A") : keys());
        const battle = state.factoryRoundBattleOrchestrator?.battle;
        if (battle) trace.push(JSON.stringify([battle.rng, battle.rules.rulesContext.battlers.map((b) => [b.hp, b.pp, b.status1]), battle.boundary.kind]));
      }
      return { trace, history: JSON.stringify(state.factoryRoundBattleOrchestrator?.aiHistory) };
    };
    const after = run(menu), before = run(withoutBlock(menu));
    expect(after.trace.length).toBeGreaterThan(800);
    expect(after.trace).toEqual(before.trace);
    expect(after.history).toEqual(before.history);
  }, 120000);

  // ROM round 2179811 (challengeNum 2) turn 1 menu-wander, Scene OFF (.integration/evidence/aic3/rom/after): both sides lose the RIGHT at frame 0 to the block; only the ROM's AI draws differ.
  const press = (key: string, frame: number, cursorBefore: number, after: number, draws = 0): ActionPress =>
    ({ stage: "menu", key, frame, cursorBefore, toNextInput: 2, draws, after: `action:${after}` }) as ActionPress;
  const tail = [press("DOWN", 2, 0, 2), press("LEFT", 4, 2, 2), press("UP", 6, 2, 0)];
  it("compare class rom-ai-pass-draws-window: both sides lose the key, only the ROM AI's in-window draws differ", () => {
    const rom = [press("RIGHT", 0, 0, 0, 7), ...tail], engine = [press("RIGHT", 0, 0, 0, 0), ...tail];
    expect(aiPassDrawsOnlyRows(1, 2, rom, engine)).toBe(true);
    expect(aiPassDrawsOnlyRows(0, 2, rom, engine)).toBe(false); // the first menu
    expect(aiPassDrawsOnlyRows(1, 1, rom, engine)).toBe(false); // no AI script
    expect(aiPassDrawsOnlyRows(1, 2, rom, rom)).toBe(false); // nothing differs: a plain match
    expect(aiPassDrawsOnlyRows(1, 2, rom, [press("RIGHT", 0, 0, 1, 0), ...tail])).toBe(false); // the engine took the key: another row differs
    const entry = { battle: 0, turn: 1, action: "menu-wander" } as never;
    const out = (battleActionCompare([entry] as never, [{ turn: 1, action: "menu-wander", end: "return", presses: rom }] as never, [{ turn: 1, action: "menu-wander", end: "return", presses: engine }] as never, null, 2) as unknown as { actions: Record<string, unknown>[] }).actions[0]!;
    expect([out.match, out.matchExceptKnown, out.knownDifference]).toEqual([false, true, AI_PASS_DRAWS_CLASS]);
  });
});
