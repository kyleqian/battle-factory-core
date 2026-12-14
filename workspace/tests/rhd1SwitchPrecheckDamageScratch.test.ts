// rhd1 (round 2111177-power-v1-weakest-c4-r5, battle 19): AI_TypeCalc's ModulateDmgByType2 (battle_script_commands.c:1502-1505) uses
// gBattleMoveDamage as scratch, and AI_TrySwitchOrUseItem's ShouldSwitch precheck calls AI_TypeCalc for every move
// (battle_ai_switch_items.c:61/105, :277/300, :404/415). With AI flags 0 nothing overwrites it, so the scratch is still there when the action
// phase's Detect reaches ITEMEFFECT_KINGSROCK_SHELLBELL (battle_util.c:3769, `if (gBattleMoveDamage)`), and a stale target damage flag from
// the previous end-of-turn Future Sight hit makes that check spend a Random() the engine used to skip.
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
import { evaluateFactoryAiSwitchPolicy } from "../src/engine/factoryAiSwitchPolicy.ts";

const KARATE_CHOP = 2;
const SUBMISSION = 66;
const MACH_PUNCH = 183;
const DETECT = 197;
const SPLASH = 150;
const NEUTRAL_STAGES = Object.freeze([6, 6, 6, 6, 6, 6, 6, 6]);
const EMPTY: BattleScriptPartyMemberInput = Object.freeze({ species: 0, isEgg: false, hp: 0 });

function battler(
  side: 0 | 1,
  species: number,
  types: readonly [string, string],
  moves: readonly [number, number, number, number],
): BattleScriptRulesBattler {
  return {
    side,
    species,
    ability: 0,
    types,
    moves,
    pp: [10, 10, 10, 10],
    hp: 100,
    maxHP: 100,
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
    level: 50,
    attack: 100,
    defense: 100,
    spAttack: 100,
    spDefense: 100,
    speed: 100,
    partyIndex: 0,
    perishSongTimer: 0,
    isFirstTurn: 0,
  };
}

function member(
  species: number,
  moves: readonly [number, number, number, number],
): BattleScriptPartyMemberInput {
  return { species, isEgg: false, abilityNum: 0, hp: 100, maxHP: 100, moves };
}

// Opposing AI Hitmonchan (Fighting) with `moves`, facing a player of `targetTypes`; a Ditto on the bench keeps the
// precheck past its available-bench gate. battleMoveDamage seeds the scratch's starting value.
function staging(
  targetSpecies: number,
  targetTypes: readonly [string, string],
  moves: readonly [number, number, number, number],
  battleMoveDamage = 0,
): BattleScriptRulesContext {
  const empty = { ...battler(0, 0, ["TYPE_NORMAL", "TYPE_NORMAL"], [0, 0, 0, 0]), hp: 0, maxHP: 0 };
  return createBattleScriptRulesContext({
    battlers: [
      battler(0, targetSpecies, targetTypes, [SPLASH, 0, 0, 0]),
      battler(1, 107, ["TYPE_FIGHTING", "TYPE_FIGHTING"], moves),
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
    battleMoveDamage,
    party: {
      player: [member(targetSpecies, [SPLASH, 0, 0, 0]), EMPTY, EMPTY, EMPTY, EMPTY, EMPTY],
      opponent: [member(107, moves), member(132, [33, 0, 0, 0]), EMPTY, EMPTY, EMPTY, EMPTY],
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

const ALAKAZAM = 65;
const PSYCHIC_TYPES = ["TYPE_PSYCHIC", "TYPE_PSYCHIC"] as const;
const FOUR_FIGHTING = [KARATE_CHOP, SUBMISSION, MACH_PUNCH, DETECT] as const;

describe("ShouldSwitch precheck leaves AI_TypeCalc's ModulateDmgByType2 scratch in gBattleMoveDamage", () => {
  it("Fighting moves into a Psychic target floor the scratch to 1 (0 -> 1 -> 5/10 -> 1)", () => {
    const result = evaluateFactoryAiSwitchPolicy({
      rules: staging(ALAKAZAM, PSYCHIC_TYPES, FOUR_FIGHTING),
      rng: { value: 1, calls: 0 },
    });
    expect(result.choice).toEqual({ kind: "no-switch" });
    expect(result.battleMoveDamage).toBe(1);
  });

  it("neutral matchups leave a zero scratch untouched and apply no row to a typeless pair", () => {
    const result = evaluateFactoryAiSwitchPolicy({
      rules: staging(132, ["TYPE_NORMAL", "TYPE_NORMAL"], [SPLASH, 0, 0, 0]),
      rng: { value: 1, calls: 0 },
    });
    expect(result.battleMoveDamage).toBe(0);
  });

  it("rows apply in type-chart table order: Fighting-Poison (0 -> 1) runs before Fighting-Ghost (x0), so the scratch ends 0", () => {
    const result = evaluateFactoryAiSwitchPolicy({
      rules: staging(94, ["TYPE_GHOST", "TYPE_POISON"], [KARATE_CHOP, 0, 0, 0]),
      rng: { value: 1, calls: 0 },
    });
    expect(result.battleMoveDamage).toBe(0);
  });

  it("scales a non-zero starting scratch once per AI_TypeCalc call (absorber scan, then active-SE scan: 40 -> 20 -> 10)", () => {
    const result = evaluateFactoryAiSwitchPolicy({
      rules: staging(ALAKAZAM, PSYCHIC_TYPES, [KARATE_CHOP, 0, 0, 0], 40),
      rng: { value: 1, calls: 0 },
    });
    expect(result.battleMoveDamage).toBe(10);
  });
});

describe("live Factory AI decision hands the precheck scratch to the action phase", () => {
  const request = createBattleCommandRequest({
    kind: "command",
    requestId: 1,
    side: "trainer",
    battler: 1,
    legalDecisions: ([0, 1, 2, 3] as const).map((moveSlot) => ({ kind: "use-move" as const, moveSlot, targetBattler: 0 as const })),
  });

  function seenByActionPhase(
    factoryWinStreak: number,
    target: { species: number; types: readonly [string, string] } = { species: ALAKAZAM, types: PSYCHIC_TYPES },
    moves: readonly [number, number, number, number] = FOUR_FIGHTING,
  ): number {
    const rulesContext = staging(target.species, target.types, moves);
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

  it("mask 0 (streak 10): the action phase starts with gBattleMoveDamage = 1", () => {
    expect(seenByActionPhase(10)).toBe(1);
  });

  // rhd2: with AI flags != 0 the scripts' AI_CalcDmg / AI_TypeCalc writes replace the precheck scratch (ROM labs: mechanicLab c7,
  // Hitmonchan [Detect x4 | KarateChop,Submission,MachPunch,Detect] vs a Future Sight lead -> Alakazam 20/20, Gengar 0/0 at the action phase).
  const GHOST_POISON = { species: 94, types: ["TYPE_GHOST", "TYPE_POISON"] as const };
  const FOUR_DETECT = [DETECT, DETECT, DETECT, DETECT] as const;
  const FOUR_KARATE = [KARATE_CHOP, KARATE_CHOP, KARATE_CHOP, KARATE_CHOP] as const;

  it("mask 7 (streak 49): Detect x4 into Psychic leaves if_type_effectiveness's probe value 20 (STAB 60 x 1/2 -> 30 -> 20)", () => {
    expect(seenByActionPhase(49, undefined, FOUR_DETECT)).toBe(20);
  });

  it("mask 7 (streak 49): a mixed Fighting moveset into Psychic also ends at the probe value 20", () => {
    expect(seenByActionPhase(49)).toBe(20);
  });

  it("mask 7 controls: Fighting moves into a Ghost/Poison target end at 0", () => {
    expect(seenByActionPhase(49, GHOST_POISON, FOUR_DETECT)).toBe(0);
    expect(seenByActionPhase(49, GHOST_POISON, FOUR_KARATE)).toBe(0);
  });

  it("mask 0 (streak 10) keeps the precheck scratch for the Ghost control too", () => {
    expect(seenByActionPhase(10, GHOST_POISON, FOUR_KARATE)).toBe(0);
  });

  // Mask 1 (challenge 2-3, streak 14..27) runs only AI_CheckBadMove; a Detect-only moveset reaches no get_how_powerful_move_is /
  // if_type_effectiveness writer, so the precheck scratch survives (ROM labs c2: Alakazam lead 1, Gengar lead 0).
  it("mask 1 (streak 14): Detect x4 keeps the precheck scratch (Psychic 1, Ghost/Poison 0)", () => {
    expect(seenByActionPhase(14, undefined, FOUR_DETECT)).toBe(1);
    expect(seenByActionPhase(14, GHOST_POISON, FOUR_DETECT)).toBe(0);
  });
});
