import { describe, expect, it } from "vitest";
import { runCheckViability, runCvAccuracyUp, runCvSpAtkDown, AI_CHECK_VIABILITY_TABLE_EFFECTS } from "../src/engine/factoryAiCheckViability.ts";
import { MOVES_BY_ID, firstMoveIdWithEffect } from "../src/engine/factoryAiCheckBadMove.ts";

const MOVE_SURF = 57; // EFFECT_HIT -- no if_effect table entry
const MOVE_ROCK_SLIDE = 157; // EFFECT_FLINCH_HIT -- no entry
const MOVE_BODY_SLAM = 34; // EFFECT_PARALYZE_HIT -- no entry
const MOVE_THUNDERBOLT = 85; // EFFECT_PARALYZE_HIT -- no entry
const MOVE_TOXIC = 92; // EFFECT_TOXIC -> AI_CV_Toxic

// Inverted barrier property: with every `AI_CHECK_VIABILITY_TABLE_EFFECTS`
// member ported (122/122), no move whose effect has a dispatch entry can halt
// the machine anymore. Each formerly-"still unported example" pin now asserts
// this across the whole table instead of a single effect (the CBM 109/109
// precedent, applied to CV). `run` is the caller's `run(rng, moveId)` helper.
function expectNoUnportedViabilityBarrier(run: (rng: { value: number; calls: number }, moveId: number) => unknown): void {
  for (const effect of AI_CHECK_VIABILITY_TABLE_EFFECTS) {
    const moveId = firstMoveIdWithEffect(effect);
    if (moveId === undefined) continue; // vestigial effects (ACCURACY_UP etc.) are pinned via exports
    const result = run({ value: 1, calls: 0 }, moveId);
    expect(result).toMatchObject({ kind: "scored" });
  }
}

// Neutral speed/stage battlers for the tests above that don't exercise
// AI_CV_SpeedDown -- the describe block below owns that handler's own battlers.
// types/isFirstTurn/evasionStage/accStage/hp/maxHp are irrelevant to these
// no-table-entry/barrier cases but required by the widened battler shape
// (entry 466 added isFirstTurn, entry 467 added evasionStage/accStage, this
// entry adds hp/maxHp).
const NEUTRAL_BATTLER = Object.freeze({
  speed: 100,
  speedStage: 6,
  types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
  isFirstTurn: 0,
  evasionStage: 6,
  accStage: 6,
  atkStage: 6,
  defStage: 6,
  spDefStage: 6,
  hp: 100,
  maxHp: 100,
  moves: [MOVE_SURF, MOVE_ROCK_SLIDE, MOVE_BODY_SLAM, MOVE_THUNDERBOLT] as const,
});

describe("AI_CV_Counter (docs/factory-ai-checkviability-ground-truth.md §34)", () => {
  const MOVE_COUNTER = 68;
  const MOVE_MIRROR_COAT = 243;
  const MOVE_TACKLE = 33; // nonzero-power physical
  const MOVE_WATER_GUN = 55; // nonzero-power special

  function counterRun(
    rngValue: number,
    attackerOverrides: Record<string, unknown> = {},
    targetOverrides: Record<string, unknown> = {},
  ) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_COUNTER,
      attacker: {
        ...NEUTRAL_BATTLER,
        moves: [MOVE_COUNTER, 150, 150, 150] as const,
        ...attackerOverrides,
      },
      target: {
        ...NEUTRAL_BATTLER,
        types: ["TYPE_WATER", "TYPE_WATER"] as const,
        lastUsedMoveId: MOVE_TACKLE,
        ...targetOverrides,
      },
      staleFuncResultFallback: 3,
      drawOrdinalStart: 1,
      reasonPrefix: "counter",
    });
  }

  it.each([
    ["sleep", { isAsleep: true }],
    ["infatuation", { isInfatuated: true }],
    ["confusion", { isConfused: true }],
  ])("%s gate JUMPs immediately to ScoreDown1", (_label, targetOverrides) => {
    expect(counterRun(1, {}, targetOverrides)).toMatchObject({
      kind: "scored",
      scoreDelta: -1,
      draws: [],
      funcResultAfter: 3,
    });
  });

  it("HP >30 and >50 JUMP over both HP rolls", () => {
    const result = counterRun(1, { hp: 100, maxHp: 100 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((draw) => draw.kind)).toEqual(["counter-physical-roll"]);
  });

  it("HP <=30 FALLS THROUGH to both HP rolls, driving each random JUMP polarity", () => {
    const jumped = counterRun(31, { hp: 30, maxHp: 100 });
    if (jumped.kind !== "scored") throw new Error("unreachable");
    expect(jumped.draws.slice(0, 2).map((draw) => draw.kind)).toEqual([
      "counter-low-hp-roll",
      "counter-mid-hp-roll",
    ]);
    expect(jumped.draws[0]).toMatchObject({ jumped: true });

    const fellThrough = counterRun(1, { hp: 30, maxHp: 100 });
    if (fellThrough.kind !== "scored") throw new Error("unreachable");
    expect(fellThrough.draws[0]).toMatchObject({ jumped: false });
  });

  it("HP in (30,50] skips the first HP roll and FALLS THROUGH to the second", () => {
    const jumped = counterRun(3, { hp: 40, maxHp: 100 });
    const fellThrough = counterRun(1, { hp: 40, maxHp: 100 });
    if (jumped.kind !== "scored" || fellThrough.kind !== "scored") throw new Error("unreachable");
    expect(jumped.draws[0]).toMatchObject({ kind: "counter-mid-hp-roll", jumped: true });
    expect(fellThrough.draws[0]).toMatchObject({ kind: "counter-mid-hp-roll", jumped: false });
  });

  it("pinned odd-address Counter3 if_has_move cannot see Mirror Coat and falls through", () => {
    const result = counterRun(1, {
      moves: [MOVE_COUNTER, MOVE_MIRROR_COAT, 150, 150],
    }, {
      isTaunted: true,
      lastUsedMoveId: MOVE_WATER_GUN,
    });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((draw) => draw.kind)).toEqual(["counter-taunt-roll"]);
    expect(result).toMatchObject({ scoreDelta: 0, funcResultAfter: undefined });
    expect(result.draws.map((draw) => draw.kind)).not.toContain("counter-bonus-roll");
  });

  it("nonzero-power physical last move FALLS THROUGH the type gate and drives both roll polarities", () => {
    const jumped = counterRun(3);
    const fellThrough = counterRun(1);
    expect(jumped).toMatchObject({ kind: "scored", scoreDelta: 0 });
    expect(fellThrough).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (jumped.kind !== "scored" || fellThrough.kind !== "scored") throw new Error("unreachable");
    expect(jumped.draws[0]).toMatchObject({ kind: "counter-physical-roll", jumped: true });
    expect(fellThrough.draws[0]).toMatchObject({ kind: "counter-physical-roll", jumped: false });
  });

  it("nonzero-power special last move JUMPs to ScoreDown1 without a type-tail draw", () => {
    expect(counterRun(1, {}, { lastUsedMoveId: MOVE_WATER_GUN })).toMatchObject({
      kind: "scored",
      scoreDelta: -1,
      draws: [],
    });
  });

  it("Taunt FALLTHROUGH drives its roll; not-taunted JUMPs over it", () => {
    const taunted = counterRun(1, {}, { isTaunted: true });
    const clear = counterRun(1);
    if (taunted.kind !== "scored" || clear.kind !== "scored") throw new Error("unreachable");
    expect(taunted.draws.map((draw) => draw.kind)).toEqual([
      "counter-taunt-roll",
      "counter-physical-roll",
    ]);
    expect(clear.draws.map((draw) => draw.kind)).toEqual(["counter-physical-roll"]);
    const tauntJump = counterRun(3, {}, { isTaunted: true });
    if (tauntJump.kind !== "scored") throw new Error("unreachable");
    expect(tauntJump.draws[0]).toMatchObject({ kind: "counter-taunt-roll", jumped: true });
  });

  it("zero-power path preserves Emerald's non-BUGFIX physical-type JUMPs", () => {
    const type1 = counterRun(1, {}, {
      lastUsedMoveId: 0,
      types: ["TYPE_NORMAL", "TYPE_WATER"],
    });
    const type2 = counterRun(1, {}, {
      lastUsedMoveId: 0,
      types: ["TYPE_WATER", "TYPE_STEEL"],
    });
    expect(type1).toMatchObject({ kind: "scored", scoreDelta: 0, draws: [], funcResultAfter: 0 });
    expect(type2).toMatchObject({ kind: "scored", scoreDelta: 0, draws: [], funcResultAfter: undefined });
  });

  it("zero-power, both-special path drives target-type and bonus roll JUMP/FALLTHROUGH", () => {
    const targetJump = counterRun(31, {}, { lastUsedMoveId: 0 });
    if (targetJump.kind !== "scored") throw new Error("unreachable");
    expect(targetJump.draws).toHaveLength(1);
    expect(targetJump.draws[0]).toMatchObject({ kind: "counter-target-type-roll", jumped: true });

    const fallthrough = counterRun(8, {}, { lastUsedMoveId: 0 });
    if (fallthrough.kind !== "scored") throw new Error("unreachable");
    expect(fallthrough.draws.map((draw) => draw.kind)).toEqual([
      "counter-target-type-roll",
      "counter-bonus-roll",
    ]);
    expect(fallthrough.draws[0]).toMatchObject({ jumped: false });
  });

  it("no table effect can halt the machine anymore (inverted barrier property)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

function run(rng: { value: number; calls: number }, moveId: number) {
  return runCheckViability({
    rng,
    moveId,
    attacker: NEUTRAL_BATTLER,
    target: NEUTRAL_BATTLER,
    drawOrdinalStart: 1,
    reasonPrefix: "test-slot",
  });
}

describe("AI_CheckViability dispatch shell (docs/factory-ai-ground-truth.md §4 item 5)", () => {
  it.each([
    ["Surf (EFFECT_HIT)", MOVE_SURF],
    ["Rock Slide (EFFECT_FLINCH_HIT)", MOVE_ROCK_SLIDE],
    ["Body Slam (EFFECT_PARALYZE_HIT)", MOVE_BODY_SLAM],
    ["Thunderbolt (EFFECT_PARALYZE_HIT)", MOVE_THUNDERBOLT],
  ])("falls through to zero score/zero draws for a no-table-entry move: %s", (_label, moveId) => {
    const rng = { value: 12345, calls: 0 };
    const result = run(rng, moveId);
    expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: 0 });
  });

  it("halts with a named unsupported-branch barrier for a move whose effect has an if_effect table entry", () => {
    expectNoUnportedViabilityBarrier(run);
  });

  it("ports Toxic instead of treating every table effect as a barrier", () => {
    const result = run({ value: 1, calls: 0 }, MOVE_TOXIC);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, draws: [] });
  });
});

describe("AI_CV_Sleep (docs/factory-ai-checkviability-ground-truth.md §29)", () => {
  const MOVE_SING = 47;
  const MOVE_DREAM_EATER = 138;
  const MOVE_NIGHTMARE = 171;

  function sleepRun(rngValue: number, knownMoves: readonly number[]) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_SING,
      attacker: NEUTRAL_BATTLER,
      target: { ...NEUTRAL_BATTLER, knownMoves },
      drawOrdinalStart: 1,
      reasonPrefix: "sleep",
    });
  }

  it("neither Dream Eater nor Nightmare known: both scans FALL THROUGH, goto End makes zero draws", () => {
    expect(sleepRun(1, [MOVE_SURF])).toMatchObject({
      kind: "scored",
      scoreDelta: 0,
      draws: [],
    });
  });

  it.each([
    ["Dream Eater", [MOVE_DREAM_EATER]],
    ["Nightmare after a nonmatching earlier move", [MOVE_SURF, MOVE_NIGHTMARE]],
  ])("%s reaches the single random site; roll < 128 JUMPs to End and skips +1", (_label, knownMoves) => {
    // seed 3 -> high-half 50515, low byte 83.
    const result = sleepRun(3, knownMoves);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "sleep-roll", succeeded: false });
  });

  it("roll >= 128 FALLS THROUGH and applies +1", () => {
    // seed 1 -> high-half 16838, low byte 198.
    const result = sleepRun(1, [MOVE_DREAM_EATER]);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "sleep-roll", succeeded: true });
  });

  it("leaves the next unported CV table effect behind the generic barrier", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

describe("AI_CV_Roar (docs/factory-ai-checkviability-ground-truth.md §30)", () => {
  const MOVE_ROAR = 46;

  function roarRun(rngValue: number, targetOverrides: Record<string, number> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_ROAR,
      attacker: NEUTRAL_BATTLER,
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      drawOrdinalStart: 1,
      reasonPrefix: "roar",
    });
  }

  it("ATK/DEF/SPATK/SPDEF/EVASION gates each JUMP when that target stage is >8", () => {
    for (const field of ["atkStage", "defStage", "spAtkStage", "spDefStage", "evasionStage"] as const) {
      const result = roarRun(3, { [field]: 9 });
      expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "roar-roll", succeeded: false });
    }
  });

  it("all five stage gates FALL THROUGH at the exact threshold 8, applying -3 with no draw", () => {
    expect(roarRun(1, {
      atkStage: 8,
      defStage: 8,
      spAtkStage: 8,
      spDefStage: 8,
      evasionStage: 8,
    })).toMatchObject({
      kind: "scored",
      scoreDelta: -3,
      draws: [],
    });
  });

  it("raised-stage roll <128 JUMPs to End and skips +2", () => {
    // seed 3 -> high-half 50515, low byte 83.
    const result = roarRun(3, { atkStage: 9 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "roar-roll", succeeded: false });
  });

  it("raised-stage roll >=128 FALLS THROUGH and applies +2", () => {
    // seed 1 -> high-half 16838, low byte 198.
    const result = roarRun(1, { evasionStage: 9 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "roar-roll", succeeded: true });
  });

  it("leaves Haze behind the same generic CV barrier", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

describe("AI_CV_Paralyze (docs/factory-ai-checkviability-ground-truth.md §31)", () => {
  const MOVE_THUNDER_WAVE = 86;

  function paralyzeRun(
    rngValue: number,
    attackerOverrides: Record<string, number> = {},
    targetOverrides: Record<string, number> = {},
  ) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_THUNDER_WAVE,
      attacker: { ...NEUTRAL_BATTLER, speed: 100, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, speed: 50, ...targetOverrides },
      drawOrdinalStart: 1,
      reasonPrefix: "paralyze",
    });
  }

  it("target-faster gate JUMPs to the random site; roll <20 JUMPs to End at zero", () => {
    const result = paralyzeRun(13, { speed: 50 }, { speed: 100 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "paralyze-roll", succeeded: false });
  });

  it("target-faster gate JUMPs to the random site; roll >=20 FALLS THROUGH to +3", () => {
    const result = paralyzeRun(1, { speed: 50 }, { speed: 100 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "paralyze-roll", succeeded: true });
  });

  it("target-not-faster FALLTHROUGH and own HP >70 JUMPs to End at zero", () => {
    expect(paralyzeRun(1, { hp: 71 })).toMatchObject({
      kind: "scored",
      scoreDelta: 0,
      draws: [],
    });
  });

  it.each([70, 1])("target-not-faster and own HP %i%% (not >70) FALL THROUGH to -1", (hp) => {
    expect(paralyzeRun(1, { hp })).toMatchObject({
      kind: "scored",
      scoreDelta: -1,
      draws: [],
    });
  });

  it("an exact Speed tie burns the source turn-order tie draw before following its selected polarity", () => {
    const result = paralyzeRun(1, { speed: 100 }, { speed: 100 });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "target-faster-tie" });
    expect(result.rng.calls).toBeGreaterThanOrEqual(1);
  });

  it("leaves Haze behind the same generic CV barrier", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

describe("AI_CV_Confuse (docs/factory-ai-checkviability-ground-truth.md §32)", () => {
  const MOVE_CONFUSE_RAY = 109;

  function confuseRun(rngValue: number, targetHp: number) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_CONFUSE_RAY,
      attacker: NEUTRAL_BATTLER,
      target: { ...NEUTRAL_BATTLER, hp: targetHp, maxHp: 100 },
      drawOrdinalStart: 1,
      reasonPrefix: "confuse",
    });
  }

  it("target HP >70 JUMPs to End with zero score and zero draws", () => {
    expect(confuseRun(1, 71)).toMatchObject({
      kind: "scored",
      scoreDelta: 0,
      draws: [],
    });
  });

  it("target HP 70 FALLS THROUGH; roll <128 JUMPs over the first -1", () => {
    const result = confuseRun(3, 70); // low byte 83
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "confuse-roll", jumped: true });
  });

  it("roll >=128 FALLS THROUGH to the first -1", () => {
    const result = confuseRun(1, 70); // low byte 198
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "confuse-roll", jumped: false });
  });

  it("target HP >50 JUMPs after the roll; exact 50 FALLS THROUGH to the second -1", () => {
    expect(confuseRun(3, 51)).toMatchObject({ kind: "scored", scoreDelta: 0 });
    expect(confuseRun(3, 50)).toMatchObject({ kind: "scored", scoreDelta: -1 });
  });

  it("target HP >30 JUMPs after the second -1; exact 30 FALLS THROUGH to the third -1", () => {
    expect(confuseRun(3, 31)).toMatchObject({ kind: "scored", scoreDelta: -1 });
    expect(confuseRun(3, 30)).toMatchObject({ kind: "scored", scoreDelta: -2 });
  });

  it("leaves Haze behind the same generic CV barrier", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

describe("AI_CV_Swagger (docs/factory-ai-checkviability-ground-truth.md §33)", () => {
  const MOVE_SWAGGER = 207;
  const MOVE_PSYCH_UP = 244;

  function swaggerRun(input: Readonly<{
    rngValue?: number;
    attackerMoves?: readonly [number, number, number, number];
    battleTurnCount?: number;
    targetAtkStage?: number;
    targetHp?: number;
    staleFuncResultFallback?: 0 | 1 | 2 | 3;
  }> = {}) {
    return runCheckViability({
      rng: { value: input.rngValue ?? 1, calls: 0 },
      moveId: MOVE_SWAGGER,
      attacker: {
        ...NEUTRAL_BATTLER,
        moves: input.attackerMoves ?? [MOVE_SWAGGER, MOVE_SURF, MOVE_ROCK_SLIDE, MOVE_BODY_SLAM],
        battleTurnCount: input.battleTurnCount,
      },
      target: {
        ...NEUTRAL_BATTLER,
        atkStage: input.targetAtkStage ?? 6,
        hp: input.targetHp ?? 100,
        maxHp: 100,
      },
      staleFuncResultFallback: input.staleFuncResultFallback,
      drawOrdinalStart: 1,
      reasonPrefix: "swagger",
    });
  }

  it("no Psych Up FALLS THROUGH to Swagger's roll; low byte <128 JUMPs over +1 into Confuse", () => {
    const result = swaggerRun({ rngValue: 3 }); // low byte 83
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "swagger-roll", jumped: true });
  });

  it("no Psych Up and low byte >=128 FALLS THROUGH to +1 before the Confuse tail", () => {
    const result = swaggerRun({ rngValue: 1 }); // low byte 198
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "swagger-roll", jumped: false });
  });

  it("the no-Psych-Up path enters Confuse: target HP <=70 FALLS THROUGH to its independent roll", () => {
    const result = swaggerRun({ rngValue: 1, targetHp: 70 });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((draw) => draw.kind)).toEqual(["swagger-roll", "confuse-roll"]);
  });

  it("Psych Up present and target ATK >3 JUMPs directly to -5 without get_turn_count", () => {
    const result = swaggerRun({
      attackerMoves: [MOVE_SWAGGER, MOVE_PSYCH_UP, MOVE_SURF, MOVE_ROCK_SLIDE],
      targetAtkStage: 4,
      battleTurnCount: 2,
      staleFuncResultFallback: 3,
    });
    expect(result).toMatchObject({
      kind: "scored",
      scoreDelta: -5,
      draws: [],
      funcResultAfter: 3,
    });
  });

  it("target ATK exactly 3 FALLS THROUGH to +3; turn count 0 FALLS THROUGH to another +2", () => {
    expect(swaggerRun({
      attackerMoves: [MOVE_SWAGGER, MOVE_PSYCH_UP, MOVE_SURF, MOVE_ROCK_SLIDE],
      targetAtkStage: 3,
      battleTurnCount: 0,
      staleFuncResultFallback: 3,
    })).toMatchObject({
      kind: "scored",
      scoreDelta: 5,
      draws: [],
      funcResultAfter: 0,
    });
  });

  it("after +3, nonzero turn count JUMPs to End and get_turn_count overwrites funcResult", () => {
    expect(swaggerRun({
      attackerMoves: [MOVE_SWAGGER, MOVE_PSYCH_UP, MOVE_SURF, MOVE_ROCK_SLIDE],
      targetAtkStage: 2,
      battleTurnCount: 2,
      staleFuncResultFallback: 0,
    })).toMatchObject({
      kind: "scored",
      scoreDelta: 3,
      draws: [],
      funcResultAfter: 2,
    });
  });

  it("no-Psych-Up path preserves the incoming funcResult carry", () => {
    expect(swaggerRun({ staleFuncResultFallback: 3 })).toMatchObject({
      kind: "scored",
      funcResultAfter: 3,
    });
  });

  it("leaves Haze behind the same generic CV barrier", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

describe("AI_CV_Toxic (data/battle_ai_scripts.s:1353-1371)", () => {
  function toxicRun(input: Readonly<{
    rngValue?: number;
    attackerHp?: number;
    targetHp?: number;
    moves: readonly [number, number, number, number];
  }>) {
    return runCheckViability({
      rng: { value: input.rngValue ?? 1, calls: 0 },
      moveId: MOVE_TOXIC,
      attacker: { ...NEUTRAL_BATTLER, hp: input.attackerHp ?? 100, moves: input.moves },
      target: { ...NEUTRAL_BATTLER, hp: input.targetHp ?? 100 },
      drawOrdinalStart: 1,
      reasonPrefix: "toxic",
    });
  }

  it("jumps directly to Toxic3 with no attacking moves, then ends with no partner effect", () => {
    const result = toxicRun({ moves: [MOVE_TOXIC, MOVE_TOXIC, MOVE_TOXIC, MOVE_TOXIC] });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, draws: [] });
  });

  it("applies the first -3 only after a low-HP user roll falls through", () => {
    const result = toxicRun({
      attackerHp: 50,
      targetHp: 100,
      moves: [MOVE_SURF, MOVE_TOXIC, MOVE_TOXIC, MOVE_TOXIC],
    });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([
      expect.objectContaining({ kind: "toxic-roll-1", randomValue: 16838, jumped: false }),
    ]);
  });

  it("applies both -3 gates in order, then Protect's +2 when all three rolls fall through", () => {
    const result = toxicRun({
      rngValue: 5,
      attackerHp: 50,
      targetHp: 50,
      moves: [MOVE_SURF, 182 /* Protect */, MOVE_TOXIC, MOVE_TOXIC],
    });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -4 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map(({ kind, randomValue }) => ({ kind, lowByte: randomValue % 256 })))
      .toEqual([
        { kind: "toxic-roll-1", lowByte: 223 },
        { kind: "toxic-roll-2", lowByte: 171 },
        { kind: "toxic-roll-3", lowByte: 229 },
      ]);
  });
});

describe("AI_CV_Protect (data/battle_ai_scripts.s:1894-1935)", () => {
  const MOVE_PROTECT = 182;
  const MOVE_LOCK_ON = 199;

  function protectRun(
    attackerPatch: Record<string, unknown> = {},
    targetPatch: Record<string, unknown> = {},
    rngValue = 1,
    staleFuncResultFallback: 0 | 1 | 2 | 3 | undefined = undefined,
  ) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_PROTECT,
      attacker: { ...NEUTRAL_BATTLER, ...attackerPatch },
      target: { ...NEUTRAL_BATTLER, lastUsedMoveId: MOVE_PROTECT, ...targetPatch },
      drawOrdinalStart: 1,
      reasonPrefix: "protect",
      ...(staleFuncResultFallback === undefined ? {} : { staleFuncResultFallback }),
    });
  }

  it("takes the ordinary +2 path and exactly one roll when protectUses is zero", () => {
    const result = protectRun();
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([
      expect.objectContaining({ kind: "protect-roll-1", randomValue: 16838, jumped: false }),
    ]);
  });

  it("applies both consecutive-Protect penalties and both source-ordered rolls", () => {
    const result = protectRun({ protectUses: 1 }, {}, 1);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map(({ kind }) => kind)).toEqual(["protect-roll-1", "protect-roll-2"]);
  });

  it("takes Protect3 and scores -2 only when the target's last move was Lock-On", () => {
    const result = protectRun({ isInfatuated: true }, { lastUsedMoveId: MOVE_LOCK_ON });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -2, draws: [] });
  });

  it("uses BattleHistory-known target moves for the Restore HP / Defense Curl early branch", () => {
    const result = protectRun({}, { knownMoves: [105 /* Recover */] });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, draws: [] });
  });

  // `get_protect_count AI_USER; if_more_than 1, AI_CV_Protect_ScoreDown2`
  // (`:1895-1896`, ISSUES #137) -- the handler's FIRST rung, above every
  // status read.
  it.each([2, 3, 5])(
    "ends at -2 with zero draws when protectUses is %i (the if_more_than 1 first rung)",
    (protectUses) => {
      const result = protectRun({ protectUses });
      expect(result).toMatchObject({ kind: "scored", scoreDelta: -2, draws: [] });
    },
  );

  it("the first rung is strictly `more_than 1`: protectUses 1 still rolls both sites", () => {
    const result = protectRun({ protectUses: 1 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map(({ kind }) => kind)).toEqual(["protect-roll-1", "protect-roll-2"]);
  });

  it("the first rung outranks every user-status route and the target's Lock-On -2", () => {
    const result = protectRun(
      { protectUses: 2, isCursed: true },
      { lastUsedMoveId: MOVE_LOCK_ON },
    );
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -2, draws: [] });
  });

  it("the first rung is writes-never: it branches above get_last_used_bank_move, so funcResult carries through", () => {
    // The target's last move is EFFECT_HIT, which IS inside the AI_WEATHER_*
    // range (-> 0), so any route that ran `get_last_used_bank_move;
    // get_move_effect_from_result` would have replaced the carry.
    const scoreDown2 = protectRun({ protectUses: 2 }, { lastUsedMoveId: MOVE_SURF }, 1, 3);
    expect(scoreDown2).toMatchObject({ kind: "scored", funcResultAfter: 3 });
    const ordinary = protectRun({ protectUses: 1 }, { lastUsedMoveId: MOVE_SURF }, 1, 3);
    expect(ordinary).toMatchObject({ kind: "scored", funcResultAfter: 0 });
    const protect3 = protectRun({ isCursed: true }, { lastUsedMoveId: MOVE_SURF }, 1, 3);
    expect(protect3).toMatchObject({ kind: "scored", funcResultAfter: 0 });
  });

  // `if_status AI_USER, STATUS1_TOXIC_POISON` / `if_status2 AI_USER,
  // STATUS2_CURSED` / `if_status3 AI_USER, STATUS3_PERISH_SONG` (`:1897-1899`,
  // ISSUES #137) -- the three AI_USER routes to AI_CV_Protect3 that sit above
  // the already-ported infatuation/leech-seed/yawn trio. Live ROM receipt for
  // the cursed one: tests/factoryAiProtectLiveReceipt.test.ts.
  it.each([
    ["isToxicPoisoned", { isToxicPoisoned: true }],
    ["isCursed", { isCursed: true }],
    ["hasPerishSong", { hasPerishSong: true }],
  ] as const)(
    "the AI USER's own %s takes AI_CV_Protect3: zero draws, no score change",
    (_label, patch) => {
      const result = protectRun(patch);
      expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, draws: [] });
    },
  );

  it.each([
    ["isToxicPoisoned", { isToxicPoisoned: true }],
    ["isCursed", { isCursed: true }],
    ["hasPerishSong", { hasPerishSong: true }],
  ] as const)(
    "the AI USER's own %s scores -2 only when the target's last move was Lock-On",
    (_label, patch) => {
      const result = protectRun(patch, { lastUsedMoveId: MOVE_LOCK_ON });
      expect(result).toMatchObject({ kind: "scored", scoreDelta: -2, draws: [] });
    },
  );

  it("reads those three off the AI USER, not the target: the same bits on the TARGET keep the +2 path", () => {
    const result = protectRun(
      {},
      { isToxicPoisoned: true, isCursed: true, hasPerishSong: true },
    );
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map(({ kind }) => kind)).toEqual(["protect-roll-1"]);
  });
});

const MOVE_STRING_SHOT = 81; // EFFECT_SPEED_DOWN
const MOVE_COTTON_SPORE = 178; // EFFECT_SPEED_DOWN_2 -- same handler, different table entry

// data/battle_ai_scripts.s:1142-1152, docs/factory-ai-checkviability-ground-truth.md §6.
describe("AI_CV_SpeedDown (docs/factory-ai-checkviability-ground-truth.md §6)", () => {
  const SPEED_BATTLER_EXTRAS = Object.freeze({
    types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0,
    evasionStage: 6,
    accStage: 6,
    atkStage: 6,
    defStage: 6,
    spDefStage: 6,
    hp: 100,
    maxHp: 100,
  });
  const FASTER_USER = Object.freeze({ speed: 120, speedStage: 6, ...SPEED_BATTLER_EXTRAS }); // AI_USER faster -> target NOT faster
  const SLOWER_USER = Object.freeze({ speed: 5, speedStage: 6, ...SPEED_BATTLER_EXTRAS }); // AI_USER slower -> target faster
  const FASTER_TARGET = Object.freeze({ speed: 120, speedStage: 6, ...SPEED_BATTLER_EXTRAS });
  const SLOWER_TARGET = Object.freeze({ speed: 5, speedStage: 6, ...SPEED_BATTLER_EXTRAS });

  it("scores a deterministic -3 with zero draws when the target is not faster (if_target_faster false)", () => {
    const rng = { value: 249_678_687, calls: 0 };
    const result = runCheckViability({
      rng,
      moveId: MOVE_STRING_SHOT,
      attacker: FASTER_USER,
      target: SLOWER_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: -3 });
  });

  it("EFFECT_SPEED_DOWN_2 dispatches through the identical handler", () => {
    const rng = { value: 249_678_687, calls: 0 };
    const result = runCheckViability({
      rng,
      moveId: MOVE_COTTON_SPORE,
      attacker: FASTER_USER,
      target: SLOWER_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: -3 });
  });

  it("draws exactly one if_random_less_than 70 roll and scores 0 when the target is faster and the roll is < 70", () => {
    // seed 4 -> randomValue 1817>>16&0xffff=... % 256 = 25 (< 70).
    const result = runCheckViability({
      rng: { value: 4, calls: 0 },
      moveId: MOVE_STRING_SHOT,
      attacker: SLOWER_USER,
      target: FASTER_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(0);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "speed-down-roll", succeeded: false });
    expect(result.rng.calls).toBe(1);
  });

  it("draws exactly one if_random_less_than 70 roll and scores +2 when the target is faster and the roll is >= 70", () => {
    // seed 1 -> randomValue 16838 % 256 = 198 (>= 70).
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_STRING_SHOT,
      attacker: SLOWER_USER,
      target: FASTER_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(2);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "speed-down-roll", succeeded: true });
  });

  it("an exact speed tie still burns GetWhoStrikesFirst's own Random() call, but never takes the target-faster branch (Cmd_if_user_goes matches strikesFirst===1 exactly, a tie can only resolve to 0 or 2)", () => {
    const TIED = Object.freeze({ speed: 100, speedStage: 6, ...SPEED_BATTLER_EXTRAS });
    // seed 3 -> tie-roll randomValue 50515 is ODD -> GetWhoStrikesFirst's own
    // `Random() & 1` tie-break would read as "battler2/target strikes" (2),
    // which if_target_faster's `== 1` check still treats as NOT faster.
    const oddTie = runCheckViability({
      rng: { value: 3, calls: 0 },
      moveId: MOVE_STRING_SHOT,
      attacker: TIED,
      target: TIED,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(oddTie.kind).toBe("scored");
    if (oddTie.kind !== "scored") throw new Error("unreachable");
    expect(oddTie.scoreDelta).toBe(-3);
    expect(oddTie.draws).toHaveLength(1);
    expect(oddTie.draws[0]).toMatchObject({ kind: "target-faster-tie", strikesFirst: 2 });
    expect(oddTie.rng.calls).toBe(1);

    // seed 8 -> tie-roll randomValue 3634 is EVEN -> strikesFirst stays 0.
    const evenTie = runCheckViability({
      rng: { value: 8, calls: 0 },
      moveId: MOVE_STRING_SHOT,
      attacker: TIED,
      target: TIED,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(evenTie.kind).toBe("scored");
    if (evenTie.kind !== "scored") throw new Error("unreachable");
    expect(evenTie.scoreDelta).toBe(-3);
    expect(evenTie.draws).toHaveLength(1);
    expect(evenTie.draws[0]).toMatchObject({ kind: "target-faster-tie", strikesFirst: 0 });
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_PURSUIT = 228; // EFFECT_PURSUIT

/** Speed/speedStage/evasionStage/accStage/hp/maxHp are irrelevant to AI_CV_Pursuit -- fixed dummy values, only `types`/`isFirstTurn` vary per test. */
function pursuitBattler(types: readonly [string, string], isFirstTurn: number) {
  return Object.freeze({ speed: 100, speedStage: 6, types, isFirstTurn, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp: 100, maxHp: 100 });
}

// data/battle_ai_scripts.s:2018-2036, docs/factory-ai-checkviability-ground-truth.md §11.1.
describe("AI_CV_Pursuit (docs/factory-ai-checkviability-ground-truth.md §11.1)", () => {
  const ATTACKER_UNUSED_TYPES = ["TYPE_DARK", "TYPE_DARK"] as const; // AI_CV_Pursuit never reads the attacker's own types

  it("turn 1 (isFirstTurn=2): deterministic zero draws/score, even against a Ghost/Psychic target", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_PURSUIT,
      attacker: pursuitBattler(ATTACKER_UNUSED_TYPES, 2),
      target: pursuitBattler(["TYPE_GHOST", "TYPE_PSYCHIC"], 0),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toMatchObject({ kind: "scored", draws: [], scoreDelta: 0 });
  });

  it("turn 2 (isFirstTurn=1): still deterministic zero draws/score against a Ghost target", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_PURSUIT,
      attacker: pursuitBattler(ATTACKER_UNUSED_TYPES, 1),
      target: pursuitBattler(["TYPE_GHOST", "TYPE_NORMAL"], 0),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toMatchObject({ kind: "scored", draws: [], scoreDelta: 0 });
  });

  it("turn 3+ (isFirstTurn=0) against a target with neither Ghost nor Psychic typing: zero draws/score (goto End)", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_PURSUIT,
      attacker: pursuitBattler(ATTACKER_UNUSED_TYPES, 0),
      target: pursuitBattler(["TYPE_NORMAL", "TYPE_NORMAL"], 0),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toMatchObject({ kind: "scored", draws: [], scoreDelta: 0 });
  });

  it.each([
    ["type1 == GHOST", ["TYPE_GHOST", "TYPE_NORMAL"] as const],
    ["type1 == PSYCHIC", ["TYPE_PSYCHIC", "TYPE_NORMAL"] as const],
    ["type2 == GHOST", ["TYPE_NORMAL", "TYPE_GHOST"] as const],
    ["type2 == PSYCHIC", ["TYPE_NORMAL", "TYPE_PSYCHIC"] as const],
  ])("turn 3+ (isFirstTurn=0), %s: reaches AI_CV_Pursuit2 and draws exactly once", (_label, targetTypes) => {
    // seed 3 -> randomValue 50515 % 256 = 83 (< 128, jumps to End, no bonus).
    const result = runCheckViability({
      rng: { value: 3, calls: 0 },
      moveId: MOVE_PURSUIT,
      attacker: pursuitBattler(ATTACKER_UNUSED_TYPES, 0),
      target: pursuitBattler(targetTypes, 0),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(0);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "pursuit-roll", succeeded: false });
    expect(result.rng.calls).toBe(1);
  });

  it("if_random_less_than 128 roll >= 128: falls through to score +1, exactly one draw", () => {
    // seed 1 -> randomValue 16838 % 256 = 198 (>= 128).
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_PURSUIT,
      attacker: pursuitBattler(ATTACKER_UNUSED_TYPES, 0),
      target: pursuitBattler(["TYPE_GHOST", "TYPE_NORMAL"], 0),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(1);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "pursuit-roll", succeeded: true });
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_SLASH = 163; // EFFECT_HIGH_CRITICAL, TYPE_NORMAL
const MOVE_KARATE_CHOP = 2; // EFFECT_HIGH_CRITICAL, TYPE_FIGHTING
const MOVE_BLAZE_KICK = 299; // EFFECT_BLAZE_KICK, TYPE_FIRE
const MOVE_POISON_TAIL = 342; // EFFECT_POISON_TAIL, TYPE_POISON

/** isFirstTurn/evasionStage/accStage/hp/maxHp are irrelevant to AI_CV_HighCrit -- fixed dummy values, only `types` vary per test. */
function highCritBattler(types: readonly [string, string]) {
  return Object.freeze({ speed: 100, speedStage: 6, types, isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp: 100, maxHp: 100 });
}

// data/battle_ai_scripts.s:1449-1461, docs/factory-ai-checkviability-ground-truth.md §11.2.
describe("AI_CV_HighCrit (docs/factory-ai-checkviability-ground-truth.md §11.2)", () => {
  it("exactly 0.25x (no STAB, double 0.5x resist): deterministic zero draws/score", () => {
    // Slash (Normal) vs Rock+Steel: 40 * 5/10 * 5/10 = 10 = AI_EFFECTIVENESS_x0_25, direct match.
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SLASH,
      attacker: highCritBattler(["TYPE_PSYCHIC", "TYPE_PSYCHIC"]),
      target: highCritBattler(["TYPE_ROCK", "TYPE_STEEL"]),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toMatchObject({ kind: "scored", draws: [], scoreDelta: 0 });
  });

  it("exactly 0.5x (no STAB, single 0.5x resist -- Onix's real Rock/Ground typing): deterministic zero draws/score", () => {
    // Slash (Normal) vs Rock+Ground: 40 * 5/10 = 20 = AI_EFFECTIVENESS_x0_5, direct match (Ground has no entry, stays 1x).
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SLASH,
      attacker: highCritBattler(["TYPE_PSYCHIC", "TYPE_PSYCHIC"]),
      target: highCritBattler(["TYPE_ROCK", "TYPE_GROUND"]),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toMatchObject({ kind: "scored", draws: [], scoreDelta: 0 });
  });

  it("0.5x via the STAB magic-number remap (60*5/10=30 -> AI_EFFECTIVENESS_x0_5): deterministic zero draws/score", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SLASH,
      attacker: highCritBattler(["TYPE_NORMAL", "TYPE_NORMAL"]), // STAB
      target: highCritBattler(["TYPE_ROCK", "TYPE_GROUND"]),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toMatchObject({ kind: "scored", draws: [], scoreDelta: 0 });
  });

  it("0.25x via the STAB magic-number remap (60*5/10*5/10=15 -> AI_EFFECTIVENESS_x0_25): deterministic zero draws/score", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SLASH,
      attacker: highCritBattler(["TYPE_NORMAL", "TYPE_NORMAL"]), // STAB
      target: highCritBattler(["TYPE_ROCK", "TYPE_STEEL"]),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toMatchObject({ kind: "scored", draws: [], scoreDelta: 0 });
  });

  it("exactly 2x (no STAB, single weak, direct match): jumps straight to AI_CV_HighCrit2, roll < 128 -> zero score, one draw", () => {
    // Karate Chop (Fighting) vs Normal (dedup'd Normal/Normal): 40 * 20/10 = 80 = AI_EFFECTIVENESS_x2.
    // seed 3 -> randomValue 50515 % 256 = 83 (< 128).
    const result = runCheckViability({
      rng: { value: 3, calls: 0 },
      moveId: MOVE_KARATE_CHOP,
      attacker: highCritBattler(["TYPE_WATER", "TYPE_WATER"]),
      target: highCritBattler(["TYPE_NORMAL", "TYPE_NORMAL"]),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(0);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "high-crit-roll", succeeded: false });
    expect(result.rng.calls).toBe(1);
  });

  it("exactly 2x, roll >= 128 -> score +1, one draw", () => {
    // seed 1 -> randomValue 16838 % 256 = 198 (>= 128).
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_KARATE_CHOP,
      attacker: highCritBattler(["TYPE_WATER", "TYPE_WATER"]),
      target: highCritBattler(["TYPE_NORMAL", "TYPE_NORMAL"]),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(1);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "high-crit-roll", succeeded: true });
  });

  it("exactly 4x (no STAB, double weak, direct match): jumps straight to AI_CV_HighCrit2, one draw", () => {
    // Karate Chop (Fighting) vs Normal+Rock (both 2x): 40 * 20/10 * 20/10 = 160 = AI_EFFECTIVENESS_x4.
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_KARATE_CHOP,
      attacker: highCritBattler(["TYPE_WATER", "TYPE_WATER"]),
      target: highCritBattler(["TYPE_NORMAL", "TYPE_ROCK"]),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "high-crit-roll" });
  });

  it("2x via the STAB magic-number remap (60*20/10=120 -> AI_EFFECTIVENESS_x2): jumps straight to AI_CV_HighCrit2, one draw", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_KARATE_CHOP,
      attacker: highCritBattler(["TYPE_FIGHTING", "TYPE_FIGHTING"]), // STAB
      target: highCritBattler(["TYPE_NORMAL", "TYPE_NORMAL"]),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "high-crit-roll" });
  });

  it("4x via the STAB magic-number remap (60*20/10*20/10=240 -> AI_EFFECTIVENESS_x4): jumps straight to AI_CV_HighCrit2, one draw", () => {
    const result = runCheckViability({
      rng: { value: 3, calls: 0 },
      moveId: MOVE_KARATE_CHOP,
      attacker: highCritBattler(["TYPE_FIGHTING", "TYPE_FIGHTING"]), // STAB
      target: highCritBattler(["TYPE_NORMAL", "TYPE_ROCK"]),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "high-crit-roll" });
  });

  describe("neutral/immune fallthrough (no explicit match -- the doc's own §11.2 quirk: 1 or 2 draws, not fixed)", () => {
    const NEUTRAL_TARGET = ["TYPE_GROUND", "TYPE_GROUND"] as const; // Slash (Normal) has no table entry either direction -> stays 1x
    const IMMUNE_TARGET = ["TYPE_GHOST", "TYPE_GHOST"] as const; // Normal vs Ghost = 0x

    it("first if_random_less_than 128 roll < 128: jumps to End immediately, exactly one draw, zero score", () => {
      // seed 3 -> randomValue 50515 % 256 = 83 (< 128).
      const result = runCheckViability({
        rng: { value: 3, calls: 0 },
        moveId: MOVE_SLASH,
        attacker: highCritBattler(["TYPE_PSYCHIC", "TYPE_PSYCHIC"]),
        target: highCritBattler(NEUTRAL_TARGET),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "high-crit-fallthrough-roll", jumpedToEnd: true });
      expect(result.rng.calls).toBe(1);
    });

    it("first roll >= 128, second roll (AI_CV_HighCrit2's own) < 128: falls through into the second instruction, TWO draws, zero score", () => {
      // seed 1 -> draw1 randomValue 16838 % 256 = 198 (>= 128, falls through);
      // draw2 (from the advanced rngValue) randomValue % 256 = 33 (< 128, jumps to End).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SLASH,
        attacker: highCritBattler(["TYPE_PSYCHIC", "TYPE_PSYCHIC"]),
        target: highCritBattler(NEUTRAL_TARGET),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "high-crit-fallthrough-roll", jumpedToEnd: false });
      expect(result.draws[1]).toMatchObject({ kind: "high-crit-roll", succeeded: false });
      expect(result.rng.calls).toBe(2);
    });

    it("both rolls >= 128: falls through both instructions, TWO draws, score +1", () => {
      // seed 2 -> draw1 randomValue % 256 = 140 (>= 128); draw2 randomValue % 256 = 195 (>= 128).
      const result = runCheckViability({
        rng: { value: 2, calls: 0 },
        moveId: MOVE_SLASH,
        attacker: highCritBattler(["TYPE_PSYCHIC", "TYPE_PSYCHIC"]),
        target: highCritBattler(NEUTRAL_TARGET),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(1);
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "high-crit-fallthrough-roll", jumpedToEnd: false });
      expect(result.draws[1]).toMatchObject({ kind: "high-crit-roll", succeeded: true });
    });

    it("0x immune effectiveness falls through the SAME path as neutral (not a fifth explicit branch)", () => {
      const result = runCheckViability({
        rng: { value: 3, calls: 0 },
        moveId: MOVE_SLASH,
        attacker: highCritBattler(["TYPE_PSYCHIC", "TYPE_PSYCHIC"]),
        target: highCritBattler(IMMUNE_TARGET),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "high-crit-fallthrough-roll", jumpedToEnd: true });
    });
  });

  it("EFFECT_BLAZE_KICK dispatches through the identical handler", () => {
    // Blaze Kick (Fire) vs Grass (STAB'd single weak, 60*20/10=120 -> remap x2): jumps straight to AI_CV_HighCrit2.
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_BLAZE_KICK,
      attacker: highCritBattler(["TYPE_FIRE", "TYPE_FIRE"]),
      target: highCritBattler(["TYPE_GRASS", "TYPE_NORMAL"]),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "high-crit-roll" });
  });

  it("EFFECT_POISON_TAIL dispatches through the identical handler", () => {
    // Poison Tail (Poison) vs Grass (STAB'd single weak, 60*20/10=120 -> remap x2): jumps straight to AI_CV_HighCrit2.
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_POISON_TAIL,
      attacker: highCritBattler(["TYPE_POISON", "TYPE_POISON"]),
      target: highCritBattler(["TYPE_GRASS", "TYPE_NORMAL"]),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "high-crit-roll" });
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_SWIFT = 129; // EFFECT_ALWAYS_HIT

/**
 * speed/speedStage/types/isFirstTurn/hp/maxHp are irrelevant to AI_CV_AlwaysHit --
 * fixed dummy values, only `evasionStage` (read from AI_TARGET) and
 * `accStage` (read from AI_USER) vary per test.
 */
function alwaysHitBattler(evasionStage: number, accStage: number) {
  return Object.freeze({
    speed: 100,
    speedStage: 6,
    types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0,
    evasionStage,
    accStage,
    atkStage: 6,
    defStage: 6,
    spDefStage: 6,
    hp: 100,
    maxHp: 100,
  });
}

// data/battle_ai_scripts.s:1075-1089, docs/factory-ai-checkviability-ground-truth.md §11.3/§12.1.
describe("AI_CV_AlwaysHit (docs/factory-ai-checkviability-ground-truth.md §11.3/§12.1)", () => {
  const NEUTRAL_EVASION = 6; // DEFAULT_STAT_STAGE
  const NEUTRAL_ACC = 6;

  it("neither gate true (evasion<=8, acc>=4): deterministic zero draws/score (goto End)", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SWIFT,
      attacker: alwaysHitBattler(NEUTRAL_EVASION, NEUTRAL_ACC),
      target: alwaysHitBattler(NEUTRAL_EVASION, NEUTRAL_ACC),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toMatchObject({ kind: "scored", draws: [], scoreDelta: 0 });
  });

  it.each([
    ["target evasion stage 9 (>8, not >10)", 9, NEUTRAL_ACC],
    ["target evasion stage 10 (>8, not >10)", 10, NEUTRAL_ACC],
    ["user acc stage 3 (<4, not <2)", NEUTRAL_EVASION, 3],
    ["user acc stage 2 (<4, not <2)", NEUTRAL_EVASION, 2],
  ])("%s: reaches AI_CV_AlwaysHit2 directly, roll < 100 -> zero score, one draw", (_label, evasionStage, accStage) => {
    // seed 3 -> randomValue 50515 % 256 = 83 (< 100, jumps to End, no bonus).
    const result = runCheckViability({
      rng: { value: 3, calls: 0 },
      moveId: MOVE_SWIFT,
      attacker: alwaysHitBattler(NEUTRAL_EVASION, accStage),
      target: alwaysHitBattler(evasionStage, NEUTRAL_ACC),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(0);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "always-hit-roll", succeeded: false });
    expect(result.rng.calls).toBe(1);
  });

  it.each([
    ["target evasion stage 9 (>8, not >10)", 9, NEUTRAL_ACC],
    ["target evasion stage 10 (>8, not >10)", 10, NEUTRAL_ACC],
    ["user acc stage 3 (<4, not <2)", NEUTRAL_EVASION, 3],
    ["user acc stage 2 (<4, not <2)", NEUTRAL_EVASION, 2],
  ])("%s: reaches AI_CV_AlwaysHit2 directly, roll >= 100 -> score +1, one draw", (_label, evasionStage, accStage) => {
    // seed 1 -> randomValue 16838 % 256 = 198 (>= 100).
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SWIFT,
      attacker: alwaysHitBattler(NEUTRAL_EVASION, accStage),
      target: alwaysHitBattler(evasionStage, NEUTRAL_ACC),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(1);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "always-hit-roll", succeeded: true });
  });

  describe("ScoreUp1 fallthrough (real finding beyond doc §11.3's own inline gloss -- score +1 does NOT terminate the script, it falls through into AI_CV_AlwaysHit2's own roll)", () => {
    it.each([
      ["target evasion stage 11 (>10)", 11, NEUTRAL_ACC],
      ["target evasion stage 12 (>10)", 12, NEUTRAL_ACC],
      ["user acc stage 1 (<2)", NEUTRAL_EVASION, 1],
      ["user acc stage 0 (<2)", NEUTRAL_EVASION, 0],
    ])("%s: falls through ScoreUp1 into AlwaysHit2, roll < 100 -> score +1 (not +0), exactly one draw (not zero)", (_label, evasionStage, accStage) => {
      // seed 3 -> randomValue 50515 % 256 = 83 (< 100, jumps to End after ScoreUp1's own +1).
      const result = runCheckViability({
        rng: { value: 3, calls: 0 },
        moveId: MOVE_SWIFT,
        attacker: alwaysHitBattler(NEUTRAL_EVASION, accStage),
        target: alwaysHitBattler(evasionStage, NEUTRAL_ACC),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(1);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "always-hit-roll", succeeded: false });
      expect(result.rng.calls).toBe(1);
    });

    it.each([
      ["target evasion stage 11 (>10)", 11, NEUTRAL_ACC],
      ["target evasion stage 12 (>10)", 12, NEUTRAL_ACC],
      ["user acc stage 1 (<2)", NEUTRAL_EVASION, 1],
      ["user acc stage 0 (<2)", NEUTRAL_EVASION, 0],
    ])("%s: falls through ScoreUp1 into AlwaysHit2, roll >= 100 -> score +2, exactly one draw", (_label, evasionStage, accStage) => {
      // seed 1 -> randomValue 16838 % 256 = 198 (>= 100).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SWIFT,
        attacker: alwaysHitBattler(NEUTRAL_EVASION, accStage),
        target: alwaysHitBattler(evasionStage, NEUTRAL_ACC),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(2);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "always-hit-roll", succeeded: true });
    });
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_VITAL_THROW = 233; // EFFECT_VITAL_THROW

/** types/isFirstTurn/evasionStage/accStage are irrelevant to AI_CV_VitalThrow -- fixed dummy values, only `speed`/`hp`/`maxHp` vary per test. */
function vitalThrowBattler(speed: number, hp: number, maxHp: number) {
  return Object.freeze({
    speed,
    speedStage: 6,
    types: ["TYPE_FIGHTING", "TYPE_FIGHTING"] as const,
    isFirstTurn: 0,
    evasionStage: 6,
    accStage: 6,
    atkStage: 6,
    defStage: 6,
    spDefStage: 6,
    hp,
    maxHp,
  });
}

// data/battle_ai_scripts.s:1536-1546, docs/factory-ai-checkviability-ground-truth.md §13.
describe("AI_CV_VitalThrow (docs/factory-ai-checkviability-ground-truth.md §13)", () => {
  it("target strictly faster: deterministic zero draws/score, HP is never even read (goto End before the HP check)", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_VITAL_THROW,
      attacker: vitalThrowBattler(75, 1, 100), // 1% HP -- would reach VitalThrow2 if the speed gate didn't short-circuit first.
      target: vitalThrowBattler(95, 100, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  it("an exact speed tie still burns GetWhoStrikesFirst's own Random() call, but never takes the target-faster branch (same Cmd_if_user_goes quirk runCvSpeedDown already pins)", () => {
    // seed 3 -> tie-roll randomValue 50515 is ODD -> strikesFirst=2 (still not 1).
    const oddTie = runCheckViability({
      rng: { value: 3, calls: 0 },
      moveId: MOVE_VITAL_THROW,
      attacker: vitalThrowBattler(100, 100, 100), // 100% HP -> deterministic End once past the speed gate.
      target: vitalThrowBattler(100, 100, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(oddTie.kind).toBe("scored");
    if (oddTie.kind !== "scored") throw new Error("unreachable");
    expect(oddTie.scoreDelta).toBe(0);
    expect(oddTie.draws).toHaveLength(1);
    expect(oddTie.draws[0]).toMatchObject({ kind: "target-faster-tie", strikesFirst: 2 });

    // seed 8 -> tie-roll randomValue 3634 is EVEN -> strikesFirst stays 0.
    const evenTie = runCheckViability({
      rng: { value: 8, calls: 0 },
      moveId: MOVE_VITAL_THROW,
      attacker: vitalThrowBattler(100, 100, 100),
      target: vitalThrowBattler(100, 100, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(evenTie.kind).toBe("scored");
    if (evenTie.kind !== "scored") throw new Error("unreachable");
    expect(evenTie.scoreDelta).toBe(0);
    expect(evenTie.draws).toHaveLength(1);
    expect(evenTie.draws[0]).toMatchObject({ kind: "target-faster-tie", strikesFirst: 0 });
  });

  it("HP% exactly 61 (>60): deterministic zero draws/score (if_hp_more_than AI_USER, 60 is true)", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_VITAL_THROW,
      attacker: vitalThrowBattler(100, 61, 100),
      target: vitalThrowBattler(50, 100, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  it("HP% exactly 60 (NOT >60): reaches the [40,60] midband roll, not the deterministic End", () => {
    // seed 2 -> randomValue % 256 = 140 (< 180, jumps to End), exactly one draw.
    const result = runCheckViability({
      rng: { value: 2, calls: 0 },
      moveId: MOVE_VITAL_THROW,
      attacker: vitalThrowBattler(100, 60, 100),
      target: vitalThrowBattler(50, 100, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(0);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "vital-throw-midband-roll", jumpedToEnd: true });
  });

  it("HP% exactly 40 (NOT <40): reaches the [40,60] midband roll too, same as 60", () => {
    // seed 2 -> randomValue % 256 = 140 (< 180, jumps to End), exactly one draw.
    const result = runCheckViability({
      rng: { value: 2, calls: 0 },
      moveId: MOVE_VITAL_THROW,
      attacker: vitalThrowBattler(100, 40, 100),
      target: vitalThrowBattler(50, 100, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(0);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "vital-throw-midband-roll", jumpedToEnd: true });
  });

  it("HP% exactly 39 (<40): skips the midband roll entirely, straight to AI_CV_VitalThrow2's own roll (one draw, not two)", () => {
    // seed 4 -> randomValue % 256 = 25 (< 50, jumps to End).
    const result = runCheckViability({
      rng: { value: 4, calls: 0 },
      moveId: MOVE_VITAL_THROW,
      attacker: vitalThrowBattler(100, 39, 100),
      target: vitalThrowBattler(50, 100, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(0);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "vital-throw-roll", succeeded: false });
  });

  describe("[40,60] midband roll (if_random_less_than 180)", () => {
    it("roll < 180: jumps straight to End, exactly one draw, zero score", () => {
      // seed 2 -> randomValue % 256 = 140 (< 180).
      const result = runCheckViability({
        rng: { value: 2, calls: 0 },
        moveId: MOVE_VITAL_THROW,
        attacker: vitalThrowBattler(100, 50, 100),
        target: vitalThrowBattler(50, 100, 100),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "vital-throw-midband-roll", jumpedToEnd: true });
    });

    it("roll >= 180, then AI_CV_VitalThrow2's own roll < 50: falls through both instructions, TWO draws, zero score", () => {
      // seed 1 -> draw1 randomValue % 256 = 198 (>= 180, falls through); draw2 randomValue % 256 = 33 (< 50, jumps to End).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_VITAL_THROW,
        attacker: vitalThrowBattler(100, 50, 100),
        target: vitalThrowBattler(50, 100, 100),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "vital-throw-midband-roll", jumpedToEnd: false });
      expect(result.draws[1]).toMatchObject({ kind: "vital-throw-roll", succeeded: false });
      expect(result.rng.calls).toBe(2);
    });

    it("roll >= 180, then AI_CV_VitalThrow2's own roll >= 50: falls through both instructions, TWO draws, score -1", () => {
      // seed 9 -> draw1 randomValue % 256 = 249 (>= 180); draw2 randomValue % 256 = 53 (>= 50).
      const result = runCheckViability({
        rng: { value: 9, calls: 0 },
        moveId: MOVE_VITAL_THROW,
        attacker: vitalThrowBattler(100, 50, 100),
        target: vitalThrowBattler(50, 100, 100),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-1);
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "vital-throw-midband-roll", jumpedToEnd: false });
      expect(result.draws[1]).toMatchObject({ kind: "vital-throw-roll", succeeded: true });
      expect(result.rng.calls).toBe(2);
    });
  });

  describe("<40% direct AI_CV_VitalThrow2 roll (if_random_less_than 50)", () => {
    it("roll < 50: jumps to End, exactly one draw, zero score", () => {
      // seed 4 -> randomValue % 256 = 25 (< 50).
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_VITAL_THROW,
        attacker: vitalThrowBattler(100, 20, 100),
        target: vitalThrowBattler(50, 100, 100),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "vital-throw-roll", succeeded: false });
      expect(result.rng.calls).toBe(1);
    });

    it("roll >= 50: falls through to score -1, exactly one draw", () => {
      // seed 1 -> randomValue % 256 = 198 (>= 50).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_VITAL_THROW,
        attacker: vitalThrowBattler(100, 20, 100),
        target: vitalThrowBattler(50, 100, 100),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-1);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "vital-throw-roll", succeeded: true });
      expect(result.rng.calls).toBe(1);
    });
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_GROWL_ATTACK_DOWN = 45; // EFFECT_ATTACK_DOWN
const MOVE_CHARM = 204; // EFFECT_ATTACK_DOWN_2 -- same handler, different table entry
const PHYSICAL_TYPES = ["TYPE_BUG", "TYPE_ROCK"] as const; // both in AI_CV_AttackDown_PhysicalTypeList (Shuckle-shaped)
const NON_PHYSICAL_TYPES = ["TYPE_GHOST", "TYPE_POISON"] as const; // neither in the list (Haunter-shaped), doc §14.3's own reach fixture

/** isFirstTurn/evasionStage/accStage/speed(Stage) are irrelevant to AI_CV_AttackDown -- fixed dummy values. */
function attackDownAttacker(hp: number, maxHp = 100) {
  return Object.freeze({
    speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp, maxHp,
  });
}
function attackDownTarget(atkStage: number, hp: number, types: readonly [string, string], maxHp = 100) {
  return Object.freeze({
    speed: 100, speedStage: 6, types,
    isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage, defStage: 6, spDefStage: 6, hp, maxHp,
  });
}

// data/battle_ai_scripts.s:1090-1123, docs/factory-ai-checkviability-ground-truth.md §14.1:
// the first CBM-blocked pair's own CV half (AI_CBM_AttackDown, the CBM side,
// is in factoryAiCheckBadMove.test.ts). Every one of the 6 gates and both
// if_random_less_than draw sites, isolated one at a time by holding the
// other gates at their deterministic/skip settings, plus a combined test
// proving DRAW SITE 1 and DRAW SITE 2 are NOT mutually exclusive.
describe("AI_CV_AttackDown (docs/factory-ai-checkviability-ground-truth.md §14.1)", () => {
  it("Gate A held (target ATK stage == DEFAULT_STAT_STAGE) + Gate D skip (target HP > 70) + Gate E match (type1 physical): fully deterministic, zero draws, zero score", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_GROWL_ATTACK_DOWN,
      attacker: attackDownAttacker(100),
      target: attackDownTarget(6, 100, PHYSICAL_TYPES),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  it("EFFECT_ATTACK_DOWN_2 dispatches to the identical handler", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_CHARM,
      attacker: attackDownAttacker(100),
      target: attackDownTarget(6, 100, PHYSICAL_TYPES),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  describe("Gate A / Gate B (target ATK stage != DEFAULT_STAT_STAGE; AI_USER's own HP > 90)", () => {
    it("Gate A not held, Gate C skips DRAW SITE 1 (ATK stage 4 > 3), Gate B skips the second -1 (attacker HP 100% > 90): score -1, zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_GROWL_ATTACK_DOWN,
        attacker: attackDownAttacker(100),
        target: attackDownTarget(4, 100, PHYSICAL_TYPES),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -1 });
    });

    it("Gate A not held, Gate B applies the second -1 (attacker HP exactly 90%, NOT >90): score -2, zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_GROWL_ATTACK_DOWN,
        attacker: attackDownAttacker(90),
        target: attackDownTarget(4, 100, PHYSICAL_TYPES),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });
  });

  describe("Gate C / DRAW SITE 1 (if_random_less_than 50, reached only at target ATK stage in [0,3])", () => {
    it("ATK stage 3 (<=3) reaches the roll; roll < 50 skips the -2 (one draw, base -1 from Gate A only)", () => {
      // seed 4 -> randomValue % 256 = 25 (< 50).
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_GROWL_ATTACK_DOWN,
        attacker: attackDownAttacker(100), // > 90 -> Gate B's second -1 skipped
        target: attackDownTarget(3, 100, PHYSICAL_TYPES), // Gate D/E deterministic zero past this
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-1);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "attack-down-roll-1", succeeded: false });
    });

    it("ATK stage 3 (<=3), roll >= 50 applies the -2 (one draw, -1 -2 = -3 total)", () => {
      // seed 1 -> randomValue % 256 = 198 (>= 50).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_GROWL_ATTACK_DOWN,
        attacker: attackDownAttacker(100),
        target: attackDownTarget(3, 100, PHYSICAL_TYPES),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-3);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "attack-down-roll-1", succeeded: true });
    });
  });

  describe("Gate D (if_hp_more_than AI_TARGET, 70 -- the target's OWN hp, a plain fallthrough)", () => {
    it("target HP exactly 71% (>70): skips the -2", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_GROWL_ATTACK_DOWN,
        attacker: attackDownAttacker(100),
        target: attackDownTarget(6, 71, PHYSICAL_TYPES), // Gate A held -> only Gate D/E vary
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("target HP exactly 70% (NOT >70): applies the -2", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_GROWL_ATTACK_DOWN,
        attacker: attackDownAttacker(100),
        target: attackDownTarget(6, 70, PHYSICAL_TYPES),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });
  });

  describe("Gates E/F (get_target_type1/2 + if_in_bytes AI_CV_AttackDown_PhysicalTypeList)", () => {
    it("Gate E matches on type1 alone (type2 non-physical): jumps to End, zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_GROWL_ATTACK_DOWN,
        attacker: attackDownAttacker(100),
        target: attackDownTarget(6, 100, ["TYPE_BUG", "TYPE_FLYING"]),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("Gate F matches on type2 alone (type1 non-physical, Gate E misses): jumps to End, zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_GROWL_ATTACK_DOWN,
        attacker: attackDownAttacker(100),
        target: attackDownTarget(6, 100, ["TYPE_GHOST", "TYPE_ROCK"]),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  describe("DRAW SITE 2 (if_random_less_than 50, reached only when neither Gate E nor F matches)", () => {
    it("roll < 50: jumps to End, exactly one draw, zero score (doc §14.3's own reach fixture shape)", () => {
      // seed 4 -> randomValue % 256 = 25 (< 50).
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_GROWL_ATTACK_DOWN,
        attacker: attackDownAttacker(100),
        target: attackDownTarget(6, 100, NON_PHYSICAL_TYPES),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "attack-down-roll-2", succeeded: false });
      expect(result.rng.calls).toBe(1);
    });

    it("roll >= 50: falls through to score -2, exactly one draw", () => {
      // seed 1 -> randomValue % 256 = 198 (>= 50).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_GROWL_ATTACK_DOWN,
        attacker: attackDownAttacker(100),
        target: attackDownTarget(6, 100, NON_PHYSICAL_TYPES),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-2);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "attack-down-roll-2", succeeded: true });
      expect(result.rng.calls).toBe(1);
    });
  });

  it("DRAW SITE 1 and DRAW SITE 2 are NOT mutually exclusive: both fire in one pass, worst-case -8 (-1,-1,-2,-2,-2)", () => {
    // seed 2 -> draw1 randomValue % 256 = 140 (>= 50, succeeds); draw2 randomValue % 256 = 195 (>= 50, succeeds).
    const result = runCheckViability({
      rng: { value: 2, calls: 0 },
      moveId: MOVE_GROWL_ATTACK_DOWN,
      attacker: attackDownAttacker(50), // <= 90 -> Gate B's second -1 applies
      target: attackDownTarget(3, 50, NON_PHYSICAL_TYPES), // ATK stage <=3 -> draw1; HP <=70 -> Gate D -2; non-physical -> draw2
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(-8);
    expect(result.draws).toHaveLength(2);
    expect(result.draws[0]).toMatchObject({ kind: "attack-down-roll-1", succeeded: true });
    expect(result.draws[1]).toMatchObject({ kind: "attack-down-roll-2", succeeded: true });
    expect(result.rng.calls).toBe(2);
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_TAIL_WHIP_DEFENSE_DOWN = 39; // EFFECT_DEFENSE_DOWN
const MOVE_SCREECH = 103; // EFFECT_DEFENSE_DOWN_2 -- same handler, different table entry

/** speed/speedStage/types/isFirstTurn/evasionStage/accStage/atkStage/spDefStage are irrelevant to AI_CV_DefenseDown -- fixed dummy values. */
function defenseDownAttacker(hp: number, maxHp = 100) {
  return Object.freeze({
    speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp, maxHp,
  });
}
function defenseDownTarget(defStage: number, hp: number, maxHp = 100) {
  return Object.freeze({
    speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage, spDefStage: 6, hp, maxHp,
  });
}

// data/battle_ai_scripts.s:1124-1134, docs/factory-ai-checkviability-ground-truth.md
// §15.1: the second CBM-blocked pair's own CV half (AI_CBM_DefenseDown, the
// CBM side, is in factoryAiCheckBadMove.test.ts). Gate A (attacker's own hp
// < 70) and Gate B (target's own DEF stage > 3, only checked if Gate A is
// false) are two different PATHS INTO THE SAME draw site, not independent
// options -- isolated one at a time below, plus a combined test proving the
// draw site's own -2 and Gate C's own -2 are not mutually exclusive.
describe("AI_CV_DefenseDown (docs/factory-ai-checkviability-ground-truth.md §15.1)", () => {
  it("Gate A false (attacker HP 100% >= 70) + Gate B true (target DEF stage 6 > 3): skips the draw site entirely, zero draws, zero score", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_TAIL_WHIP_DEFENSE_DOWN,
      attacker: defenseDownAttacker(100),
      target: defenseDownTarget(6, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  it("EFFECT_DEFENSE_DOWN_2 dispatches to the identical handler", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SCREECH,
      attacker: defenseDownAttacker(100),
      target: defenseDownTarget(6, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  it("EFFECT_TICKLE (move 321) dispatches to the identical handler", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: 321, // MOVE_TICKLE -- data/battle_ai_scripts.s:769 EFFECT_TICKLE -> AI_CV_DefenseDown
      attacker: defenseDownAttacker(100),
      target: defenseDownTarget(6, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  describe("Gate C (if_hp_more_than AI_TARGET, 70 -- the target's OWN hp, a plain fallthrough past the draw site)", () => {
    it("target HP exactly 71% (>70): skips the -2, still zero draws (Gate A/B both skip the roll)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_TAIL_WHIP_DEFENSE_DOWN,
        attacker: defenseDownAttacker(100),
        target: defenseDownTarget(6, 71),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("target HP exactly 70% (NOT >70): applies the -2, still zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_TAIL_WHIP_DEFENSE_DOWN,
        attacker: defenseDownAttacker(100),
        target: defenseDownTarget(6, 70),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });
  });

  describe("Gate A (attacker's own HP < 70): reaches the draw site unconditionally, regardless of Gate B", () => {
    it("roll < 50 skips the -2 (one draw, zero score)", () => {
      // seed 4 -> randomValue % 256 = 25 (< 50).
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_TAIL_WHIP_DEFENSE_DOWN,
        attacker: defenseDownAttacker(69), // < 70 -> Gate A true
        target: defenseDownTarget(6, 100), // Gate B would also be true, but Gate A short-circuits past it; Gate C deterministic zero
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "defense-down-roll", succeeded: false });
      expect(result.rng.calls).toBe(1);
    });

    it("roll >= 50 applies the -2 (one draw)", () => {
      // seed 1 -> randomValue % 256 = 198 (>= 50).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_TAIL_WHIP_DEFENSE_DOWN,
        attacker: defenseDownAttacker(69),
        target: defenseDownTarget(6, 100),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-2);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "defense-down-roll", succeeded: true });
      expect(result.rng.calls).toBe(1);
    });
  });

  it("Gate A false, Gate B false (target DEF stage 3 <= 3): falls through into the SAME draw site the Gate A path would have jumped to, one draw", () => {
    // seed 1 -> randomValue % 256 = 198 (>= 50).
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_TAIL_WHIP_DEFENSE_DOWN,
      attacker: defenseDownAttacker(100), // >= 70 -> Gate A false
      target: defenseDownTarget(3, 100), // <= 3 -> Gate B false, falls through
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(-2);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "defense-down-roll", succeeded: true });
  });

  it("the draw site's own -2 and Gate C's own -2 are NOT mutually exclusive: both fire in one pass, total -4", () => {
    // seed 1 -> randomValue % 256 = 198 (>= 50, succeeds).
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_TAIL_WHIP_DEFENSE_DOWN,
      attacker: defenseDownAttacker(50), // < 70 -> Gate A true, reaches the draw site
      target: defenseDownTarget(6, 50), // <= 70 -> Gate C applies its own -2 too
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(-4);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "defense-down-roll", succeeded: true });
    expect(result.rng.calls).toBe(1);
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_FAKE_TEARS_SPDEF_DOWN = 313; // EFFECT_SPECIAL_DEFENSE_DOWN_2
const MOVE_METAL_SOUND = 319; // EFFECT_SPECIAL_DEFENSE_DOWN_2 -- same handler, different table entry

/** speed/speedStage/types/isFirstTurn/evasionStage/accStage/atkStage/defStage are irrelevant to AI_CV_SpDefDown -- fixed dummy values. */
function spDefDownAttacker(hp: number, maxHp = 100) {
  return Object.freeze({
    speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp, maxHp,
  });
}
function spDefDownTarget(spDefStage: number, hp: number, maxHp = 100) {
  return Object.freeze({
    speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage, hp, maxHp,
  });
}

// data/battle_ai_scripts.s:1186-1196, docs/factory-ai-checkviability-ground-truth.md
// §16.1: the third CBM-blocked pair's own CV half -- byte-for-byte the same
// shape as AI_CV_DefenseDown above with STAT_SPDEF swapped for STAT_DEF, so
// this block mirrors that one's gate coverage exactly (doc §16 itself notes
// the shapes are identical).
describe("AI_CV_SpDefDown (docs/factory-ai-checkviability-ground-truth.md §16.1)", () => {
  it("Gate A false (attacker HP 100% >= 70) + Gate B true (target SPDEF stage 6 > 3): skips the draw site entirely, zero draws, zero score", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_FAKE_TEARS_SPDEF_DOWN,
      attacker: spDefDownAttacker(100),
      target: spDefDownTarget(6, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  it("MOVE_METAL_SOUND dispatches to the identical handler (both are EFFECT_SPECIAL_DEFENSE_DOWN_2)", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_METAL_SOUND,
      attacker: spDefDownAttacker(100),
      target: spDefDownTarget(6, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  describe("Gate C (if_hp_more_than AI_TARGET, 70 -- the target's OWN hp, a plain fallthrough past the draw site)", () => {
    it("target HP exactly 71% (>70): skips the -2, still zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_FAKE_TEARS_SPDEF_DOWN,
        attacker: spDefDownAttacker(100),
        target: spDefDownTarget(6, 71),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("target HP exactly 70% (NOT >70): applies the -2, still zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_FAKE_TEARS_SPDEF_DOWN,
        attacker: spDefDownAttacker(100),
        target: spDefDownTarget(6, 70),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });
  });

  describe("Gate A (attacker's own HP < 70): reaches the draw site unconditionally, regardless of Gate B", () => {
    it("roll < 50 skips the -2 (one draw, zero score)", () => {
      // seed 4 -> randomValue % 256 = 25 (< 50).
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_FAKE_TEARS_SPDEF_DOWN,
        attacker: spDefDownAttacker(69), // < 70 -> Gate A true
        target: spDefDownTarget(6, 100),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-def-down-roll", succeeded: false });
      expect(result.rng.calls).toBe(1);
    });

    it("roll >= 50 applies the -2 (one draw)", () => {
      // seed 1 -> randomValue % 256 = 198 (>= 50).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_FAKE_TEARS_SPDEF_DOWN,
        attacker: spDefDownAttacker(69),
        target: spDefDownTarget(6, 100),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-2);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-def-down-roll", succeeded: true });
      expect(result.rng.calls).toBe(1);
    });
  });

  it("Gate A false, Gate B false (target SPDEF stage 3 <= 3): falls through into the SAME draw site the Gate A path would have jumped to, one draw", () => {
    // seed 1 -> randomValue % 256 = 198 (>= 50).
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_FAKE_TEARS_SPDEF_DOWN,
      attacker: spDefDownAttacker(100), // >= 70 -> Gate A false
      target: spDefDownTarget(3, 100), // <= 3 -> Gate B false, falls through
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(-2);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "sp-def-down-roll", succeeded: true });
  });

  it("the draw site's own -2 and Gate C's own -2 are NOT mutually exclusive: both fire in one pass, total -4", () => {
    // seed 1 -> randomValue % 256 = 198 (>= 50, succeeds).
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_FAKE_TEARS_SPDEF_DOWN,
      attacker: spDefDownAttacker(50), // < 70 -> Gate A true, reaches the draw site
      target: spDefDownTarget(6, 50), // <= 70 -> Gate C applies its own -2 too
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(-4);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "sp-def-down-roll", succeeded: true });
    expect(result.rng.calls).toBe(1);
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_MEDITATE_ATTACK_UP = 96; // EFFECT_ATTACK_UP
const MOVE_SWORDS_DANCE_ATTACK_UP = 14; // EFFECT_ATTACK_UP_2 -- same handler, different table entry

// data/battle_ai_scripts.s:896-913, docs/factory-ai-checkviability-ground-truth.md
// §17.1: the fourth CBM-blocked pair's own CV half (AI_CBM_AttackUp, the CBM
// side, is in factoryAiCheckBadMove.test.ts). Every gate/draw site reads
// AI_USER's OWN state (atkStage/hp) -- AI_TARGET is never read at all, so
// `target` below is a fixed irrelevant dummy. seed 1 -> every roll site's
// randomValue % 256 = 198 (>= every threshold used here: 100/128/40);
// seed 4 -> 25 (< every threshold) -- reused from the AttackDown/DefenseDown/
// SpDefDown blocks' own established seed convention above.
describe("AI_CV_AttackUp (docs/factory-ai-checkviability-ground-truth.md §17.1)", () => {
  function attackUpAttacker(atkStage: number, hp: number, maxHp = 100) {
    return Object.freeze({
      speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
      isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage, defStage: 6, spDefStage: 6, hp, maxHp,
    });
  }
  const IRRELEVANT_TARGET = Object.freeze({
    speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp: 100, maxHp: 100,
  });

  it("EFFECT_ATTACK_UP_2 (Swords Dance) dispatches to the identical handler", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SWORDS_DANCE_ATTACK_UP,
      attacker: attackUpAttacker(6, 99), // ATK<9 skips site 1; hp!=100 skips site 2; hp>70 ends at Gate C -- fully deterministic
      target: IRRELEVANT_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  describe("Gate A / DRAW SITE 1 (own ATK stage < 9 skips the roll)", () => {
    it("ATK stage 6 (< 9): Gate A skips DRAW SITE 1 entirely -- falls to AttackUp2", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_MEDITATE_ATTACK_UP,
        attacker: attackUpAttacker(6, 99), // hp != 100 -> Gate B also skips DRAW SITE 2; hp > 70 -> Gate C ends
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("ATK stage 9 (>= 9): reaches DRAW SITE 1; roll < 100 skips the -1 (hp 100 -> Gate C ends right after)", () => {
      // seed 4 -> randomValue % 256 = 25 (< 100).
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_MEDITATE_ATTACK_UP,
        attacker: attackUpAttacker(9, 100),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "attack-up-roll-1", succeeded: false });
    });

    it("ATK stage 11 (>= 9, < 12 -- 12 is excluded earlier by AI_CBM_AttackUp): roll >= 100 applies the -1", () => {
      // seed 1 -> randomValue % 256 = 198 (>= 100).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_MEDITATE_ATTACK_UP,
        attacker: attackUpAttacker(11, 100),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-1);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "attack-up-roll-1", succeeded: true });
    });
  });

  describe("Gate B / DRAW SITE 2 (own HP != 100%, an EQUALITY test, skips the roll)", () => {
    it("HP 99% (!= 100): Gate B skips DRAW SITE 2 entirely -- falls to AttackUp3, Gate C ends (99 > 70)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_MEDITATE_ATTACK_UP,
        attacker: attackUpAttacker(6, 99),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("HP exactly 100%: reaches DRAW SITE 2; roll < 128 skips the +2 (Gate C ends right after)", () => {
      // seed 4 -> randomValue % 256 = 25 (< 128).
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_MEDITATE_ATTACK_UP,
        attacker: attackUpAttacker(6, 100),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "attack-up-roll-2", succeeded: false });
    });

    it("HP exactly 100%: roll >= 128 applies the +2", () => {
      // seed 1 -> randomValue % 256 = 198 (>= 128).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_MEDITATE_ATTACK_UP,
        attacker: attackUpAttacker(6, 100),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(2);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "attack-up-roll-2", succeeded: true });
    });
  });

  describe("Gate C (own HP > 70%: a clean, deterministic stop)", () => {
    it("HP exactly 71% (> 70): stops at AttackUp3, zero further draws/score", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_MEDITATE_ATTACK_UP,
        attacker: attackUpAttacker(6, 71),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  describe("Gate D (own HP < 40%: skips DRAW SITE 3 straight to the -2 penalty)", () => {
    it("HP exactly 39% (< 40): applies -2 with zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_MEDITATE_ATTACK_UP,
        attacker: attackUpAttacker(6, 39),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });
  });

  describe("DRAW SITE 3 (if_random_less_than 40, only reached at own HP in [40,70))", () => {
    it("HP exactly 40% (in band): roll < 40 skips the -2", () => {
      // seed 4 -> randomValue % 256 = 25 (< 40).
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_MEDITATE_ATTACK_UP,
        attacker: attackUpAttacker(6, 40),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "attack-up-roll-3", succeeded: false });
    });

    it("HP exactly 69% (in band): roll >= 40 applies the -2", () => {
      // seed 1 -> randomValue % 256 = 198 (>= 40).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_MEDITATE_ATTACK_UP,
        attacker: attackUpAttacker(6, 69),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-2);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "attack-up-roll-3", succeeded: true });
    });
  });

  it("DRAW SITE 1 and DRAW SITE 3 are NOT mutually exclusive: ATK stage 9 (reaches site 1) + HP 55% (reaches site 3) draws twice", () => {
    // seed 1's RNG chain: draw1 randomValue % 256 = 198 (>= 100, -1); draw3 (next
    // value in the same chain) randomValue % 256 = 33 (< 40, skips the -2).
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_MEDITATE_ATTACK_UP,
      attacker: attackUpAttacker(9, 55),
      target: IRRELEVANT_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(-1);
    expect(result.draws).toHaveLength(2);
    expect(result.draws[0]).toMatchObject({ kind: "attack-up-roll-1", succeeded: true });
    expect(result.draws[1]).toMatchObject({ kind: "attack-up-roll-3", succeeded: false });
    expect(result.rng.calls).toBe(2);
  });

  it("Gate B's own DRAW SITE 2 can NEVER combine with DRAW SITE 3: HP==100 forces Gate C true immediately after", () => {
    // hp must be exactly 100 to reach DRAW SITE 2 at all (Gate B is an
    // equality test) -- and 100 > 70 makes Gate C a guaranteed stop right
    // after, so this path structurally can never also reach DRAW SITE 3.
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_MEDITATE_ATTACK_UP,
      attacker: attackUpAttacker(6, 100),
      target: IRRELEVANT_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "attack-up-roll-2" });
  });
});

const MOVE_HARDEN_DEFENSE_UP = 106; // EFFECT_DEFENSE_UP
const MOVE_ACID_ARMOR_DEFENSE_UP_2 = 151; // EFFECT_DEFENSE_UP_2 -- same handler, different table entry
const MOVE_BULK_UP_DEFENSE_UP = 339; // EFFECT_BULK_UP -- CV side dispatches to the SAME AI_CV_DefenseUp
const MOVE_SPLASH_ZERO_POWER = 150; // power 0 -- Gate E true, same code path as the untouched MOVE_NONE default
const MOVE_VITAL_THROW_PHYSICAL_LAST = 233; // power 70, Fighting -- IN AI_CV_DefenseUp_PhysicalTypes
const MOVE_DRAGON_RAGE_NONPHYSICAL_LAST = 82; // power 1 (fixed-damage placeholder), Dragon -- NOT in the list

// data/battle_ai_scripts.s:915-942, docs/factory-ai-checkviability-ground-truth.md
// §18.1: the fifth CBM-blocked pair's own CV half (AI_CBM_DefenseUp/AI_CBM_BulkUp,
// the CBM side, are in factoryAiCheckBadMove.test.ts). Gates A/B/DRAW SITE 1/2
// are AttackUp's own shape with STAT_DEF swapped for STAT_ATK -- not
// re-tested exhaustively here beyond one smoke case each; this block's own
// focus is Gate C's inversion and the target's-last-move Gates E/F, the two
// shapes with no AttackUp precedent. seed 1 -> randomValue % 256 = 198 (>=
// every threshold except 200); seed 4 -> 25 (< every threshold); seed 5 ->
// 223 (>= 200, the one case seed 1 can't cover).
describe("AI_CV_DefenseUp (docs/factory-ai-checkviability-ground-truth.md §18.1)", () => {
  function defenseUpAttacker(defStage: number, hp: number, maxHp = 100) {
    return Object.freeze({
      speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
      isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage, spDefStage: 6, hp, maxHp,
    });
  }
  function defenseUpTarget(lastUsedMoveId: number) {
    return Object.freeze({
      speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
      isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp: 100, maxHp: 100,
      lastUsedMoveId,
    });
  }

  it("EFFECT_DEFENSE_UP_2 (Acid Armor) and EFFECT_BULK_UP (Bulk Up) both dispatch to the identical handler", () => {
    for (const moveId of [MOVE_ACID_ARMOR_DEFENSE_UP_2, MOVE_BULK_UP_DEFENSE_UP]) {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId,
        attacker: defenseUpAttacker(6, 65), // DEF<9 skips site 1; hp!=100 skips site 2; hp<70 skips site 3 straight to Gate D
        target: defenseUpTarget(MOVE_SPLASH_ZERO_POWER), // hp 65 >= 40 -> Gate D false -> reaches Gate E: power 0 -> site 5
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "defense-up-roll-5" });
    }
  });

  describe("Gate A / DRAW SITE 1 (own DEF stage < 9 skips the roll, same shape as AttackUp's Gate A)", () => {
    it("DEF stage 9 (>= 9): reaches DRAW SITE 1; roll >= 100 applies the -1", () => {
      // seed 1 -> randomValue % 256 = 198 (>= 100).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_HARDEN_DEFENSE_UP,
        attacker: defenseUpAttacker(9, 65), // hp 65 -> Gate C true (hp<70) -> straight to Gate D (false, 65>=40) -> Gate E
        target: defenseUpTarget(MOVE_SPLASH_ZERO_POWER),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(2);
      // seed 1's RNG chain: draw1 = 198 (>= 100, -1); draw5 (next value) = 33 (< 60, no further score).
      expect(result.draws[0]).toMatchObject({ kind: "defense-up-roll-1", succeeded: true });
      expect(result.draws[1]).toMatchObject({ kind: "defense-up-roll-5", succeeded: false });
      expect(result.scoreDelta).toBe(-1);
    });
  });

  describe("Gate B / DRAW SITE 2 (own HP != 100% skips the roll, same shape as AttackUp's Gate B)", () => {
    it("HP exactly 100%: reaches DRAW SITE 2; roll >= 128 applies the +2 (then Gate C: hp>=70 -> DRAW SITE 3 too)", () => {
      // seed 1's chain: draw2 = 198 (>= 128, +2); draw3 (next) = 33 (< 200, stops at End).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_HARDEN_DEFENSE_UP,
        attacker: defenseUpAttacker(6, 100),
        target: defenseUpTarget(MOVE_SPLASH_ZERO_POWER),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "defense-up-roll-2", succeeded: true });
      expect(result.draws[1]).toMatchObject({ kind: "defense-up-roll-3", succeeded: false });
      expect(result.scoreDelta).toBe(2);
    });
  });

  describe("Gate C (INVERTED vs AttackUp: own HP < 70% jumps straight into DefenseUp4, skipping DRAW SITE 3)", () => {
    it("HP exactly 69% (< 70): DRAW SITE 3 skipped entirely -- Gate D false (69 >= 40) -- falls to Gate E", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_HARDEN_DEFENSE_UP,
        attacker: defenseUpAttacker(6, 69),
        target: defenseUpTarget(MOVE_SPLASH_ZERO_POWER),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "defense-up-roll-5" });
    });

    it("HP exactly 70% (>= 70): reaches DRAW SITE 3; roll < 200 stops immediately (own draw only, no Gate D/E/F reached)", () => {
      // seed 1 -> randomValue % 256 = 198 (< 200).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_HARDEN_DEFENSE_UP,
        attacker: defenseUpAttacker(6, 70),
        target: defenseUpTarget(MOVE_SPLASH_ZERO_POWER),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "defense-up-roll-3", succeeded: false });
    });

    it("HP exactly 70% (>= 70): roll >= 200 falls through to DefenseUp4/Gate E instead of stopping", () => {
      // seed 5 -> randomValue % 256 = 223 (>= 200).
      const result = runCheckViability({
        rng: { value: 5, calls: 0 },
        moveId: MOVE_HARDEN_DEFENSE_UP,
        attacker: defenseUpAttacker(6, 70),
        target: defenseUpTarget(MOVE_SPLASH_ZERO_POWER),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "defense-up-roll-3", succeeded: true });
      expect(result.draws[1]).toMatchObject({ kind: "defense-up-roll-5" });
    });
  });

  describe("Gate D (own HP < 40%: skips straight to the -2 penalty, same shape as AttackUp's Gate D)", () => {
    it("HP exactly 39% (< 40, reached via the direct Gate C jump since 39 < 70): applies -2 with zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_HARDEN_DEFENSE_UP,
        attacker: defenseUpAttacker(6, 39),
        target: defenseUpTarget(MOVE_SPLASH_ZERO_POWER),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });
  });

  describe("Gates E/F (the TARGET's own last-used move power/type, not AI_USER's)", () => {
    it("last move power == 0 (Splash): Gate E routes to DefenseUp5's own DRAW SITE 5, skipping Gate F entirely", () => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_HARDEN_DEFENSE_UP,
        attacker: defenseUpAttacker(6, 50),
        target: defenseUpTarget(MOVE_SPLASH_ZERO_POWER),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "defense-up-roll-5", succeeded: false });
    });

    it("ISSUES #103: target's last move MOVE_UNAVAILABLE (0xFFFF, real ROM state after the target flinched/was paralyzed/frozen/asleep/recharging/loafing last turn) degrades to power 0 -- same DefenseUp5/DRAW SITE 5 branch as Splash, not a crash", () => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_HARDEN_DEFENSE_UP,
        attacker: defenseUpAttacker(6, 50),
        target: defenseUpTarget(0xffff),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "defense-up-roll-5", succeeded: false });
    });

    // DRAW SITE 4 and DRAW SITE 5 are a CHAINED pair, not two independent
    // alternatives (docs/factory-ai-draw-discrepancy-probe.md §4): DRAW SITE
    // 4's own failure (roll >= 60) falls straight through into DRAW SITE 5's
    // own roll with no gate between them, and the -2 penalty only fires if
    // THAT roll also fails (roll >= 60). Three outcomes, one seed each (all
    // reuse this file's own established seed convention): pass@4 (seed 4:
    // 25 < 60, stops after 1 draw); fail@4+pass@5 (seed 1: 198 >= 60 chains,
    // then 33 < 60 stops, 2 draws, no penalty); fail@4+fail@5 (seed 5: 223
    // >= 60 chains, then 171 >= 60, 2 draws, -2 penalty).
    it("last move power != 0, type IN the physical list (Vital Throw, Fighting): pass@4 -- roll < 60 stops with a single draw, no penalty", () => {
      // seed 4 -> randomValue % 256 = 25 (< 60, stops here).
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_HARDEN_DEFENSE_UP,
        attacker: defenseUpAttacker(6, 50),
        target: defenseUpTarget(MOVE_VITAL_THROW_PHYSICAL_LAST),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "defense-up-roll-4", succeeded: false });
    });

    it("last move power != 0, type IN the physical list: fail@4+pass@5 -- DRAW SITE 4's own failure falls through to DRAW SITE 5, whose own roll < 60 still stops with no penalty", () => {
      // seed 1's chain: draw4 = 198 (>= 60, falls through); draw5 (next) = 33 (< 60, stops).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_HARDEN_DEFENSE_UP,
        attacker: defenseUpAttacker(6, 50),
        target: defenseUpTarget(MOVE_VITAL_THROW_PHYSICAL_LAST),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "defense-up-roll-4", succeeded: true });
      expect(result.draws[1]).toMatchObject({ kind: "defense-up-roll-5", succeeded: false });
    });

    it("last move power != 0, type IN the physical list: fail@4+fail@5 -- only a SECOND failed roll applies the -2 penalty", () => {
      // seed 5's chain: draw4 = 223 (>= 60, falls through); draw5 (next) = 171 (>= 60, applies -2).
      const result = runCheckViability({
        rng: { value: 5, calls: 0 },
        moveId: MOVE_HARDEN_DEFENSE_UP,
        attacker: defenseUpAttacker(6, 50),
        target: defenseUpTarget(MOVE_VITAL_THROW_PHYSICAL_LAST),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-2);
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "defense-up-roll-4", succeeded: true });
      expect(result.draws[1]).toMatchObject({ kind: "defense-up-roll-5", succeeded: true });
    });

    it("last move power != 0, type NOT in the physical list (Dragon Rage, Dragon): Gate F jumps straight to the -2, skipping BOTH remaining draw sites", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_HARDEN_DEFENSE_UP,
        attacker: defenseUpAttacker(6, 50),
        target: defenseUpTarget(MOVE_DRAGON_RAGE_NONPHYSICAL_LAST),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });

    it("omitted lastUsedMoveId defaults to MOVE_NONE (0), the real battle-start default -- same code path as a genuine 0-power last move (doc §18.2)", () => {
      const bareTarget = Object.freeze({
        speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
        isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp: 100, maxHp: 100,
      });
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_HARDEN_DEFENSE_UP,
        attacker: defenseUpAttacker(6, 50),
        target: bareTarget,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "defense-up-roll-5" });
    });
  });
});

// data/battle_ai_scripts.s:1198-1234, docs/factory-ai-checkviability-ground-truth.md
// §19.1: the sixth CBM-blocked pair's own CV half, and the largest ported
// handler in this doc (7 if_random_less_than sites). Two RNG seeds are used
// throughout: seed 1's first roll is 198 (>= every threshold used here, so
// it always takes the "succeeded" branch for a single isolated draw), seed
// 4's first roll is 25 (< every threshold, so it always takes the "skipped"
// branch) -- computed directly from `advanceRngValue`, same convention the
// DefenseUp block above already uses for its own seed choices.
describe("AI_CV_AccuracyDown (docs/factory-ai-checkviability-ground-truth.md §19.1)", () => {
  const MOVE_SAND_ATTACK = 28; // EFFECT_ACCURACY_DOWN
  const MOVE_SMOKESCREEN = 108; // EFFECT_ACCURACY_DOWN -- same handler, different real move

  function accDownBattler(overrides: Record<string, unknown> = {}) {
    return Object.freeze({
      speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
      isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6,
      hp: 100, maxHp: 100,
      ...overrides,
    });
  }

  it("EFFECT_ACCURACY_DOWN dispatches identically for every real move using it (Sand Attack, Smokescreen)", () => {
    for (const moveId of [MOVE_SAND_ATTACK, MOVE_SMOKESCREEN]) {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId,
        attacker: accDownBattler({ hp: 71 }), // Gate H (71 > 70) stops the whole tail; A-G all skip too
        target: accDownBattler(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    }
  });

  it("EFFECT_ACCURACY_DOWN_2 is a vestigial constant with zero real moves (doc §19.1) -- confirmed absent from the generated move table, not independently dispatch-testable through a real move ID", () => {
    expect([...MOVES_BY_ID.values()].some((m) => m.effect === "EFFECT_ACCURACY_DOWN_2")).toBe(false);
  });

  describe("Gates A/B / DRAW SITE 1 (either battler's own HP band reaches it)", () => {
    it("Gate A: opponent's own HP 65% (< 70) reaches DRAW SITE 1 directly; roll >= 100 applies the -1", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ hp: 65 }),
        target: accDownBattler(), // hp 100 -> Gate H would stop anyway after site1 either way
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "accuracy-down-roll-1", succeeded: true });
      expect(result.scoreDelta).toBe(-1);
    });

    it("Gate A false, Gate B: target's own HP exactly 70% (<= 70) falls through into the SAME DRAW SITE 1; roll < 100 skips the -1", () => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ hp: 100 }),
        target: accDownBattler({ hp: 70 }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "accuracy-down-roll-1", succeeded: false });
      expect(result.scoreDelta).toBe(0);
    });

    it("Gate A false, Gate B true (target HP 71% > 70): DRAW SITE 1 skipped entirely -- 0 draws (also the doc's own control-fixture shape once Gate H stops the tail too)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ hp: 100 }),
        target: accDownBattler({ hp: 71 }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  describe("Gate C / DRAW SITE 2 (opponent's own ACC stage <= 4 reaches it; > 4, the battle-start default, skips)", () => {
    it("ACC stage 4 (<= 4): reaches DRAW SITE 2; roll >= 80 applies the -2", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ accStage: 4 }), // hp 100 -> Gates A/B skip site 1
        target: accDownBattler(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "accuracy-down-roll-2", succeeded: true });
      expect(result.scoreDelta).toBe(-2);
    });

    it("ACC stage 5 (> 4): DRAW SITE 2 skipped -- 0 draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ accStage: 5 }),
        target: accDownBattler(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  describe("Gates D/E/F/G / DRAW SITEs 3-6 (four independent status flags, NOT mutually exclusive -- no goto after any of their own score, so every one is evaluated regardless of the others)", () => {
    it("Gate D: target toxic-poisoned reaches DRAW SITE 3; roll >= 70 applies +2", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler(),
        target: accDownBattler({ isToxicPoisoned: true }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "accuracy-down-roll-3", succeeded: true });
      expect(result.scoreDelta).toBe(2);
    });

    it("Gate D false (not toxic-poisoned): DRAW SITE 3 skipped -- 0 draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler(),
        target: accDownBattler(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("Gate E: target leech-seeded reaches DRAW SITE 4; roll < 70 skips the +2", () => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler(),
        target: accDownBattler({ isLeechSeeded: true }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "accuracy-down-roll-4", succeeded: false });
      expect(result.scoreDelta).toBe(0);
    });

    it("Gate F: OPPONENT's own rooted (Ingrain) flag reaches DRAW SITE 5 -- the target's copy is irrelevant here; roll >= 128 applies +1", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ isRooted: true }),
        target: accDownBattler({ isRooted: false }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "accuracy-down-roll-5", succeeded: true });
      expect(result.scoreDelta).toBe(1);
    });

    it("Gate F false: target's own rooted flag is NEVER read by this gate -- 0 draws despite the target being rooted", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ isRooted: false }),
        target: accDownBattler({ isRooted: true }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("Gate G: target cursed reaches DRAW SITE 6; roll >= 70 applies +2", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler(),
        target: accDownBattler({ isCursed: true }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "accuracy-down-roll-6", succeeded: true });
      expect(result.scoreDelta).toBe(2);
    });

    it("all four status flags set simultaneously: DRAW SITEs 3-6 ALL fire, in order, in the SAME pass (not mutually exclusive, same finding as AttackDown's own sites 1/2)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler(),
        target: accDownBattler({
          isToxicPoisoned: true,
          isLeechSeeded: true,
          isCursed: true,
        }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      // seed 1's chain: 198 (site3, >=70 -> +2), 33 (site4, <70 -> +0),
      // 238 (site5 needs attacker isRooted too -- see below), ...
      // Gate F reads the OPPONENT's own rooted flag, not the target's, so a
      // target-only status object does NOT reach DRAW SITE 5 here.
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(3);
      expect(result.draws.map((d) => d.kind)).toEqual([
        "accuracy-down-roll-3",
        "accuracy-down-roll-4",
        "accuracy-down-roll-6",
      ]);
      expect(result.draws.map((d) => (d as { succeeded: boolean }).succeeded)).toEqual([true, false, true]);
      expect(result.scoreDelta).toBe(2 + 0 + 2);
    });

    it("all FIVE gates (D/E/F/G plus the opponent's own rooted flag) fire together -- the full non-mutual-exclusivity shape", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ isRooted: true }),
        target: accDownBattler({
          isToxicPoisoned: true,
          isLeechSeeded: true,
          isCursed: true,
        }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      // seed 1's chain: 198 (site3 +2), 33 (site4 +0), 238 (site5, >=128 -> +1), 183 (site6, >=70 -> +2).
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(4);
      expect(result.draws.map((d) => d.kind)).toEqual([
        "accuracy-down-roll-3",
        "accuracy-down-roll-4",
        "accuracy-down-roll-5",
        "accuracy-down-roll-6",
      ]);
      expect(result.scoreDelta).toBe(2 + 0 + 1 + 2);
    });
  });

  describe("Gate H (opponent's own HP > 70%: clean stop, skips Gates I/J/K and DRAW SITE 7 entirely)", () => {
    it("opponent HP exactly 100%: the tail never runs, even with the target's ACC stage already lowered", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ hp: 100 }),
        target: accDownBattler({ accStage: 5, hp: 71 }), // hp 71 also skips site 1 via Gate B
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  describe("Gate I (target's own ACC stage back at DEFAULT_STAT_STAGE: clean stop)", () => {
    it("opponent HP exactly 70% (Gate H false), target ACC stage still 6 (neutral): stops at Gate I, 0 draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ hp: 70 }),
        target: accDownBattler({ hp: 100 }), // > 70 -> Gate B skips site 1 too
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("target ACC stage 5 (already lowered by this SAME dispatch move this turn, doc §19.1/§19.2): does NOT stop -- falls through toward DRAW SITE 7", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ hp: 70 }),
        target: accDownBattler({ hp: 100, accStage: 5 }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "accuracy-down-roll-7" });
    });
  });

  describe("Gates J/K (either battler < 40% HP skips DRAW SITE 7 straight to the deterministic -2)", () => {
    it("Gate J: opponent's own HP 35% (< 40) -- deterministic -2, no DRAW SITE 7 (Gate A's own <70% threshold also reaches DRAW SITE 1 first, a real overlap since 40 < 70)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ hp: 35 }),
        target: accDownBattler({ hp: 100, accStage: 5 }), // accStage 5 keeps Gate I from stopping first
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1); // DRAW SITE 1 only -- DRAW SITE 7 is skipped by Gate J
      expect(result.draws[0]).toMatchObject({ kind: "accuracy-down-roll-1", succeeded: true }); // roll 198 >= 100
      expect(result.scoreDelta).toBe(-1 + -2); // DRAW SITE 1's own -1, plus the tail's deterministic -2
    });

    it("Gate K: target's own HP 35% (< 40) -- deterministic -2, no DRAW SITE 7 (same real overlap via Gate B's <=70% threshold)", () => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ hp: 70 }),
        target: accDownBattler({ hp: 35, accStage: 5 }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "accuracy-down-roll-1", succeeded: false }); // roll 25 < 100
      expect(result.scoreDelta).toBe(0 + -2);
    });
  });

  describe("DRAW SITE 7 (both battlers in [40,70]% HP -- OPPOSITE polarity from every other site in this handler)", () => {
    it("roll >= 70 (fall through): applies the -2, same destination Gates J/K jump to directly", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ hp: 50 }), // [40,70) -> reaches site 1 via Gate A too
        target: accDownBattler({ hp: 50, accStage: 5 }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      // seed 1: draw1 (site1, roll198>=100 -> -1), draw7 (next roll 33, <70 -> jump, no score).
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "accuracy-down-roll-1", succeeded: true });
      expect(result.draws[1]).toMatchObject({ kind: "accuracy-down-roll-7", succeeded: false });
      expect(result.scoreDelta).toBe(-1); // DRAW SITE 7's own jump applies NO further score
    });

    it("roll < 70 (jump to End): NO further score change from DRAW SITE 7 itself", () => {
      const result = runCheckViability({
        rng: { value: 3, calls: 0 },
        moveId: MOVE_SAND_ATTACK,
        attacker: accDownBattler({ hp: 50 }),
        target: accDownBattler({ hp: 50, accStage: 5 }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      // seed 3's chain: 83 (site1, >=100? no, 83<100 -> skip), 102 (site7, >=70 -> apply -2).
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "accuracy-down-roll-1", succeeded: false });
      expect(result.draws[1]).toMatchObject({ kind: "accuracy-down-roll-7", succeeded: true });
      expect(result.scoreDelta).toBe(-2);
    });
  });
});

const MOVE_AGILITY_SPEED_UP_2 = 97; // EFFECT_SPEED_UP_2 -- EFFECT_SPEED_UP itself has no real move

// data/battle_ai_scripts.s:956-965, docs/factory-ai-checkviability-ground-truth.md
// §20.1: the seventh CBM-blocked pair's own CV half (AI_CBM_SpeedUp, the CBM
// side, is in factoryAiCheckBadMove.test.ts). SAME if_target_faster gate and
// tie-break machinery as AI_CV_SpeedDown above (doc §20.1 cites §6, not
// AttackUp, as the true structural sibling) -- only the fallthrough score
// differs (+3 here vs SpeedDown's own +2); the deterministic branch's -3 is
// identical in both.
describe("AI_CV_SpeedUp (docs/factory-ai-checkviability-ground-truth.md §20.1)", () => {
  const SPEED_BATTLER_EXTRAS = Object.freeze({
    types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0,
    evasionStage: 6,
    accStage: 6,
    atkStage: 6,
    defStage: 6,
    spDefStage: 6,
    hp: 100,
    maxHp: 100,
  });
  const FASTER_USER = Object.freeze({ speed: 120, speedStage: 6, ...SPEED_BATTLER_EXTRAS }); // AI_USER faster -> target NOT faster
  const SLOWER_USER = Object.freeze({ speed: 5, speedStage: 6, ...SPEED_BATTLER_EXTRAS }); // AI_USER slower -> target faster
  const FASTER_TARGET = Object.freeze({ speed: 120, speedStage: 6, ...SPEED_BATTLER_EXTRAS });
  const SLOWER_TARGET = Object.freeze({ speed: 5, speedStage: 6, ...SPEED_BATTLER_EXTRAS });

  it("EFFECT_SPEED_UP itself is unused by any real move (like EFFECT_ACCURACY_DOWN_2, doc §19.1) -- confirmed absent from the generated move table", () => {
    expect([...MOVES_BY_ID.values()].some((m) => m.effect === "EFFECT_SPEED_UP")).toBe(false);
  });

  it("scores a deterministic -3 with zero draws when the target is not faster (if_target_faster false)", () => {
    const rng = { value: 249_678_687, calls: 0 };
    const result = runCheckViability({
      rng,
      moveId: MOVE_AGILITY_SPEED_UP_2,
      attacker: FASTER_USER,
      target: SLOWER_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: -3 });
  });

  it("draws exactly one if_random_less_than 70 roll and scores 0 when the target is faster and the roll is < 70", () => {
    // seed 4 -> randomValue % 256 = 25 (< 70).
    const result = runCheckViability({
      rng: { value: 4, calls: 0 },
      moveId: MOVE_AGILITY_SPEED_UP_2,
      attacker: SLOWER_USER,
      target: FASTER_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(0);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "speed-up-roll", succeeded: false });
    expect(result.rng.calls).toBe(1);
  });

  it("draws exactly one if_random_less_than 70 roll and scores +3 when the target is faster and the roll is >= 70 (SpeedDown's own sibling site scores +2 here)", () => {
    // seed 1 -> randomValue 16838 % 256 = 198 (>= 70).
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_AGILITY_SPEED_UP_2,
      attacker: SLOWER_USER,
      target: FASTER_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(3);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "speed-up-roll", succeeded: true });
  });

  it("an exact speed tie still burns GetWhoStrikesFirst's own Random() call, but never takes the target-faster branch", () => {
    const TIED = Object.freeze({ speed: 100, speedStage: 6, ...SPEED_BATTLER_EXTRAS });
    // seed 3 -> tie-roll randomValue 50515 is ODD -> strikesFirst resolves to 2 (target), still not === 1.
    const result = runCheckViability({
      rng: { value: 3, calls: 0 },
      moveId: MOVE_AGILITY_SPEED_UP_2,
      attacker: TIED,
      target: TIED,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(-3);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "target-faster-tie", strikesFirst: 2 });
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_GROWTH_SPATK_UP = 74; // EFFECT_SPECIAL_ATTACK_UP
const MOVE_TAIL_GLOW_SPATK_UP_2 = 294; // EFFECT_SPECIAL_ATTACK_UP_2 -- same handler, different table entry

// data/battle_ai_scripts.s:967-983, docs/factory-ai-checkviability-ground-truth.md
// §21.1: the eighth CBM-blocked pair's own CV half (AI_CBM_SpAtkUp, the CBM
// side, is in factoryAiCheckBadMove.test.ts). Byte-for-byte AI_CV_AttackUp's
// own gate topology (§17.1) with STAT_SPATK for STAT_ATK -- reusing that
// block's own seed convention (seed 1 -> every roll site's randomValue % 256
// = 198; seed 4 -> 25) -- EXCEPT DRAW SITE 3's threshold is 70, not 40 (doc
// §21.1's own citation-level correction), so seed 1/4's roll of 198/25
// against threshold 70 flips DRAW SITE 3's own succeeded/skip verdict
// relative to AttackUp's own tests at the same seeds -- asserted explicitly
// below rather than assumed transferable.
describe("AI_CV_SpAtkUp (docs/factory-ai-checkviability-ground-truth.md §21.1)", () => {
  function spAtkUpAttacker(spAtkStage: number, hp: number, maxHp = 100) {
    return Object.freeze({
      speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
      isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, spAtkStage, hp, maxHp,
    });
  }
  const IRRELEVANT_TARGET = Object.freeze({
    speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp: 100, maxHp: 100,
  });

  it("EFFECT_SPECIAL_ATTACK_UP_2 (Tail Glow) dispatches to the identical handler", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_TAIL_GLOW_SPATK_UP_2,
      attacker: spAtkUpAttacker(6, 99), // SPATK<9 skips site 1; hp!=100 skips site 2; hp>70 ends at Gate C -- fully deterministic
      target: IRRELEVANT_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  it("omitted spAtkStage defaults to DEFAULT_STAT_STAGE (6, < 9): Gate A skips DRAW SITE 1", () => {
    const { spAtkStage: _omit, ...withoutSpAtkStage } = spAtkUpAttacker(6, 99);
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_GROWTH_SPATK_UP,
      attacker: withoutSpAtkStage,
      target: IRRELEVANT_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  describe("Gate A / DRAW SITE 1 (own SPATK stage < 9 skips the roll)", () => {
    it("SPATK stage 9 (>= 9): reaches DRAW SITE 1; roll < 100 skips the -1 (hp 100 -> Gate C ends right after)", () => {
      // seed 4 -> randomValue % 256 = 25 (< 100).
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_GROWTH_SPATK_UP,
        attacker: spAtkUpAttacker(9, 100),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-atk-up-roll-1", succeeded: false });
    });

    it("SPATK stage 11 (>= 9, < 12): roll >= 100 applies the -1", () => {
      // seed 1 -> randomValue % 256 = 198 (>= 100).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_GROWTH_SPATK_UP,
        attacker: spAtkUpAttacker(11, 100),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-1);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-atk-up-roll-1", succeeded: true });
    });
  });

  describe("Gate B / DRAW SITE 2 (own HP != 100%, an EQUALITY test, skips the roll)", () => {
    it("HP exactly 100%: reaches DRAW SITE 2; roll < 128 skips the +2 (Gate C ends right after)", () => {
      // seed 4 -> randomValue % 256 = 25 (< 128).
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_GROWTH_SPATK_UP,
        attacker: spAtkUpAttacker(6, 100),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-atk-up-roll-2", succeeded: false });
    });

    it("HP exactly 100%: roll >= 128 applies the +2", () => {
      // seed 1 -> randomValue % 256 = 198 (>= 128).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_GROWTH_SPATK_UP,
        attacker: spAtkUpAttacker(6, 100),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(2);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-atk-up-roll-2", succeeded: true });
    });
  });

  describe("Gate D (own HP < 40%: skips DRAW SITE 3 straight to the -2 penalty)", () => {
    it("HP exactly 39% (< 40): applies -2 with zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_GROWTH_SPATK_UP,
        attacker: spAtkUpAttacker(6, 39),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });
  });

  describe("DRAW SITE 3 (if_random_less_than 70, NOT AttackUp's own 40 -- doc §21.1's citation-level correction)", () => {
    it("HP exactly 55% (in [40,70) band): roll < 70 skips the -2 (seed 4 -> randomValue % 256 = 25)", () => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_GROWTH_SPATK_UP,
        attacker: spAtkUpAttacker(6, 55),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-atk-up-roll-3", succeeded: false });
    });

    it("HP exactly 55% (in band): roll >= 70 applies the -2 (seed 1 -> randomValue % 256 = 198 -- this SAME roll value would have skipped AttackUp's own threshold-40 site, but here it applies, confirming the two sites are NOT interchangeable)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_GROWTH_SPATK_UP,
        attacker: spAtkUpAttacker(6, 55),
        target: IRRELEVANT_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-2);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-atk-up-roll-3", succeeded: true });
    });
  });

  it("DRAW SITE 1 and DRAW SITE 3 are NOT mutually exclusive: SPATK stage 9 (reaches site 1) + HP 55% (reaches site 3) draws twice", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_GROWTH_SPATK_UP,
      attacker: spAtkUpAttacker(9, 55),
      target: IRRELEVANT_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(2);
    expect(result.draws[0]).toMatchObject({ kind: "sp-atk-up-roll-1" });
    expect(result.draws[1]).toMatchObject({ kind: "sp-atk-up-roll-3" });
    expect(result.rng.calls).toBe(2);
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_COSMIC_POWER_SPDEF_UP = 322; // EFFECT_COSMIC_POWER
const MOVE_CALM_MIND_SPDEF_UP = 347; // EFFECT_CALM_MIND
const MOVE_SEISMIC_TOSS_PHYSICAL_LAST = 69; // power 1 (fixed-damage placeholder), Fighting -- IN AI_CV_DefenseUp_PhysicalTypes

// data/battle_ai_scripts.s:986-1013, docs/factory-ai-checkviability-ground-truth.md
// §22.1: the ninth CBM-blocked pair's own CV half -- the single shared
// AI_CV_SpDefUp target for EFFECT_SPECIAL_DEFENSE_UP(_2)/EFFECT_COSMIC_POWER/
// EFFECT_CALM_MIND (AI_CBM_CosmicPower/AI_CBM_CalmMind, the CBM side, are in
// factoryAiCheckBadMove.test.ts). Gates A/B/C/D/DRAW SITE 1/2/3 are
// AI_CV_DefenseUp's own shape with STAT_DEF swapped for STAT_SPDEF -- not
// re-tested exhaustively here beyond one smoke case each; this block's own
// focus is Gate F's INVERTED polarity (the one real structural break vs
// DefenseUp), reusing the same seed convention DefenseUp's own block
// established (seed 1 -> randomValue % 256 = 198; seed 4 -> 25; seed 5 -> 223).
describe("AI_CV_SpDefUp (docs/factory-ai-checkviability-ground-truth.md §22.1)", () => {
  function spDefUpAttacker(spDefStage: number, hp: number, maxHp = 100) {
    return Object.freeze({
      speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
      isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage, hp, maxHp,
    });
  }
  function spDefUpTarget(lastUsedMoveId: number) {
    return Object.freeze({
      speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
      isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp: 100, maxHp: 100,
      lastUsedMoveId,
    });
  }

  it("EFFECT_COSMIC_POWER and EFFECT_CALM_MIND both dispatch to the identical handler", () => {
    for (const moveId of [MOVE_COSMIC_POWER_SPDEF_UP, MOVE_CALM_MIND_SPDEF_UP]) {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId,
        attacker: spDefUpAttacker(6, 65), // SPDEF<9 skips site 1; hp!=100 skips site 2; hp<70 skips site 3 straight to Gate D
        target: spDefUpTarget(MOVE_SPLASH_ZERO_POWER), // hp 65 >= 40 -> Gate D false -> reaches Gate E: power 0 -> site 5
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-def-up-roll-5" });
    }
  });

  describe("Gate A / DRAW SITE 1 (own SPDEF stage < 9 skips the roll, same shape as DefenseUp's own Gate A)", () => {
    it("SPDEF stage 9 (>= 9): reaches DRAW SITE 1; roll >= 100 applies the -1", () => {
      // seed 1 -> randomValue % 256 = 198 (>= 100).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_COSMIC_POWER_SPDEF_UP,
        attacker: spDefUpAttacker(9, 65), // hp 65 -> Gate C true (hp<70) -> straight to Gate D (false, 65>=40) -> Gate E
        target: spDefUpTarget(MOVE_SPLASH_ZERO_POWER),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "sp-def-up-roll-1", succeeded: true });
      expect(result.draws[1]).toMatchObject({ kind: "sp-def-up-roll-5", succeeded: false });
      expect(result.scoreDelta).toBe(-1);
    });
  });

  describe("Gate B / DRAW SITE 2 (own HP != 100% skips the roll)", () => {
    it("HP exactly 100%: reaches DRAW SITE 2; roll >= 128 applies the +2 (then Gate C: hp>=70 -> DRAW SITE 3 too)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_COSMIC_POWER_SPDEF_UP,
        attacker: spDefUpAttacker(6, 100),
        target: spDefUpTarget(MOVE_SPLASH_ZERO_POWER),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "sp-def-up-roll-2", succeeded: true });
      expect(result.draws[1]).toMatchObject({ kind: "sp-def-up-roll-3", succeeded: false });
      expect(result.scoreDelta).toBe(2);
    });
  });

  describe("Gate C (same direction as DefenseUp: own HP < 70% jumps straight into SpDefUp4, skipping DRAW SITE 3)", () => {
    it("HP exactly 69% (< 70): DRAW SITE 3 skipped entirely -- Gate D false (69 >= 40) -- falls to Gate E", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_COSMIC_POWER_SPDEF_UP,
        attacker: spDefUpAttacker(6, 69),
        target: spDefUpTarget(MOVE_SPLASH_ZERO_POWER),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-def-up-roll-5" });
    });

    it("HP exactly 70% (>= 70): roll >= 200 falls through to SpDefUp4/Gate E instead of stopping", () => {
      // seed 5 -> randomValue % 256 = 223 (>= 200).
      const result = runCheckViability({
        rng: { value: 5, calls: 0 },
        moveId: MOVE_COSMIC_POWER_SPDEF_UP,
        attacker: spDefUpAttacker(6, 70),
        target: spDefUpTarget(MOVE_SPLASH_ZERO_POWER),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "sp-def-up-roll-3", succeeded: true });
      expect(result.draws[1]).toMatchObject({ kind: "sp-def-up-roll-5" });
    });
  });

  describe("Gate D (own HP < 40%: skips straight to the -2 penalty)", () => {
    it("HP exactly 39% (< 40, reached via the direct Gate C jump since 39 < 70): applies -2 with zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_COSMIC_POWER_SPDEF_UP,
        attacker: spDefUpAttacker(6, 39),
        target: spDefUpTarget(MOVE_SPLASH_ZERO_POWER),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });
  });

  describe("Gates E/F (the TARGET's own last-used move power/type, INVERTED Gate F polarity vs DefenseUp)", () => {
    it("last move power == 0 (Splash): Gate E routes to SpDefUp5's own DRAW SITE 5, skipping Gate F entirely", () => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_COSMIC_POWER_SPDEF_UP,
        attacker: spDefUpAttacker(6, 50),
        target: spDefUpTarget(MOVE_SPLASH_ZERO_POWER),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-def-up-roll-5", succeeded: false });
    });

    it("ISSUES #103: target's last move MOVE_UNAVAILABLE (0xFFFF, real ROM state after the target flinched/was paralyzed/frozen/asleep/recharging/loafing last turn) degrades to power 0 -- same SpDefUp5/DRAW SITE 5 branch as Splash, not a crash (the original repro: soak seed 36, battle 7 turn 3)", () => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_COSMIC_POWER_SPDEF_UP,
        attacker: spDefUpAttacker(6, 50),
        target: spDefUpTarget(0xffff),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-def-up-roll-5", succeeded: false });
    });

    it("last move power != 0, type IN the physical list (Seismic Toss, Fighting): Gate F is INVERTED -- jumps straight to the -2, skipping BOTH remaining draw sites (the opposite of DefenseUp's own Gate F verdict for this exact move)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_COSMIC_POWER_SPDEF_UP,
        attacker: spDefUpAttacker(6, 50),
        target: spDefUpTarget(MOVE_SEISMIC_TOSS_PHYSICAL_LAST),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      // Gate F's own get_move_type_from_result writes funcResult = TYPE_FIGHTING
      // (1), which collides with AI_WEATHER_RAIN -- doc §27.1 handler 15.
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2, funcResultAfter: 1 });
    });

    // Same chained DRAW SITE 4/5 pair as AI_CV_DefenseUp's own (byte-for-byte
    // identical topology past Gate F, docs/factory-ai-draw-discrepancy-probe.md
    // §4) -- three outcomes, same seed convention: pass@4 (seed 4), fail@4+
    // pass@5 (seed 1), fail@4+fail@5 (seed 5).
    it("last move power != 0, type NOT in the physical list (Dragon Rage, Dragon): Gate F is INVERTED -- falls through to DRAW SITE 4; pass@4 stops with a single draw, no penalty", () => {
      // seed 4 -> randomValue % 256 = 25 (< 60, stops here).
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_CALM_MIND_SPDEF_UP,
        attacker: spDefUpAttacker(6, 50),
        target: spDefUpTarget(MOVE_DRAGON_RAGE_NONPHYSICAL_LAST),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-def-up-roll-4", succeeded: false });
    });

    it("last move power != 0, type NOT in the physical list: fail@4+pass@5 -- DRAW SITE 4's own failure falls through to DRAW SITE 5, whose own roll < 60 still stops with no penalty", () => {
      // seed 1's chain: draw4 = 198 (>= 60, falls through); draw5 (next) = 33 (< 60, stops).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_CALM_MIND_SPDEF_UP,
        attacker: spDefUpAttacker(6, 50),
        target: spDefUpTarget(MOVE_DRAGON_RAGE_NONPHYSICAL_LAST),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "sp-def-up-roll-4", succeeded: true });
      expect(result.draws[1]).toMatchObject({ kind: "sp-def-up-roll-5", succeeded: false });
    });

    it("last move power != 0, type NOT in the physical list: fail@4+fail@5 -- only a SECOND failed roll applies the -2 penalty", () => {
      // seed 5's chain: draw4 = 223 (>= 60, falls through); draw5 (next) = 171 (>= 60, applies -2).
      const result = runCheckViability({
        rng: { value: 5, calls: 0 },
        moveId: MOVE_CALM_MIND_SPDEF_UP,
        attacker: spDefUpAttacker(6, 50),
        target: spDefUpTarget(MOVE_DRAGON_RAGE_NONPHYSICAL_LAST),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-2);
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "sp-def-up-roll-4", succeeded: true });
      expect(result.draws[1]).toMatchObject({ kind: "sp-def-up-roll-5", succeeded: true });
    });

    it("omitted lastUsedMoveId defaults to MOVE_NONE (0), the real battle-start default -- same code path as a genuine 0-power last move", () => {
      const bareTarget = Object.freeze({
        speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
        isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp: 100, maxHp: 100,
      });
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_COSMIC_POWER_SPDEF_UP,
        attacker: spDefUpAttacker(6, 50),
        target: bareTarget,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "sp-def-up-roll-5" });
    });
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_LIGHT_SCREEN_CV = 113; // EFFECT_LIGHT_SCREEN
const MOVE_REFLECT_CV = 115; // EFFECT_REFLECT

// data/battle_ai_scripts.s:1373-1382/1492-1501, docs/factory-ai-checkviability-
// ground-truth.md §23.1: the tenth CBM-blocked pair's own CV half
// (AI_CBM_LightScreen/AI_CBM_Reflect, the CBM side, are in
// factoryAiCheckBadMove.test.ts) -- the first fully twin-symmetric pair in
// this doc, byte-for-byte identical shape between siblings differing only in
// which type list is referenced. seed 1 -> randomValue % 256 = 198 (>= 50,
// draw succeeds); seed 4 -> 25 (< 50, draw fails).
describe("AI_CV_LightScreen / AI_CV_Reflect (docs/factory-ai-checkviability-ground-truth.md §23.1)", () => {
  function sideScreenAttacker(hp: number, maxHp = 100) {
    return Object.freeze({
      speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
      isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp, maxHp,
    });
  }
  function sideScreenTarget(types: readonly [string, string]) {
    return Object.freeze({
      speed: 100, speedStage: 6, types,
      isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp: 100, maxHp: 100,
    });
  }

  describe("Gate A (AI_USER's own hp < 50 -- ScoreDown2, zero draws, no further gates read)", () => {
    it("AI_CV_LightScreen: hp exactly 49% (< 50): scores -2 with zero draws regardless of target type", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_LIGHT_SCREEN_CV,
        attacker: sideScreenAttacker(49),
        target: sideScreenTarget(["TYPE_FIRE", "TYPE_FIRE"]),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });

    it("AI_CV_Reflect: hp exactly 49% (< 50): scores -2 with zero draws regardless of target type", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_REFLECT_CV,
        attacker: sideScreenAttacker(49),
        target: sideScreenTarget(["TYPE_NORMAL", "TYPE_NORMAL"]),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });

    it("hp exactly 50% (NOT < 50): falls through to Gates B/C instead of the deterministic -2", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_LIGHT_SCREEN_CV,
        attacker: sideScreenAttacker(50),
        target: sideScreenTarget(["TYPE_FIRE", "TYPE_FIRE"]), // Gate B matches -> deterministic 0, not -2
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  describe("Gates B/C (target's own type1/type2 vs the type list) -- LightScreen's 8-type special list, Reflect's 9-type physical list, exact complements", () => {
    it("AI_CV_LightScreen: type1 alone in the special list (Fire): jumps to End, zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_LIGHT_SCREEN_CV,
        attacker: sideScreenAttacker(100),
        target: sideScreenTarget(["TYPE_FIRE", "TYPE_NORMAL"]),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("AI_CV_LightScreen: type2 alone in the special list (type1 not, Gate B misses): jumps to End, zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_LIGHT_SCREEN_CV,
        attacker: sideScreenAttacker(100),
        target: sideScreenTarget(["TYPE_NORMAL", "TYPE_DRAGON"]),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("AI_CV_LightScreen: neither type in the special list (Bug/Rock, Shuckle-shaped): falls through to the DRAW SITE", () => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 }, // roll < 50 -> succeeded false -> score 0
        moveId: MOVE_LIGHT_SCREEN_CV,
        attacker: sideScreenAttacker(100),
        target: sideScreenTarget(["TYPE_BUG", "TYPE_ROCK"]),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "light-screen-roll", succeeded: false });
    });

    it("AI_CV_Reflect: type1 alone in the physical list (Bug, Shuckle-shaped): jumps to End, zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_REFLECT_CV,
        attacker: sideScreenAttacker(100),
        target: sideScreenTarget(["TYPE_BUG", "TYPE_ROCK"]),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("AI_CV_Reflect: neither type in the physical list (pure Fire, Vulpix-shaped): falls through to the DRAW SITE", () => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 }, // roll < 50 -> succeeded false -> score 0
        moveId: MOVE_REFLECT_CV,
        attacker: sideScreenAttacker(100),
        target: sideScreenTarget(["TYPE_FIRE", "TYPE_FIRE"]),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "reflect-roll", succeeded: false });
    });
  });

  describe("DRAW SITE (if_random_less_than 50, only reached when neither type is listed)", () => {
    it("AI_CV_LightScreen: roll >= 50 applies the -2", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 }, // randomValue % 256 = 198 (>= 50)
        moveId: MOVE_LIGHT_SCREEN_CV,
        attacker: sideScreenAttacker(100),
        target: sideScreenTarget(["TYPE_BUG", "TYPE_ROCK"]),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-2);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "light-screen-roll", succeeded: true });
    });

    it("AI_CV_Reflect: roll >= 50 applies the -2", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 }, // randomValue % 256 = 198 (>= 50)
        moveId: MOVE_REFLECT_CV,
        attacker: sideScreenAttacker(100),
        target: sideScreenTarget(["TYPE_FIRE", "TYPE_FIRE"]),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-2);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "reflect-roll", succeeded: true });
    });
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_DOUBLE_TEAM_CV = 104; // EFFECT_EVASION_UP
const MOVE_MINIMIZE_CV = 107; // EFFECT_MINIMIZE -- shares this same handler (doc §24.1/§24.7)

// data/battle_ai_scripts.s:1037-1074, docs/factory-ai-checkviability-ground-truth.md
// §24.1: the eleventh CBM-blocked pair's own CV half (AI_CBM_EvasionUp, the
// CBM side, is in factoryAiCheckBadMove.test.ts) -- the largest ported CV
// handler in this doc, 8 if_random_less_than sites. Re-derived independently
// from the raw assembly, NOT assumed from AI_CV_AccuracyDown's own shape
// despite the structural similarity -- three real divergences (doc §24.1):
// DRAW SITE 1 has no Gate B companion (single 90%-HP gate, not
// AccuracyDown's own two-gate 70% shape); Gate A's own threshold is 90 not
// 70; Gate I reads AI_USER's own evasion stage, not AI_TARGET's (the operand
// flips because this handler raises the OPPONENT's own stat).
// seed 1 -> randomValue % 256 = 198 (>= every site's own threshold, succeeds
// everywhere); seed 4 -> 25 (< every threshold, fails everywhere) -- same
// two-seed convention every prior handler in this file already established.
// Baseline battler sits at hp 80% (opponent) -- strictly between Gate A's
// 90% and Gate H's 70% thresholds, so NEITHER DRAW SITE 1 nor the entire
// tail (Gates I/J/K, DRAW SITE 8) fires by construction, the same
// "disjoint-threshold shared zero-draw control" shape doc §24.2 designed for
// the live fixtures.
describe("AI_CV_EvasionUp (docs/factory-ai-checkviability-ground-truth.md §24.1)", () => {
  function evasionUpAttacker(overrides: Record<string, unknown> = {}) {
    return Object.freeze({
      speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
      isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6,
      hp: 80, maxHp: 100,
      ...overrides,
    });
  }
  function evasionUpTarget(overrides: Record<string, unknown> = {}) {
    return Object.freeze({
      speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
      isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6,
      hp: 100, maxHp: 100,
      ...overrides,
    });
  }

  it("EFFECT_EVASION_UP and EFFECT_MINIMIZE dispatch identically (doc §24.7: Minimize shares this handler despite being blocked-on-opcodes for move execution itself, unrelated to this AI-decision port)", () => {
    for (const moveId of [MOVE_DOUBLE_TEAM_CV, MOVE_MINIMIZE_CV]) {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId,
        attacker: evasionUpAttacker({ hp: 90 }),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-1", succeeded: true });
      expect(result.scoreDelta).toBe(3);
    }
  });

  it("EFFECT_EVASION_UP_2 is a vestigial constant with zero real moves (doc §24.7) -- confirmed absent from the generated move table, not independently dispatch-testable through a real move ID", () => {
    expect([...MOVES_BY_ID.values()].some((m) => m.effect === "EFFECT_EVASION_UP_2")).toBe(false);
  });

  describe("Gate A / DRAW SITE 1 (opponent's OWN hp >= 90% -- no Gate B companion, doc §24.1 divergence 1)", () => {
    it("opponent HP exactly 90% (>= 90): reaches DRAW SITE 1; roll >= 100 applies +3", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 90 }),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-1", succeeded: true });
      expect(result.scoreDelta).toBe(3);
    });

    it("roll < 100 skips the +3", () => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 90 }),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-1", succeeded: false });
      expect(result.scoreDelta).toBe(0);
    });

    it("opponent HP 89% (< 90): DRAW SITE 1 skipped entirely; also skips the entire tail (89 > 70 -> Gate H) -- zero draws total", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 89 }),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("doc §24.1 divergence 1: the TARGET's own hp is NEVER read by this gate -- even a very low target hp adds no second route into DRAW SITE 1 (unlike AccuracyDown's own two-gate DRAW SITE 1)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker(), // hp 80% -- baseline gap, Gate A false
        target: evasionUpTarget({ hp: 5 }), // very low target hp, irrelevant here
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  describe("Gate B / DRAW SITE 2 (opponent's OWN evasion stage already >= 9)", () => {
    it("evasion stage 9: reaches DRAW SITE 2; roll >= 128 applies -1", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ evasionStage: 9 }),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-2", succeeded: true });
      expect(result.scoreDelta).toBe(-1);
    });

    it("evasion stage 8 (< 9): DRAW SITE 2 skipped -- 0 draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ evasionStage: 8 }),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  // Gates C/D's own opponent-HP band picks the ENTRY point, not two mutually
  // exclusive single-draw sites (docs/factory-ai-draw-discrepancy-probe.md
  // §7): own HP > 50% jumps straight to DRAW SITE 4 alone (unaffected by the
  // fix below). Own HP <= 50% reaches DRAW SITE 3 first, whose own failure
  // (roll >= 80) chains straight into DRAW SITE 4's own roll -- the SAME
  // DefenseUp-style chain, three outcomes: pass@3 (seed 4), fail@3+pass@4
  // (seed 1), fail@3+fail@4 (seed 2).
  describe("Gates C/D / DRAW SITEs 3-4 (own hp band picks the entry point; <= 50% chains DRAW SITE 3's own failure into DRAW SITE 4, same shape as AI_CV_DefenseUp's own DRAW SITE 4/5)", () => {
    it("target toxic-poisoned + opponent's OWN hp > 50%: routes to DRAW SITE 4 only (direct entry, not part of the chain); roll >= 50 applies +3", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker(), // hp 80% (> 50)
        target: evasionUpTarget({ isToxicPoisoned: true }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-4", succeeded: true });
      expect(result.scoreDelta).toBe(3);
    });

    it("target toxic-poisoned + opponent's OWN hp <= 50%: pass@3 -- roll < 80 stops with a single draw, no bonus", () => {
      // seed 4 -> randomValue % 256 = 25 (< 80, stops here).
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 45 }), // <= 50 -- Gate I (default evasion) stops the tail cleanly after
        target: evasionUpTarget({ isToxicPoisoned: true }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-3", succeeded: false });
      expect(result.scoreDelta).toBe(0);
    });

    it("target toxic-poisoned + opponent's OWN hp <= 50%: fail@3+pass@4 -- DRAW SITE 3's own failure chains into DRAW SITE 4, whose own roll < 50 still stops with no bonus", () => {
      // seed 1's chain: draw3 = 198 (>= 80, chains); draw4 (next) = 33 (< 50, stops).
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 45 }),
        target: evasionUpTarget({ isToxicPoisoned: true }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-3", succeeded: true });
      expect(result.draws[1]).toMatchObject({ kind: "evasion-up-roll-4", succeeded: false });
      expect(result.scoreDelta).toBe(0);
    });

    it("target toxic-poisoned + opponent's OWN hp <= 50%: fail@3+fail@4 -- only a SECOND failed roll applies the +3", () => {
      // seed 2's chain: draw3 = 140 (>= 80, chains); draw4 (next) = 195 (>= 50, applies +3).
      const result = runCheckViability({
        rng: { value: 2, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 45 }),
        target: evasionUpTarget({ isToxicPoisoned: true }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(2);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-3", succeeded: true });
      expect(result.draws[1]).toMatchObject({ kind: "evasion-up-roll-4", succeeded: true });
      expect(result.scoreDelta).toBe(3);
    });

    it("target NOT toxic-poisoned: neither DRAW SITE 3 nor 4 fires, regardless of HP band", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 45 }),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  describe("Gate E / DRAW SITE 5 (target leech-seeded)", () => {
    it("target leech-seeded: reaches DRAW SITE 5; roll >= 70 applies +3", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker(),
        target: evasionUpTarget({ isLeechSeeded: true }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-5", succeeded: true });
      expect(result.scoreDelta).toBe(3);
    });

    it("target not leech-seeded: DRAW SITE 5 skipped -- 0 draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker(),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  describe("Gate F / DRAW SITE 6 (opponent's OWN rooted/Ingrain flag)", () => {
    it("opponent's OWN rooted flag: reaches DRAW SITE 6; roll >= 128 applies +2", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ isRooted: true }),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-6", succeeded: true });
      expect(result.scoreDelta).toBe(2);
    });

    it("the TARGET's own rooted flag is NEVER read by this gate -- 0 draws despite the target being rooted", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ isRooted: false }),
        target: evasionUpTarget({ isRooted: true }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  describe("Gate G / DRAW SITE 7 (target cursed)", () => {
    it("target cursed: reaches DRAW SITE 7; roll >= 70 applies +3", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker(),
        target: evasionUpTarget({ isCursed: true }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-7", succeeded: true });
      expect(result.scoreDelta).toBe(3);
    });

    it("target not cursed: DRAW SITE 7 skipped -- 0 draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker(),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  it("Gate B plus Gates D/E/F/G all fire together in one pass (not mutually exclusive with each other, only C/D internally are) -- 6 draws total", () => {
    // seed 1's chain: 198 (site2, >=128 -> -1), 33 (site4, <50 -> +0),
    // 238 (site5, >=70 -> +3), 183 (site6, >=128 -> +2), 227 (site7, >=70 -> +3),
    // 168 (site8, >=70 -> -2). Total: -1+0+3+2+3-2 = 5.
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_DOUBLE_TEAM_CV,
      attacker: evasionUpAttacker({ hp: 69, evasionStage: 9, isRooted: true }), // < 90 skips site1; Gate H false (69<=70); Gate I false (9 != 6)
      target: evasionUpTarget({ isToxicPoisoned: true, isLeechSeeded: true, isCursed: true }),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(6);
    expect(result.draws.map((d) => d.kind)).toEqual([
      "evasion-up-roll-2",
      "evasion-up-roll-4",
      "evasion-up-roll-5",
      "evasion-up-roll-6",
      "evasion-up-roll-7",
      "evasion-up-roll-8",
    ]);
    expect(result.draws.map((d) => (d as { succeeded: boolean }).succeeded)).toEqual([
      true, false, true, true, true, true,
    ]);
    expect(result.scoreDelta).toBe(5);
  });

  describe("Gate H (opponent's own HP > 70%: clean stop, skips Gates I/J/K and DRAW SITE 8 entirely)", () => {
    it("opponent HP 71%, evasion stage 9 (Gate B still fires independently -- different gate, same pass, unaffected by the tail's own fate)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 71, evasionStage: 9 }),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-2" });
    });

    it("isolated: opponent HP 71%, evasion stage at neutral (6, Gate B also false) -- zero draws anywhere in the handler", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 71 }),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  describe("Gate I (opponent's OWN evasion stage back at DEFAULT_STAT_STAGE: clean stop -- doc §24.1 divergence 3, AI_USER not AI_TARGET)", () => {
    it("opponent HP exactly 70% (Gate H false, continues), evasion stage still 6 (neutral): stops at Gate I, 0 draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 70 }),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("opponent's own evasion stage 7 (already raised by this same dispatch move's own real prior use, doc §24.1/§24.2): does NOT stop -- falls through toward DRAW SITE 8", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 70, evasionStage: 7 }),
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-8" });
    });

    it("doc §24.1 divergence 3: this gate reads AI_USER's own evasion stage, not AI_TARGET's -- the target's own non-neutral evasion stage is irrelevant and does NOT prevent the clean stop", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 70 }), // own evasion stage still 6 -- stops
        target: evasionUpTarget({ evasionStage: 9 }), // target's own stage is non-neutral, but irrelevant here
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });
  });

  describe("Gates J/K (either battler < 40% HP skips DRAW SITE 8 straight to the deterministic -2)", () => {
    it("Gate J: opponent's own HP 35% (< 40) -- deterministic -2, no DRAW SITE 8", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 35, evasionStage: 7 }), // < 70 -> Gate H false; evasionStage 7 -> Gate I false
        target: evasionUpTarget(),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });

    it("Gate K: target's own HP 35% (< 40) -- deterministic -2, no DRAW SITE 8", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 70, evasionStage: 7 }),
        target: evasionUpTarget({ hp: 35 }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });
  });

  describe("DRAW SITE 8 (both battlers in [40,70]% HP -- OPPOSITE polarity, same shape as AccuracyDown's own DRAW SITE 7)", () => {
    it("roll >= 70 (fall through): applies the -2", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 50, evasionStage: 7 }),
        target: evasionUpTarget({ hp: 50 }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-8", succeeded: true });
      expect(result.scoreDelta).toBe(-2);
    });

    it("roll < 70 (jump to End): NO further score change", () => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_DOUBLE_TEAM_CV,
        attacker: evasionUpAttacker({ hp: 50, evasionStage: 7 }),
        target: evasionUpTarget({ hp: 50 }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-up-roll-8", succeeded: false });
      expect(result.scoreDelta).toBe(0);
    });
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through, EFFECT_EVASION_UP block)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_SWEET_SCENT_CV = 230; // EFFECT_EVASION_DOWN

// data/battle_ai_scripts.s:1235-1246, docs/factory-ai-checkviability-ground-truth.md
// §24.1: the eleventh CBM-blocked pair's other CV half -- confirmed
// byte-for-byte the same topology as AI_CV_DefenseDown/AI_CV_SpDefDown
// (STAT_EVASION swapped in, same 70/50/70 thresholds and odds, same score -2
// on every non-skip branch), reusing the identical shared runCvStatDown body.
describe("AI_CV_EvasionDown (docs/factory-ai-checkviability-ground-truth.md §24.1)", () => {
  function evasionDownAttacker(hp: number, maxHp = 100) {
    return Object.freeze({
      speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
      isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp, maxHp,
    });
  }
  function evasionDownTarget(evasionStage: number, hp: number, maxHp = 100) {
    return Object.freeze({
      speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
      isFirstTurn: 0, evasionStage, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6, hp, maxHp,
    });
  }

  it("Gate A false (attacker HP 100% >= 70) + Gate B true (target EVASION stage 6 > 3): skips the draw site entirely, zero draws, zero score", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SWEET_SCENT_CV,
      attacker: evasionDownAttacker(100),
      target: evasionDownTarget(6, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  it("EFFECT_EVASION_DOWN_2 is a vestigial constant with zero real moves (doc §24.7) -- confirmed absent from the generated move table, not independently dispatch-testable through a real move ID", () => {
    expect([...MOVES_BY_ID.values()].some((m) => m.effect === "EFFECT_EVASION_DOWN_2")).toBe(false);
  });

  describe("Gate C (if_hp_more_than AI_TARGET, 70 -- the target's OWN hp, a plain fallthrough past the draw site)", () => {
    it("target HP exactly 71% (>70): skips the -2, still zero draws (Gate A/B both skip the roll)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SWEET_SCENT_CV,
        attacker: evasionDownAttacker(100),
        target: evasionDownTarget(6, 71),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("target HP exactly 70% (NOT >70): applies the -2, still zero draws", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SWEET_SCENT_CV,
        attacker: evasionDownAttacker(100),
        target: evasionDownTarget(6, 70),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -2 });
    });
  });

  describe("Gate A (attacker's own HP < 70): reaches the draw site unconditionally, regardless of Gate B", () => {
    it("roll < 50 skips the -2 (one draw, zero score)", () => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 },
        moveId: MOVE_SWEET_SCENT_CV,
        attacker: evasionDownAttacker(69),
        target: evasionDownTarget(6, 100),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-down-roll", succeeded: false });
      expect(result.rng.calls).toBe(1);
    });

    it("roll >= 50 applies the -2 (one draw)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SWEET_SCENT_CV,
        attacker: evasionDownAttacker(69),
        target: evasionDownTarget(6, 100),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-2);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "evasion-down-roll", succeeded: true });
      expect(result.rng.calls).toBe(1);
    });
  });

  it("Gate A false, Gate B false (target EVASION stage 3 <= 3): falls through into the SAME draw site the Gate A path would have jumped to, one draw", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SWEET_SCENT_CV,
      attacker: evasionDownAttacker(100),
      target: evasionDownTarget(3, 100),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(-2);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "evasion-down-roll", succeeded: true });
  });

  it("the draw site's own -2 and Gate C's own -2 are NOT mutually exclusive: both fire in one pass, total -4", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SWEET_SCENT_CV,
      attacker: evasionDownAttacker(50),
      target: evasionDownTarget(6, 50),
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.scoreDelta).toBe(-4);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "evasion-down-roll", succeeded: true });
    expect(result.rng.calls).toBe(1);
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

const MOVE_RAIN_DANCE_CV = 240; // EFFECT_RAIN_DANCE
const MOVE_SUNNY_DAY_CV = 241; // EFFECT_SUNNY_DAY
const MOVE_HAIL_CV = 258; // EFFECT_HAIL

// data/battle_ai_scripts.s:2060-2075/:2261-2276, docs/factory-ai-
// checkviability-ground-truth.md §25.2: the weather trio's twin siblings --
// 1 HP gate + a 3-way get_weather chain over the OTHER three weather
// values, zero if_random_less_than anywhere in either body (§25.4), so no
// rng seed sensitivity to cover -- only HP%/weather combinations.
describe("AI_CV_SunnyDay / AI_CV_Hail (docs/factory-ai-checkviability-ground-truth.md §25.2)", () => {
  function weatherBattler(hp: number, currentWeather: 0 | 1 | 2 | 3 | undefined, maxHp = 100) {
    return Object.freeze({
      speed: 100, speedStage: 6, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
      isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6,
      hp, maxHp, currentWeather,
    });
  }
  const NEUTRAL_TARGET = weatherBattler(100, undefined);

  it.each([
    ["AI_CV_SunnyDay", MOVE_SUNNY_DAY_CV],
    ["AI_CV_Hail", MOVE_HAIL_CV],
  ])("%s: own HP 39%% (< 40): scores -1 with zero draws even when weather would otherwise match", (_label, moveId) => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId,
      attacker: weatherBattler(39, 2), // Sandstorm -- in both handlers' "other three" list, would otherwise be +1
      target: NEUTRAL_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -1 });
  });

  it.each([
    ["AI_CV_SunnyDay", MOVE_SUNNY_DAY_CV],
    ["AI_CV_Hail", MOVE_HAIL_CV],
  ])("%s: own HP exactly 40%% (NOT < 40): falls through to the weather chain instead of the deterministic -1", (_label, moveId) => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId,
      attacker: weatherBattler(40, undefined), // no weather match -> 0, not -1
      target: NEUTRAL_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  it("AI_CV_SunnyDay: weather Hail/Rain/Sandstorm (the 'other three', excludes Sun) each score +1 with zero draws", () => {
    for (const weather of [3, 1, 2] as const) {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_SUNNY_DAY_CV,
        attacker: weatherBattler(100, weather),
        target: NEUTRAL_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      // get_weather always writes funcResult = currentWeather when it's set.
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 1, funcResultAfter: weather });
    }
  });

  it("AI_CV_SunnyDay: own weather (Sun) scores 0, zero draws -- excluded from its own chain", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SUNNY_DAY_CV,
      attacker: weatherBattler(100, 0),
      target: NEUTRAL_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0, funcResultAfter: 0 });
  });

  it("AI_CV_SunnyDay: omitted weather (undefined) scores 0, zero draws -- never matches any AI_WEATHER_* constant", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SUNNY_DAY_CV,
      attacker: weatherBattler(100, undefined),
      target: NEUTRAL_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  it("AI_CV_Hail: weather Sun/Rain/Sandstorm (the 'other three', excludes Hail) each score +1 with zero draws", () => {
    for (const weather of [0, 1, 2] as const) {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_HAIL_CV,
        attacker: weatherBattler(100, weather),
        target: NEUTRAL_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 1, funcResultAfter: weather });
    }
  });

  it("AI_CV_Hail: own weather (Hail) scores 0, zero draws -- excluded from its own chain", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_HAIL_CV,
      attacker: weatherBattler(100, 3),
      target: NEUTRAL_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "test",
    });
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0, funcResultAfter: 3 });
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

// data/battle_ai_scripts.s:2037-2058, docs/factory-ai-checkviability-
// ground-truth.md §25.2/§25.3: the ONE weather-trio sibling that genuinely
// diverges from SunnyDay/Hail's shared shape -- an if_user_faster/Swift-Swim
// bypass prologue (Gates P/S) wrapping the SAME HP/weather span, plus a
// Rain-Dish tail bonus (Gate R). Re-derived independently from the raw
// assembly per the doc's own standing divergence-check rule, not assumed
// from the sibling shape. Gate P's `if_user_faster` reuses the exact
// GetWhoStrikesFirst/tie-break-Random() machinery `AI_CV_SpeedDown`'s own
// `target-faster-tie` already ports (doc §25.3) -- same seeds (3/8) reused
// here to exercise the tie-break parity/odd branch.
describe("AI_CV_RainDance (docs/factory-ai-checkviability-ground-truth.md §25.2/§25.3)", () => {
  const EXTRAS = Object.freeze({
    types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0, evasionStage: 6, accStage: 6, atkStage: 6, defStage: 6, spDefStage: 6,
  });
  function raindanceBattler(opts: Readonly<{
    speed: number;
    hp?: number;
    maxHp?: number;
    ability?: string;
    currentWeather?: 0 | 1 | 2 | 3;
  }>) {
    return Object.freeze({
      speed: opts.speed, speedStage: 6, ...EXTRAS,
      hp: opts.hp ?? 100, maxHp: opts.maxHp ?? 100,
      ability: opts.ability, currentWeather: opts.currentWeather,
    });
  }
  const FASTER = 120;
  const SLOWER = 5;

  describe("Gate P (if_user_faster) + Gate S (Swift Swim bypass, only checked when NOT user-faster)", () => {
    it("user strictly faster: skips Gate S/Swift-Swim entirely (present but irrelevant), zero draws, proceeds straight to Gate H/weather", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_RAIN_DANCE_CV,
        attacker: raindanceBattler({ speed: FASTER, hp: 100, ability: "ABILITY_SWIFT_SWIM", currentWeather: undefined }),
        target: raindanceBattler({ speed: SLOWER }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      // user faster -> Gate H (hp 100 >= 40) -> weather chain (none, no match) -> Gate R (Swift Swim != Rain Dish) -> 0.
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
    });

    it("user NOT faster, own ability Swift Swim: deterministic +1 bypass -- own HP<40% (would normally score -1) is never read", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_RAIN_DANCE_CV,
        attacker: raindanceBattler({ speed: SLOWER, hp: 10, ability: "ABILITY_SWIFT_SWIM" }),
        target: raindanceBattler({ speed: FASTER }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 1 });
    });

    it("user NOT faster, own ability NOT Swift Swim: falls through into the normal Gate H/weather chain (own HP<40% applies -1)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_RAIN_DANCE_CV,
        attacker: raindanceBattler({ speed: SLOWER, hp: 10, ability: "ABILITY_NONE" }),
        target: raindanceBattler({ speed: FASTER }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      // !userFaster -> Gate S's own get_ability AI_USER always wrote funcResult
      // = ABILITY_NONE's id (0) before the HP<40% short-circuit, doc §27.1
      // handler 22.
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -1, funcResultAfter: 0 });
    });

    it("omitted ability defaults to ABILITY_NONE, not a false Swift-Swim match", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_RAIN_DANCE_CV,
        attacker: raindanceBattler({ speed: SLOWER, hp: 100 }),
        target: raindanceBattler({ speed: FASTER }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      // NOT faster, ability defaults ABILITY_NONE != Swift Swim -> weather chain: hp100>=40, weather undefined -> Gate R: ABILITY_NONE != Rain Dish -> 0.
      // Gate S's own write (ABILITY_NONE's id, 0) feeds the weather-chain's
      // own stale read since weather is unset, and 0 == AI_WEATHER_SUN IS in
      // the "other three" -- it matches, jumping away with that same value.
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0, funcResultAfter: 0 });
    });

    it("an exact speed tie still burns GetWhoStrikesFirst's own Random() call (doc §25.3) -- even tie-roll resolves to userFaster, skipping Gate S", () => {
      const TIED = raindanceBattler({ speed: 100, hp: 100, ability: "ABILITY_SWIFT_SWIM" });
      // seed 8 -> tie-roll randomValue 3634 is EVEN -> strikesFirst stays 0 -> userFaster=true (same seed as AI_CV_SpeedDown's own "evenTie" case).
      const result = runCheckViability({
        rng: { value: 8, calls: 0 },
        moveId: MOVE_RAIN_DANCE_CV,
        attacker: TIED,
        target: TIED,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0); // userFaster -> Gate H (100>=40) -> weather chain (none) -> Gate R (Swift Swim != Rain Dish) -> 0.
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "user-faster-tie", strikesFirst: 0 });
      expect(result.rng.calls).toBe(1);
    });

    it("an exact speed tie resolved to the target (odd tie-roll): userFaster=false -> Gate S checked, Swift Swim present -> +1 bypass", () => {
      const TIED = raindanceBattler({ speed: 100, hp: 10, ability: "ABILITY_SWIFT_SWIM" }); // low HP would be -1 if the bypass didn't fire
      // seed 3 -> tie-roll randomValue 50515 is ODD -> strikesFirst=2 -> userFaster=false (same seed as AI_CV_SpeedDown's own "oddTie" case).
      const result = runCheckViability({
        rng: { value: 3, calls: 0 },
        moveId: MOVE_RAIN_DANCE_CV,
        attacker: TIED,
        target: TIED,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(1);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "user-faster-tie", strikesFirst: 2 });
    });
  });

  describe("Gate H / weather chain (shared span, reached whenever the Gate P/S prologue doesn't short-circuit)", () => {
    it("own HP 39% (< 40): scores -1, zero draws -- Rain Dish never checked even when present", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_RAIN_DANCE_CV,
        attacker: raindanceBattler({ speed: FASTER, hp: 39, ability: "ABILITY_RAIN_DISH", currentWeather: 1 }),
        target: raindanceBattler({ speed: SLOWER }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -1 });
    });

    it("own HP exactly 40% (NOT < 40): falls through into the weather chain instead of the deterministic -1", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_RAIN_DANCE_CV,
        attacker: raindanceBattler({ speed: FASTER, hp: 40, currentWeather: 3 }), // Hail -- in the other-three list
        target: raindanceBattler({ speed: SLOWER }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      // get_weather always writes funcResult = currentWeather when it's set.
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 1, funcResultAfter: 3 });
    });

    it.each([3, 0, 2] as const)("weather %i (Hail/Sun/Sandstorm, the 'other three' excluding Rain): scores +1, zero draws, Rain Dish never checked", (weather) => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_RAIN_DANCE_CV,
        attacker: raindanceBattler({ speed: FASTER, hp: 100, currentWeather: weather, ability: "ABILITY_NONE" }),
        target: raindanceBattler({ speed: SLOWER }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 1, funcResultAfter: weather });
    });

    it("own weather already Rain (own type, excluded from the chain): falls through to Gate R", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_RAIN_DANCE_CV,
        attacker: raindanceBattler({ speed: FASTER, hp: 100, currentWeather: 1, ability: "ABILITY_NONE" }),
        target: raindanceBattler({ speed: SLOWER }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      // Weather set to Rain (excluded from RainDance's own "other three") ->
      // get_weather still writes it, but no match -> falls to Gate R, which
      // re-writes funcResult = ABILITY_NONE's own id (0).
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0, funcResultAfter: 0 });
    });
  });

  describe("Gate R tail (own ability == Rain Dish, only reached when the weather chain falls all the way through)", () => {
    it("own weather already Rain + own ability Rain Dish: scores +1 -- can coexist with AI_CBM_RainDance's own -8 (independent score contributions, doc §25.6 item 2)", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_RAIN_DANCE_CV,
        attacker: raindanceBattler({ speed: FASTER, hp: 100, currentWeather: 1, ability: "ABILITY_RAIN_DISH" }),
        target: raindanceBattler({ speed: SLOWER }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 1 });
    });

    it("own weather none (undefined) + own ability Rain Dish: scores +1 -- wants rain regardless of current weather", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_RAIN_DANCE_CV,
        attacker: raindanceBattler({ speed: FASTER, hp: 100, currentWeather: undefined, ability: "ABILITY_RAIN_DISH" }),
        target: raindanceBattler({ speed: SLOWER }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 1 });
    });

    it("own weather none + own ability NOT Rain Dish: scores 0, the true deterministic-zero fallthrough", () => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId: MOVE_RAIN_DANCE_CV,
        attacker: raindanceBattler({ speed: FASTER, hp: 100, currentWeather: undefined, ability: "ABILITY_NONE" }),
        target: raindanceBattler({ speed: SLOWER }),
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      // Gate R's own get_ability AI_USER re-write: ABILITY_NONE's own id (0).
      expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0, funcResultAfter: 0 });
    });
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

// data/battle_ai_scripts.s:1136-1141, docs/factory-ai-checkviability-ground-truth.md
// §5's table row, §4's footnote, §10's porter note. The 22nd and last
// reachable CV handler, completing the §14-§25 program. Zero if_random
// sites of its own -- a plain `if_move` literal-ID compare against 3 of its
// 6 covered moves that `goto`s into AI_CV_SpeedDown's own label; the other 3
// fall through to a genuine, deterministic `end` (score 0, zero draws).
// Real-source color confirming the split isn't arbitrary: the 3 redirecting
// moves (Icy Wind/Rock Tomb/Mud Shot) all carry secondaryEffectChance 100
// (the speed drop ALWAYS happens on a hit); the 3 falling through
// (Bubblebeam/Constrict/Bubble) all carry secondaryEffectChance 10 -- the AI
// only bothers scoring the speed-down bonus for the moves where it's
// guaranteed, per move data, not by reading the chance field at runtime.
describe("AI_CV_SpeedDownFromChance (docs/factory-ai-checkviability-ground-truth.md §5's table row, §4's footnote)", () => {
  const MOVE_ICY_WIND = 196; // redirects -- secondaryEffectChance 100
  const MOVE_ROCK_TOMB = 317; // redirects -- secondaryEffectChance 100
  const MOVE_MUD_SHOT = 341; // redirects -- secondaryEffectChance 100
  const MOVE_BUBBLE_BEAM = 61; // falls through to `end` -- secondaryEffectChance 10
  const MOVE_CONSTRICT = 132; // falls through to `end` -- secondaryEffectChance 10
  const MOVE_BUBBLE = 145; // falls through to `end` -- secondaryEffectChance 10

  const EXTRAS = Object.freeze({
    types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0,
    evasionStage: 6,
    accStage: 6,
    atkStage: 6,
    defStage: 6,
    spDefStage: 6,
    hp: 100,
    maxHp: 100,
  });
  const FASTER_USER = Object.freeze({ speed: 120, speedStage: 6, ...EXTRAS }); // target NOT faster
  const SLOWER_USER = Object.freeze({ speed: 5, speedStage: 6, ...EXTRAS }); // target faster
  const FASTER_TARGET = Object.freeze({ speed: 120, speedStage: 6, ...EXTRAS });
  const SLOWER_TARGET = Object.freeze({ speed: 5, speedStage: 6, ...EXTRAS });

  describe("redirecting moves (Icy Wind/Rock Tomb/Mud Shot) land in AI_CV_SpeedDown's own body", () => {
    it.each([
      ["Icy Wind", MOVE_ICY_WIND],
      ["Rock Tomb", MOVE_ROCK_TOMB],
      ["Mud Shot", MOVE_MUD_SHOT],
    ])("%s: deterministic -3, zero draws, when the target is not faster", (_label, moveId) => {
      const rng = { value: 249_678_687, calls: 0 };
      const result = runCheckViability({
        rng,
        moveId,
        attacker: FASTER_USER,
        target: SLOWER_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: -3 });
    });

    it.each([
      ["Icy Wind", MOVE_ICY_WIND],
      ["Rock Tomb", MOVE_ROCK_TOMB],
      ["Mud Shot", MOVE_MUD_SHOT],
    ])("%s: draws exactly one if_random_less_than 70 roll, scores 0 when it lands < 70", (_label, moveId) => {
      const result = runCheckViability({
        rng: { value: 4, calls: 0 }, // seed 4 -> randomValue % 256 = 25 (< 70)
        moveId,
        attacker: SLOWER_USER,
        target: FASTER_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(0);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "speed-down-roll", succeeded: false });
    });

    it.each([
      ["Icy Wind", MOVE_ICY_WIND],
      ["Rock Tomb", MOVE_ROCK_TOMB],
      ["Mud Shot", MOVE_MUD_SHOT],
    ])("%s: draws exactly one if_random_less_than 70 roll, scores +2 when it lands >= 70", (_label, moveId) => {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 }, // seed 1 -> randomValue % 256 = 198 (>= 70)
        moveId,
        attacker: SLOWER_USER,
        target: FASTER_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(2);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "speed-down-roll", succeeded: true });
    });

    it("an exact speed tie still burns GetWhoStrikesFirst's own Random() call, same quirk AI_CV_SpeedDown itself pins", () => {
      const TIED = Object.freeze({ speed: 100, speedStage: 6, ...EXTRAS });
      const result = runCheckViability({
        rng: { value: 3, calls: 0 }, // seed 3 -> odd tie-roll -> strikesFirst 2, NOT target-faster
        moveId: MOVE_ICY_WIND,
        attacker: TIED,
        target: TIED,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result.kind).toBe("scored");
      if (result.kind !== "scored") throw new Error("unreachable");
      expect(result.scoreDelta).toBe(-3);
      expect(result.draws).toHaveLength(1);
      expect(result.draws[0]).toMatchObject({ kind: "target-faster-tie", strikesFirst: 2 });
    });

    it.each([
      ["deterministic branch", { value: 249_678_687, calls: 0 }, FASTER_USER, SLOWER_TARGET],
      ["probabilistic-fail branch", { value: 4, calls: 0 }, SLOWER_USER, FASTER_TARGET],
      ["probabilistic-succeed branch", { value: 1, calls: 0 }, SLOWER_USER, FASTER_TARGET],
    ] as const)("redirect-equivalence: Icy Wind's post-gate scoring is byte-identical to MOVE_STRING_SHOT's own EFFECT_SPEED_DOWN dispatch (%s)", (_label, rngSeed, attacker, target) => {
      const viaRedirect = runCheckViability({
        rng: { ...rngSeed },
        moveId: MOVE_ICY_WIND,
        attacker,
        target,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      const viaDirect = runCheckViability({
        rng: { ...rngSeed },
        moveId: MOVE_STRING_SHOT,
        attacker,
        target,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(viaRedirect).toEqual(viaDirect);
    });
  });

  describe("fall-through moves (Bubblebeam/Constrict/Bubble) hit the handler's own `end` -- genuine zero, not a stub", () => {
    it.each([
      ["Bubblebeam", MOVE_BUBBLE_BEAM],
      ["Constrict", MOVE_CONSTRICT],
      ["Bubble", MOVE_BUBBLE],
    ])("%s: zero score, zero draws, regardless of relative speed (target faster)", (_label, moveId) => {
      const rng = { value: 1, calls: 0 };
      const result = runCheckViability({
        rng,
        moveId,
        attacker: SLOWER_USER,
        target: FASTER_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: 0 });
    });

    it.each([
      ["Bubblebeam", MOVE_BUBBLE_BEAM],
      ["Constrict", MOVE_CONSTRICT],
      ["Bubble", MOVE_BUBBLE],
    ])("%s: zero score, zero draws, regardless of relative speed (target not faster)", (_label, moveId) => {
      const rng = { value: 1, calls: 0 };
      const result = runCheckViability({
        rng,
        moveId,
        attacker: FASTER_USER,
        target: SLOWER_TARGET,
        drawOrdinalStart: 1,
        reasonPrefix: "test",
      });
      expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: 0 });
    });
  });

  it("still barriers every other reachable CV handler untouched by this narrowing (pass-through)", () => {
    expectNoUnportedViabilityBarrier(run);
  });
});

describe("AI_CV_Rest (EFFECT_REST, docs/executable-frontier-census.md 49 weighted)", () => {
  const MOVE_REST = 156;
  const MOVE_SNATCH = 289;

  const EXTRAS = Object.freeze({
    types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0,
    evasionStage: 6,
    accStage: 6,
    atkStage: 6,
    defStage: 6,
    spDefStage: 6,
    hp: 100,
    maxHp: 100,
  });
  const FASTER_USER = Object.freeze({ speed: 120, speedStage: 6, ...EXTRAS }); // target NOT faster
  const SLOWER_USER = Object.freeze({ speed: 5, speedStage: 6, ...EXTRAS }); // target faster
  const FASTER_TARGET = Object.freeze({ speed: 120, speedStage: 6, ...EXTRAS });
  const SLOWER_TARGET = Object.freeze({ speed: 5, speedStage: 6, ...EXTRAS });

  function restRun(rngValue: number, attacker: unknown, target: unknown) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_REST,
      attacker: attacker as never,
      target: target as never,
      drawOrdinalStart: 1,
      reasonPrefix: "rest",
    });
  }

  it("target not faster + full HP: deterministic -8, zero draws", () => {
    const rng = { value: 1, calls: 0 };
    const result = runCheckViability({
      rng,
      moveId: MOVE_REST,
      attacker: FASTER_USER, // hp 100/100
      target: SLOWER_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "rest",
    });
    expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: -8 });
  });

  it("target not faster + HP 45: the <70 midband roll's FALL-THROUGH scores -3", () => {
    // seed 1 -> high-half 16838, low byte 198 (>= 70, FALL-THROUGH scores -3).
    const result = restRun(1, { ...FASTER_USER, hp: 45 }, SLOWER_TARGET);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "rest-roll-1", succeeded: true });
  });

  it("target not faster + HP 45: a <70 midband roll JUMPs into the Snatch-less tail; <10 there ends at 0", () => {
    // seed 4 -> low byte 25 (< 70): JUMP to tail; tail low byte 8 (< 10): End at 0.
    const result = restRun(4, { ...FASTER_USER, hp: 45 }, SLOWER_TARGET);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(2);
    expect(result.draws[0]).toMatchObject({ kind: "rest-roll-1", succeeded: false });
    expect(result.draws[1]).toMatchObject({ kind: "rest-tail-roll", succeeded: false });
  });

  it("target not faster + HP 45: a <70 midband roll JUMPs into the Snatch-less tail; >=10 there adds +3", () => {
    // seed 8 -> low byte 50 (< 70): JUMP to tail; tail low byte 147 (>= 10): +3.
    const result = restRun(8, { ...FASTER_USER, hp: 45 }, SLOWER_TARGET);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(2);
    expect(result.draws[0]).toMatchObject({ kind: "rest-roll-1", succeeded: false });
    expect(result.draws[1]).toMatchObject({ kind: "rest-tail-roll", succeeded: true });
  });

  it("target faster + HP 65: the <50 midband roll's JUMP lands in the Snatch-less tail; <10 ends at 0", () => {
    // seed 4 -> low byte 25 (< 50): JUMP to tail; tail low byte 8 (< 10): End at 0.
    const result = restRun(4, { ...SLOWER_USER, hp: 65 }, FASTER_TARGET);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(2);
    expect(result.draws[0]).toMatchObject({ kind: "rest-roll-2", succeeded: false });
    expect(result.draws[1]).toMatchObject({ kind: "rest-tail-roll", succeeded: false });
  });

  it("target faster + HP 65: the <50 midband roll's FALL-THROUGH scores -3", () => {
    // seed 3 -> low byte 83 (>= 50, FALL-THROUGH scores -3).
    const result = restRun(3, { ...SLOWER_USER, hp: 65 }, FASTER_TARGET);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "rest-roll-2", succeeded: true });
  });

  it("target faster + HP 50 (< 60): straight into the Snatch-less tail", () => {
    // seed 1 -> tail low byte 198 >= 10 -> +3.
    const result = restRun(1, { ...SLOWER_USER, hp: 50 }, FASTER_TARGET);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "rest-tail-roll", succeeded: true });
  });

  it("target faster + HP 80 (> 70): deterministic -3, zero draws", () => {
    const rng = { value: 1, calls: 0 };
    const result = runCheckViability({
      rng,
      moveId: MOVE_REST,
      attacker: { ...SLOWER_USER, hp: 80 },
      target: FASTER_TARGET,
      drawOrdinalStart: 1,
      reasonPrefix: "rest",
    });
    expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: -3 });
  });

  it("Snatch-guarded tail: roll < 50 at the gate ends at 0; roll >= 50 reaches the <10 roll", () => {
    // seed 4 -> low byte 25 (< 50): snatch gate JUMP ends at 0.
    const gateJump = restRun(4, { ...FASTER_USER, hp: 30 }, { ...SLOWER_TARGET, knownMoves: [MOVE_SNATCH] });
    expect(gateJump).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (gateJump.kind !== "scored") throw new Error("unreachable");
    expect(gateJump.draws).toHaveLength(1);
    expect(gateJump.draws[0]).toMatchObject({ kind: "rest-snatch-roll", succeeded: false });

    // seed 1 -> low byte 198 (>= 50): gate falls to the <10 roll; 198 >= 10 -> +3.
    const gateFall = restRun(1, { ...FASTER_USER, hp: 30 }, { ...SLOWER_TARGET, knownMoves: [MOVE_SNATCH] });
    expect(gateFall).toMatchObject({ kind: "scored", scoreDelta: 3 });
    if (gateFall.kind !== "scored") throw new Error("unreachable");
    expect(gateFall.draws).toHaveLength(2);
    expect(gateFall.draws[0]).toMatchObject({ kind: "rest-snatch-roll", succeeded: true });
    expect(gateFall.draws[1]).toMatchObject({ kind: "rest-tail-roll", succeeded: true });
  });
});

describe("AI_CV_Absorb (EFFECT_ABSORB, docs/executable-frontier-census.md 43 weighted)", () => {
  const MOVE_ABSORB = 71;

  const EXTRAS = Object.freeze({
    speed: 100,
    speedStage: 6,
    types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0,
    evasionStage: 6,
    accStage: 6,
    atkStage: 6,
    defStage: 6,
    spDefStage: 6,
    hp: 100,
    maxHp: 100,
  });
  const GRASS_ATTACKER = Object.freeze({ ...EXTRAS, types: ["TYPE_GRASS", "TYPE_NORMAL"] as const });

  function absorbRun(rngValue: number, targetTypes: readonly [string, string]) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_ABSORB,
      attacker: GRASS_ATTACKER,
      target: { ...EXTRAS, types: targetTypes },
      drawOrdinalStart: 1,
      reasonPrefix: "absorb",
    });
  }

  it("neutral 1x target: deterministic zero score, zero draws", () => {
    const rng = { value: 1, calls: 0 };
    const result = runCheckViability({
      rng,
      moveId: MOVE_ABSORB,
      attacker: GRASS_ATTACKER,
      target: { ...EXTRAS, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const },
      drawOrdinalStart: 1,
      reasonPrefix: "absorb",
    });
    expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: 0 });
  });

  it("super effective 2x target (Water): deterministic zero score, zero draws", () => {
    const result = absorbRun(1, ["TYPE_WATER", "TYPE_NORMAL"]);
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  it("0.5x target (Fire): the roll's FALL-THROUGH applies -3", () => {
    // seed 1 -> low byte 198 (>= 50, FALL-THROUGH to -3).
    const result = absorbRun(1, ["TYPE_FIRE", "TYPE_NORMAL"]);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "absorb-roll", succeeded: true });
  });

  it("0.5x target (Fire): the roll's JUMP ends at zero", () => {
    // seed 4 -> low byte 25 (< 50, JUMP to End).
    const result = absorbRun(4, ["TYPE_FIRE", "TYPE_NORMAL"]);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "absorb-roll", succeeded: false });
  });
});

describe("AI_CV_DreamEater (EFFECT_DREAM_EATER, docs/executable-frontier-census.md 6 weighted)", () => {
  const MOVE_DREAM_EATER = 138;
  const EXTRAS = Object.freeze({
    speed: 100,
    speedStage: 6,
    types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0,
    evasionStage: 6,
    accStage: 6,
    atkStage: 6,
    defStage: 6,
    spDefStage: 6,
    hp: 100,
    maxHp: 100,
  });

  function dreamEaterRun(rngValue: number, attackerTypes: readonly [string, string], targetTypes: readonly [string, string]) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_DREAM_EATER,
      attacker: { ...EXTRAS, types: attackerTypes },
      target: { ...EXTRAS, types: targetTypes },
      drawOrdinalStart: 1,
      reasonPrefix: "dream-eater",
    });
  }

  it("0.5x target (Psychic), non-STAB user: deterministic -1, zero draws", () => {
    const rng = { value: 1, calls: 0 };
    const result = dreamEaterRun(1, ["TYPE_NORMAL", "TYPE_NORMAL"], ["TYPE_PSYCHIC", "TYPE_NORMAL"]);
    expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: -1 });
  });

  it("neutral 1x target (Normal): deterministic zero score, zero draws", () => {
    const rng = { value: 1, calls: 0 };
    const result = dreamEaterRun(1, ["TYPE_NORMAL", "TYPE_NORMAL"], ["TYPE_NORMAL", "TYPE_NORMAL"]);
    expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: 0 });
  });

  it("immune target (Dark): deterministic zero score, zero draws", () => {
    const result = dreamEaterRun(1, ["TYPE_NORMAL", "TYPE_NORMAL"], ["TYPE_DARK", "TYPE_NORMAL"]);
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });

  it("super effective STAB target (Fighting vs Psychic user): still zero score, zero draws", () => {
    const result = dreamEaterRun(1, ["TYPE_PSYCHIC", "TYPE_PSYCHIC"], ["TYPE_FIGHTING", "TYPE_NORMAL"]);
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: 0 });
  });
});

describe("AI_CV_SleepTalk (EFFECT_SLEEP_TALK, docs/executable-frontier-census.md 8 weighted)", () => {
  const MOVE_SLEEP_TALK = 214;

  function sleepTalkRun(rngValue: number, attackerIsAsleep: boolean | undefined) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_SLEEP_TALK,
      attacker: { ...NEUTRAL_BATTLER, ...(attackerIsAsleep === undefined ? {} : { isAsleep: attackerIsAsleep }) },
      target: { ...NEUTRAL_BATTLER },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "sleep-talk",
    });
  }

  it("AI_USER asleep: +10, zero draws, funcResult carry preserved", () => {
    const result = sleepTalkRun(1, true);
    expect(result).toEqual({
      kind: "scored",
      rng: { value: 1, calls: 0 },
      draws: [],
      scoreDelta: 10,
      funcResultAfter: 2,
    });
  });

  it("AI_USER awake (field absent): -5, zero draws, funcResult carry preserved", () => {
    const result = sleepTalkRun(1, false);
    expect(result).toEqual({
      kind: "scored",
      rng: { value: 1, calls: 0 },
      draws: [],
      scoreDelta: -5,
      funcResultAfter: 2,
    });
  });
});

describe("AI_CV_KnockOff (EFFECT_KNOCK_OFF, docs/executable-frontier-census.md 7 weighted)", () => {
  const MOVE_KNOCK_OFF = 282;

  function knockOffRun(rngValue: number, targetHp: number, attackerIsFirstTurn: number) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_KNOCK_OFF,
      attacker: { ...NEUTRAL_BATTLER, isFirstTurn: attackerIsFirstTurn },
      target: { ...NEUTRAL_BATTLER, hp: targetHp, maxHp: 100 },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "knock-off",
    });
  }

  it("target HP < 30%: deterministic zero, funcResult carry preserved (is_first_turn_for never runs)", () => {
    const result = knockOffRun(1, 25, 0);
    expect(result).toEqual({
      kind: "scored",
      rng: { value: 1, calls: 0 },
      draws: [],
      scoreDelta: 0,
      funcResultAfter: 2,
    });
  });

  it("not first turn: deterministic zero, funcResultAfter = attacker isFirstTurn", () => {
    const result = knockOffRun(1, 50, 1);
    expect(result).toEqual({
      kind: "scored",
      rng: { value: 1, calls: 0 },
      draws: [],
      scoreDelta: 0,
      funcResultAfter: 1,
    });
  });

  it("first turn, target HP >= 30%: seed 1 roll FALLS THROUGH (low byte 198 >= 180) to +1", () => {
    const result = knockOffRun(1, 50, 0);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1, funcResultAfter: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "knock-off-roll", succeeded: true });
  });

  it("first turn, target HP >= 30%: seed 2 roll JUMPS (low byte 140 < 180) to zero", () => {
    const result = knockOffRun(2, 50, 0);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, funcResultAfter: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "knock-off-roll", succeeded: false });
  });
});

describe("AI_CV_Endure (EFFECT_ENDURE, docs/executable-frontier-census.md 24 weighted)", () => {
  const MOVE_ENDURE = 203;

  const EXTRAS = Object.freeze({
    speed: 100,
    speedStage: 6,
    types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const,
    isFirstTurn: 0,
    evasionStage: 6,
    accStage: 6,
    atkStage: 6,
    defStage: 6,
    spDefStage: 6,
    hp: 100,
    maxHp: 100,
  });

  function endureRun(rngValue: number, attackerHp: number) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_ENDURE,
      attacker: { ...EXTRAS, hp: attackerHp },
      target: EXTRAS,
      drawOrdinalStart: 1,
      reasonPrefix: "endure",
    });
  }

  it("HP < 4: deterministic -1, zero draws (first gate JUMP)", () => {
    const result = endureRun(1, 3);
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -1 });
  });

  it("HP >= 35: deterministic -1, zero draws (falls through the second gate into Endure2)", () => {
    const result = endureRun(1, 40);
    expect(result).toEqual({ kind: "scored", rng: { value: 1, calls: 0 }, draws: [], scoreDelta: -1 });
  });

  it("HP in [4,35): the <70 roll's FALL-THROUGH applies +1", () => {
    // seed 1 -> low byte 198 (>= 70, FALL-THROUGH to +1).
    const result = endureRun(1, 20);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "endure-roll", succeeded: true });
  });

  it("HP in [4,35): the <70 roll's JUMP ends at zero", () => {
    // seed 4 -> low byte 25 (< 70, JUMP to End).
    const result = endureRun(4, 20);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "endure-roll", succeeded: false });
  });
});

describe("AI_CV_OneHitKO (EFFECT_OHKO, docs/executable-frontier-census.md 28 weighted)", () => {
  const MOVE_FISSURE = 90;

  it("AI_CV_OneHitKO is a bare end: deterministic zero score, zero draws", () => {
    const rng = { value: 1, calls: 0 };
    const result = runCheckViability({
      rng,
      moveId: MOVE_FISSURE,
      attacker: NEUTRAL_BATTLER,
      target: NEUTRAL_BATTLER,
      drawOrdinalStart: 1,
      reasonPrefix: "ohko",
    });
    expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: 0 });
  });
});

describe("AI_CV_HealWeather / AI_CV_Heal (data/battle_ai_scripts.s:1315-1351)", () => {
  const MOVE_MORNING_SUN = 234; // EFFECT_MORNING_SUN -> AI_CV_HealWeather
  const MOVE_RECOVER = 105; // EFFECT_RESTORE_HP -> AI_CV_Heal
  const MOVE_SNATCH = 289; // EFFECT_SNATCH, for the target-history Snatch gate

  // if_target_faster reaches Heal4 only when the TARGET is strictly faster.
  const SLOW_HEALER = Object.freeze({
    ...NEUTRAL_BATTLER,
    speed: 5,
  });
  const FAST_TARGET = Object.freeze({
    ...NEUTRAL_BATTLER,
    speed: 120,
    knownMoves: [],
  });

  function healWeatherRun(rngValue: number, attackerOverrides: Record<string, unknown> = {}, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_MORNING_SUN,
      attacker: { ...SLOW_HEALER, ...attackerOverrides },
      target: { ...FAST_TARGET, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "heal-weather",
    });
  }

  function healRun(rngValue: number, attackerOverrides: Record<string, unknown> = {}, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_RECOVER,
      attacker: { ...SLOW_HEALER, ...attackerOverrides },
      target: { ...FAST_TARGET, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "heal",
    });
  }

  it("HealWeather at full HP scores -3 under Sun, with zero draws", () => {
    const result = healWeatherRun(1, { hp: 100, maxHp: 100, currentWeather: 0 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -3, draws: [], funcResultAfter: 0 });
  });

  it("HealWeather under Hail applies the -2 weather penalty AND the full Heal flow (target faster, HP < 70 -> Heal5, no Snatch -> +2)", () => {
    // seed 1 -> heal-roll-3 low byte 198 (>= 20, FALL-THROUGH to +2).
    const result = healWeatherRun(1, { hp: 60, maxHp: 100, currentWeather: 3 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, funcResultAfter: 3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "heal-roll-3", jumped: false });
  });

  it("Heal target faster, HP in [70,100): the <30 roll's FALL-THROUGH scores -3", () => {
    const result = healRun(1, { hp: 80, maxHp: 100 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "heal-roll-1", jumped: false });
  });

  it("Heal target faster, HP in [70,100): the <30 roll's JUMP reaches the Snatch-gated tail", () => {
    // seed 4 -> heal-roll-1 low byte 25 (< 30, JUMP to Heal5), then heal-roll-3
    // low byte 8 (< 20, JUMP to End -> zero).
    const result = healRun(4, { hp: 80, maxHp: 100 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "heal-roll-1", jumped: true });
    expect(result.draws[1]).toMatchObject({ kind: "heal-roll-3", jumped: true });
  });

  it("Heal target faster, HP < 70, target HAS Snatch history: the <100 roll's JUMP ends at zero", () => {
    // seed 3 -> heal-roll-2 low byte 83 (< 100, JUMP to End).
    const result = healRun(3, { hp: 60, maxHp: 100 }, { knownMoves: [MOVE_SNATCH] });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "heal-roll-2", jumped: true });
  });

  it("Heal target faster, HP < 70, target HAS Snatch history: the <100 roll's FALL-THROUGH reaches Heal6's <20 roll", () => {
    // seed 1 -> heal-roll-2 low byte 198 (>= 100, FALL-THROUGH), then heal-roll-3
    // low byte 33 (>= 20, FALL-THROUGH to +2).
    const result = healRun(1, { hp: 60, maxHp: 100 }, { knownMoves: [MOVE_SNATCH] });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["heal-roll-2", "heal-roll-3"]);
    expect(result.draws[0]).toMatchObject({ jumped: false });
    expect(result.draws[1]).toMatchObject({ jumped: false });
  });

  it("Heal target NOT faster (attacker faster) scores a deterministic -8", () => {
    // Attacker speed 120 > target 5: if_target_faster false.
    const result = healRun(1, { hp: 60, maxHp: 100, speed: 120 }, { speed: 5 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -8, draws: [] });
  });

  it("Heal preserves the incoming funcResult carry (no command writes funcResult)", () => {
    const result = healRun(1, { hp: 60, maxHp: 100, speed: 120 }, { speed: 5 });
    expect(result).toMatchObject({ funcResultAfter: 2 });
  });
});

describe("AI_CV_Trap (data/battle_ai_scripts.s:1436-1446)", () => {
  const MOVE_BIND = 20; // EFFECT_TRAP
  const MOVE_MEAN_LOOK = 212; // EFFECT_MEAN_LOOK -> same handler

  function trapRun(rngValue: number, targetOverrides: Record<string, unknown> = {}, moveId = MOVE_BIND) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId,
      attacker: NEUTRAL_BATTLER,
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      staleFuncResultFallback: 3,
      drawOrdinalStart: 1,
      reasonPrefix: "trap",
    });
  }

  it("no trappable status: all four gates fall through, goto End -> zero score, zero draws", () => {
    const result = trapRun(1);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, draws: [], funcResultAfter: 3 });
  });

  it.each([
    ["toxic poison", { isToxicPoisoned: true }],
    ["cursed", { isCursed: true }],
    ["perish song", { hasPerishSong: true }],
    ["infatuation", { isInfatuated: true }],
  ])("%s reaches the roll; low byte <128 JUMPs to End at zero", (_label, targetOverrides) => {
    // seed 3 -> low byte 83.
    const result = trapRun(3, targetOverrides);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "trap-roll", jumped: true });
  });

  it("roll low byte >=128 FALLS THROUGH to +1", () => {
    // seed 1 -> low byte 198.
    const result = trapRun(1, { isToxicPoisoned: true });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "trap-roll", jumped: false });
  });

  it("EFFECT_MEAN_LOOK dispatches through the identical handler", () => {
    const result = trapRun(1, { isCursed: true }, MOVE_MEAN_LOOK);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
  });
});

describe("AI_CV_FakeOut (data/battle_ai_scripts.s:2249-2251)", () => {
  const MOVE_FAKE_OUT = 252; // EFFECT_FAKE_OUT

  it("bare +2, zero draws, rng untouched, carry preserved", () => {
    const rng = { value: 12345, calls: 3 };
    const result = runCheckViability({
      rng,
      moveId: MOVE_FAKE_OUT,
      attacker: NEUTRAL_BATTLER,
      target: NEUTRAL_BATTLER,
      staleFuncResultFallback: 1,
      drawOrdinalStart: 1,
      reasonPrefix: "fake-out",
    });
    expect(result).toEqual({ kind: "scored", rng, draws: [], scoreDelta: 2, funcResultAfter: 1 });
  });
});

describe("AI_CV_SemiInvulnerable (data/battle_ai_scripts.s:2197-2241, non-BUGFIX)", () => {
  const MOVE_FLY = 19; // EFFECT_SEMI_INVULNERABLE
  const MOVE_PROTECT = 182; // EFFECT_PROTECT
  const MOVE_LOCK_ON = 199; // EFFECT_LOCK_ON

  function semiRun(
    rngValue: number,
    attackerOverrides: Record<string, unknown> = {},
    targetOverrides: Record<string, unknown> = {},
  ) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_FLY,
      attacker: { ...NEUTRAL_BATTLER, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, knownMoves: [], lastUsedMoveId: 0, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "semi",
    });
  }

  it("target HAS a Protect-history move: deterministic -1, zero draws, carry preserved", () => {
    const result = semiRun(1, {}, { knownMoves: [MOVE_PROTECT] });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1, draws: [], funcResultAfter: 2 });
  });

  it("target toxic-poisoned reaches the roll before get_weather; roll <80 JUMPs to End", () => {
    // seed 3 -> low byte 83 (>= 80, FALL-THROUGH to +1).
    const result = semiRun(1, {}, { isToxicPoisoned: true });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "semi-invulnerable-roll", jumped: false });
  });

  it("status-jump path preserves the carry (no get_weather/type/last-move write)", () => {
    const result = semiRun(3, {}, { isLeechSeeded: true });
    expect(result).toMatchObject({ kind: "scored", funcResultAfter: 2 });
  });

  it("non-BUGFIX swap: weather Hail + user Ground type reaches the roll (CheckSandstormTypes)", () => {
    const result = semiRun(1, { currentWeather: 3, types: ["TYPE_GROUND", "TYPE_NORMAL"] });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
  });

  it("non-BUGFIX swap: weather Hail + user Ice type does NOT reach the roll (falls to SemiInvulnerable5)", () => {
    // Attacker faster (120 > 5) avoids the SemiInvulnerable5 tie-break draw;
    // no status, last move effect != LOCK_ON, so the <80 roll still runs.
    const result = semiRun(1, { currentWeather: 3, types: ["TYPE_ICE", "TYPE_NORMAL"], speed: 120 }, { speed: 5 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
  });

  it("non-BUGFIX swap: weather Sandstorm + user Ice type reaches the roll (CheckIceType)", () => {
    const result = semiRun(1, { currentWeather: 2, types: ["TYPE_NORMAL", "TYPE_ICE"] });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
  });

  it("weather Sun: falls to SemiInvulnerable5; target last move Lock-On ends at zero", () => {
    const result = semiRun(1, { currentWeather: 0, speed: 120 }, { speed: 5, lastUsedMoveId: MOVE_LOCK_ON });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, draws: [] });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.funcResultAfter).toBe(undefined); // EFFECT_LOCK_ON (94) never collides
  });

  it("weather Sun, no status, last move effect != LOCK_ON: the <80 roll decides +1", () => {
    const result = semiRun(1, { currentWeather: 0, speed: 120 }, { speed: 5 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "semi-invulnerable-roll", jumped: false });
  });
});

describe("AI_CV_SuperFang (data/battle_ai_scripts.s:1430-1433)", () => {
  const MOVE_SUPER_FANG = 162; // EFFECT_SUPER_FANG

  function superFangRun(targetHp: number) {
    return runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SUPER_FANG,
      attacker: NEUTRAL_BATTLER,
      target: { ...NEUTRAL_BATTLER, hp: targetHp, maxHp: 100 },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "super-fang",
    });
  }

  it("target HP >50%: deterministic zero score, zero draws", () => {
    expect(superFangRun(51)).toMatchObject({ kind: "scored", scoreDelta: 0, draws: [] });
  });

  it("target HP 50% (not >50): scores -1", () => {
    expect(superFangRun(50)).toMatchObject({ kind: "scored", scoreDelta: -1, draws: [] });
  });

  it("carry preserved", () => {
    expect(superFangRun(10)).toMatchObject({ funcResultAfter: 2 });
  });
});

describe("AI_CV_Recharge (data/battle_ai_scripts.s:1588-1600)", () => {
  const MOVE_HYPER_BEAM = 63; // EFFECT_RECHARGE, TYPE_NORMAL

  function rechargeRun(rngValue: number, attackerOverrides: Record<string, unknown> = {}, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_HYPER_BEAM,
      attacker: { ...NEUTRAL_BATTLER, speed: 120, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, speed: 5, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "recharge",
    });
  }

  it("0.25x effectiveness scores a deterministic -1 before any HP gate", () => {
    // Hyper Beam (Normal) vs Rock+Steel -> 40*5/10*5/10 = 10 = x0_25.
    const result = rechargeRun(1, {}, { types: ["TYPE_ROCK", "TYPE_STEEL"] });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1, draws: [] });
  });

  it("0.5x effectiveness scores -1 (single resist)", () => {
    // Hyper Beam (Normal) vs Rock+Ground -> 40*5/10 = 20 = x0_5.
    const result = rechargeRun(1, {}, { types: ["TYPE_ROCK", "TYPE_GROUND"] });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1, draws: [] });
  });

  it("neutral effectiveness, target NOT faster, own HP >40: scores -1", () => {
    const result = rechargeRun(1, { hp: 60, maxHp: 100 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1, draws: [] });
  });

  it("neutral effectiveness, target NOT faster, own HP <=40: zero (goto End)", () => {
    const result = rechargeRun(1, { hp: 40, maxHp: 100 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, draws: [] });
  });

  it("target faster, own HP <60: Recharge2's gate ends at zero", () => {
    const result = rechargeRun(1, { speed: 5, hp: 50, maxHp: 100 }, { speed: 120 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, draws: [] });
  });

  it("target faster, own HP >=60: falls through into ScoreDown1 (-1)", () => {
    const result = rechargeRun(1, { speed: 5, hp: 60, maxHp: 100 }, { speed: 120 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1, draws: [] });
  });

  it("carry preserved", () => {
    expect(rechargeRun(1, { speed: 5, hp: 10, maxHp: 100 }, { speed: 120 })).toMatchObject({ funcResultAfter: 2 });
  });
});

describe("AI_CV_Flail (data/battle_ai_scripts.s:1817-1840)", () => {
  const MOVE_FLAIL = 175; // EFFECT_FLAIL

  function flailRun(rngValue: number, hp: number, attackerSpeed = 120, targetSpeed = 5) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_FLAIL,
      attacker: { ...NEUTRAL_BATTLER, hp, maxHp: 100, speed: attackerSpeed },
      target: { ...NEUTRAL_BATTLER, speed: targetSpeed },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "flail",
    });
  }

  it("target NOT faster, own HP >33: deterministic -1, zero draws", () => {
    const result = flailRun(1, 40);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1, draws: [] });
  });

  it("target NOT faster, own HP in (20,33]: zero (goto End)", () => {
    const result = flailRun(1, 33);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, draws: [] });
  });

  it("target NOT faster, own HP in [8,20]: reaches the <100 roll (roll <100 ends at zero)", () => {
    // seed 3 -> low byte 83 (< 100, JUMP).
    const result = flailRun(3, 15);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "flail-roll", jumped: true });
  });

  it("target NOT faster, own HP in [8,20]: the <100 roll's FALL-THROUGH adds +1", () => {
    // seed 1 -> low byte 198 (>= 100).
    const result = flailRun(1, 15);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
  });

  it("target NOT faster, own HP <8: ScoreUp1's +1 falls into the roll", () => {
    // seed 1 -> +1 then roll >= 100 -> +1 again = +2.
    const result = flailRun(1, 7);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 2 });
  });

  it("target faster, own HP >60: deterministic -1", () => {
    const result = flailRun(1, 61, 5, 120);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1, draws: [] });
  });

  it("target faster, own HP in (40,60]: zero", () => {
    const result = flailRun(1, 60, 5, 120);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, draws: [] });
  });

  it("target faster, own HP <=40: reaches the <100 roll", () => {
    const result = flailRun(1, 40, 5, 120);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
  });

  it("carry preserved", () => {
    expect(flailRun(1, 100)).toMatchObject({ funcResultAfter: 2 });
  });
});

describe("AI_CV_DestinyBond (data/battle_ai_scripts.s:1800-1816)", () => {
  const MOVE_DESTINY_BOND = 194; // EFFECT_DESTINY_BOND

  function destinyRun(rngValue: number, hp: number, attackerSpeed = 120, targetSpeed = 5) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_DESTINY_BOND,
      attacker: { ...NEUTRAL_BATTLER, hp, maxHp: 100, speed: attackerSpeed },
      target: { ...NEUTRAL_BATTLER, speed: targetSpeed },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "destiny",
    });
  }

  it("target faster: ends at the base -1 with zero draws", () => {
    const result = destinyRun(1, 10, 5, 120);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1, draws: [] });
  });

  it("own HP >70: ends at the base -1 with zero draws", () => {
    const result = destinyRun(1, 71);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1, draws: [] });
  });

  it("HP 60: roll1 <128 JUMPs to DB2; HP>50 ends at -1", () => {
    // seed 3 -> low byte 83 (< 128).
    const result = destinyRun(3, 60);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "destiny-bond-roll-1", jumped: true });
  });

  it("HP 60: roll1 >=128 applies +1 then HP>50 ends at 0", () => {
    // seed 1 -> low byte 198 (>= 128).
    const result = destinyRun(1, 60);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "destiny-bond-roll-1", jumped: false });
  });

  it("HP 40: both rolls fall through (+1 each) then HP>30 ends at +1", () => {
    // seed 1 -> roll1 low byte 198, roll2 low byte 33 (both >= 128... roll2 33 < 128, JUMP).
    const result = destinyRun(1, 40);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(2);
    expect(result.draws[0]).toMatchObject({ kind: "destiny-bond-roll-1", jumped: false });
    expect(result.draws[1]).toMatchObject({ kind: "destiny-bond-roll-2", jumped: true });
  });

  it("HP <=30: all three rolls, roll3 <100 ends without the +2", () => {
    // seed 5 -> roll1 low byte 223 (>=128, +1), roll2 171 (>=128, +1), roll3 229 (>=100, +2).
    const result = destinyRun(5, 30);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual([
      "destiny-bond-roll-1", "destiny-bond-roll-2", "destiny-bond-roll-3",
    ]);
  });

  it("HP <=30: roll1 and roll2 JUMP, roll3's FALL-THROUGH applies the +2", () => {
    // seed 3 -> roll1 83 (jump), roll2 102 (jump), roll3 234 (>=100, +2): -1+2 = +1.
    const result = destinyRun(3, 30);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(3);
    expect(result.draws[0]).toMatchObject({ kind: "destiny-bond-roll-1", jumped: true });
    expect(result.draws[1]).toMatchObject({ kind: "destiny-bond-roll-2", jumped: true });
    expect(result.draws[2]).toMatchObject({ kind: "destiny-bond-roll-3", jumped: false });
  });

  it("carry preserved", () => {
    expect(destinyRun(1, 100)).toMatchObject({ funcResultAfter: 2 });
  });
});

describe("AI_CV_SelfKO (data/battle_ai_scripts.s:800-826)", () => {
  const MOVE_EXPLOSION = 153; // EFFECT_EXPLOSION
  const MOVE_SELF_DESTRUCT = 120; // EFFECT_EXPLOSION -> same handler

  function selfKoRun(rngValue: number, attackerOverrides: Record<string, unknown> = {}, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_EXPLOSION,
      attacker: { ...NEUTRAL_BATTLER, speed: 120, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, speed: 5, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "self-ko",
    });
  }

  it("target evasion <7: no prologue score/roll; HP <80 and target slower reaches Encourage2 -> HP<=50 <128 roll", () => {
    // seed 1 -> encourage2 low byte 198 (>= 128, +1); HP<=30 -> encourage3 low byte 33 (<50, JUMP).
    const result = selfKoRun(1, { hp: 30, maxHp: 100 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["self-ko-roll-3", "self-ko-roll-4"]);
  });

  it("target evasion >=10: prologue <128 roll FALL-THROUGH applies a second -1", () => {
    // seed 1 -> prologue low byte 198 (>= 128). HP>50 -> encourage4 <50 roll low byte 33 (JUMP).
    const result = selfKoRun(1, { hp: 60, maxHp: 100 }, { evasionStage: 10 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["self-ko-roll-1", "self-ko-roll-5"]);
  });

  it("target evasion >=10: prologue <128 roll JUMP skips the second -1", () => {
    // seed 4 -> prologue low byte 25 (< 128). HP>50 -> encourage4 <50 roll low byte 8 (JUMP).
    const result = selfKoRun(4, { hp: 60, maxHp: 100 }, { evasionStage: 10 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1 });
  });

  it("HP >=80 and target NOT faster: Encourage1 <50 roll FALL-THROUGH applies Score_Minus3 (-3)", () => {
    // seed 1 -> encourage1 low byte 198 (>= 50).
    const result = selfKoRun(1, { hp: 90, maxHp: 100 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "self-ko-roll-2", jumped: false });
  });

  it("HP >=80, target faster: Encourage1's target-faster gate jumps straight to Encourage2", () => {
    const result = selfKoRun(1, { hp: 90, maxHp: 100, speed: 5 }, { speed: 120 });
    expect(result.kind).toBe("scored");
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["self-ko-roll-5"]);
  });

  it("target evasion in [7,10): scores -1 with no prologue roll; HP>50 Encourage4 <50 roll FALLS THROUGH to a further -1", () => {
    // seed 1 -> encourage4 low byte 198 (>= 50, FALL-THROUGH -1): total -2.
    const result = selfKoRun(1, { hp: 60, maxHp: 100 }, { evasionStage: 7 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "self-ko-roll-5" });
  });

  it("carry preserved", () => {
    expect(selfKoRun(1, { hp: 100, maxHp: 100 })).toMatchObject({ funcResultAfter: 2 });
  });

  it("MOVE_SELF_DESTRUCT dispatches through the identical handler", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SELF_DESTRUCT,
      attacker: { ...NEUTRAL_BATTLER, hp: 90, maxHp: 100, speed: 120 },
      target: { ...NEUTRAL_BATTLER, speed: 5 },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "self-ko",
    });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -3 });
  });
});

describe("AI_CV_Heal EFFECT_SWALLOW dispatch (data/battle_ai_scripts.s:745)", () => {
  const MOVE_SWALLOW = 256; // EFFECT_SWALLOW -> AI_CV_Heal

  it("Swallow dispatches through the identical AI_CV_Heal body (target faster, HP>=70 <30 roll)", () => {
    // target strictly faster (speed 5 vs 120), hp 90: heal-roll-1 <30 with seed 1 -> low byte 198 (>=30, FALL-THROUGH -3).
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SWALLOW,
      attacker: { ...NEUTRAL_BATTLER, speed: 5, hp: 90, maxHp: 100 },
      target: { ...NEUTRAL_BATTLER, speed: 120 },
      staleFuncResultFallback: 3,
      drawOrdinalStart: 1,
      reasonPrefix: "swallow-heal",
    });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["heal-roll-1"]);
  });

  it("Swallow at 100% HP: deterministic -3, zero draws", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SWALLOW,
      attacker: { ...NEUTRAL_BATTLER, hp: 100, maxHp: 100 },
      target: { ...NEUTRAL_BATTLER, speed: 120 },
      staleFuncResultFallback: 3,
      drawOrdinalStart: 1,
      reasonPrefix: "swallow-heal",
    });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -3, funcResultAfter: 3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });
});

describe("AI_CV_BrickBreak (data/battle_ai_scripts.s:2457-2464)", () => {
  const MOVE_BRICK_BREAK = 280; // EFFECT_BRICK_BREAK

  function brickBreakRun(targetHasSideReflect: boolean) {
    return runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_BRICK_BREAK,
      attacker: { ...NEUTRAL_BATTLER },
      target: { ...NEUTRAL_BATTLER, hasSideReflect: targetHasSideReflect },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "brick-break",
    });
  }

  it("target side Reflect'd: +1, zero draws, carry preserved", () => {
    const result = brickBreakRun(true);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1, funcResultAfter: 2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("no Reflect on target side: zero score, zero draws", () => {
    const result = brickBreakRun(false);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });
});

describe("AI_CV_ChargeUpMove (data/battle_ai_scripts.s:2184-2195)", () => {
  const MOVE_SOLAR_BEAM = 76; // EFFECT_SOLAR_BEAM
  const MOVE_RAZOR_WIND = 13; // EFFECT_RAZOR_WIND
  const MOVE_SKY_ATTACK = 143; // EFFECT_SKY_ATTACK
  const MOVE_SKULL_BASH = 130; // EFFECT_SKULL_BASH

  function chargeUpRun(rngValue: number, attackerOverrides: Record<string, unknown> = {}, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_SOLAR_BEAM,
      attacker: { ...NEUTRAL_BATTLER, types: ["TYPE_GRASS", "TYPE_GRASS"] as const, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, types: ["TYPE_FIRE", "TYPE_FIRE"] as const, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "charge-up",
    });
  }

  it("0.5x effectiveness: deterministic -2, zero draws", () => {
    // Grass vs Fire is 0.5x.
    const result = chargeUpRun(1);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("neutral effectiveness + Protect in target history: -2 (positional bug gate)", () => {
    const result = chargeUpRun(1, { hp: 100, maxHp: 100 }, {
      types: ["TYPE_WATER", "TYPE_WATER"] as const,
      knownMoves: [1, 182, 182, 182], // slot 1 gated by attacker's live move slot 1 (MOVE_ROCK_SLIDE nonzero)
    });
    // MOVE_182 = Detect (EFFECT_PROTECT).
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -2 });
  });

  it("neutral effectiveness, no Protect: HP > 38% is zero", () => {
    const result = chargeUpRun(1, { hp: 50, maxHp: 100 }, { types: ["TYPE_WATER", "TYPE_WATER"] as const });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("neutral effectiveness, no Protect: HP <= 38% is -1", () => {
    const result = chargeUpRun(1, { hp: 38, maxHp: 100 }, { types: ["TYPE_WATER", "TYPE_WATER"] as const });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1 });
  });

  it("all four charge-up effects dispatch through the identical handler", () => {
    for (const moveId of [MOVE_SOLAR_BEAM, MOVE_RAZOR_WIND, MOVE_SKY_ATTACK, MOVE_SKULL_BASH]) {
      const result = runCheckViability({
        rng: { value: 1, calls: 0 },
        moveId,
        attacker: { ...NEUTRAL_BATTLER, hp: 20, maxHp: 100 },
        target: { ...NEUTRAL_BATTLER, types: ["TYPE_WATER", "TYPE_WATER"] as const },
        staleFuncResultFallback: 2,
        drawOrdinalStart: 1,
        reasonPrefix: "charge-up",
      });
      expect(result).toMatchObject({ kind: "scored", scoreDelta: -1 });
    }
  });
});

describe("AI_CV_Overheat (data/battle_ai_scripts.s:2572-2584)", () => {
  const MOVE_OVERHEAT = 315; // EFFECT_OVERHEAT

  function overheatRun(rngValue: number, attackerOverrides: Record<string, unknown> = {}, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_OVERHEAT,
      attacker: { ...NEUTRAL_BATTLER, types: ["TYPE_FIRE", "TYPE_FIRE"] as const, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, types: ["TYPE_WATER", "TYPE_WATER"] as const, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "overheat",
    });
  }

  it("0.5x effectiveness (Fire vs Water): deterministic -1, zero draws, no tie-break", () => {
    const result = overheatRun(1);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("neutral effectiveness, target slower, HP > 60%: zero", () => {
    const result = overheatRun(1, { hp: 61, maxHp: 100, speed: 120 }, { types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const, speed: 5 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("neutral effectiveness, target slower, HP == 60%: -1 (strict >)", () => {
    const result = overheatRun(1, { hp: 60, maxHp: 100, speed: 120 }, { types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const, speed: 5 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1 });
  });

  it("neutral effectiveness, target faster, HP > 80%: zero", () => {
    const result = overheatRun(1, { hp: 81, maxHp: 100, speed: 5 }, { types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const, speed: 120 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
  });

  it("neutral effectiveness, target faster, HP <= 80%: -1", () => {
    const result = overheatRun(1, { hp: 80, maxHp: 100, speed: 5 }, { types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const, speed: 120 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1 });
  });

  it("carry preserved", () => {
    expect(overheatRun(1, { hp: 50, maxHp: 100 })).toMatchObject({ funcResultAfter: 2 });
  });
});

describe("AI_CV_Facade (data/battle_ai_scripts.s:2279-2287)", () => {
  const MOVE_FACADE = 263; // EFFECT_FACADE

  function facadeRun(targetOverrides: Record<string, unknown>) {
    return runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_FACADE,
      attacker: { ...NEUTRAL_BATTLER },
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "facade",
    });
  }

  it("target statusless: zero score, zero draws (non-BUGFIX target-side gate)", () => {
    const result = facadeRun({});
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, funcResultAfter: 2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("target poisoned: +1", () => {
    expect(facadeRun({ isPoisoned: true })).toMatchObject({ kind: "scored", scoreDelta: 1 });
  });

  it("target burned: +1", () => {
    expect(facadeRun({ isBurned: true })).toMatchObject({ kind: "scored", scoreDelta: 1 });
  });

  it("target paralyzed: +1", () => {
    expect(facadeRun({ isParalyzed: true })).toMatchObject({ kind: "scored", scoreDelta: 1 });
  });

  it("target toxic-poisoned: +1", () => {
    expect(facadeRun({ isToxicPoisoned: true })).toMatchObject({ kind: "scored", scoreDelta: 1 });
  });
});

describe("AI_CV_Curse (data/battle_ai_scripts.s:1870-1892)", () => {
  const MOVE_CURSE = 174; // EFFECT_CURSE

  function curseRun(rngValue: number, attackerOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_CURSE,
      attacker: { ...NEUTRAL_BATTLER, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "curse",
    });
  }

  it("DEF 10+: zero draws, zero score", () => {
    const result = curseRun(1, { defStage: 10 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("DEF 8: one draw; roll >= 128 adds +1 then Curse2's DEF>7 gate stops", () => {
    // seed 1 -> roll1 low byte 198 (>= 128, +1).
    const result = curseRun(1, { defStage: 8 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["curse-roll-1"]);
  });

  it("DEF 7: two draws; roll1 JUMP (no +1), roll2 JUMP (no +1)", () => {
    // seed 4 -> roll1 low byte 25 (<128 JUMP), roll2 low byte 8 (<128 JUMP).
    const result = curseRun(4, { defStage: 7 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["curse-roll-1", "curse-roll-2"]);
  });

  it("DEF 6: all three rolls; roll1/roll3 FALL-THROUGH gives +2", () => {
    // seed 1 -> rolls 198 (>=128 +1), 33 (<128 JUMP), 238 (>=128 +1).
    const result = curseRun(1, { defStage: 6 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["curse-roll-1", "curse-roll-2", "curse-roll-3"]);
  });

  it("DEF 6, all three rolls JUMP: zero score", () => {
    // seed 4 -> 25 (<128), 8 (<128), 104 (<128).
    const result = curseRun(4, { defStage: 6 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
  });

  it("Ghost user, HP > 80: zero score", () => {
    const result = curseRun(1, { types: ["TYPE_GHOST", "TYPE_GHOST"] as const, hp: 81, maxHp: 100 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("Ghost user, HP <= 80: -1", () => {
    const result = curseRun(1, { types: ["TYPE_GHOST", "TYPE_GHOST"] as const, hp: 80, maxHp: 100 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1 });
  });

  it("funcResult = type2 (last get_user_type write) for a non-Ghost user", () => {
    // TYPE_FIGHTING id 1 -> AI_WEATHER_RAIN collision.
    const result = curseRun(1, { types: ["TYPE_FIRE", "TYPE_FIGHTING"] as const, defStage: 10 });
    expect(result).toMatchObject({ kind: "scored", funcResultAfter: 1 });
  });
});

describe("AI_CV_PsychUp (data/battle_ai_scripts.s:2086-2112)", () => {
  const MOVE_PSYCH_UP = 244; // EFFECT_PSYCH_UP

  function psychUpRun(rngValue: number, attackerOverrides: Record<string, unknown> = {}, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_PSYCH_UP,
      attacker: { ...NEUTRAL_BATTLER, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "psych-up",
    });
  }

  it("target has no raised stat: deterministic -2, zero draws", () => {
    const result = psychUpRun(1, {}, { atkStage: 8 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("target raised + user ATK < 7: PsychUp3's bare +1", () => {
    const result = psychUpRun(1, { atkStage: 5 }, { atkStage: 9 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("target raised + only user EVASION < 7: ScoreUp1 + PsychUp3 chained +2", () => {
    const result = psychUpRun(1, { atkStage: 7, defStage: 7, spAtkStage: 7, spDefStage: 7, evasionStage: 5 }, { atkStage: 9 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 2 });
  });

  it("target raised + all user stages >= 7: roll < 50 is the zero jump", () => {
    // seed 4 -> roll low byte 25 (<50, JUMP).
    const result = psychUpRun(4, { atkStage: 7, defStage: 7, spAtkStage: 7, spDefStage: 7, evasionStage: 7 }, { atkStage: 9 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["psych-up-roll"]);
  });

  it("target raised + all user stages >= 7: roll >= 50 goes to -2", () => {
    // seed 1 -> roll low byte 198 (>=50, goto ScoreDown2).
    const result = psychUpRun(1, { atkStage: 7, defStage: 7, spAtkStage: 7, spDefStage: 7, evasionStage: 7 }, { atkStage: 9 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -2 });
  });
});

describe("AI_CV_MirrorCoat (data/battle_ai_scripts.s:2116-2171)", () => {
  const MOVE_MIRROR_COAT = 243; // EFFECT_MIRROR_COAT
  const MOVE_TACKLE = 33; // nonzero-power Normal (not special-typed)
  const MOVE_WATER_GUN = 55; // nonzero-power Water (special-typed)
  const MOVE_NONE = 0; // lastUsedMoveId default -> power 0

  function mirrorCoatRun(rngValue: number, attackerOverrides: Record<string, unknown> = {}, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_MIRROR_COAT,
      attacker: { ...NEUTRAL_BATTLER, hp: 100, maxHp: 100, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const, lastUsedMoveId: MOVE_TACKLE, ...targetOverrides },
      staleFuncResultFallback: 3,
      drawOrdinalStart: 1,
      reasonPrefix: "mirror-coat",
    });
  }

  it("target asleep: deterministic -1, zero draws, carry preserved", () => {
    const result = mirrorCoatRun(1, {}, { isAsleep: true });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1, funcResultAfter: 3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("target confused: deterministic -1", () => {
    expect(mirrorCoatRun(1, {}, { isConfused: true })).toMatchObject({ kind: "scored", scoreDelta: -1 });
  });

  it("HP <= 30: <10 roll FALL-THROUGH applies -1 then MirrorCoat2's <100 roll FALL-THROUGH applies another -1", () => {
    // seed 1 -> roll1 low 198 (>=10, -1), roll2 low 33 (<100 JUMP). HP<=50 -> -2 total.
    const result = mirrorCoatRun(1, { hp: 30, maxHp: 100 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["mirror-coat-roll-1", "mirror-coat-roll-2"]);
  });

  it("user has Counter: jumps straight to ScoreUp4's +4 roll", () => {
    // seed 1 -> roll7 low 198 (>=100, +4). MOVE_COUNTER is 68 (moves.h:72),
    // NOT 243 (Mirror Coat's own id -- the live-verified divergence, fixed
    // 2026-08-08); a moveset without 68 must NOT take this jump.
    const result = mirrorCoatRun(1, { moves: [68, 68, 68, 68] as const });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 4 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["mirror-coat-roll-7"]);
  });

  it("nonzero-power non-special last move (Tackle), not taunted: deterministic -1 (ScoreDown1)", () => {
    const result = mirrorCoatRun(1);
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("nonzero-power special last move (Water Gun), not taunted: <100 roll JUMP -> 0", () => {
    // seed 4 -> roll4 low 8 (<100 JUMP).
    const result = mirrorCoatRun(4, {}, { lastUsedMoveId: MOVE_WATER_GUN });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["mirror-coat-roll-4"]);
  });

  it("nonzero-power special last move (Water Gun), not taunted: <100 roll FALL-THROUGH -> +1", () => {
    // seed 1 -> roll4 low 198 (>=100, +1).
    const result = mirrorCoatRun(1, {}, { lastUsedMoveId: MOVE_WATER_GUN });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
  });

  it("taunted + nonzero-power special last move: taunt <100 roll FALL-THROUGH (+1) then type <100 roll JUMP", () => {
    // seed 1 -> roll3 low 198 (>=100, +1), roll4 low 33 (<100 JUMP).
    const result = mirrorCoatRun(1, {}, { lastUsedMoveId: MOVE_WATER_GUN, isTaunted: true });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["mirror-coat-roll-3", "mirror-coat-roll-4"]);
  });

  it("power-0 last move (MOVE_NONE), target has NO special type: MirrorCoat7 <50 roll FALL-THROUGH into ScoreUp4 -> +4 (non-BUGFIX)", () => {
    // seed 1 -> roll6 low 198 (>=50, continue), roll7 low 33 (<100 JUMP -> 0). Actually:
    // seed 1: roll6=198 (>=50 continue), roll7=33 (<100 JUMP) -> score 0.
    const result = mirrorCoatRun(1, {}, { lastUsedMoveId: MOVE_NONE });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["mirror-coat-roll-6", "mirror-coat-roll-7"]);
  });

  it("power-0, target has NO special type, both rolls fall through: +4", () => {
    // seed 2 -> roll6 low 140 (>=50), roll7 low 195 (>=100, +4).
    const result = mirrorCoatRun(2, {}, { lastUsedMoveId: MOVE_NONE });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 4 });
  });

  it("power-0, target type IS special (Fire): MirrorCoat6 ends at zero (non-BUGFIX)", () => {
    const result = mirrorCoatRun(1, {}, { lastUsedMoveId: MOVE_NONE, types: ["TYPE_FIRE", "TYPE_FIRE"] as const });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });
});

describe("AI_CV_DragonDance (data/battle_ai_scripts.s:2603-2614)", () => {
  const MOVE_DRAGON_DANCE = 349; // EFFECT_DRAGON_DANCE

  function dragonDanceRun(rngValue: number, attackerOverrides: Record<string, unknown> = {}, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_DRAGON_DANCE,
      attacker: { ...NEUTRAL_BATTLER, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "dragon-dance",
    });
  }

  it("target slower, HP > 50: zero score, zero draws", () => {
    const result = dragonDanceRun(1, { hp: 51, maxHp: 100, speed: 120 }, { speed: 5 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("target slower, HP <= 50: <70 roll JUMP -> 0", () => {
    // seed 4 -> roll1 low 25 (<70 JUMP).
    const result = dragonDanceRun(4, { hp: 50, maxHp: 100, speed: 120 }, { speed: 5 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["dragon-dance-roll-1"]);
  });

  it("target slower, HP <= 50: <70 roll FALL-THROUGH -> -1", () => {
    // seed 1 -> roll1 low 198 (>=70, -1).
    const result = dragonDanceRun(1, { hp: 50, maxHp: 100, speed: 120 }, { speed: 5 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1 });
  });

  it("target faster: <128 roll JUMP -> 0", () => {
    // seed 4 -> roll2 low 25 (<128 JUMP).
    const result = dragonDanceRun(4, { speed: 5 }, { speed: 120 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["dragon-dance-roll-2"]);
  });

  it("target faster: <128 roll FALL-THROUGH -> +1", () => {
    // seed 1 -> roll2 low 198 (>=128, +1).
    const result = dragonDanceRun(1, { speed: 5 }, { speed: 120 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
  });

  it("carry preserved", () => {
    expect(dragonDanceRun(1, { hp: 50, maxHp: 100, speed: 120 }, { speed: 5 })).toMatchObject({ funcResultAfter: 2 });
  });
});

describe("AI_CV_BatonPass (data/battle_ai_scripts.s:1978-2016)", () => {
  const MOVE_BATON_PASS = 226; // EFFECT_BATON_PASS

  function batonPassRun(rngValue: number, attackerOverrides: Record<string, unknown> = {}, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_BATON_PASS,
      attacker: { ...NEUTRAL_BATTLER, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "baton-pass",
    });
  }

  it("any stat > 8, target slower, HP > 60: zero score, zero draws", () => {
    const result = batonPassRun(1, { atkStage: 9, hp: 61, maxHp: 100, speed: 120 }, { speed: 5 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("any stat > 8, target slower, HP <= 60: <80 roll FALL-THROUGH -> +2", () => {
    // seed 1 -> roll low 198 (>=80, +2).
    const result = batonPassRun(1, { atkStage: 9, hp: 60, maxHp: 100, speed: 120 }, { speed: 5 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["baton-pass-roll"]);
  });

  it("any stat > 8, target faster, HP <= 70: <80 roll JUMP -> 0", () => {
    // seed 4 -> roll low 25 (<80 JUMP).
    const result = batonPassRun(4, { atkStage: 9, hp: 70, maxHp: 100, speed: 5 }, { speed: 120 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
  });

  it("any stat > 8, target faster, HP > 70: zero", () => {
    const result = batonPassRun(1, { atkStage: 9, hp: 71, maxHp: 100, speed: 5 }, { speed: 120 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
  });

  it("no stat > 8, no stat > 7: deterministic -2", () => {
    const result = batonPassRun(1, { atkStage: 7, defStage: 7, spAtkStage: 7, spDefStage: 7, evasionStage: 7, speed: 120 }, { speed: 5 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("any stat > 7 but none > 8, target slower, HP > 60: -2", () => {
    const result = batonPassRun(1, { atkStage: 8, hp: 61, maxHp: 100, speed: 120 }, { speed: 5 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -2 });
  });

  it("any stat > 7 but none > 8, target slower, HP <= 60: zero", () => {
    const result = batonPassRun(1, { atkStage: 8, hp: 60, maxHp: 100, speed: 120 }, { speed: 5 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
  });

  it("any stat > 7 but none > 8, target faster, HP >= 70: -2", () => {
    const result = batonPassRun(1, { atkStage: 8, hp: 70, maxHp: 100, speed: 5 }, { speed: 120 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -2 });
  });

  it("any stat > 7 but none > 8, target faster, HP < 70: zero", () => {
    const result = batonPassRun(1, { atkStage: 8, hp: 69, maxHp: 100, speed: 5 }, { speed: 120 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
  });
});

describe("AI_CV_FocusPunch (data/battle_ai_scripts.s:2289-2311)", () => {
  const MOVE_FOCUS_PUNCH = 264; // EFFECT_FOCUS_PUNCH

  function focusPunchRun(rngValue: number, attackerOverrides: Record<string, unknown> = {}, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_FOCUS_PUNCH,
      attacker: { ...NEUTRAL_BATTLER, types: ["TYPE_FIGHTING", "TYPE_FIGHTING"] as const, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const, ...targetOverrides },
      staleFuncResultFallback: 3,
      drawOrdinalStart: 1,
      reasonPrefix: "focus-punch",
    });
  }

  it("0.5x effectiveness (Fighting vs Flying): deterministic -1", () => {
    const result = focusPunchRun(1, {}, { types: ["TYPE_FLYING", "TYPE_FLYING"] as const });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("target asleep: bare +1, zero draws, carry preserved", () => {
    const result = focusPunchRun(1, {}, { isAsleep: true });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1, funcResultAfter: 3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("target infatuated, roll < 100: zero", () => {
    // seed 4 -> roll1 low 25 (<100 JUMP).
    const result = focusPunchRun(4, {}, { isInfatuated: true });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["focus-punch-roll-1"]);
  });

  it("target confused, roll >= 100, no Substitute: +1 (ScoreUp1)", () => {
    // seed 1 -> roll1 low 198 (>=100).
    const result = focusPunchRun(1, {}, { isConfused: true });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
  });

  it("target confused, roll >= 100, user has Substitute: +5 (Score_Plus5)", () => {
    const result = focusPunchRun(1, { hasSubstitute: true }, { isConfused: true });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 5 });
  });

  it("statusless, isFirstTurn nonzero: zero, funcResult = isFirstTurn", () => {
    const result = focusPunchRun(1, { isFirstTurn: 2 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, funcResultAfter: 2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toEqual([]);
  });

  it("statusless, isFirstTurn 0, roll < 100: zero, funcResult = 0", () => {
    const result = focusPunchRun(4, { isFirstTurn: 0 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 0, funcResultAfter: 0 });
  });

  it("statusless, isFirstTurn 0, roll >= 100: +1", () => {
    const result = focusPunchRun(1, { isFirstTurn: 0 });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["focus-punch-roll-2"]);
  });
});

describe("AI_CV_SelfKO Memento dispatch (data/battle_ai_scripts.s:748)", () => {
  const MOVE_MEMENTO = 262; // EFFECT_MEMENTO -> AI_CV_SelfKO

  it("Memento dispatches through the identical SelfKO handler", () => {
    // target evasion >=10: prologue <128 roll FALL-THROUGH (-1); HP>50 ->
    // encourage4 <50 roll FALL-THROUGH (-1): total -2.
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_MEMENTO,
      attacker: { ...NEUTRAL_BATTLER, hp: 60, maxHp: 100, speed: 120 },
      target: { ...NEUTRAL_BATTLER, speed: 5, evasionStage: 10 },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "memento",
    });
    expect(result).toMatchObject({ kind: "scored", scoreDelta: -2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["self-ko-roll-1", "self-ko-roll-5"]);
  });
});

// data/battle_ai_scripts.s:2444-2455, EFFECT_REVENGE. The MOVE_REVENGE id 279.
describe("AI_CV_Revenge (data/battle_ai_scripts.s:2444-2455)", () => {
  const MOVE_REVENGE = 279; // EFFECT_REVENGE
  function revengeRun(rngValue: number, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_REVENGE,
      attacker: NEUTRAL_BATTLER,
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      drawOrdinalStart: 1,
      reasonPrefix: "revenge",
    });
  }

  it("any of sleep/infatuation/confusion is the deterministic -2, zero draws", () => {
    for (const status of [{ isAsleep: true }, { isInfatuated: true }, { isConfused: true }]) {
      const result = revengeRun(1, status);
      expect(result).toMatchObject({ kind: "scored", scoreDelta: -2, draws: [], funcResultAfter: undefined });
    }
  });

  it("clean target: the <180 roll's JUMP is -2, FALL-THROUGH is +2 (one draw)", () => {
    // seed 1 -> randomValue % 256 = 198 (>= 180) FALL-THROUGH +2.
    const fellThrough = revengeRun(1);
    if (fellThrough.kind !== "scored") throw new Error("unreachable");
    expect(fellThrough).toMatchObject({ scoreDelta: 2 });
    expect(fellThrough.draws[0]).toMatchObject({ kind: "revenge-roll", jumped: false });

    // seed 4 -> randomValue % 256 = 25 (< 180) JUMP -2.
    const jumped = revengeRun(4);
    if (jumped.kind !== "scored") throw new Error("unreachable");
    expect(jumped).toMatchObject({ scoreDelta: -2 });
    expect(jumped.draws[0]).toMatchObject({ kind: "revenge-roll", jumped: true });
  });
});

// data/battle_ai_scripts.s:2392-2405, EFFECT_SUPERPOWER. Move 276.
describe("AI_CV_Superpower (data/battle_ai_scripts.s:2392-2405)", () => {
  const MOVE_SUPERPOWER = 276; // EFFECT_SUPERPOWER
  function superpowerRun(attackerOverrides: Record<string, unknown>, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SUPERPOWER,
      attacker: { ...NEUTRAL_BATTLER, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      drawOrdinalStart: 1,
      reasonPrefix: "superpower",
    });
  }

  it("weak effectiveness (x0.25/x0.5) is the deterministic -1", () => {
    expect(superpowerRun({}, { types: ["TYPE_FLYING", "TYPE_FLYING"] })).toMatchObject({
      kind: "scored", scoreDelta: -1, draws: [],
    });
  });

  it("user ATK stage below neutral is the deterministic -1", () => {
    expect(superpowerRun({ atkStage: 5 })).toMatchObject({ kind: "scored", scoreDelta: -1, draws: [] });
  });

  it("target faster: HP < 60 is the clean zero, 60+ is -1", () => {
    expect(superpowerRun({ hp: 50, maxHp: 100, speed: 5 }, { speed: 120 })).toMatchObject({
      kind: "scored", scoreDelta: 0, draws: [],
    });
    expect(superpowerRun({ hp: 60, maxHp: 100, speed: 5 }, { speed: 120 })).toMatchObject({
      kind: "scored", scoreDelta: -1, draws: [],
    });
  });

  it("target NOT faster: HP > 40 is -1, 40 or below is the clean zero", () => {
    expect(superpowerRun({ hp: 41, maxHp: 100, speed: 120 }, { speed: 5 })).toMatchObject({
      kind: "scored", scoreDelta: -1, draws: [],
    });
    expect(superpowerRun({ hp: 40, maxHp: 100, speed: 120 }, { speed: 5 })).toMatchObject({
      kind: "scored", scoreDelta: 0, draws: [],
    });
  });
});

// data/battle_ai_scripts.s:2407-2424, EFFECT_MAGIC_COAT. Move 277.
describe("AI_CV_MagicCoat (data/battle_ai_scripts.s:2407-2424)", () => {
  const MOVE_MAGIC_COAT = 277; // EFFECT_MAGIC_COAT
  function magicCoatRun(rngValue: number, attackerOverrides: Record<string, unknown>, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_MAGIC_COAT,
      attacker: { ...NEUTRAL_BATTLER, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "magic-coat",
    });
  }

  it("target HP > 30 skips roll-1; first-turn attacker (isFirstTurn nonzero) runs the <150 roll: FALL-THROUGH +1", () => {
    // seed 1 -> 198 >= 150 FALL-THROUGH +1.
    const result = magicCoatRun(1, { isFirstTurn: 2 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 1 });
    expect(result.draws.map((d) => d.kind)).toEqual(["magic-coat-roll-2"]);
    expect(result.funcResultAfter).toBe(2); // is_first_turn_for AI_USER wrote isFirstTurn (2)

    // seed 4 -> 25 < 150 JUMP, zero.
    const jumped = magicCoatRun(4, { isFirstTurn: 2 });
    if (jumped.kind !== "scored") throw new Error("unreachable");
    expect(jumped).toMatchObject({ scoreDelta: 0 });
    expect(jumped.draws.map((d) => d.kind)).toEqual(["magic-coat-roll-2"]);
  });

  it("target HP <= 30 runs the <100 roll first (FALL-THROUGH -1)", () => {
    // seed 2 -> roll-1 %256=140 >= 100 FALL-THROUGH -1, then roll-2 %256=195
    // >= 150 FALL-THROUGH +1: net 0.
    const result = magicCoatRun(2, { isFirstTurn: 2 }, { hp: 30, maxHp: 100 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0 });
    expect(result.draws.map((d) => d.kind)).toEqual(["magic-coat-roll-1", "magic-coat-roll-2"]);

    // seed 1 -> roll-1 %256=198 FALL-THROUGH -1, then roll-2 %256=33 < 150
    // JUMP (skips the +1): net -1.
    const jumped = magicCoatRun(1, { isFirstTurn: 2 }, { hp: 30, maxHp: 100 });
    if (jumped.kind !== "scored") throw new Error("unreachable");
    expect(jumped).toMatchObject({ scoreDelta: -1 });
    expect(jumped.draws.map((d) => d.kind)).toEqual(["magic-coat-roll-1", "magic-coat-roll-2"]);
  });

  it("not-first-turn attacker (isFirstTurn 0, if_equal FALSE) jumps to MagicCoat4's <30 roll (FALL-THROUGH -1), funcResult = 0", () => {
    // seed 1 -> 198 >= 30 FALL-THROUGH -1.
    const result = magicCoatRun(1, { isFirstTurn: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1 });
    expect(result.draws.map((d) => d.kind)).toEqual(["magic-coat-roll-3"]);
    expect(result.funcResultAfter).toBe(0);

    // seed 4 -> 25 < 30 JUMP to End: 0.
    const jumped = magicCoatRun(4, { isFirstTurn: 0 });
    if (jumped.kind !== "scored") throw new Error("unreachable");
    expect(jumped).toMatchObject({ scoreDelta: 0 });
    expect(jumped.draws.map((d) => d.kind)).toEqual(["magic-coat-roll-3"]);

    // isFirstTurn 1 (second turn) is still nonzero: the <150 roll.
    const second = magicCoatRun(1, { isFirstTurn: 1 });
    if (second.kind !== "scored") throw new Error("unreachable");
    expect(second.draws.map((d) => d.kind)).toEqual(["magic-coat-roll-2"]);
    expect(second.funcResultAfter).toBe(1);
  });
});

// data/battle_ai_scripts.s:1940-1963, EFFECT_FORESIGHT, non-BUGFIX (user-side reads).
describe("AI_CV_Foresight (data/battle_ai_scripts.s:1940-1963, non-BUGFIX)", () => {
  const MOVE_FORESIGHT = 193; // EFFECT_FORESIGHT
  function foresightRun(rngValue: number, attackerOverrides: Record<string, unknown>) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_FORESIGHT,
      attacker: { ...NEUTRAL_BATTLER, ...attackerOverrides },
      target: NEUTRAL_BATTLER,
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "foresight",
    });
  }

  it("non-Ghost, evasion <= 8: deterministic -2, zero draws", () => {
    expect(foresightRun(1, {})).toMatchObject({ kind: "scored", scoreDelta: -2, draws: [] });
  });

  it("Ghost user (type1) reaches Foresight2's <80 roll, and a roll of 80 or more goes on into Foresight3's roll", () => {
    // seed 4 -> 25 < 80: JUMP to End after one draw.
    const jumped = foresightRun(4, { types: ["TYPE_GHOST", "TYPE_NORMAL"] });
    if (jumped.kind !== "scored") throw new Error("unreachable");
    expect(jumped.draws.map((d) => d.kind)).toEqual(["foresight-roll-1"]);
    expect(jumped).toMatchObject({ scoreDelta: 0 });
    expect(jumped.draws[0]).toMatchObject({ jumped: true });

    // seed 1 -> 198 >= 80: no jump, and nothing stands between :1958 and the label :1959, so Foresight3's roll runs
    // too: 33 < 80 JUMP to End. Two draws, score 0. (parity-mac fix 41: this row was pinned as one draw and +2.)
    const second = foresightRun(1, { types: ["TYPE_GHOST", "TYPE_NORMAL"] });
    if (second.kind !== "scored") throw new Error("unreachable");
    expect(second).toMatchObject({ scoreDelta: 0 });
    expect(second.draws).toHaveLength(2);
    expect(second.draws).toMatchObject([{ kind: "foresight-roll-1", jumped: false }, { kind: "foresight-roll-2", jumped: true }]);
    expect(second.rng.calls).toBe(2);

    // seed 2 -> 140, then 195: both 80 or more. Two draws, +2.
    const both = foresightRun(2, { types: ["TYPE_GHOST", "TYPE_NORMAL"] });
    if (both.kind !== "scored") throw new Error("unreachable");
    expect(both).toMatchObject({ scoreDelta: 2 });
    expect(both.draws).toHaveLength(2);
    expect(both.draws).toMatchObject([{ kind: "foresight-roll-1", jumped: false }, { kind: "foresight-roll-2", jumped: false }]);
  });

  it("Ghost user (type2 only) also reaches Foresight2", () => {
    const result = foresightRun(1, { types: ["TYPE_NORMAL", "TYPE_GHOST"] });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["foresight-roll-1", "foresight-roll-2"]);
  });

  it("high user evasion (>8) reaches Foresight3's <80 roll", () => {
    const result = foresightRun(1, { evasionStage: 9 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 2 });
    expect(result.draws.map((d) => d.kind)).toEqual(["foresight-roll-2"]);
  });
});

// data/battle_ai_scripts.s:2475-2490, EFFECT_ENDEAVOR. Move 283.
describe("AI_CV_Endeavor (data/battle_ai_scripts.s:2475-2490)", () => {
  const MOVE_ENDEAVOR = 283; // EFFECT_ENDEAVOR
  function endeavorRun(attackerOverrides: Record<string, unknown>, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_ENDEAVOR,
      attacker: { ...NEUTRAL_BATTLER, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      drawOrdinalStart: 1,
      reasonPrefix: "endeavor",
    });
  }

  it("target HP below 70% is the deterministic -1", () => {
    expect(endeavorRun({}, { hp: 69, maxHp: 100 })).toMatchObject({ kind: "scored", scoreDelta: -1, draws: [] });
  });

  it("target faster: user HP > 50 is -1, 50 or below is +1", () => {
    expect(endeavorRun({ hp: 51, maxHp: 100, speed: 5 }, { speed: 120 })).toMatchObject({
      kind: "scored", scoreDelta: -1, draws: [],
    });
    expect(endeavorRun({ hp: 50, maxHp: 100, speed: 5 }, { speed: 120 })).toMatchObject({
      kind: "scored", scoreDelta: 1, draws: [],
    });
  });

  it("target NOT faster: user HP > 40 is -1, 40 or below is +1", () => {
    expect(endeavorRun({ hp: 41, maxHp: 100, speed: 120 }, { speed: 5 })).toMatchObject({
      kind: "scored", scoreDelta: -1, draws: [],
    });
    expect(endeavorRun({ hp: 40, maxHp: 100, speed: 120 }, { speed: 5 })).toMatchObject({
      kind: "scored", scoreDelta: 1, draws: [],
    });
  });
});

// data/battle_ai_scripts.s:1687-1701, EFFECT_ENCORE. Move 227.
describe("AI_CV_Encore (data/battle_ai_scripts.s:1687-1701)", () => {
  const MOVE_ENCORE = 227; // EFFECT_ENCORE
  const ENCOURAGED_LAST_MOVE = 57; // MOVE_SURF (EFFECT_HIT) -- NOT in the encouraged table
  const ENCOURAGED_LAST_MOVE_IN_TABLE = 92; // MOVE_TOXIC (EFFECT_TOXIC) -- in the table
  function encoreRun(rngValue: number, attackerOverrides: Record<string, unknown>, targetOverrides: Record<string, unknown> = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_ENCORE,
      attacker: { ...NEUTRAL_BATTLER, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "encore",
    });
  }

  it("any target move disabled jumps straight to the +3 roll, funcResult keeps the carry", () => {
    // seed 1 -> %256=198 >= 30 FALL-THROUGH +3.
    const result = encoreRun(1, {}, { anyMoveDisabled: true });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 3, funcResultAfter: 2 });
    expect(result.draws.map((d) => d.kind)).toEqual(["encore-roll"]);

    // seed 4 -> %256=25 < 30 JUMP, zero.
    const jumped = encoreRun(4, {}, { anyMoveDisabled: true });
    if (jumped.kind !== "scored") throw new Error("unreachable");
    expect(jumped).toMatchObject({ scoreDelta: 0 });
    expect(jumped.draws[0]).toMatchObject({ kind: "encore-roll", jumped: true });
  });

  it("target strictly faster is the deterministic -2", () => {
    expect(encoreRun(1, { speed: 5 }, { speed: 120 })).toMatchObject({
      kind: "scored", scoreDelta: -2, draws: [],
    });
  });

  it("last-move effect outside the encouraged table is the deterministic -2", () => {
    const result = encoreRun(1, { speed: 120 }, { speed: 5, lastUsedMoveId: ENCOURAGED_LAST_MOVE });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -2 });
    expect(result.draws.map((d) => d.kind)).toEqual([]);
    // get_move_effect_from_result wrote EFFECT_HIT (id 0 = AI_WEATHER_SUN).
    expect(result.funcResultAfter).toBe(0);
  });

  it("last-move effect inside the encouraged table reaches the +3 roll", () => {
    const result = encoreRun(1, { speed: 120 }, { speed: 5, lastUsedMoveId: ENCOURAGED_LAST_MOVE_IN_TABLE });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 3 });
    expect(result.draws.map((d) => d.kind)).toEqual(["encore-roll"]);
    // MOVE_TOXIC is EFFECT_TOXIC (id 13, >= 4 -- no AI_WEATHER_* collision).
    expect(result.funcResultAfter).toBe(undefined);
  });
});

// data/battle_ai_scripts.s:1841-1846, EFFECT_HEAL_BELL. Move 215.
describe("AI_CV_HealBell (data/battle_ai_scripts.s:1841-1846)", () => {
  const MOVE_HEAL_BELL = 215; // EFFECT_HEAL_BELL
  function healBellRun(targetOverrides: Record<string, unknown>) {
    return runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_HEAL_BELL,
      attacker: NEUTRAL_BATTLER,
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "heal-bell",
    });
  }

  it("target's own status1 & STATUS1_ANY nonzero is the clean zero", () => {
    expect(healBellRun({ hasAnyStatus: true })).toMatchObject({
      kind: "scored", scoreDelta: 0, draws: [], funcResultAfter: 2,
    });
  });

  it("party member with exact STATUS1_ANY status word is the clean zero", () => {
    expect(healBellRun({ targetPartyStatusEqualsAny: true })).toMatchObject({
      kind: "scored", scoreDelta: 0, draws: [],
    });
  });

  it("clean target and party is the deterministic -5", () => {
    expect(healBellRun({})).toMatchObject({
      kind: "scored", scoreDelta: -5, draws: [],
    });
  });
});

// data/battle_ai_scripts.s:1547-1586, EFFECT_SUBSTITUTE. Move 164.
describe("AI_CV_Substitute (data/battle_ai_scripts.s:1547-1586)", () => {
  const MOVE_SUBSTITUTE = 164; // EFFECT_SUBSTITUTE
  const LAST_MOVE_TOXIC = 92; // EFFECT_TOXIC (status1-inducing, reaches Substitute5)
  const LAST_MOVE_CONFUSE = 109; // EFFECT_CONFUSE (reaches Substitute6)
  const LAST_MOVE_LEECH_SEED = 73; // EFFECT_LEECH_SEED (reaches Substitute7)
  const LAST_MOVE_NEUTRAL = 57; // MOVE_SURF (EFFECT_HIT -- no substitution-related effect)
  function substituteRun(
    rngValue: number,
    attackerOverrides: Record<string, unknown>,
    targetOverrides: Record<string, unknown> = {},
  ) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_SUBSTITUTE,
      attacker: { ...NEUTRAL_BATTLER, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "substitute",
    });
  }

  it("HP > 90: no HP rolls; faster target ends at zero with no last-move read (carry kept)", () => {
    const result = substituteRun(1, { hp: 91, maxHp: 100, speed: 5 }, { speed: 120 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, funcResultAfter: 2 });
    expect(result.draws.map((d) => d.kind)).toEqual([]);
  });

  it("HP > 90, target NOT faster, neutral last move: ends at zero with the last-move effect written to funcResult", () => {
    const result = substituteRun(1, { hp: 91, maxHp: 100, speed: 120 }, { speed: 5, lastUsedMoveId: LAST_MOVE_NEUTRAL });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0 });
    expect(result.draws.map((d) => d.kind)).toEqual([]);
    expect(result.funcResultAfter).toBe(0); // EFFECT_HIT (id 0 = AI_WEATHER_SUN)
  });

  it("HP > 90, target NOT faster, status-inducing last move on a CLEAN target: reaches the +1 roll", () => {
    // seed 1 -> %256=198 >= 100 FALL-THROUGH +1.
    const result = substituteRun(1, { hp: 91, maxHp: 100, speed: 120 }, { speed: 5, lastUsedMoveId: LAST_MOVE_TOXIC });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 1 });
    expect(result.draws.map((d) => d.kind)).toEqual(["substitute-roll-4"]);
  });

  it("HP > 90, target NOT faster, status-inducing last move on a STATUSED target: ends at zero", () => {
    const result = substituteRun(1, { hp: 91, maxHp: 100, speed: 120 }, {
      speed: 5, lastUsedMoveId: LAST_MOVE_TOXIC, hasAnyStatus: true,
    });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0 });
    expect(result.draws.map((d) => d.kind)).toEqual([]);
  });

  it("confusion-inducing last move on a clear target reaches the +1 roll; confused target ends at zero", () => {
    const clear = substituteRun(1, { hp: 91, maxHp: 100, speed: 120 }, { speed: 5, lastUsedMoveId: LAST_MOVE_CONFUSE });
    if (clear.kind !== "scored") throw new Error("unreachable");
    expect(clear).toMatchObject({ scoreDelta: 1 });
    expect(clear.draws.map((d) => d.kind)).toEqual(["substitute-roll-4"]);

    const confused = substituteRun(1, { hp: 91, maxHp: 100, speed: 120 }, {
      speed: 5, lastUsedMoveId: LAST_MOVE_CONFUSE, isConfused: true,
    });
    if (confused.kind !== "scored") throw new Error("unreachable");
    expect(confused).toMatchObject({ scoreDelta: 0 });
    expect(confused.draws.map((d) => d.kind)).toEqual([]);
  });

  it("leech-seed last move: seeded target ends at zero, unseeded FALLS THROUGH to the +1 roll", () => {
    const seeded = substituteRun(1, { hp: 91, maxHp: 100, speed: 120 }, {
      speed: 5, lastUsedMoveId: LAST_MOVE_LEECH_SEED, isLeechSeeded: true,
    });
    if (seeded.kind !== "scored") throw new Error("unreachable");
    expect(seeded).toMatchObject({ scoreDelta: 0 });
    expect(seeded.draws.map((d) => d.kind)).toEqual([]);

    const unseeded = substituteRun(1, { hp: 91, maxHp: 100, speed: 120 }, {
      speed: 5, lastUsedMoveId: LAST_MOVE_LEECH_SEED,
    });
    if (unseeded.kind !== "scored") throw new Error("unreachable");
    expect(unseeded).toMatchObject({ scoreDelta: 1 });
    expect(unseeded.draws.map((d) => d.kind)).toEqual(["substitute-roll-4"]);
  });

  it("HP in (50,70] runs roll-2 then roll-3", () => {
    // HP 60: roll-2 + roll-3. seed 1 draws: %256=198 (roll-2 FALL-THROUGH
    // -1), then 33 (roll-3 JUMP, no -1); target NOT faster + neutral last
    // move ends at zero. Total -1.
    const result = substituteRun(1, { hp: 60, maxHp: 100, speed: 120 }, { speed: 5, lastUsedMoveId: LAST_MOVE_NEUTRAL });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1 });
    expect(result.draws.map((d) => d.kind)).toEqual(["substitute-roll-2", "substitute-roll-3"]);
  });

  it("HP in (70,90] runs only roll-3", () => {
    const result = substituteRun(1, { hp: 71, maxHp: 100, speed: 120 }, { speed: 5, lastUsedMoveId: LAST_MOVE_NEUTRAL });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1 });
    expect(result.draws.map((d) => d.kind)).toEqual(["substitute-roll-3"]);
  });

  it("HP <= 50 runs all three HP rolls", () => {
    // seed 1 draws: %256=198 (roll-1 FALL-THROUGH -1), 33 (roll-2 JUMP),
    // 238 (roll-3 FALL-THROUGH -1); target NOT faster + neutral last move
    // ends at zero. Total -2.
    const result = substituteRun(1, { hp: 50, maxHp: 100, speed: 120 }, { speed: 5, lastUsedMoveId: LAST_MOVE_NEUTRAL });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -2 });
    expect(result.draws.map((d) => d.kind)).toEqual(["substitute-roll-1", "substitute-roll-2", "substitute-roll-3"]);
  });
});

// data/battle_ai_scripts.s:2322-2356, EFFECT_TRICK. Move 271.
describe("AI_CV_Trick (data/battle_ai_scripts.s:2322-2356)", () => {
  const MOVE_TRICK = 271; // EFFECT_TRICK
  const HOLD_CHOICE_BAND = 29;
  const HOLD_MACHO_BRACE = 24; // in the broad 7-list, NOT the {29} subset
  const HOLD_NONE = 0;
  function trickRun(rngValue: number, attackerHold: number, targetHold: number) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_TRICK,
      attacker: { ...NEUTRAL_BATTLER, holdEffect: attackerHold },
      target: { ...NEUTRAL_BATTLER, holdEffect: targetHold },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "trick",
    });
  }

  it("user holds nothing encouraged: deterministic -3, funcResult = user's own hold effect (0 = AI_WEATHER_SUN)", () => {
    const result = trickRun(1, HOLD_NONE, HOLD_MACHO_BRACE);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -3, draws: [], funcResultAfter: 0 });
  });

  it("user holds Choice Band (subset): target Choice Band is -3, anything else +5", () => {
    const targetBand = trickRun(1, HOLD_CHOICE_BAND, HOLD_CHOICE_BAND);
    if (targetBand.kind !== "scored") throw new Error("unreachable");
    expect(targetBand).toMatchObject({ scoreDelta: -3, draws: [] });

    const targetMacho = trickRun(1, HOLD_CHOICE_BAND, HOLD_MACHO_BRACE);
    if (targetMacho.kind !== "scored") throw new Error("unreachable");
    expect(targetMacho).toMatchObject({ scoreDelta: 5, draws: [] });
  });

  it("user holds a broad-list (non-subset) effect: target in the broad list is -3, otherwise the <50 roll", () => {
    const targetMacho = trickRun(1, HOLD_MACHO_BRACE, HOLD_MACHO_BRACE);
    if (targetMacho.kind !== "scored") throw new Error("unreachable");
    expect(targetMacho).toMatchObject({ scoreDelta: -3, draws: [] });

    // seed 1 -> %256=198 >= 50 FALL-THROUGH +2.
    const fellThrough = trickRun(1, HOLD_MACHO_BRACE, HOLD_NONE);
    if (fellThrough.kind !== "scored") throw new Error("unreachable");
    expect(fellThrough).toMatchObject({ scoreDelta: 2 });
    expect(fellThrough.draws.map((d) => d.kind)).toEqual(["trick-roll"]);

    // seed 4 -> %256=25 < 50 JUMP, zero.
    const jumped = trickRun(4, HOLD_MACHO_BRACE, HOLD_NONE);
    if (jumped.kind !== "scored") throw new Error("unreachable");
    expect(jumped).toMatchObject({ scoreDelta: 0 });
    expect(jumped.draws[0]).toMatchObject({ kind: "trick-roll", jumped: true });
  });
});

// data/battle_ai_scripts.s:2358-2390, shared by EFFECT_SKILL_SWAP and EFFECT_ROLE_PLAY.
describe("AI_CV_ChangeSelfAbility (data/battle_ai_scripts.s:2358-2390)", () => {
  const MOVE_SKILL_SWAP = 285; // EFFECT_SKILL_SWAP
  const MOVE_ROLE_PLAY = 272; // EFFECT_ROLE_PLAY
  const ENCOURAGED = "ABILITY_SPEED_BOOST"; // in the 16-entry table
  const NOT_ENCOURAGED = "ABILITY_PRESSURE"; // not in it
  function csaRun(
    rngValue: number,
    attackerAbility: string,
    targetOverrides: Record<string, unknown> = {},
    moveId = MOVE_SKILL_SWAP,
  ) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId,
      attacker: { ...NEUTRAL_BATTLER, ability: attackerAbility },
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "csa",
    });
  }

  it("user's OWN ability in the encouraged table: deterministic -1", () => {
    const result = csaRun(1, ENCOURAGED);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
    // funcResult = user's own ability (ABILITY_SPEED_BOOST id 3 =
    // AI_WEATHER_HAIL).
    expect(result.funcResultAfter).toBe(3);
  });

  it("user clean, known target ability in the table: reaches the <50 roll (no guess draw)", () => {
    // seed 1 -> %256=198 >= 50 FALL-THROUGH +2.
    const result = csaRun(1, NOT_ENCOURAGED, { knownAbility: ENCOURAGED });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 2 });
    expect(result.draws.map((d) => d.kind)).toEqual(["change-self-ability-roll"]);
  });

  it("user clean, known target ability outside the table: FALLS THROUGH to -1, no draw", () => {
    const result = csaRun(1, NOT_ENCOURAGED, { knownAbility: NOT_ENCOURAGED });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });

  it("user clean, unknown two-ability target: the guessing heuristic consumes one get-ability draw", () => {
    // speciesAbilities[0]=ENCOURAGED, [1]=NOT_ENCOURAGED. seed 4 -> randomValue
    // %256 = 25, (25 & 1) = 1 -> abilities[0] = ENCOURAGED -> in-table ->
    // ChangeSelfAbility3 roll. seed 4's second draw drives the <50 JUMP.
    const result = csaRun(4, NOT_ENCOURAGED, {
      speciesAbilities: [ENCOURAGED, NOT_ENCOURAGED] as const,
    });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws.map((d) => d.kind)).toEqual(["get-ability", "change-self-ability-roll"]);
  });

  it("ROLE_PLAY dispatches through the identical handler", () => {
    const result = csaRun(1, ENCOURAGED, {}, MOVE_ROLE_PLAY);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });
});

describe("AI_CV_Snore (data/battle_ai_scripts.s:1785-1787, EFFECT_SNORE)", () => {
  const MOVE_SNORE = 173;

  it("always scores +2 with zero draws and no funcResult write", () => {
    const result = runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SNORE,
      attacker: NEUTRAL_BATTLER,
      target: NEUTRAL_BATTLER,
      staleFuncResultFallback: 3,
      drawOrdinalStart: 1,
      reasonPrefix: "snore",
    });
    expect(result).toEqual({
      kind: "scored",
      rng: { value: 1, calls: 0 },
      draws: [],
      scoreDelta: 2,
      funcResultAfter: 3,
    });
  });
});

describe("AI_CV_AccuracyUp (data/battle_ai_scripts.s:1027-1035, EFFECT_ACCURACY_UP/_2)", () => {
  // EFFECT_ACCURACY_UP (15) and EFFECT_ACCURACY_UP_2 (55) are vestigial in Gen
  // 3 -- no move in gMovesInfo carries either effect -- so the handler is
  // dispatch-reachable only and is receipt-pinned directly through its
  // exported entry point (the same "case per exit" rule as every other CV
  // handler), plus one dispatch check via the table's own probe semantics.
  function accUpRun(
    rngValue: number,
    attackerOverrides: Record<string, unknown> = {},
  ): ReturnType<typeof runCvAccuracyUp> {
    return runCvAccuracyUp({
      rng: { value: rngValue, calls: 0 },
      attackerAccStage: 6,
      attackerHp: 100,
      attackerMaxHp: 100,
      drawOrdinalStart: 1,
      reasonPrefix: "accup",
      ...attackerOverrides,
    });
  }

  it("ACC stage below 9 JUMPs straight to AccuracyUp2 with no draw", () => {
    const result = accUpRun(1, { attackerAccStage: 6, attackerHp: 100 });
    expect(result).toMatchObject({ scoreDelta: 0, draws: [] });
  });

  it("ACC stage below 9 with own HP <= 70 applies AccuracyUp2's -2", () => {
    const result = accUpRun(1, { attackerAccStage: 6, attackerHp: 60 });
    expect(result).toMatchObject({ scoreDelta: -2, draws: [] });
  });

  it("ACC stage >= 9 draws; roll < 50 JUMPs to AccuracyUp2 (no first -2)", () => {
    // seed 3 -> high-half 50515, low byte 83 (< 50? no -- 83 >= 50 falls through).
    // Pick a seed whose low byte < 50: seed 4 -> randomValue 1817, 1817 & 0xffff = 1817,
    // low byte 25 (< 50). 
    const result = accUpRun(4, { attackerAccStage: 9, attackerHp: 100 });
    expect(result.scoreDelta).toBe(0);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "accuracy-up-roll", jumped: true });
  });

  it("ACC stage >= 9 with roll >= 50 applies the first -2, then AccuracyUp2's HP gate", () => {
    // seed 1 -> high-half 16838, low byte 198 (>= 50).
    const result = accUpRun(1, { attackerAccStage: 9, attackerHp: 60 });
    expect(result).toMatchObject({ scoreDelta: -4, draws: [{ kind: "accuracy-up-roll", jumped: false }] });
  });
});

describe("AI_CV_Disable (data/battle_ai_scripts.s:1602-1614, EFFECT_DISABLE)", () => {
  const MOVE_DISABLE = 50;
  const MOVE_TACKLE = 33; // power 35
  const MOVE_GROWL = 45; // power 0 status

  function disableRun(
    rngValue: number,
    targetOverrides: Record<string, unknown> = {},
  ) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_DISABLE,
      attacker: { ...NEUTRAL_BATTLER, speed: 80 },
      target: { ...NEUTRAL_BATTLER, speed: 100, lastUsedMoveId: MOVE_TACKLE, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "disable",
    });
  }

  it("target faster: jumps to End before any write, carry preserved, no draw", () => {
    const result = disableRun(1);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [], funcResultAfter: 2 });
  });

  it("target not faster, last move power != 0: score +1, funcResult = power (>=4 -> undefined)", () => {
    const result = disableRun(1, { speed: 50 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 1, draws: [] });
    expect(result.funcResultAfter).toBeUndefined();
  });

  it("target not faster, last move power == 0 (Growl): roll <100 JUMPs to End at zero", () => {
    // seed 3 -> low byte 83 (< 100).
    const result = disableRun(3, { speed: 50, lastUsedMoveId: MOVE_GROWL });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0 });
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "disable-roll", jumped: true });
    // funcResult = power 0 == AI_WEATHER_SUN.
    expect(result.funcResultAfter).toBe(0);
  });

  it("target not faster, last move power == 0: roll >=100 FALLS THROUGH to -1", () => {
    // seed 1 -> low byte 198 (>= 100).
    const result = disableRun(1, { speed: 50, lastUsedMoveId: MOVE_GROWL });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, funcResultAfter: 0 });
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "disable-roll", jumped: false });
  });

  it("target not faster, no last move recorded (MOVE_NONE power 0): rolls like a status move", () => {
    const result = disableRun(1, { speed: 50, lastUsedMoveId: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, funcResultAfter: 0 });
  });
});

describe("AI_CV_PainSplit (data/battle_ai_scripts.s:1768-1783, EFFECT_PAIN_SPLIT)", () => {
  const MOVE_PAIN_SPLIT = 220;

  function painSplitRun(rngValue: number, attackerOverrides = {}, targetOverrides = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_PAIN_SPLIT,
      attacker: { ...NEUTRAL_BATTLER, speed: 80, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, speed: 100, ...targetOverrides },
      drawOrdinalStart: 1,
      reasonPrefix: "pain",
    });
  }

  it("target HP < 80%: deterministic -1, zero draws", () => {
    const result = painSplitRun(1, {}, { hp: 70 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });

  it("target HP >= 80%, target faster, user HP > 60: -1", () => {
    const result = painSplitRun(1, { hp: 70 }, { hp: 100 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });

  it("target HP >= 80%, target faster, user HP <= 60: +1", () => {
    const result = painSplitRun(1, { hp: 50 }, { hp: 100 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 1, draws: [] });
  });

  it("target HP >= 80%, user faster, user HP > 40: -1", () => {
    const result = painSplitRun(1, { hp: 60, speed: 120 }, { hp: 100, speed: 100 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });

  it("target HP >= 80%, user faster, user HP <= 40: +1", () => {
    const result = painSplitRun(1, { hp: 30, speed: 120 }, { hp: 100, speed: 100 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 1, draws: [] });
  });
});

describe("AI_CV_BellyDrum (data/battle_ai_scripts.s:2077-2084, EFFECT_BELLY_DRUM)", () => {
  const MOVE_BELLY_DRUM = 187;

  function bellyRun(hp: number, maxHp = 100) {
    return runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_BELLY_DRUM,
      attacker: { ...NEUTRAL_BATTLER, hp, maxHp },
      target: NEUTRAL_BATTLER,
      drawOrdinalStart: 1,
      reasonPrefix: "belly",
    });
  }

  it("user HP < 90%: deterministic -2", () => {
    const result = bellyRun(89);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -2, draws: [] });
  });

  it("user HP >= 90%: zero", () => {
    const result = bellyRun(90);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [] });
  });
});

describe("AI_CV_Refresh (data/battle_ai_scripts.s:2514-2521, EFFECT_REFRESH)", () => {
  const MOVE_REFRESH = 287;

  function refreshRun(targetHp: number) {
    return runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_REFRESH,
      attacker: NEUTRAL_BATTLER,
      target: { ...NEUTRAL_BATTLER, hp: targetHp },
      drawOrdinalStart: 1,
      reasonPrefix: "refresh",
    });
  }

  it("target HP < 50%: deterministic -1", () => {
    const result = refreshRun(49);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });

  it("target HP >= 50%: zero", () => {
    const result = refreshRun(50);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [] });
  });
});

describe("AI_CV_Eruption (data/battle_ai_scripts.s:2492-2504, EFFECT_ERUPTION)", () => {
  const MOVE_ERUPTION = 284;
  const MOVE_WATER_SPOUT = 323;

  function eruptionRun(rngValue: number, moveId: number, attackerOverrides = {}, targetOverrides = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId,
      attacker: { ...NEUTRAL_BATTLER, speed: 80, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, speed: 100, ...targetOverrides },
      drawOrdinalStart: 1,
      reasonPrefix: "eruption",
    });
  }

  it("0.25x effectiveness: deterministic -1", () => {
    // Eruption (fire) vs a Fire+Water dual-type target (0.5x * 0.5x).
    const result = eruptionRun(1, MOVE_ERUPTION, {}, { types: ["TYPE_FIRE", "TYPE_WATER"] });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });

  it("0.5x effectiveness: deterministic -1", () => {
    // Water Spout (water) vs Grass target.
    const result = eruptionRun(1, MOVE_WATER_SPOUT, {}, { types: ["TYPE_GRASS", "TYPE_GRASS"] });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });

  it("neutral, target faster, target HP > 70: zero", () => {
    const result = eruptionRun(1, MOVE_ERUPTION, {}, { types: ["TYPE_NORMAL", "TYPE_NORMAL"], hp: 80 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [] });
  });

  it("neutral, target faster, target HP <= 70: -1", () => {
    const result = eruptionRun(1, MOVE_ERUPTION, {}, { types: ["TYPE_NORMAL", "TYPE_NORMAL"], hp: 70 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });

  it("neutral, user faster, target HP > 50: zero", () => {
    const result = eruptionRun(1, MOVE_ERUPTION, { speed: 120 }, { speed: 100, types: ["TYPE_NORMAL", "TYPE_NORMAL"], hp: 60 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [] });
  });

  it("neutral, user faster, target HP <= 50: -1", () => {
    const result = eruptionRun(1, MOVE_ERUPTION, { speed: 120 }, { speed: 100, types: ["TYPE_NORMAL", "TYPE_NORMAL"], hp: 50 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });
});

describe("AI_CV_Flatter (data/battle_ai_scripts.s:1464-1477, EFFECT_FLATTER)", () => {
  const MOVE_FLATTER = 260;

  function flatterRun(rngValue: number, targetHp = 100) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_FLATTER,
      attacker: NEUTRAL_BATTLER,
      target: { ...NEUTRAL_BATTLER, hp: targetHp },
      drawOrdinalStart: 1,
      reasonPrefix: "flatter",
    });
  }

  it("roll < 128 JUMPs over the +1 straight into Confuse", () => {
    // seed 3 -> low byte 83 (< 128).
    const result = flatterRun(3, 100);
    if (result.kind !== "scored") throw new Error("unreachable");
    // Confuse's own first gate (HP > 70) ends at zero.
    expect(result).toMatchObject({ scoreDelta: 0 });
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "flatter-roll", jumped: true });
  });

  it("roll >= 128 applies +1 then enters Confuse; Confuse's HP > 70 gate keeps it zero", () => {
    // seed 1 -> low byte 198 (>= 128).
    const result = flatterRun(1, 100);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 1 });
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "flatter-roll", jumped: false });
  });

  it("Confuse tail at low target HP can add -1 per band", () => {
    // seed 1 (flatter fall-through +1); Confuse: HP 30 <= 70 -> roll; seed 1's
    // second draw low byte is the confuse roll.
    const result = flatterRun(1, 30);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "flatter-roll" });
    expect(result.draws[1]).toMatchObject({ kind: "confuse-roll" });
  });
});

describe("AI_CV_SmellingSalt (data/battle_ai_scripts.s:2313-2320, EFFECT_SMELLINGSALT)", () => {
  const MOVE_SMELLING_SALT = 265;

  function smellingRun(targetIsParalyzed: boolean) {
    return runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_SMELLING_SALT,
      attacker: NEUTRAL_BATTLER,
      target: { ...NEUTRAL_BATTLER, isParalyzed: targetIsParalyzed },
      drawOrdinalStart: 1,
      reasonPrefix: "smelling",
    });
  }

  it("target paralyzed: +1", () => {
    const result = smellingRun(true);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 1, draws: [] });
  });

  it("target not paralyzed: zero", () => {
    const result = smellingRun(false);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [] });
  });
});

describe("AI_CV_MudSport/WaterSport (data/battle_ai_scripts.s:2555-2601)", () => {
  const MOVE_MUD_SPORT = 300;
  const MOVE_WATER_SPORT = 346;

  function sportRun(moveId: number, attackerHp: number, targetTypes: readonly [string, string]) {
    return runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId,
      attacker: { ...NEUTRAL_BATTLER, hp: attackerHp },
      target: { ...NEUTRAL_BATTLER, types: targetTypes },
      staleFuncResultFallback: 1,
      drawOrdinalStart: 1,
      reasonPrefix: "sport",
    });
  }

  it("Mud Sport: own HP < 50% is the deterministic -1", () => {
    const result = sportRun(MOVE_MUD_SPORT, 49, ["TYPE_NORMAL", "TYPE_NORMAL"]);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });

  it("Mud Sport: target Electric (type1) is +1", () => {
    const result = sportRun(MOVE_MUD_SPORT, 100, ["TYPE_ELECTRIC", "TYPE_NORMAL"]);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 1, draws: [] });
  });

  it("Mud Sport: target Electric (type2) is +1", () => {
    const result = sportRun(MOVE_MUD_SPORT, 100, ["TYPE_NORMAL", "TYPE_ELECTRIC"]);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 1, draws: [] });
  });

  it("Mud Sport: neither type Electric is -1", () => {
    const result = sportRun(MOVE_MUD_SPORT, 100, ["TYPE_NORMAL", "TYPE_NORMAL"]);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });

  it("Water Sport: target Fire is +1, else -1", () => {
    const fire = sportRun(MOVE_WATER_SPORT, 100, ["TYPE_FIRE", "TYPE_NORMAL"]);
    const normal = sportRun(MOVE_WATER_SPORT, 100, ["TYPE_NORMAL", "TYPE_NORMAL"]);
    if (fire.kind !== "scored" || normal.kind !== "scored") throw new Error("unreachable");
    expect(fire).toMatchObject({ scoreDelta: 1 });
    expect(normal).toMatchObject({ scoreDelta: -1 });
  });
});

describe("AI_CV_Poison (data/battle_ai_scripts.s:1516-1522, EFFECT_POISON)", () => {
  const MOVE_POISON_POWDER = 77;

  function poisonRun(attackerHp: number, targetHp: number) {
    return runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_POISON_POWDER,
      attacker: { ...NEUTRAL_BATTLER, hp: attackerHp },
      target: { ...NEUTRAL_BATTLER, hp: targetHp },
      drawOrdinalStart: 1,
      reasonPrefix: "poison",
    });
  }

  it("own HP < 50%: -1", () => {
    const result = poisonRun(49, 100);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });

  it("target HP > 50%: zero", () => {
    const result = poisonRun(100, 60);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [] });
  });

  it("target HP <= 50%: -1", () => {
    const result = poisonRun(100, 50);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [] });
  });
});

describe("AI_CV_LockOn (data/battle_ai_scripts.s:1789-1793, EFFECT_LOCK_ON)", () => {
  const MOVE_LOCK_ON = 199;

  function lockRun(rngValue: number) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_LOCK_ON,
      attacker: NEUTRAL_BATTLER,
      target: NEUTRAL_BATTLER,
      drawOrdinalStart: 1,
      reasonPrefix: "lockon",
    });
  }

  it("roll < 128: zero", () => {
    const result = lockRun(3);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [{ kind: "lock-on-roll", jumped: true }] });
  });

  it("roll >= 128: +2", () => {
    const result = lockRun(1);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 2, draws: [{ kind: "lock-on-roll", jumped: false }] });
  });
});

describe("AI_CV_Bide (data/battle_ai_scripts.s:1284-1288, EFFECT_BIDE)", () => {
  const MOVE_BIDE = 117;

  function bideRun(hp: number) {
    return runCheckViability({
      rng: { value: 1, calls: 0 },
      moveId: MOVE_BIDE,
      attacker: { ...NEUTRAL_BATTLER, hp },
      target: NEUTRAL_BATTLER,
      drawOrdinalStart: 1,
      reasonPrefix: "bide",
    });
  }

  it("own HP > 90%: zero", () => {
    const result = bideRun(91);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [] });
  });

  it("own HP <= 90%: -2", () => {
    const result = bideRun(90);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -2, draws: [] });
  });
});

describe("AI_CV_Imprison (data/battle_ai_scripts.s:2506-2512, EFFECT_IMPRISON)", () => {
  const MOVE_IMPRISON = 286;

  function imprisonRun(rngValue: number, isFirstTurn: number) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_IMPRISON,
      attacker: { ...NEUTRAL_BATTLER, isFirstTurn },
      target: NEUTRAL_BATTLER,
      drawOrdinalStart: 1,
      reasonPrefix: "imprison",
    });
  }

  it("first turn nonzero: zero, funcResult = isFirstTurn", () => {
    const result = imprisonRun(1, 1);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [], funcResultAfter: 1 });
  });

  it("first turn zero, roll < 100: zero", () => {
    const result = imprisonRun(3, 0);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, funcResultAfter: 0 });
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "imprison-roll", jumped: true });
  });

  it("first turn zero, roll >= 100: +2", () => {
    const result = imprisonRun(1, 0);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 2, funcResultAfter: 0 });
    expect(result.draws[0]).toMatchObject({ kind: "imprison-roll", jumped: false });
  });
});

describe("AI_CV_Conversion (data/battle_ai_scripts.s:1305-1313, EFFECT_CONVERSION)", () => {
  const MOVE_CONVERSION = 160;

  function conversionRun(rngValue: number, hp: number, battleTurnCount: number) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_CONVERSION,
      attacker: { ...NEUTRAL_BATTLER, hp, battleTurnCount },
      target: NEUTRAL_BATTLER,
      drawOrdinalStart: 1,
      reasonPrefix: "conversion",
    });
  }

  it("turn count zero: no roll, score from HP gate only, funcResult = 0", () => {
    const result = conversionRun(1, 100, 0);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [], funcResultAfter: 0 });
  });

  it("HP <= 90 and turn count zero: -2", () => {
    const result = conversionRun(1, 90, 0);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -2, draws: [] });
  });

  it("turn count 2, roll < 200: -2 from Score_Minus2 on top of the HP gate", () => {
    const result = conversionRun(3, 100, 2);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -2, funcResultAfter: 2 });
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "conversion-roll", jumped: true });
  });

  it("turn count 2, roll >= 200: HP gate score only", () => {
    // seed 9 -> low byte 249 (>= 200).
    const result = conversionRun(9, 100, 2);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, funcResultAfter: 2 });
    expect(result.draws[0]).toMatchObject({ kind: "conversion-roll", jumped: false });
  });
});

describe("AI_CV_Thief (data/battle_ai_scripts.s:1848-1868, EFFECT_THIEF)", () => {
  const MOVE_THIEF = 168;

  function thiefRun(rngValue: number, targetHoldEffect: number) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_THIEF,
      attacker: NEUTRAL_BATTLER,
      target: { ...NEUTRAL_BATTLER, holdEffect: targetHoldEffect },
      staleFuncResultFallback: 1,
      drawOrdinalStart: 1,
      reasonPrefix: "thief",
    });
  }

  it("hold effect not in the steal list: deterministic -2", () => {
    const result = thiefRun(1, 99);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -2, draws: [] });
  });

  it("listed hold effect, roll < 50: zero", () => {
    const result = thiefRun(4, 1); // HOLD_EFFECT_RESTORE_HP, seed 4 low byte 25 (<50)
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0 });
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "thief-roll", jumped: true });
  });

  it("listed hold effect, roll >= 50: +1", () => {
    const result = thiefRun(1, 43); // HOLD_EFFECT_LEFTOVERS
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 1, draws: [{ kind: "thief-roll", jumped: false }] });
  });
});

describe("AI_CV_Haze (data/battle_ai_scripts.s:1247-1282, EFFECT_HAZE)", () => {
  const MOVE_SNATCH_UNPORTED_CV = 114;

  function hazeRun(rngValue: number, attackerOverrides = {}, targetOverrides = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_SNATCH_UNPORTED_CV,
      attacker: { ...NEUTRAL_BATTLER, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, ...targetOverrides },
      drawOrdinalStart: 1,
      reasonPrefix: "haze",
    });
  }

  it("no raised/lowered stat on either side: only block-2's Haze3 roll, roll <50 ends at zero", () => {
    const result = hazeRun(4);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0 });
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "haze-roll-3", jumped: true });
  });

  it("no raised/lowered stat, block-2 roll >=50: -1", () => {
    const result = hazeRun(1);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [{ kind: "haze-roll-3", jumped: false }] });
  });

  it("user ATK > 8: block 1 draws; block-1 roll <50 skips the -3", () => {
    const result = hazeRun(4, { atkStage: 9 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "haze-roll-1", jumped: true });
    // Block 2 still runs its own roll.
    expect(result.draws).toHaveLength(2);
  });

  it("user ATK > 8 with block-1 roll >=50: -3, then block 2", () => {
    const result = hazeRun(1, { atkStage: 9 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "haze-roll-1", jumped: false });
    expect(result.scoreDelta).toBe(-3 + 0); // block 2 roll <50 -> +0
  });

  it("target raised >8: block 2 draws the Haze4 roll, roll >=50 applies +3", () => {
    // Block 1 fires only on target LOWERED (<4), so a raised target draws only block 2.
    const result = hazeRun(1, {}, { atkStage: 9 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "haze-roll-2", jumped: false });
    expect(result.scoreDelta).toBe(3);
  });

  it("target lowered <4: block 1 draws", () => {
    const result = hazeRun(4, {}, { accStage: 3 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "haze-roll-1", jumped: true });
  });
});

describe("AI_CV_Recycle (data/battle_ai_scripts.s:2426-2442, EFFECT_RECYCLE)", () => {
  const MOVE_RECYCLE = 278;

  function recycleRun(rngValue: number, usedHeldItemId: number) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_RECYCLE,
      attacker: { ...NEUTRAL_BATTLER, usedHeldItemId },
      target: NEUTRAL_BATTLER,
      staleFuncResultFallback: 1,
      drawOrdinalStart: 1,
      reasonPrefix: "recycle",
    });
  }

  it("used item not in the encourage list: deterministic -2", () => {
    const result = recycleRun(1, 99);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -2, draws: [] });
  });

  it("listed item (Lum Berry 141), roll < 50: zero", () => {
    const result = recycleRun(4, 141);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0 });
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "recycle-roll", jumped: true });
  });

  it("listed item, roll >= 50: +1", () => {
    const result = recycleRun(1, 134); // Chesto Berry
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 1, draws: [{ kind: "recycle-roll", jumped: false }] });
  });

  it("used item id 0 (ITEM_NONE) writes funcResult = AI_WEATHER_SUN collision", () => {
    const result = recycleRun(1, 0);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.funcResultAfter).toBe(0);
  });
});

describe("AI_CV_SpitUp (data/battle_ai_scripts.s:2253-2259, EFFECT_SPIT_UP)", () => {
  const MOVE_SPIT_UP = 255;

  function spitUpRun(rngValue: number, stockpileCount: number) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_SPIT_UP,
      attacker: { ...NEUTRAL_BATTLER, stockpileCount },
      target: NEUTRAL_BATTLER,
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "spitup",
    });
  }

  it("stockpile count < 2: deterministic zero, funcResult = count", () => {
    const result = spitUpRun(1, 1);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [], funcResultAfter: 1 });
  });

  it("count >= 2, roll < 80: zero", () => {
    const result = spitUpRun(4, 2); // seed 4 low byte 25 (< 80)
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0 });
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "spit-up-roll", jumped: true });
  });

  it("count >= 2, roll >= 80: +2", () => {
    const result = spitUpRun(9, 3);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 2, draws: [{ kind: "spit-up-roll", jumped: false }] });
  });
});

describe("AI_CV_MirrorMove (data/battle_ai_scripts.s:838-894, EFFECT_MIRROR_MOVE)", () => {
  const MOVE_MIRROR_MOVE_TEST = 119;
  const MOVE_TOXIC_TEST = 92; // encouraged list
  const MOVE_TACKLE_TEST = 33; // not encouraged

  function mirrorRun(rngValue: number, attackerSpeed: number, targetSpeed: number, lastUsedMoveId: number) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_MIRROR_MOVE_TEST,
      attacker: { ...NEUTRAL_BATTLER, speed: attackerSpeed },
      target: { ...NEUTRAL_BATTLER, speed: targetSpeed, lastUsedMoveId },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "mirror",
    });
  }

  it("target slower, encouraged last move, roll < 128: zero (roll-1)", () => {
    // seed 3 -> low byte 83 (< 128).
    const result = mirrorRun(3, 120, 100, MOVE_TOXIC_TEST);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0 });
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "mirror-move-roll-1", jumped: true });
  });

  it("target slower, encouraged last move, roll >= 128: +2", () => {
    // seed 1 -> low byte 198 (>= 128).
    const result = mirrorRun(1, 120, 100, MOVE_TOXIC_TEST);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 2, draws: [{ kind: "mirror-move-roll-1", jumped: false }] });
  });

  it("target slower, NON-encouraged last move: MirrorMove2's roll-2, roll < 80 zero", () => {
    // seed 3 -> low byte 83 (>= 80, falls through to -1). Use seed 4 -> 25 (< 80).
    const result = mirrorRun(4, 120, 100, MOVE_TACKLE_TEST);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [{ kind: "mirror-move-roll-2", jumped: true }] });
  });

  it("target slower, NON-encouraged last move, roll >= 80: -1", () => {
    const result = mirrorRun(3, 120, 100, MOVE_TACKLE_TEST);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -1, draws: [{ kind: "mirror-move-roll-2", jumped: false }] });
  });

  it("target faster, NON-encouraged last move: MirrorMove2's roll-2", () => {
    const result = mirrorRun(1, 80, 120, MOVE_TACKLE_TEST);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[0]).toMatchObject({ kind: "mirror-move-roll-2" });
  });

  it("target faster, ENCOURAGED last move: MirrorMove2's `if_in_hwords ..., AI_CV_MirrorMove_End` (:848) ends with no roll", () => {
    // parity-mac (docs/parity-mac/ai-speed-tie-draw-order.md): this case pinned an unconditional roll-2 before.
    const result = mirrorRun(1, 80, 120, MOVE_TOXIC_TEST);
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0, draws: [] });
  });
});

describe("AI_CV_SpAtkDown (data/battle_ai_scripts.s:1153-1184, EFFECT_SPECIAL_ATTACK_DOWN/_2)", () => {
  // EFFECT_SPECIAL_ATTACK_DOWN (21) and EFFECT_SPECIAL_ATTACK_DOWN_2 (61) are
  // vestigial in Gen 3 -- no move in gMovesInfo carries either effect -- so
  // the handler is dispatch-reachable only and is receipt-pinned directly
  // through its exported entry point (the same convention as runCvAccuracyUp).
  const SPECIAL_TYPES = ["TYPE_FIRE", "TYPE_NORMAL"] as const;
  function spAtkDownRun(
    rngValue: number,
    targetOverrides: Record<string, unknown> = {},
    attackerOverrides: Record<string, unknown> = {},
  ) {
    return runCvSpAtkDown({
      rng: { value: rngValue, calls: 0 },
      attackerHp: 100,
      attackerMaxHp: 100,
      targetAtkStage: 6,
      targetSpAtkStage: 6,
      targetHp: 100,
      targetMaxHp: 100,
      targetTypes: SPECIAL_TYPES,
      drawOrdinalStart: 1,
      reasonPrefix: "spatk",
      ...attackerOverrides,
      ...targetOverrides,
    });
  }

  it("special-type target, all stages neutral: zero, no draws, funcResult=type1 (Fire id 8 -> undefined)", () => {
    const result = spAtkDownRun(1);
    expect(result).toMatchObject({ scoreDelta: 0, draws: [] });
    expect(result.funcResultAfter).toBeUndefined();
  });

  it("target ATK stage off DEFAULT with user HP <= 90: -1 -1, then roll-1 when SPATK <= 3", () => {
    const result = spAtkDownRun(1, { targetAtkStage: 5, targetSpAtkStage: 2, targetHp: 100 });
    // attacker HP 100 (not <= 90, no second -1); seed 1 roll-1 succeeded -> -2;
    // Fire/Normal are special types so the type gate ends early, target HP > 70 no -2.
    expect(result.scoreDelta).toBe(-1 - 2);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "sp-atk-down-roll-1", succeeded: true });
  });

  it("target HP <= 70 applies the shared -2 on top", () => {
    const result = spAtkDownRun(1, { targetAtkStage: 5, targetSpAtkStage: 2, targetHp: 70 });
    expect(result.scoreDelta).toBe(-1 - 2 - 2);
  });

  it("non-special target types run roll-2; roll >= 50 applies -2", () => {
    const result = spAtkDownRun(1, { targetTypes: ["TYPE_NORMAL", "TYPE_NORMAL"] });
    // target atk default: score stays 0 through gates, then roll-2 succeeded -> -2.
    expect(result.scoreDelta).toBe(-2);
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "sp-atk-down-roll-2", succeeded: true });
  });
});

describe("AI_CV_Snatch (data/battle_ai_scripts.s:2523-2553, EFFECT_SNATCH)", () => {
  const MOVE_SNATCH_TEST = 289;

  function snatchRun(rngValue: number, attackerOverrides = {}, targetOverrides = {}) {
    return runCheckViability({
      rng: { value: rngValue, calls: 0 },
      moveId: MOVE_SNATCH_TEST,
      attacker: { ...NEUTRAL_BATTLER, speed: 80, ...attackerOverrides },
      target: { ...NEUTRAL_BATTLER, speed: 100, ...targetOverrides },
      staleFuncResultFallback: 2,
      drawOrdinalStart: 1,
      reasonPrefix: "snatch",
    });
  }

  it("first turn == 1: Snatch3's <150 roll decides (+2 on fall-through)", () => {
    // seed 1 low byte 198 (>= 150) -> +2.
    const result = snatchRun(1, { isFirstTurn: 1 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 2, funcResultAfter: 1 });
    expect(result.draws).toHaveLength(1);
    expect(result.draws[0]).toMatchObject({ kind: "snatch-roll-3", jumped: false });
  });

  it("first turn 0, <30 roll: zero", () => {
    // seed 4 low byte 25 (< 30).
    const result = snatchRun(4, { isFirstTurn: 0 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: 0 });
    expect(result.draws[0]).toMatchObject({ kind: "snatch-roll-1", jumped: true });
  });

  it("user HP != 100 reaches Snatch5's <30 roll (-2 on fall-through)", () => {
    // seed 1: roll-1 198 (>=30), then Snatch5 roll 33 (>=30) -> -2.
    const result = snatchRun(1, { isFirstTurn: 0, hp: 80 }, { hp: 100 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result).toMatchObject({ scoreDelta: -2 });
    expect(result.draws[1]).toMatchObject({ kind: "snatch-roll-5", jumped: false });
  });

  it("user HP 100 target HP >= 70: the <60 roll decides", () => {
    // seed 5 low byte 223 (>= 60) -> falls into Snatch5.
    const result = snatchRun(5, { isFirstTurn: 0, hp: 100, speed: 120 }, { hp: 100, speed: 80 });
    if (result.kind !== "scored") throw new Error("unreachable");
    expect(result.draws[1]).toMatchObject({ kind: "snatch-roll-2", jumped: false });
  });
});
