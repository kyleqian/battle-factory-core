// rhd5: Factory AI mask 1 (challengeNum 2-3, streak 14..27) runs only AI_CheckBadMove, but its last gBattleMoveDamage write still
// reaches the turn's first action. Cmd_get_how_powerful_move_is leaves AI_CalcDmg+TypeCalc ("raw"), Cmd_if_type_effectiveness leaves a
// 40-based TypeCalc ("probe"); ITEMEFFECT_KINGSROCK_SHELLBELL (battle_util.c:3769) only spends its Random() when the value is non-zero.
// Receipts: tests/fixtures/rhd5-checkbadmove-damage-scratch-labs.json (ROM mechanicLabs, draw / no draw in both directions).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  createBattleCommandRequest,
  createBattleState,
  type BattleDecisionReducer,
  type BattleState,
} from "../src/engine/battleDecisionBoundary.ts";
import {
  BATTLE_SCRIPT_BATTLE_TYPE_FACTORY,
  BATTLE_SCRIPT_BATTLE_TYPE_TRAINER,
  createBattleScriptRulesContext,
  type BattleScriptPartyMemberInput,
  type BattleScriptRulesBattler,
  type BattleScriptRulesContext,
} from "../src/engine/battleScriptRulesContext.ts";
import {
  createFactoryAiBattleHistory,
  submitLiveFactoryAiDecision,
  type FactoryAiLiveRules,
} from "../src/engine/factoryAiLiveDriver.ts";

interface LabBattler {
  readonly species: number;
  readonly types: readonly [string, string];
  readonly ability: number;
  readonly attack: number;
  readonly defense: number;
  readonly speed: number;
  readonly spAttack: number;
  readonly spDefense: number;
  readonly hp: number;
  readonly maxHP: number;
  readonly level?: number;
  readonly item?: number;
}

interface Lab {
  readonly id: string;
  readonly moves: readonly [number, number, number, number];
  readonly target: LabBattler;
  readonly writer: "probe" | "raw";
  readonly romDamageAtDetect: number;
  readonly kingsRockRandomDraw: boolean;
}

const fixture = JSON.parse(
  readFileSync(new URL("./fixtures/rhd5-checkbadmove-damage-scratch-labs.json", import.meta.url), "utf8"),
) as { readonly attacker: LabBattler; readonly labs: readonly Lab[] };

const NEUTRAL_STAGES = Object.freeze([6, 6, 6, 6, 6, 6, 6, 6]);
const EMPTY: BattleScriptPartyMemberInput = Object.freeze({ species: 0, isEgg: false, hp: 0 });
const FUTURE_SIGHT = 248;
const DETECT = 197;
const THUNDER_WAVE = 86;
const UPROAR = 253;

function battler(
  side: 0 | 1,
  mon: LabBattler,
  moves: readonly [number, number, number, number],
): BattleScriptRulesBattler {
  return {
    side,
    species: mon.species,
    ability: mon.ability,
    types: mon.types,
    moves,
    pp: [10, 10, 10, 10],
    hp: mon.hp,
    maxHP: mon.maxHP,
    status1: 0,
    status2: 0,
    status3: 0,
    statStages: NEUTRAL_STAGES,
    substituteHP: 0,
    rolloutTimer: 0,
    furyCutterCounter: 0,
    truantCounter: 0,
    rechargeTimer: 0,
    flinchImmobility: 0,
    disabledMove: 0,
    usedDisabledMove: 0,
    tauntTimer: 0,
    usedTauntedMove: 0,
    usedImprisonedMove: 0,
    level: mon.level ?? 50,
    attack: mon.attack,
    defense: mon.defense,
    spAttack: mon.spAttack,
    spDefense: mon.spDefense,
    speed: mon.speed,
    partyIndex: 0,
    perishSongTimer: 0,
    isFirstTurn: 0,
  };
}

function member(species: number, moves: readonly [number, number, number, number], hp: number, maxHP: number): BattleScriptPartyMemberInput {
  return { species, isEgg: false, abilityNum: 0, hp, maxHP, moves };
}

function staging(lab: Lab): BattleScriptRulesContext {
  const empty = { ...battler(0, { ...fixture.attacker, hp: 0, maxHP: 0 }, [0, 0, 0, 0]), species: 0 };
  const attacker = fixture.attacker;
  return createBattleScriptRulesContext({
    battlers: [
      battler(0, lab.target, [FUTURE_SIGHT, FUTURE_SIGHT, FUTURE_SIGHT, FUTURE_SIGHT]),
      battler(1, attacker, lab.moves),
      empty,
      { ...empty, side: 1 },
    ],
    scriptingBattler: 0,
    atkCancelerTracker: 0,
    battleOutcome: 0,
    currentMove: 0,
    currentMovePosition: 0,
    moveResultFlags: 0,
    dmgMultiplier: 1,
    critMultiplier: 1,
    moveEffectByte: 0,
    missType: 0,
    hitMarker: 0,
    multiHitCounter: 0,
    battleMoveDamage: 0,
    party: {
      player: [member(lab.target.species, [FUTURE_SIGHT, FUTURE_SIGHT, FUTURE_SIGHT, FUTURE_SIGHT], lab.target.hp, lab.target.maxHP), EMPTY, EMPTY, EMPTY, EMPTY, EMPTY],
      opponent: [member(attacker.species, lab.moves, attacker.hp, attacker.maxHP), member(132, [33, 0, 0, 0], 100, 100), EMPTY, EMPTY, EMPTY, EMPTY],
    },
    moveHistory: {
      lastMoves: [0, 0, 0, 0],
      lastLandedMoves: [0, 0, 0, 0],
      lastHitBy: [0xff, 0xff, 0xff, 0xff],
    },
    battleTopology: {
      battlersCount: 2,
      battleTypeFlags: BATTLE_SCRIPT_BATTLE_TYPE_TRAINER | BATTLE_SCRIPT_BATTLE_TYPE_FACTORY,
      battlerPositions: [0, 1, 0xff, 0xff],
    },
  });
}

const request = createBattleCommandRequest({
  kind: "command",
  requestId: 1,
  side: "trainer",
  battler: 1,
  legalDecisions: ([0, 1, 2, 3] as const).map((moveSlot) => ({ kind: "use-move" as const, moveSlot, targetBattler: 0 as const })),
});

function seenByActionPhase(factoryWinStreak: number, lab: Lab): number {
  const rulesContext = staging(lab);
  const state: BattleState<FactoryAiLiveRules> = createBattleState({
    rules: { rulesContext } as FactoryAiLiveRules,
    rngSeed: 5,
    request,
  });
  let seen = -1;
  const reducer: BattleDecisionReducer<FactoryAiLiveRules> = (context) => {
    seen = context.rules.rulesContext.battleMoveDamage;
    return { rules: context.rules, events: [], boundary: { kind: "terminal", outcome: "player-win" } };
  };
  submitLiveFactoryAiDecision(
    state,
    createFactoryAiBattleHistory(rulesContext),
    { factoryWinStreak, trainerOpponentId: 100 },
    reducer,
  );
  return seen;
}

describe("rhd5 mask-1 AI_CheckBadMove leaves its last gBattleMoveDamage write for the action phase", () => {
  it("fixture lists draw and no-draw labs in both directions, each with a probe and a raw writer", () => {
    expect(fixture.labs.map((lab) => [lab.writer, lab.kingsRockRandomDraw])).toEqual([
      ["probe", true],
      ["raw", true],
      ["probe", false],
      ["raw", false],
    ]);
    expect(fixture.labs[0]?.moves[3]).toBe(THUNDER_WAVE);
    expect(fixture.labs[1]?.moves[3]).toBe(UPROAR);
    expect(fixture.labs.every((lab) => lab.moves.slice(0, 3).every((move) => move === DETECT))).toBe(true);
  });

  for (const lab of fixture.labs) {
    it(`${lab.id} (${lab.writer} writer): the action phase starts with the ROM's gBattleMoveDamage ${lab.romDamageAtDetect}`, () => {
      const seen = seenByActionPhase(14, lab);
      expect(seen).toBe(lab.romDamageAtDetect);
      expect(seen !== 0).toBe(lab.kingsRockRandomDraw);
    });
  }

  it("the same lab holds across the whole mask-1 band (streak 14 and 27) and not for a mask-0 trainer", () => {
    const [ditto] = fixture.labs;
    expect(seenByActionPhase(27, ditto as Lab)).toBe(40);
    expect(seenByActionPhase(10, ditto as Lab)).not.toBe(40);
  });
});
