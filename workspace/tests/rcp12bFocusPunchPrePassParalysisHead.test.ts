// rcp12b: the fully-paralysed head (BattleScript_MoveUsedIsParalyzed) as the first action after the Focus Punch pre-pass print takes the 5 + u lead of a used print (u = the head's own instructionExecution), not the fallback 7; ROM lab rcp12-prp-s2-on (ROM seed 2, engine seeds 653785646 / 16: the paralysed player's head print ROM 4382, SE 119 ROM 4485).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function paralysisAnimationStarts(name: string, _seed: number, from: number): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const starts: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command?.type === "status-animation" && command.animation === "PRZ" && state.frame > from) starts.push(state.frame);
    }
  }
  return starts;
}

describe("rcp12b: paralysis head after the Focus Punch pre-pass", () => {
  for (const seed of [6, 16]) {
    it(`rcp12-prp-s2-on (engine seed ${seed}): the head's status animation starts at 4482 (ROM SE 119 4485, +3 after it)`, { timeout: 180_000 }, () => {
      expect(paralysisAnimationStarts("rcp12-prp-s2-on", seed, 4000)).toContain(4482);
    });
  }
});
