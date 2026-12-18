// sbc1: a CRITICAL hit breaking a Substitute: the FADED print `return`s into `critmessage`, which prints "A critical hit!" at once, so the faded print has no 64-row wait of its own (hold 3 + 2 release rows
// before the crit print; ROM labs sbc1-razorleaf-s1-{on,off}, engine seed 15; T2R s5211 d15). A non-crit break (rsb1-foe-psy-s1) keeps its 64-row hold. No emulator.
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
function fadedAndNext(lab: string, scene: "on" | "off", _seed: number | undefined): string[] {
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

describe("sbc1: Substitute faded -> critical hit print (ROM lab, engine seed 15)", () => {
  for (const scene of ["on", "off"] as const) {
    it(`sbc1-razorleaf-s1-${scene}: the FADED hold piece lasts 3 + 2 rows, then the crit print holds 64`, () => {
      expect(fadedAndNext(`sbc1-razorleaf-s1-${scene}`, scene, 15)).toEqual([
        "message:0+5 Foe CRADILY’s SUBSTITUTE faded!",
        "message:0+64 A critical hit!",
      ]);
    });
    it(`sbc1-mirror-razorleaf-s5-${scene}: the player's Substitute broken by a crit (the foe's hit) has the same 3 + 2 hold`, () => {
      expect(fadedAndNext(`sbc1-mirror-razorleaf-s5-${scene}`, scene, undefined)).toEqual([
        "message:0+5 CRADILY’s SUBSTITUTE faded!",
        "message:0+64 A critical hit!",
      ]);
    });
    it(`rsb1-foe-psy-s1-${scene}: a non-crit break keeps the 64-row hold (+2 release rows)`, () => {
      expect(fadedAndNext(`rsb1-foe-psy-s1-${scene}`, scene, 15)).toEqual([
        "message:0+66 Foe CRADILY’s SUBSTITUTE faded!",
        "move-animation:15 ",
      ]);
    });
  }
});
