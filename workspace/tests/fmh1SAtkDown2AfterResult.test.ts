// fmh1: Scene ON, Overheat's BattleScript_SAtkDown2 after the hit's "It's super effective!" print starts its stats-change window 2 rows later (the SE 245 gate) and holds the following stat print 2 rows more
// (ROM labs fmh1-pl-{noheal,lefko}-on at ENGINE_RNG_SEED 3 from --match-damage: SE +2 rows, stat print +4). Without it the labs are 2 / 4 rows early. No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, frame: number, scene: "on" | "off") => ReturnType<typeof createInitialState>;
};

type StatsChangeTiming = { seGateFrames?: number; holdFrames?: number; minimumFrames: number };

/** The timing of every stats-change command built at a BattleScript_SAtkDown2 event, read once the replay has built the segments. */
function satkDown2Timings(lab: string, seed: number): StatsChangeTiming[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on");
  const seen = new Set<BattleResolutionPresentationState["segments"][number]>();
  const timings: StatsChangeTiming[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    const segment = resolution?.segments[resolution.segmentIndex];
    if (segment === undefined || seen.has(segment)) continue;
    seen.add(segment);
    for (const command of segment.commands as unknown as ReadonlyArray<{ type: string; eventSequence: number; timing: StatsChangeTiming }>) {
      if (command.type !== "stats-change") continue;
      if (segment.events.some((event) => event.sequence === command.eventSequence && event.provenance?.sourceLabel === "BattleScript_SAtkDown2")) timings.push(command.timing);
    }
  }
  return timings;
}

describe("fmh1: SAtkDown2 after a super-effective print (Scene ON, ROM labs)", () => {
  it.each([["fmh1-pl-noheal-on", 3], ["fmh1-pl-lefko-on", 3]])("%s", (lab, seed) => {
    const timings = satkDown2Timings(lab, seed);
    expect(timings.length).toBeGreaterThan(0);
    for (const timing of timings) {
      expect(timing.seGateFrames).toBe(2);
      expect(timing.holdFrames).toBe(4);
    }
  });
});
