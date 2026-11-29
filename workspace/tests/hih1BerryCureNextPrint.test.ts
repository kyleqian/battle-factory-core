// hih1 (ISSUES #219, t2k12 Next 3; lab tools/battle-lab/hih1-cheri-{on,off}.json, T2 ON s8612 d1): a berry cure's status icon (BerryCureChosenStatusRet / BerryCureParRet `updatestatusicon; return`) returns through MoveEnd into the next
// action's used print with no MoveEnd receipt, so the icon holds the trn176 rows itself: 1 + 1 + ACTION_TRANSITION_ROWS + u (u = 2 for the used print) = 10; the ROM's icon row 666 -> Rain Dance print exec 675 (cmd 676).
// ROM lab hih1-cheri-on: Rain Dance SE 127 +0 (was -9, mass 28 -> 10).
// cbr1: the Thunder Wave cure berry (E = 10, 2 rows early) leaves the next action's used print 2 rows later, so the icon holds 12 (hih1-cheri-on exact: SEs mass 0, prints exact).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed?: number, scene?: "on" | "off", generic?: boolean) => ReturnType<typeof createInitialState>;
};

function statusIconsBeforeUsedPrint(file: string, scene: "on" | "off"): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${file}`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(file, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const out = new Set<number>();
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const commands = resolution?.segments[resolution.segmentIndex]?.commands ?? [];
    commands.forEach((command, index) => {
      const next = commands[index + 1];
      if (command.type !== "status-icon" || next === undefined || next.type !== "message") return;
      if (index > 0 && commands[index - 1]!.type === "message") out.add((command.timing as { minimumFrames: number }).minimumFrames);
    });
  }
  return [...out].sort((a, b) => a - b);
}

describe("berry-cure icon before the next action's used print (hih1)", () => {
  it("Scene ON: the icon after Cheri's cure holds 12 rows before Rain Dance's used print", () => {
    expect(statusIconsBeforeUsedPrint("hih1-cheri-on.json", "on")).toContain(12);
  });
  it("Scene OFF keeps the 1-row icon (no ROM measurement)", () => {
    expect(statusIconsBeforeUsedPrint("hih1-cheri-off.json", "off")).not.toContain(10);
  });
});
