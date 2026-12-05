// rht5 (round 2020053-power-v1-cancel-c1-on-r3): a Future Sight hit at the end of a turn leaves its damage in gBattleMoveDamage, and the end of the turn
// (battle_main.c:3982-3983, HandleEndTurn's closing resets) zeroes it. Without the reset the next turn's first King's Rock check (battle_util.c:3768,
// `if (gBattleMoveDamage)`) passes and draws one Random() the ROM does not.
import { describe, expect, it } from "vitest";
import {
  createFactoryFullTurnBattleState,
  reduceFactoryFullTurnDecision,
  submitFactoryFullTurnDecision,
} from "../src/engine/factoryBattleScriptFullTurnDecision.ts";
import { advanceRngValue } from "../src/engine/rng.ts";

const SPLASH = 150;
const FUTURE_SIGHT = 248;

describe("end of turn after a Future Sight hit", () => {
  it("clears gBattleMoveDamage and gMoveResultFlags before the next turn", () => {
    const base = createFactoryFullTurnBattleState({
      requestId: 1,
      rngSeed: 1,
      player: { species: 1, moveId: SPLASH, attack: 100, defense: 80, spAttack: 50, spDefense: 80, speed: 100, hp: 100, maxHp: 100 },
      trainer: { species: 43, moveId: SPLASH, attack: 50, defense: 100, spAttack: 50, spDefense: 100, speed: 50, hp: 100 },
    });
    const staged = Object.freeze({
      ...base,
      rules: Object.freeze({
        ...base.rules,
        rulesContext: Object.freeze({
          ...base.rules.rulesContext,
          futureSightCounter: Object.freeze([1, 0, 0, 0] as const),
          futureSightMove: Object.freeze([FUTURE_SIGHT, 0, 0, 0] as const),
          futureSightAttacker: Object.freeze([1, 0, 0, 0] as const),
          futureSightDmg: Object.freeze([23, 0, 0, 0] as const),
        }),
      }),
    }) as typeof base;
    const afterPlayer = submitFactoryFullTurnDecision(staged, {
      requestId: 1,
      side: "player",
      decision: { kind: "use-move", moveSlot: 0, targetBattler: 0 },
    });
    if (afterPlayer.kind !== "decision-required") throw new Error("expected trainer command");
    let rngValue = afterPlayer.state.rng.value;
    let rngCalls = afterPlayer.state.rng.calls;
    const reduced = reduceFactoryFullTurnDecision({
      rules: afterPlayer.state.rules,
      request: afterPlayer.nextRequest,
      decision: { kind: "use-move", moveSlot: 0, targetBattler: 1 },
      rng: {
        draw() {
          rngValue = advanceRngValue(rngValue);
          rngCalls += 1;
          return rngValue >>> 16;
        },
        snapshot: () => ({ value: rngValue, calls: rngCalls }),
      },
    });
    const rc = reduced.rules.rulesContext;
    expect(rc.battlers[0].hp).toBeLessThan(100);
    expect(rc.futureSightCounter[0]).toBe(0);
    expect(rc.battleMoveDamage).toBe(0);
    expect(rc.moveResultFlags).toBe(0);
  });
});
