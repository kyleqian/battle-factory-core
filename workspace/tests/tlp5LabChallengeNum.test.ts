// tlp5: the generic lab stage (appStage id "lab") stages the lab's challengeNum (the ROM's GetAiScriptsInBattleFactory input) only with appStage.romTrainer (opt-in), and names the ROM trainer only then.
// Making it the default was tried and left: the 102 compare traces that stage a lab kept every captured frame (frames 0..end hashed before / after), but cln10 / cln11 (generic stage == hand-written APP_STAGES)
// and spb2SpeedBoostMissHead (ROM-pinned SE frames 606 -> 612 for spb2-kc-player-off, challengeNum 2) broke. See tools/battle-lab/README.md "Lab stage: challengeNum".
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState } from "../src/engine/core.ts";
import { labBackedStage } from "../tools/compare/appTrace.ts";

const initial = (scene: "on" | "off") => createInitialState({ appRoute: "generated-orchestrator", battleScene: scene });
const lab = (name: string) => JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8")) as { challengeNum?: number; trainerId?: number };
const config = (state: ReturnType<typeof labBackedStage>) => state.factoryRoundBattleOrchestrator!.config as { stagedAiScriptChallengeNum?: number };
const opponentId = (state: ReturnType<typeof labBackedStage>) => state.factoryRoundBattleOrchestrator!.round.rules.currentOpponent.id;

describe("lab stage challengeNum", () => {
  for (const [name, scene] of [["etk2-ctl-on", "on"], ["ais5-ai-only-off", "off"], ["spb2-kc-player-off", "off"]] as const) {
    it(`${name}: challengeNum ${lab(name).challengeNum} and the ROM trainer are staged only with romTrainer`, () => {
      const plain = labBackedStage(`../../battle-lab/${name}.json`, initial(scene));
      const rom = labBackedStage(`../../battle-lab/${name}.json`, initial(scene), undefined, undefined, true);
      expect(config(plain).stagedAiScriptChallengeNum).toBeUndefined();
      expect(config(rom).stagedAiScriptChallengeNum).toBe(lab(name).challengeNum);
      expect(opponentId(rom)).toBe(`factory-trainer-${lab(name).trainerId}`);
      expect(opponentId(plain)).not.toBe(opponentId(rom));
    });
  }
});
