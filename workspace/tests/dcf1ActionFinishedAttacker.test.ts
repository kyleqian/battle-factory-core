// dcf1 D4: HandleAction_ActionFinished (battle_util.c:675-676) clears gLastLandedMoves / gLastHitByType at gBattlerAttacker, not at the
// turn-order mover. After a Magic Coat bounce setmagiccoattarget leaves the Magic Coat user as the attacker, so the BOUNCED mover keeps its
// gLastLandedMoves entry. ROM lab (dca3, seeds 1 and 2; Magic Coat vs Blissey's Sing): gLastLandedMoves = [0, 47] at the next menu.
import { describe, expect, it } from "vitest";
import {
  createFactoryFullTurnBattleState,
  submitFactoryFullTurnDecision,
} from "../src/engine/factoryBattleScriptFullTurnDecision.ts";
import { evaluateFactoryAiSwitchPolicy } from "../src/engine/factoryAiSwitchPolicy.ts";

const MAGIC_COAT = 277;
const SING = 47;
const NATURAL_CURE = 30;

const bench = { species: 25, moves: [33, 33, 33, 33] as const } as never;

function bounceTurn(rngSeed = 1) {
  const start = createFactoryFullTurnBattleState({
    requestId: 1,
    rngSeed,
    player: {
      species: 325, moveId: MAGIC_COAT, moves: [MAGIC_COAT, MAGIC_COAT, MAGIC_COAT, MAGIC_COAT],
      pp: [15, 15, 15, 15], attack: 50, defense: 100, spAttack: 50, spDefense: 100, speed: 100, hp: 1000,
      types: ["TYPE_PSYCHIC", "TYPE_PSYCHIC"],
    },
    trainer: {
      species: 242, moveId: SING, moves: [SING, SING, SING, SING], ability: NATURAL_CURE,
      pp: [15, 15, 15, 15], attack: 50, defense: 100, spAttack: 50, spDefense: 100, speed: 50, hp: 1000,
      types: ["TYPE_NORMAL", "TYPE_NORMAL"],
    },
    trainerBenchHp: [200, 200],
    trainerBenchOverride: [bench, bench],
  } as never);
  const afterPlayer = submitFactoryFullTurnDecision(start, {
    requestId: 1, side: "player", decision: { kind: "use-move", moveSlot: 0, targetBattler: 1 },
  });
  if (afterPlayer.kind !== "decision-required") throw new Error("trainer request expected");
  const turn = submitFactoryFullTurnDecision(afterPlayer.state, {
    requestId: afterPlayer.nextRequest.requestId, side: "trainer", decision: { kind: "use-move", moveSlot: 0, targetBattler: 0 },
  });
  if (turn.kind !== "decision-required") throw new Error("next boundary expected");
  return turn.state.rules.rulesContext;
}

describe("dcf1 D4: ActionFinished clears the last-landed move at gBattlerAttacker", () => {
  it("a bounced Sing stays in gLastLandedMoves[bounced mover]; the Magic Coat user's slot is the cleared one", () => {
    const rules = bounceTurn();
    expect(rules.battlers[1].status1 & 7).not.toBe(0);
    expect(rules.moveHistory.lastLandedMoves.slice(0, 2)).toEqual([0, SING]);
  });

  it("a bounced Sing that misses leaves MOVE_UNAVAILABLE at the bounced mover (ROM lab seed 3: [0, 65535]); a hit leaves Sing", () => {
    const outcomes = new Set<number>();
    for (let seed = 1; seed <= 60 && outcomes.size < 2; seed += 1) {
      const rules = bounceTurn(seed);
      const asleep = (rules.battlers[1].status1 & 7) !== 0;
      expect(rules.moveHistory.lastLandedMoves.slice(0, 2)).toEqual([0, asleep ? SING : 0xffff]);
      outcomes.add(asleep ? 1 : 0);
    }
    expect([...outcomes].sort()).toEqual([0, 1]);
  });

  it("so the AI's Natural Cure check sees a landed status move (status-move draw), not NONE (early draw)", () => {
    const rules = bounceTurn();
    const result = evaluateFactoryAiSwitchPolicy({ rules, rng: { value: 1, calls: 0 } });
    const kinds = result.draws.map(({ kind }) => kind);
    expect(kinds).toContain("natural-cure-status-move");
    expect(kinds).not.toContain("natural-cure-early");
  });
});
