// ovh1: a White Herb's restore print (BattleScript_WhiteHerbRet) that ends an action's MoveEnd walk is followed by the next action's used print 8 + u rows after the print's wait (ROM labs
// ovh1-overheat-herb-crosschop-{on,off}: restore glyph -> Cross Chop's used glyph 116 frames, the engine's was 104; T2U s8788 d0 SE 140 -9 / -8). No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, frame: number, scene: "on" | "off") => ReturnType<typeof createInitialState>;
};

type Command = { type: string; lines?: string[]; timing: { minimumFrames: number; holdFrames?: number } };
function restoreMessageHold(lab: string, scene: "on" | "off"): number {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), 0, scene);
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    const commands = (resolution?.segments[0]?.commands ?? []) as Command[];
    const restore = commands.find((c) => c.type === "message" && (c.lines ?? []).join(" ").includes("restored"));
    if (restore !== undefined) return restore.timing.holdFrames ?? 0;
  }
  throw new Error("no White Herb restore message");
}

describe("ovh1: White Herb restore print -> the next action's used print (ROM labs)", () => {
  it.each([["ovh1-overheat-herb-crosschop-on", "on"], ["ovh1-overheat-herb-crosschop-off", "off"]] as const)("%s: the restore print holds 64 + 8 + u (Cross Chop's attackstring execution 4) rows", (lab, scene) => {
    expect(restoreMessageHold(lab, scene)).toBe(64 + 8 + 4);
  });
});
