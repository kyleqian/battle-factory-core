// lab1b: the ROM's battle-start Intimidate/Trace records the ability onto battler 0 (AbilityBattleEffects(…, 0, …) -> RecordAbilityBattle(0, ability)), so the foe AI makes no
// get_ability guess draws. factoryBattleStart.ts does this in ordinary play; labBackedStage skips the battle start, so it records the same cell (the t2k16-drain-on ROM AI spent 5 draws, the unrecorded staged engine 13).
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState } from "../src/engine/core.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

describe("lab1b: staged ROM labs record the battle-start Intimidate onto battler 0", () => {
  it("t2k16-drain-on (foe Tauros, Intimidate) stages aiObservedAbilityIds[0] = 22", () => {
    const state = labBackedStage("t2k16-drain-on.json", createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
    expect(state.factoryRoundBattleOrchestrator.battle.rules.rulesContext.aiObservedAbilityIds[0]).toBe(22);
  });
  it("a lab with no Intimidate / Trace stages no record", () => {
    const state = labBackedStage("rls1-chg-p1g3-on.json", createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
    expect(state.factoryRoundBattleOrchestrator.battle.rules.rulesContext.aiObservedAbilityIds[0]).toBe(0);
  });
});
