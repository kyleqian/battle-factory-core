// rsb2: after a Substitute fade the hit tail runs `critmessage; waitmessage LONG; resultmessage` around the FADED print: the faded print's hold is 64 + 4 rows (SUBSTITUTE_FADED_TO_RESULT_MESSAGE_ROWS) before
// the "super effective" print (ROM labs rsb1-foe-psy-sw-s1-{on,off}, T2R s5211 d13 / d17 / d21: gate -> SE print 68 rows, the engine's 64). No emulator.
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
function fadedAndResult(lab: string, scene: "on" | "off", _seed: number): string[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    const commands = (resolution?.segments[0]?.commands ?? []) as Command[];
    const faded = commands.map((c) => (c.lines ?? []).join(" ").includes("faded")).lastIndexOf(true);
    if (faded >= 0) {
      return commands.slice(faded, faded + 2).map((c) => `${c.type}:${c.timing.minimumFrames}${c.timing.holdFrames ? `+${c.timing.holdFrames}` : ""} ${(c.lines ?? []).join(" ")}`);
    }
  }
  throw new Error("no Substitute faded message");
}

describe("rsb2: Substitute faded -> the effectiveness print (ROM lab, engine seed 15)", () => {
  for (const scene of ["on", "off"] as const) {
    it(`rsb1-foe-psy-sw-s1-${scene}: the FADED hold piece lasts 64 + 4 + 2 rows before the super-effective print`, () => {
      expect(fadedAndResult(`rsb1-foe-psy-sw-s1-${scene}`, scene, 15)).toEqual([
        "message:0+70 Foe CRADILY’s SUBSTITUTE faded!",
        "message:0+64 It’s super effective!",
      ]);
    });
  }
});
