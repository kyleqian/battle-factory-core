// rst2: the next action after a hit absorbed by a Substitute (ROM labs rst2-subhit-rest-player-{on,off}, T2V s3878 d2): STRINGID_SUBSTITUTEDAMAGED is a button-gated print whose release tail anchors
// the action transition's draw-nothing pause (actionTransitionPauseFrames); without it the Rest print followed the press by 2 rows, the ROM by 20. No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", flag: boolean) => ReturnType<typeof createInitialState>;
};

type Command = { type: string; lines?: string[]; timing: { minimumFrames: number; holdFrames?: number } };
function commandsAfterSubstituteDamaged(lab: string, scene: "on" | "off", _seed: number): string[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    const commands = (resolution?.segments[0]?.commands ?? []) as Command[];
    const damaged = commands.map((c) => (c.lines ?? []).join(" ").includes("took damage")).lastIndexOf(true);
    if (damaged >= 0 && commands.length > damaged + 3) {
      return commands.slice(damaged + 1).map((c) => `${c.type}:${c.timing.minimumFrames}${c.timing.holdFrames ? `+${c.timing.holdFrames}` : ""}`);
    }
  }
  throw new Error("no Substitute-damaged message");
}

describe("rst2: Substitute-damaged hit -> the next action's Rest (ROM labs, engine seed 1)", () => {
  for (const scene of ["on", "off"] as const) {
    it(`rst2-subhit-rest-player-${scene}: after the gated print, the 18-row action-transition pause, the MoveEnd receipts and the Rest print`, () => {
      expect(commandsAfterSubstituteDamaged(`rst2-subhit-rest-player-${scene}`, scene, 1).slice(0, 4)).toEqual([
        "move-animation:18", "sprite-visibility:1", "sprite-visibility:1", "message:0",
      ]);
    });
  }
});
