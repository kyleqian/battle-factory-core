import { describe, expect, it } from "vitest";
import { createBattleState, type BattleJsonObject } from "../src/engine/battleDecisionBoundary.ts";
import {
  createBattleScriptRulesContext,
  type BattleScriptRulesBattler,
} from "../src/engine/battleScriptRulesContext.ts";

const REQUEST = { kind: "command", requestId: 1, side: "player", battler: 0, legalDecisions: [{ kind: "use-move", moveSlot: 0, targetBattler: 1 }] } as const;

function stateOf(rules: BattleJsonObject) {
  return createBattleState({ rules, rngSeed: 1, request: REQUEST as never });
}

function battler(changes: Partial<BattleScriptRulesBattler> = {}): BattleScriptRulesBattler {
  return {
    side: 0, ability: 0, hp: 100, moves: [33, 0, 0, 0], pp: [35, 0, 0, 0],
    status1: 0, status2: 0, status3: 0, substituteHP: 0, rolloutTimer: 0, furyCutterCounter: 0,
    truantCounter: 0, rechargeTimer: 0, flinchImmobility: 0, disabledMove: 0, usedDisabledMove: 0,
    tauntTimer: 0, usedTauntedMove: 0, usedImprisonedMove: 0, ...changes,
  } as BattleScriptRulesBattler;
}

function context(battlers: readonly BattleScriptRulesBattler[]) {
  return createBattleScriptRulesContext({
    battlers,
    selectorRoles: { attacker: 0, target: 1, effectBattler: 1 },
    scriptingBattler: 0, atkCancelerTracker: 0, battleOutcome: 0, currentMove: 33, currentMovePosition: 0,
    moveResultFlags: 0, dmgMultiplier: 1, critMultiplier: 1, moveEffectByte: 0, missType: 0, hitMarker: 0, multiHitCounter: 0,
  } as never);
}

describe("rsp12 nested frozen clones are reused as is", () => {
  const plain = { b: { z: [3, { y: 1, x: 2 }], a: "s" }, a: [1, 2, { k: null }] };

  it("a nested object of an earlier clone comes back with the same identity and an equal tree", () => {
    const first = stateOf(plain).rules as Record<string, any>;
    const second = stateOf({ ...first, extra: 7 }).rules as Record<string, any>;
    expect(second.b).toBe(first.b);
    expect(second.a).toBe(first.a);
    expect(second).toEqual({ ...JSON.parse(JSON.stringify(plain)), extra: 7 });
    expect(Object.isFrozen(second.b.z[1])).toBe(true);
    expect(Object.keys(second.b)).toEqual(["a", "z"]);
  });

  it("negative control: an unfrozen nested copy is cloned again, not reused, and still validated", () => {
    const first = stateOf(plain).rules as Record<string, any>;
    const copy = JSON.parse(JSON.stringify(first));
    const second = stateOf(copy).rules as Record<string, any>;
    expect(second.b).not.toBe(first.b);
    expect(second).toEqual(first);
    expect(() => stateOf({ ...first, bad: { nested: Number.NaN } })).toThrow(/finite/);
    expect(Object.is(stateOf({ n: { v: -0 } }).rules.n && (stateOf({ n: { v: -0 } }).rules.n as { v: number }).v, 0)).toBe(true);
  });
});

describe("rsp12 normalised battlers are not normalised twice", () => {
  const input = [battler(), battler({ side: 1, hp: 80 }), battler({ hp: 5 }), battler({ side: 1, hp: 9 })];

  it("a battler taken from an earlier context is reused and equals a fresh normalisation of the same data", () => {
    const first = context(input);
    const second = context([...first.battlers.slice(0, 3), battler({ hp: 77 })]);
    expect(second.battlers[0]).toBe(first.battlers[0]);
    expect(second.battlers[2]).toBe(first.battlers[2]);
    expect(second.battlers[3]).not.toBe(first.battlers[3]);
    const fresh = context(first.battlers.map((entry) => JSON.parse(JSON.stringify(entry))));
    expect(fresh.battlers).toEqual(first.battlers);
    expect(second.battlers[3]!.hp).toBe(77);
    expect(Object.isFrozen(second.battlers[0]!.moves)).toBe(true);
  });

  it("negative control: a hand-built frozen battler is not trusted and an out-of-range one still throws", () => {
    const frozen = Object.freeze(battler({ hp: 3 }));
    const ctx = context([frozen, battler(), battler(), battler()]);
    expect(ctx.battlers[0]).not.toBe(frozen);
    expect(() => context([Object.freeze(battler({ hp: 0x10000 })), battler(), battler(), battler()])).toThrow();
    const first = context(input);
    const tampered = { ...first.battlers[0]!, hp: 0x10000 };
    expect(() => context([tampered, battler(), battler(), battler()])).toThrow();
  });
});
