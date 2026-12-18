import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { chooseFactoryAiScoredDecision, type FactoryAiScoredView } from "../src/engine/factoryAiDecisionPolicy.ts";
import { selectFactoryAiMask } from "../src/engine/factoryAiMaskSelection.ts";
import { createBattleCommandRequest } from "../src/engine/battleDecisionBoundary.ts";
import { DEFAULT_STAT_STAGE } from "../src/engine/damageCalc.ts";
import { createInitialState } from "../src/engine/core.ts";
import { labAiMaskStagingNote } from "../tools/integration/b4mEngineRun.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed?: number, scene?: "on" | "off", romTrainer?: boolean) => ReturnType<typeof createInitialState>;
};

// docs/ais4-sleep-talk-ai-padded-labs.md. tbd10 saw the engine's foe AI pick Sleep Talk where the ROM picks the damaging move in the padded labs
// (tools/battle-lab/tbd10-{a,t,ap}{1,2,3}-s1-*.json: Machamp [Acid, Sleep Talk x3], challengeNum 2). The engine's POLICY is right; the lab stage is the artifact:
// a lab-backed stage keeps win streak 0 (mask 0, one random pick), the ROM lab runs GetAiScriptsInBattleFactory for its challengeNum (battle_factory.c:889-911).
//
// ROM runs (tools/audio/romAiDecision.py --profile off, seed 1, Lileep L50 [Splash] vs the foe awake at full HP; the turn-number draw leaves the rng at `start`,
// the foe's 4 simulatedRNG + 1 tie draws follow):
//   tbd10-a1  challenge 2 (mask 1)  Machamp [Acid, Sleep Talk x3]                     scores 100 92 92 92   reply slot 0  rng end 919694434
//   ais4-m2   challenge 2 (mask 1)  Machamp [Acid, Sleep Talk, Growl, Tackle]         scores 100 92 100 100 reply slot 3  rng end 919694434
//   ais4-x2   challenge 2 (mask 1)  Exploud [Hyper Voice, Shadow Ball, Sleep Talk, Rest] (battle_frontier_mons.h:2784) 100 100 92 100  slot 3  rng end 919694434
//   ais4-m7   challenge 7 (mask 7)  Machamp [Acid, Sleep Talk, Growl, Tackle]         scores 100 87 100 99  reply slot 0  rng end 1715732634
//   ais4-x7   challenge 7 (mask 7)  Exploud [Hyper Voice, Shadow Ball, Sleep Talk, Rest]  99 100 87 92    reply slot 1  rng end 1715732634
const request = createBattleCommandRequest({
  kind: "command",
  requestId: 1,
  side: "trainer",
  battler: 1,
  legalDecisions: ([0, 1, 2, 3] as const).map((moveSlot) => ({ kind: "use-move" as const, moveSlot, targetBattler: 0 as const })),
});
const STAGES = Object.freeze({
  atk: DEFAULT_STAT_STAGE, def: DEFAULT_STAT_STAGE, spAtk: DEFAULT_STAT_STAGE, spDef: DEFAULT_STAT_STAGE,
  speed: DEFAULT_STAT_STAGE, acc: DEFAULT_STAT_STAGE, evasion: DEFAULT_STAT_STAGE,
});
const LILEEP = Object.freeze({
  species: 388, types: ["TYPE_ROCK", "TYPE_GRASS"] as const, attack: 61, defense: 97, spAttack: 81, spDefense: 107, speed: 43, level: 50,
  statStages: STAGES, isFirstTurn: 2, hp: 141, maxHp: 141, ability: "ABILITY_SUCTION_CUPS", knownAbility: null, lastUsedMoveId: 0, knownMoveIds: [] as number[],
});
const MACHAMP = Object.freeze({ types: ["TYPE_FIGHTING", "TYPE_FIGHTING"] as const, attack: 150, defense: 100, spAttack: 85, spDefense: 105, speed: 75, level: 50, statStages: STAGES, isFirstTurn: 2, hp: 165, maxHp: 165, ability: "ABILITY_GUTS" });
const EXPLOUD = Object.freeze({ types: ["TYPE_NORMAL", "TYPE_NORMAL"] as const, attack: 111, defense: 83, spAttack: 111, spDefense: 83, speed: 88, level: 50, statStages: STAGES, isFirstTurn: 2, hp: 179, maxHp: 179, ability: "ABILITY_SOUNDPROOF" });

function view(user: typeof MACHAMP | typeof EXPLOUD, moves: readonly number[], factoryWinStreak: number): FactoryAiScoredView {
  return Object.freeze({
    schema: "factory-ai-scored-view/v1",
    mode: "factory-level-50-singles",
    active: Object.freeze({ aiBattler: 1 as const, targetBattler: 0 as const }),
    factory: Object.freeze({ levelMode: 0 as const, battleMode: 0 as const, factoryWinStreak, trainerOpponentId: 110 }),
    moves: moves as never,
    attacker: user,
    target: LILEEP,
  }) as unknown as FactoryAiScoredView;
}

const ACID = 51, SLEEP_TALK = 214, GROWL = 45, TACKLE = 33, HYPER_VOICE = 304, SHADOW_BALL = 247, REST = 156;
const CHALLENGE_2 = 14;
const CHALLENGE_7 = 49;

describe("ROM labs: the foe's scored AI picks by score when Sleep Talk is in its moveset (awake user)", () => {
  it.each([
    // [lab, user, moves, challenge streak, rng after the turn-number draw, ROM scores, ROM slot, ROM final rng]
    ["tbd10-a1 (duplicate Sleep Talk)", MACHAMP, [ACID, SLEEP_TALK, SLEEP_TALK, SLEEP_TALK], CHALLENGE_2, 124_482_551, [100, 92, 92, 92], 0, 919_694_434],
    ["ais4-m2 (legal, CheckBadMove)", MACHAMP, [ACID, SLEEP_TALK, GROWL, TACKLE], CHALLENGE_2, 124_482_551, [100, 92, 100, 100], 3, 919_694_434],
    ["ais4-x2 (real set, CheckBadMove)", EXPLOUD, [HYPER_VOICE, SHADOW_BALL, SLEEP_TALK, REST], CHALLENGE_2, 124_482_551, [100, 100, 92, 100], 3, 919_694_434],
    ["ais4-m7 (legal, all three)", MACHAMP, [ACID, SLEEP_TALK, GROWL, TACKLE], CHALLENGE_7, 3_693_405_327, [100, 87, 100, 99], 0, 1_715_732_634],
    ["ais4-x7 (real set, all three)", EXPLOUD, [HYPER_VOICE, SHADOW_BALL, SLEEP_TALK, REST], CHALLENGE_7, 3_693_405_327, [99, 100, 87, 92], 1, 1_715_732_634],
  ] as const)("%s matches the ROM's scores, chosen slot, draw count and RNG endpoint", (_lab, user, moves, streak, start, scores, slot, endRng) => {
    const result = chooseFactoryAiScoredDecision({ view: view(user, moves, streak), request, rng: { value: start, calls: 0 } });
    expect(result.trace.slotScores.map((s) => s.finalScore)).toEqual(scores);
    expect(result.submission.decision).toEqual({ kind: "use-move", moveSlot: slot, targetBattler: 0 });
    expect(result.trace.draws).toHaveLength(5);
    expect(result.rng.value).toBe(endRng);
  });
});

describe("the tbd10 padded labs' engine side is staged at mask 0 (the artifact)", () => {
  it("a lab-backed stage keeps win streak 0 while the lab's challengeNum 2 is only stagedAiScriptChallengeNum", () => {
    const state = labBackedStage("tbd10-a1-s1-off.json", createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), undefined, "off", true);
    const orchestrator = state.factoryRoundBattleOrchestrator!;
    expect(orchestrator.config.stagedAiScriptChallengeNum).toBe(2);
    const streak = orchestrator.config.factoryWinStreak + orchestrator.round.rules.battleIndex;
    expect(selectFactoryAiMask({ levelMode: 0, battleMode: 0, factoryWinStreak: streak, trainerOpponentId: 110 }).mask).toBe(0);
    expect(selectFactoryAiMask({ levelMode: 0, battleMode: 0, factoryWinStreak: 2 * 7, trainerOpponentId: 110 }).mask).toBe(1);
  });

  it("labAiMaskStagingNote flags the padded labs and the legal ones, not the k = 4 / single-move / challenge < 2 labs", () => {
    const lab = (name: string) => JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
    for (const name of ["tbd10-a1-s1-off", "tbd10-t3-s1-on", "tbd10-ap2-s1-off", "ais4-m2-s1-off", "ais4-x2-s1-off", "ais4-m7-s1-off", "ais4-x7-s1-off"]) {
      expect(labAiMaskStagingNote(lab(name)), name).toMatch(/engine lab stage runs mask 0/);
    }
    expect(labAiMaskStagingNote(lab("ais4-m2-s1-off"))).toMatch(/CheckBadMove only/);
    expect(labAiMaskStagingNote(lab("ais4-m7-s1-off"))).toMatch(/CheckBadMove \+ TryToFaint \+ CheckViability/);
    for (const name of ["tbd10-a4-s1-off", "tbd10-t4-s1-on", "tbd10-growl-s1-off", "tbd10-st-s1-off"]) expect(labAiMaskStagingNote(lab(name)), name).toBeNull();
    expect(labAiMaskStagingNote({ challengeNum: 1, overrides: { parties: { opponent: [{ moves: [51, 214, 214, 214] }] } } })).toBeNull();
    expect(labAiMaskStagingNote({ challengeNum: 2 })).toBeNull();
  });

  it("labCompare.py prints the AI-MASK line only when the engine json carries aiMask", () => {
    const table = (aiMask?: string): string => {
      const d = mkdtempSync(join(tmpdir(), "ais4-labcmp-"));
      const ptr = 0x08000000 + 0x100;
      const rows = Array.from({ length: 20 }, (_, i) => [i + 1, ptr, 0, 0, ptr, 0, 0, 0, 0, 0]);
      writeFileSync(join(d, "k.rom.json"), JSON.stringify({ rows, names: { [`0x${ptr.toString(16)}`]: "BattleScript_X" } }));
      writeFileSync(join(d, "k.se.json"), JSON.stringify({ events: [] }));
      writeFileSync(join(d, "k.eng.json"), JSON.stringify({ cmds: [], sounds: [], se: [], noBody: [], hps: [], ...(aiMask === undefined ? {} : { aiMask }) }));
      const r = spawnSync("python3", ["tools/integration/labCompare.py", "table", d, "k"], { cwd: process.cwd(), encoding: "utf8" });
      expect(r.status, r.stderr).toBe(0);
      return r.stdout;
    };
    expect(table("challengeNum 2: x")).toMatch(/^AI-MASK k: challengeNum 2: x$/m);
    expect(table()).not.toMatch(/AI-MASK/);
  });
});
