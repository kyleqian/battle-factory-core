import { describe, expect, it } from "vitest";
import {
  createBattleCommandRequest,
  createBattleState,
  type BattleDecisionReducer,
} from "../src/engine/battleDecisionBoundary.ts";
import {
  BATTLE_SCRIPT_BATTLE_TYPE_FACTORY,
  BATTLE_SCRIPT_BATTLE_TYPE_TRAINER,
  createBattleScriptRulesContext,
  type BattleScriptRulesBattler,
  type BattleScriptRulesContext,
} from "../src/engine/battleScriptRulesContext.ts";
import { BATTLE_SCRIPT_STATUS3_PERISH_SONG } from "../src/engine/battleScriptSourceConstants.ts";
import {
  createFactoryAiBattleHistory,
  submitLiveFactoryAiDecision,
  syncFactoryAiBattleHistory,
  type FactoryAiBattleHistory,
  type FactoryAiLiveRules,
} from "../src/engine/factoryAiLiveDriver.ts";

// docs/aif2-ai-history-record.md. RecordLastUsedMoveByTarget (battle_ai_script_commands.c:618-633) is called only from
// ChooseMoveOrAction_Singles (:403), so the player's last move enters BATTLE_HISTORY->usedMoves[target] only on a turn where the
// AI actually runs its move chooser: not on an AI switch turn (battle_controller_opponent.c:1540-1544, OpponentHandleChooseAction
// returns before ChooseMove), not under Struggle / Encore (battle_main.c:4184-4197). The engine used to record in every
// submitLiveFactoryAiDecision call.
//
// Mechanic Lab ROM runs (battle-scene-off, challengeNum 7, overrides.parties). Player Exploud L50 (Soundproof, unaffected by its own Perish
// Song) [Splash, Protect, Perish Song, Tackle]; foe Jolteon L50 [Splash, Splash, Splash, Solar Beam] so every slot ties at 100 and
// AI_CV_ChargeUpMove (battle_ai_scripts.s:2184-2194) is the only history reader that moves a score: Protect in the target history is -2.
//   control seed 1: T2 hist [Tackle]            scores 100 100 100 100; T3 hist [Tackle, Protect] scores 100 100 100 98
//   encore  seed 1: Encored T2-T6 (Protect among the last moves), T7 hist [Tackle]  scores 100 x4 (6 draws, tie modulus 4)
//   perish  seed 1: T2 hist [Perish Song]; T3 [Perish Song, Tackle]; T4 AI switches (Protect used: not recorded);
//                   T5 hist [Perish Song, Tackle] scores 100 x4 (6 draws), ROM rng 1920291958
const SPLASH = 150;
const SOLAR_BEAM = 76;
const TACKLE = 33;
const PROTECT = 182;
const PERISH_SONG = 195;
const NEUTRAL_STAGES = Object.freeze([6, 6, 6, 6, 6, 6, 6, 6]);
const CHALLENGE = { factoryWinStreak: 28, trainerOpponentId: 222 } as const;

function battler(
  side: 0 | 1,
  species: number,
  types: readonly [string, string],
  moves: readonly [number, number, number, number],
  speed: number,
  hp: number,
  extra: Partial<BattleScriptRulesBattler> = {},
): BattleScriptRulesBattler {
  return {
    side, species, ability: 0, moves, types, attack: 100, defense: 100, spAttack: 100, spDefense: 100, speed, hp, maxHP: hp,
    pp: [10, 10, 10, 10], status1: 0, status2: 0, status3: 0, substituteHP: 0, rolloutTimer: 0, furyCutterCounter: 0,
    truantCounter: 0, rechargeTimer: 0, flinchImmobility: 0, disabledMove: 0, usedDisabledMove: 0, tauntTimer: 0,
    usedTauntedMove: 0, usedImprisonedMove: 0, level: 50, statStages: NEUTRAL_STAGES, isFirstTurn: 2, partyIndex: 0,
    ...extra,
  } as BattleScriptRulesBattler;
}

const FOE_MOVES = [SPLASH, SPLASH, SPLASH, SOLAR_BEAM] as const;

function rules(playerLastMove: number, foe: Partial<BattleScriptRulesBattler> = {}, withBench = false, randomTurnNumber?: number): BattleScriptRulesContext {
  const empty = battler(0, 0, ["TYPE_NORMAL", "TYPE_NORMAL"], [0, 0, 0, 0], 0, 0);
  return createBattleScriptRulesContext({
    battlers: [
      battler(0, 372, ["TYPE_NORMAL", "TYPE_NORMAL"], [SPLASH, PROTECT, PERISH_SONG, TACKLE], 80, 179),
      battler(1, 135, ["TYPE_ELECTRIC", "TYPE_ELECTRIC"], FOE_MOVES, 130, 162, foe),
      empty,
      { ...empty, side: 1 },
    ],
    scriptingBattler: 0, atkCancelerTracker: 0, battleOutcome: 0, currentMove: 0, currentMovePosition: 0, moveResultFlags: 0,
    dmgMultiplier: 1, critMultiplier: 1, moveEffectByte: 0, missType: 0, hitMarker: 0, multiHitCounter: 0,
    ...(randomTurnNumber === undefined ? {} : { randomTurnNumber }),
    battleTopology: {
      battlersCount: 2,
      battleTypeFlags: BATTLE_SCRIPT_BATTLE_TYPE_TRAINER | BATTLE_SCRIPT_BATTLE_TYPE_FACTORY,
      battlerPositions: [0, 1, 0xff, 0xff],
    },
    moveHistory: { lastMoves: [playerLastMove, 0, 0, 0], lastLandedMoves: [0, 0, 0, 0], lastHitBy: [0xff, 0xff, 0xff, 0xff] },
    ...(withBench
      ? {
        party: {
          player: [{ species: 372, hp: 179, maxHP: 179, moves: [SPLASH, PROTECT, PERISH_SONG, TACKLE] }, {}, {}, {}, {}, {}],
          opponent: [
            { species: 135, hp: 162, maxHP: 162, moves: FOE_MOVES },
            { species: 132, hp: 100, maxHP: 100, moves: [SPLASH, 0, 0, 0], abilityNum: 0 },
            {}, {}, {}, {},
          ],
        },
      }
      : {}),
  } as never);
}

function reducer(): BattleDecisionReducer<FactoryAiLiveRules> {
  return (context) => ({ rules: context.rules, events: [], boundary: { kind: "terminal", outcome: "player-win" } });
}

function decide(rulesContext: BattleScriptRulesContext, history: FactoryAiBattleHistory, forced = false, seed = 1) {
  const request = createBattleCommandRequest({
    kind: "command",
    requestId: 1,
    side: "trainer",
    battler: 1,
    legalDecisions: [
      ...(forced ? [0] as const : [0, 1, 2, 3] as const).map((moveSlot) => ({ kind: "use-move" as const, moveSlot, targetBattler: 0 as const })),
      { kind: "switch" as const, partyIndex: 1 },
    ],
  });
  return submitLiveFactoryAiDecision(
    createBattleState({ rules: { rulesContext } as FactoryAiLiveRules, rngSeed: seed, request }),
    history,
    CHALLENGE,
    reducer(),
  );
}

const ENCORED = { encoreTimer: 3, encoredMove: SPLASH, encoredMovePos: 0, encoreTimerStartValue: 3 } as const;
const PERISH_DUE = { status3: BATTLE_SCRIPT_STATUS3_PERISH_SONG, perishSongTimer: 0, perishSongTimerStartValue: 3 } as const;

function moveTurn(result: ReturnType<typeof decide>) {
  if (result.phase !== "move") throw new Error(`expected the move chooser, got ${result.phase}`);
  return result;
}

function chooserScores(result: ReturnType<typeof decide>): readonly number[] {
  return moveTurn(result).trace.slotScores.map((slot: { finalScore: number }) => slot.finalScore);
}

// ROM chooser decisions that read the history. [lab, history before the decision, player's last move, ROM turn number, rng after the turn-number draw,
// ROM scores, ROM final rng, the move the ROM chose].
// The endpoint alone does not tell the histories apart (the tie draw is one draw at modulus 3 or 4); the scores, the tie modulus and the chosen slot do. The engine state starts at the rng after the turn-number draw; the policy then
// draws the switch checks, 4 simulatedRNG, 1 roll and 1 tie draw = 5, i.e. the ROM's 6 draws counted from (and including) the turn-number draw.
const ROM_DECISIONS = [
  ["encore s1 T7", [], TACKLE, 64717, 4241312253, [100, 100, 100, 100], 1327045584, SPLASH],
  ["encore s4 T5", [], TACKLE, 47253, 3096804357, [100, 100, 100, 100], 719800248, SOLAR_BEAM],
  ["control s1 T3", [TACKLE], PROTECT, 35988, 2358569446, [100, 100, 100, 98], 724352597, SPLASH],
  ["perish s1 T5", [PERISH_SONG], TACKLE, 46604, 3054283163, [100, 100, 100, 100], 1920291958, SPLASH],
  ["perish s2 T5", [PERISH_SONG], TACKLE, 27403, 1795896125, [100, 100, 100, 100], 1857269776, SOLAR_BEAM],
] as const;

describe("RecordLastUsedMoveByTarget only runs inside the move chooser (aif2, ROM labs)", () => {
  it("control: a chooser turn records the player's last move, so Protect then costs Solar Beam 2 (ROM scores 100 100 100 98)", () => {
    let history = createFactoryAiBattleHistory(rules(TACKLE));
    const t2 = decide(rules(TACKLE), history);
    expect(t2.history.usedMoves[0]).toEqual([TACKLE]);
    expect(chooserScores(t2)).toEqual([100, 100, 100, 100]);
    history = t2.history;
    const t3 = decide(rules(PROTECT), history);
    expect(t3.history.usedMoves[0]).toEqual([TACKLE, PROTECT]);
    expect(chooserScores(t3)).toEqual([100, 100, 100, 98]);
  });

  it("Encore: the forced-move turns record nothing, so the later chooser turn sees only the move recorded on a chooser turn", () => {
    let history = createFactoryAiBattleHistory(rules(TACKLE));
    // Encored turns: gLastMoves[player] is Protect, then Splash, then Tackle; OpponentHandleChooseMove never ran.
    for (const last of [PROTECT, SPLASH, TACKLE]) {
      const forced = decide(rules(last, ENCORED), history, true);
      expect(forced.phase).toBe("forced-move");
      expect(forced.history.usedMoves[0]).toEqual([]);
      history = forced.history;
    }
    const t7 = decide(rules(TACKLE), history);
    expect(t7.history.usedMoves[0]).toEqual([TACKLE]);
    expect(chooserScores(t7)).toEqual([100, 100, 100, 100]);
    expect(moveTurn(t7).trace.tie.modulus).toBe(4);
  });

  it("Struggle: an all-PP-0 forced turn records nothing", () => {
    const forced = decide(rules(PROTECT, { pp: [0, 0, 0, 0] } as never), createFactoryAiBattleHistory(rules(0)), true);
    expect(forced.phase).toBe("forced-move");
    expect(forced.history.usedMoves[0]).toEqual([]);
  });

  it("AI switch turn (Perish Song due): the player's Protect is not recorded, and the next chooser turn scores Solar Beam 100", () => {
    let history = createFactoryAiBattleHistory(rules(PERISH_SONG));
    history = decide(rules(PERISH_SONG), history).history;
    history = decide(rules(TACKLE), history).history;
    expect(history.usedMoves[0]).toEqual([PERISH_SONG, TACKLE]);

    const t4 = decide(rules(PROTECT, PERISH_DUE, true), history);
    expect(t4.phase).toBe("switch");
    expect(t4.history.usedMoves[0]).toEqual([PERISH_SONG, TACKLE]);

    const t5 = decide(rules(TACKLE), t4.history);
    expect(t5.history.usedMoves[0]).toEqual([PERISH_SONG, TACKLE]);
    expect(chooserScores(t5)).toEqual([100, 100, 100, 100]);
  });

  it("sync records by default; recordTargetMove: false leaves the history untouched", () => {
    const base = createFactoryAiBattleHistory(rules(0));
    expect(syncFactoryAiBattleHistory(base, rules(TACKLE)).usedMoves[0]).toEqual([TACKLE]);
    expect(syncFactoryAiBattleHistory(base, rules(TACKLE), { recordTargetMove: false }).usedMoves[0]).toEqual([]);
  });

  it.each(ROM_DECISIONS)("%s: scores, draw count and rng endpoint match the ROM", (_lab, before, last, turn, startRng, scores, endRng, romMove) => {
    const rulesContext = rules(last, {}, false, turn);
    let history = createFactoryAiBattleHistory(rulesContext);
    for (const move of before) history = syncFactoryAiBattleHistory(history, rules(move));
    const result = decide(rulesContext, history, false, startRng);
    expect(chooserScores(result)).toEqual(scores);
    expect(result.rng.calls).toBe(5);
    expect(result.rng.value).toBe(endRng);
    const chosen = moveTurn(result);
    expect(chosen.trace.tie.modulus).toBe(scores.filter((score) => score === Math.max(...scores)).length);
    const decision = chosen.submission.decision;
    if (decision.kind !== "use-move") throw new Error("expected a move decision");
    expect(FOE_MOVES[decision.moveSlot]).toBe(romMove);
  });
});
