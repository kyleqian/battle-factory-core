import { describe, expect, it } from "vitest";
import { chooseFactoryAiScoredDecision, type FactoryAiScoredView } from "../src/engine/factoryAiDecisionPolicy.ts";
import {
  AI_WEATHER_HAIL,
  AI_WEATHER_RAIN,
  AI_WEATHER_SANDSTORM,
  AI_WEATHER_SUN,
  runCheckBadMovePreamble,
  type FactoryAiCheckBadMoveAttacker,
  type FactoryAiCheckBadMoveRoarTarget,
} from "../src/engine/factoryAiCheckBadMove.ts";
import { createBattleCommandRequest } from "../src/engine/battleDecisionBoundary.ts";
import { DEFAULT_STAT_STAGE } from "../src/engine/damageCalc.ts";

// docs/aif1-ai-funcresult-carry.md. AI_THINKING_STRUCT->funcResult is zeroed once per decision (BattleAI_SetupAIData, battle_ai_script_commands.c:319) and
// never reset between slots or scripts, so AI_CheckViability starts with whatever the last AI_CheckBadMove / AI_TryToFaint command left. When every TryToFaint
// slot takes if_can_faint (no write), that is CheckBadMove's last get_ability AI_TARGET (battle_ai_scripts.s:93).
//
// Mechanic Lab ROM runs (battle-scene-off, challengeNum 7, overrides.parties): player Ninjask L5 (Speed Boost = ability id 3, the AI_WEATHER_HAIL value; its
// level and Speed make it faster than the user, all four moves Sand-Attack), opponent L10 [Fly, Steel Wing, Aerial Ace, Drill Peck], clear weather. Every
// slot can faint the Ninjask, so TryToFaint writes nothing and the Fly slot (CheckViability, slot 0) reads hail. AI_CV_SemiInvulnerable's hail branch
// goes to CheckSandstormTypes: a Steel (Skarmory) user matches, so TryEncourage rolls once (+1 when the roll % 256 >= 80). A Normal/Flying Pidgeot
// (control, same carried 3) does not match and rolls nothing.
//   skarmory seed 1: ROM scores 104 x4, 9 draws from the turn-number draw (turn 1, switch 2, simulatedRNG 4, roll 1, tie 1), rng 3693657463
//   skarmory seed 4: ROM scores 105 104 104 104, 9 draws, rng 994190313 (roll >= 80)
//   pidgeot  seed 1: ROM scores 104 x4, 8 draws, rng 3644022420 (no roll)
// The draws before the policy (turn number + two switch checks) are 3, so the policy starts at step 3 of the ROM's chain.
const request = createBattleCommandRequest({
  kind: "command",
  requestId: 1,
  side: "trainer",
  battler: 1,
  legalDecisions: ([0, 1, 2, 3] as const).map((moveSlot) => ({ kind: "use-move" as const, moveSlot, targetBattler: 0 as const })),
});
const NEUTRAL_STAGES = Object.freeze({
  atk: DEFAULT_STAT_STAGE,
  def: DEFAULT_STAT_STAGE,
  spAtk: DEFAULT_STAT_STAGE,
  spDef: DEFAULT_STAT_STAGE,
  speed: DEFAULT_STAT_STAGE,
  acc: DEFAULT_STAT_STAGE,
  evasion: DEFAULT_STAT_STAGE,
});

function view(user: "skarmory" | "pidgeot"): FactoryAiScoredView {
  return Object.freeze({
    schema: "factory-ai-scored-view/v1",
    mode: "factory-level-50-singles",
    active: Object.freeze({ aiBattler: 1 as const, targetBattler: 0 as const }),
    factory: Object.freeze({ levelMode: 0 as const, battleMode: 0 as const, factoryWinStreak: 28, trainerOpponentId: 222 }),
    moves: [19, 211, 332, 65] as const, // Fly, Steel Wing, Aerial Ace, Drill Peck
    attacker: Object.freeze(
      user === "skarmory"
        ? {
          types: ["TYPE_STEEL", "TYPE_FLYING"] as const,
          attack: 33, defense: 36, spAttack: 16, spDefense: 22, speed: 17, level: 10,
          statStages: NEUTRAL_STAGES, isFirstTurn: 2, hp: 36, maxHp: 36, ability: "ABILITY_KEEN_EYE",
        }
        : {
          types: ["TYPE_NORMAL", "TYPE_FLYING"] as const,
          attack: 33, defense: 23, spAttack: 22, spDefense: 22, speed: 20, level: 10,
          statStages: NEUTRAL_STAGES, isFirstTurn: 2, hp: 39, maxHp: 39, ability: "ABILITY_KEEN_EYE",
        },
    ),
    target: Object.freeze({
      species: 302, // Ninjask: single ability Speed Boost, so get_ability needs no guess
      types: ["TYPE_BUG", "TYPE_FLYING"] as const,
      attack: 15, defense: 11, spAttack: 11, spDefense: 11, speed: 25, level: 5,
      statStages: NEUTRAL_STAGES, isFirstTurn: 2, hp: 22, maxHp: 22,
      ability: "ABILITY_SPEED_BOOST", knownAbility: null, lastUsedMoveId: 0, knownMoveIds: [],
    }),
  });
}

describe("CheckBadMove's last funcResult reaches AI_CheckViability when TryToFaint writes nothing (ROM labs)", () => {
  it.each([
    // [user, seed, policyStartRng, ROM scores, ROM final rng, policy draws (simulatedRNG 4 + roll + tie)]
    ["skarmory", 1, 1_721_516_049, [104, 104, 104, 104], 3_693_657_463, 6],
    ["skarmory", 4, 2_512_997_011, [105, 104, 104, 104], 994_190_313, 6],
    ["pidgeot", 1, 1_721_516_049, [104, 104, 104, 104], 3_644_022_420, 5],
  ] as const)("%s seed %i matches the ROM's scores, draw count and RNG endpoint", (user, _seed, start, scores, endRng, draws) => {
    const result = chooseFactoryAiScoredDecision({ view: view(user), request, rng: { value: start, calls: 0 } });
    expect(result.trace.slotScores.map((slot) => slot.finalScore)).toEqual(scores);
    expect(result.trace.draws).toHaveLength(draws);
    expect(result.rng.value).toBe(endRng);
  });
});

const CBM_ATTACKER: FactoryAiCheckBadMoveAttacker = {
  atkStage: DEFAULT_STAT_STAGE,
  defStage: DEFAULT_STAT_STAGE,
  hp: 100,
  maxHp: 100,
};
function cbmTarget(over: Partial<FactoryAiCheckBadMoveRoarTarget> = {}): FactoryAiCheckBadMoveRoarTarget {
  return {
    species: 302, // Ninjask
    types: ["TYPE_BUG", "TYPE_FLYING"],
    realAbility: "ABILITY_SPEED_BOOST",
    knownAbility: null,
    atkStage: DEFAULT_STAT_STAGE,
    defStage: DEFAULT_STAT_STAGE,
    ...over,
  } as FactoryAiCheckBadMoveRoarTarget;
}
function cbm(moveId: number, target = cbmTarget(), carry?: 0 | 1 | 2 | 3) {
  const result = runCheckBadMovePreamble({
    rng: { value: 1, calls: 0 },
    moveId,
    target,
    attacker: CBM_ATTACKER,
    drawOrdinalStart: 1,
    reasonPrefix: "probe",
    ...(carry === undefined ? {} : { funcResultCarry: carry }),
    mostPowerfulFuncResult: () => AI_WEATHER_SANDSTORM,
  });
  if (result.kind !== "scored") throw new Error("expected scored");
  return result;
}

describe("runCheckBadMovePreamble funcResultAfter (battle_ai_scripts.s:51-93 + per-effect writes)", () => {
  it("ends on the target-ability read: Speed Boost is id 3", () => {
    expect(cbm(33).funcResultAfter).toBe(AI_WEATHER_HAIL); // Tackle
    expect(cbm(19).funcResultAfter).toBe(AI_WEATHER_HAIL); // Fly (no CBM handler)
  });
  it("a target ability id outside 0..3 leaves an out-of-range value", () => {
    expect(cbm(33, cbmTarget({ species: 1, realAbility: "ABILITY_OVERGROW" })).funcResultAfter).toBeUndefined();
  });
  it("the x0 exit leaves get_how_powerful_move_is; OHKO moves skip that write and keep the carry-in", () => {
    // Earthquake into a pure Flying target: x0 -> Score_Minus10 right after the :55 classification (the AI probe only sees x0 on a single type).
    const flying = cbmTarget({ types: ["TYPE_FLYING", "TYPE_FLYING"] });
    expect(cbm(89, flying, AI_WEATHER_HAIL).funcResultAfter).toBe(AI_WEATHER_SANDSTORM);
    // Fissure (x0 vs Flying) goes to the x0 check without get_how_powerful_move_is.
    const fissure = cbm(90, flying, AI_WEATHER_RAIN);
    expect(fissure.scoreDelta).toBe(-10);
    expect(fissure.funcResultAfter).toBe(AI_WEATHER_RAIN);
  });
  it("weather moves write the real weather, otherwise keep the stale ability value", () => {
    expect(cbm(240).funcResultAfter).toBe(AI_WEATHER_HAIL); // Rain Dance, clear weather
    const withSun = runCheckBadMovePreamble({
      rng: { value: 1, calls: 0 },
      moveId: 240,
      target: cbmTarget(),
      attacker: { ...CBM_ATTACKER, currentWeather: AI_WEATHER_SUN },
      drawOrdinalStart: 1,
      reasonPrefix: "probe",
    });
    if (withSun.kind !== "scored") throw new Error("expected scored");
    expect(withSun.funcResultAfter).toBe(AI_WEATHER_SUN);
  });
  it("Toxic writes the target's types before its own get_ability", () => {
    // Poison-type target: get_target_type1 = 3 then Score_Minus10 exits before get_ability.
    const poison = cbm(92, cbmTarget({ types: ["TYPE_POISON", "TYPE_GRASS"] }));
    expect(poison.scoreDelta).toBe(-10);
    expect(poison.funcResultAfter).toBe(AI_WEATHER_HAIL);
  });
});
