// pmc2: Scene ON, the poison tick print that follows a Sitrus Berry's end-of-move heal (`BattleScript_ItemHealHP_RemoveItem`, REMOVEITEM between the hp bar and the tick) opens 9 rows later than
// the engine's hp tail (ROM labs pmc2-psb-s{1,7,11}-on at ENGINE_RNG_SEED 23 / 5 / 5 from --match-damage: print 2251 vs 2242, SE 148 x6 at -9; the labs are exact with the lead). Without it the labs are 54 rows off. No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, frame: number, scene: "on" | "off") => ReturnType<typeof createInitialState>;
};

/** The `leadFrames` of every message command in the segments that heal with the berry (absent = unset), read once the replay has built them. */
function tickLeadsAfterBerry(lab: string, seed: number): Array<number | undefined> {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on");
  const berrySegments = new Set<BattleResolutionPresentationState["segments"][number]>();
  const leads: Array<number | undefined> = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    const segment = resolution?.segments[resolution.segmentIndex];
    if (segment !== undefined && segment.events.some((event) => event.provenance?.sourceLabel === "BattleScript_ItemHealHP_RemoveItem")) berrySegments.add(segment);
  }
  for (const segment of berrySegments) {
    for (const command of segment.commands as unknown as ReadonlyArray<{ type: string; leadFrames?: number }>) if (command.type === "message") leads.push(command.leadFrames);
  }
  console.log("LEADS", lab, berrySegments.size, JSON.stringify(leads));
  return leads;
}

describe("pmc2: poison tick after a Sitrus Berry heal (Scene ON, ROM labs)", () => {
  it.each([["pmc2-psb-s1-on", 23], ["pmc2-psb-s7-on", 5], ["pmc2-psb-s11-on", 5]])("%s: the tick print carries the 9-row lead", (lab, seed) => {
    expect(tickLeadsAfterBerry(lab, seed)).toContain(9);
  });
});
