import { describe, expect, it } from "vitest";
import { createBattleScriptRulesContext } from "../src/engine/battleScriptRulesContext.ts";
import { createBattleCommandRequest, createBattleState } from "../src/engine/battleDecisionBoundary.ts";

// rsp8 made the field-name text of createBattleScriptRulesContext and the path text of the
// decision-boundary JSON clone lazy; every thrown message must stay byte-identical.

const FACTORY = (1 << 19) | (1 << 3);

function battler(side: number): Record<string, unknown> {
  return {
    side, ability: 0, hp: 100, maxHP: 100, moves: [33, 0, 0, 0], pp: [35, 0, 0, 0],
    status1: 0, status2: 0, status3: 0, substituteHP: 0, rolloutTimer: 0, furyCutterCounter: 0,
    truantCounter: 0, rechargeTimer: 0, flinchImmobility: 0, disabledMove: 0, usedDisabledMove: 0,
    tauntTimer: 0, usedTauntedMove: 0, usedImprisonedMove: 0, item: 0,
    statStages: [6, 6, 6, 6, 6, 6, 6, 6], types: ["TYPE_NORMAL", "TYPE_NORMAL"],
    species: 1, personality: 1, attack: 100, defense: 100, spAttack: 100, spDefense: 100,
    speed: side === 1 ? 50 : 100, level: 50, friendship: 70, partyIndex: 0,
  };
}

function input(): Record<string, any> {
  return {
    battlers: [battler(0), battler(1), battler(0), battler(1)],
    selectorRoles: { attacker: 0, target: 1, effectBattler: 1, fainted: null },
    scriptingBattler: 0, atkCancelerTracker: 0, battleOutcome: 0, currentMove: 33,
    currentMovePosition: 0, moveResultFlags: 0, dmgMultiplier: 1, critMultiplier: 1,
    moveEffectByte: 0, missType: 0, hitMarker: 0, multiHitCounter: 0,
    moveHistory: { lastMoves: [0, 33, 0, 0] },
    party: {
      player: [{ species: 1, hp: 100 }, {}, {}, {}, {}, {}],
      opponent: [{ species: 1, hp: 100 }, {}, {}, {}, {}, {}],
    },
    battleTopology: { battlersCount: 2, battleTypeFlags: FACTORY, battlerPositions: [0, 1, 0xff, 0xff] },
  };
}

function thrown(mutate: (value: Record<string, any>) => void): string {
  const value = input();
  mutate(value);
  try {
    createBattleScriptRulesContext(value as never);
  } catch (error) {
    return (error as Error).message;
  }
  return "(did not throw)";
}

describe("rsp8 createBattleScriptRulesContext thrown messages stay identical", () => {
  it("accepts the unmutated input", () => {
    expect(thrown(() => {})).toBe("(did not throw)");
  });

  const cases: Array<[string, (value: Record<string, any>) => void, string]> = [
    ["single index", (v) => { v.battlers[2].disableTimer = 16; }, "battlers[2].disableTimer must be an unsigned integer <= 15"],
    ["single index, plain field", (v) => { v.battlers[1].hp = -1; }, "battlers[1].hp must be an unsigned integer <= 65535"],
    ["double index, pp", (v) => { v.battlers[1].pp[2] = 256; }, "battlers[1].pp[2] must be an unsigned integer <= 255"],
    ["double index, moves", (v) => { v.battlers[0].moves[3] = 65536; }, "battlers[0].moves[3] must be an unsigned integer <= 65535"],
    ["double index, stat stage", (v) => { v.battlers[3].statStages[5] = 200; }, "battlers[3].statStages[5] must be a signed 8-bit integer"],
    ["nested field", (v) => { v.battlers[1].ivs = { hp: 32 }; }, "battlers[1].ivs.hp must be an unsigned integer <= 31"],
    ["party member", (v) => { v.party.player[0].level = 256; }, "party.player[0].level must be an unsigned integer <= 255"],
    ["party member move slot", (v) => { v.party.opponent[0].pp = [0, 0, 256, 0]; }, "party.opponent[0].pp[2] must be an unsigned integer <= 255"],
    ["party move length", (v) => { v.party.opponent[0].moves = [1, 2, 3]; }, "party.opponent[0].moves must contain exactly 4 move slots"],
    ["party slot count", (v) => { v.party.player = v.party.player.slice(0, 5); }, "party.player must contain exactly 6 party member slots"],
    ["plain field", (v) => { v.atkCancelerTracker = 256; }, "atkCancelerTracker must be an unsigned integer <= 255"],
    ["signed 32 plain field", (v) => { v.battleMoveDamage = 2 ** 31; }, "battleMoveDamage must be a signed 32-bit integer"],
    ["array of values", (v) => { v.actionsByTurnOrder = [0, 0, 256, 0]; }, "actionsByTurnOrder[2] must be an unsigned integer <= 255"],
    ["array length", (v) => { v.actionsByTurnOrder = [0, 0, 0]; }, "actionsByTurnOrder must contain exactly four values"],
    ["battler count", (v) => { v.battlers = v.battlers.slice(0, 3); }, "Battle Script rules context must contain exactly four indexed battlers"],
  ];
  for (const [name, mutate, message] of cases) {
    it(name, () => {
      expect(thrown(mutate)).toContain(message);
    });
  }
});

describe("rsp8 decision-boundary clone paths", () => {
  const request = createBattleCommandRequest({
    kind: "command",
    requestId: 7,
    side: "player",
    battler: 0,
    legalDecisions: [{ kind: "use-move", moveSlot: 0, targetBattler: 1 }],
  });
  const create = (rules: unknown): string => {
    try {
      createBattleState({ rngSeed: 0, rules, request } as never);
    } catch (error) {
      return (error as Error).message;
    }
    return "(did not throw)";
  };
  const cyclic: Record<string, unknown> = { a: { b: [1] } };
  (cyclic.a as Record<string, unknown>).back = cyclic;
  const holes = [1];
  holes.length = 3;

  it("names the failing node by its full path", () => {
    expect(create({ list: [1, { deep: Number.NaN }] })).toContain("Battle state.rules.list[1].deep must be a finite JSON number, got NaN");
    expect(create({ a: { b: { c: undefined } } })).toContain("Battle state.rules.a.b.c must be JSON-compatible, got undefined");
    expect(create({ a: [() => 1] })).toContain("Battle state.rules.a[0] must be JSON-compatible, got () => 1");
    expect(create({ a: new Date(0) })).toContain("Battle state.rules.a must be a plain object, got ");
    expect(create(cyclic)).toContain("Battle state.rules.a.back must not contain a cycle");
    expect(create({ a: { h: holes } })).toContain("Battle state.rules.a.h[1] must not be an array hole");
  });

  it("accepts a state's own frozen rules again and keeps them equal", () => {
    const first = createBattleState({ rngSeed: 0, rules: { z: [1, { y: -0 }], a: "x" }, request } as never);
    const second = createBattleState({ rngSeed: 0, rules: first.rules, request } as never);
    expect(second.rules).toEqual(first.rules);
    expect(JSON.stringify(second.rules)).toBe('{"a":"x","z":[1,{"y":0}]}');
    expect(Object.isFrozen(second.rules)).toBe(true);
  });
});
