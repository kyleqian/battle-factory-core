// fcc1: a REFUSED pick of the tormented move (TrySetCantSelectMoveBattleScript, battle_util.c:999-1002) runs CancelMultiTurnMoves(gActiveBattler), which zeroes
// rolloutTimer and furyCutterCounter (:886-887). Round 2191476 (random-v1, cancel, c0): Fury Cutter used, Torment refuses it again, the ROM's counter is 0
// at the next decision and the engine kept 1 (a stale counter doubles the next Fury Cutter).
import { describe, expect, it } from "vitest";
import {
  createFactoryFullTurnBattleState,
  createFactoryFullTurnBattleStateFromRulesContext,
  refuseFactoryCommandMove,
} from "../src/engine/factoryBattleScriptFullTurnDecision.ts";
import { selectionRefusalCancelsMultiTurn } from "../src/engine/battleScriptActionAdmission.ts";

const FURY_CUTTER = 210;
const TACKLE = 33;
const SPLASH = 150;
const STATUS2_TORMENT = 0x8000_0000;
const SHROOMISH = 285;
const SNORLAX = 143;

function base() {
  return createFactoryFullTurnBattleState({
    requestId: 1,
    rngSeed: 11,
    player: {
      species: SHROOMISH, moveId: FURY_CUTTER, moves: [FURY_CUTTER, TACKLE, TACKLE, TACKLE],
      pp: [20, 35, 35, 35], attack: 100, defense: 100, spAttack: 50, spDefense: 100, speed: 150, hp: 400,
    },
    trainer: {
      species: SNORLAX, moveId: SPLASH, moves: [SPLASH, SPLASH, SPLASH, SPLASH],
      pp: [40, 40, 40, 40], attack: 100, defense: 100, spAttack: 100, spDefense: 100, speed: 30, hp: 600,
    },
    playerBenchHp: [200, 200],
  } as never);
}

function staged(patch: Record<string, unknown>, lastMove: number) {
  const rules = base().rules.rulesContext;
  const battlers = rules.battlers.map((b, i) => (i === 0 ? { ...b, ...patch } : b));
  return createFactoryFullTurnBattleStateFromRulesContext({
    requestId: 1,
    rngSeed: 11,
    rulesContext: {
      ...rules,
      battlers,
      moveHistory: { ...rules.moveHistory, lastMoves: [lastMove, 0, 0, 0] },
    } as never,
  });
}

describe("fcc1: a Torment-refused pick cancels the multi-turn counters", () => {
  const tormented = (extra: Record<string, unknown> = {}) =>
    staged({ status2: STATUS2_TORMENT, furyCutterCounter: 1, rolloutTimer: 3, ...extra }, FURY_CUTTER);

  it("refusing Fury Cutter under Torment zeroes furyCutterCounter and rolloutTimer, and nothing else of the battler", () => {
    const state = tormented();
    expect(selectionRefusalCancelsMultiTurn(state.rules.rulesContext, 0, 0)).toBe(true);
    const before = state.rules.rulesContext.battlers[0]!;
    const after = refuseFactoryCommandMove(state, 0).rules.rulesContext.battlers[0]!;
    expect(before.furyCutterCounter).toBe(1);
    expect(after.furyCutterCounter).toBe(0);
    expect(after.rolloutTimer).toBe(0);
    expect({ ...after, furyCutterCounter: 1, rolloutTimer: 3 }).toEqual(before);
  });

  it("a slot Torment does not refuse (another move) leaves the counters alone, and so does a battler without Torment", () => {
    const state = tormented();
    expect(selectionRefusalCancelsMultiTurn(state.rules.rulesContext, 0, 1)).toBe(false);
    expect(refuseFactoryCommandMove(state, 1)).toBe(state);
    const noTorment = staged({ furyCutterCounter: 1 }, FURY_CUTTER);
    expect(refuseFactoryCommandMove(noTorment, 0)).toBe(noTorment);
  });

  it("Torment on a different last move does not refuse or cancel Fury Cutter", () => {
    const state = staged({ status2: STATUS2_TORMENT, furyCutterCounter: 1 }, TACKLE);
    expect(selectionRefusalCancelsMultiTurn(state.rules.rulesContext, 0, 0)).toBe(false);
    expect(refuseFactoryCommandMove(state, 0)).toBe(state);
  });

  it("the cancel runs whatever else refuses the slot (Torment and Taunt on a no-power move)", () => {
    const state = tormented({ tauntTimer: 3 });
    const after = refuseFactoryCommandMove(state, 0).rules.rulesContext;
    expect(after.battlers[0]!.furyCutterCounter).toBe(0);
  });
});
