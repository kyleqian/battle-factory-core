// hds1 (c): the paralysis head after a confusion head starts PRE_MOVE_CONFUSION_TO_PARALYSIS_HEAD_PRINT_ROWS (5) rows later.
// ROM lab hds1-cfp-2-on (a confused Snorlax's Tackle behind a Static Pikachu): confusion head print 4785 (exact before and after), SE 176 4872..4942, paralysis head print 4974 (engine 4969 before); T2O 9077 d40.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function headPrintsAfterAnimation(name: string): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const starts: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    if (res?.lifecycle?.phase !== "presenting") { last = ""; continue; }
    const commands = res.segments[res.segmentIndex]?.commands ?? [];
    const key = `${res.segmentIndex}:${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (commands[res.commandIndex]?.type === "message" && commands[res.commandIndex - 1]?.type === "status-animation") starts.push(state.frame);
  }
  return starts;
}

describe("hds1 (c): the paralysis head after a confusion head", () => {
  it("hds1-cfp-2-on: the head print starts at 4974 (ROM)", { timeout: 180_000 }, () => {
    const starts = headPrintsAfterAnimation("hds1-cfp-2-on");
    expect(starts).toContain(4974);
  });
});
