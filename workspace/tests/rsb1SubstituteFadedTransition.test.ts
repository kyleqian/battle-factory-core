// rsb1: the foe's Recover right after a Substitute broke (BattleScript_SubstituteFade's FADED print `return`s into the caller's critmessage `waitmessage`): the action transition's draw-nothing
// pause (actionTransitionPauseFrames) anchors on that wait, 15 rows before the MoveEnd receipts (ROM lab rsb1-foe-psy-s1-on, T2R s5211 d11: the ROM's Recover glyph was 17 rows later than the engine's). No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, seed: number, scene: "on" | "off", flag: boolean) => ReturnType<typeof createInitialState>;
};

type Command = { type: string; lines?: string[]; timing: { minimumFrames: number; holdFrames?: number } };
function commandsAfterFaded(lab: string, scene: "on" | "off", seed: number): string[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    const commands = (resolution?.segments[0]?.commands ?? []) as Command[];
    const faded = commands.map((c) => (c.lines ?? []).join(" ").includes("faded")).lastIndexOf(true);
    if (faded >= 0) {
      return commands.slice(faded + 1).map((c) => `${c.type}:${c.timing.minimumFrames}${c.timing.holdFrames ? `+${c.timing.holdFrames}` : ""}`);
    }
  }
  throw new Error("no Substitute faded message");
}

describe("rsb1: Substitute faded -> the next action's Recover (ROM lab, engine seed 15)", () => {
  it("rsb1-foe-psy-s1-on: after the FADED hold piece, the 15-row action-transition pause, the two MoveEnd receipts and the Recover print", () => {
    expect(commandsAfterFaded("rsb1-foe-psy-s1-on", "on", 124482551).slice(0, 4)).toEqual([
      "move-animation:15", "sprite-visibility:1", "sprite-visibility:1", "message:0",
    ]);
  });
});
