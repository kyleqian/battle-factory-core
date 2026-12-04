// rcp4 (docs/aud251-s11-scoreboard-refresh.md, section "rcp4"): Scene OFF, two held-item heals in one end turn and the poison tick after them (ROM labs rcp4-2lefttox-off / rcp4-2leftrev-off).
// The tick print after an item heal's hp bar leads 9 rows (as in Scene ON); the second battler's item animation holds 7 rows shorter after the first heal's bar (after a tick: 6 shorter). No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, seed: number, scene: "on" | "off", flag: boolean) => ReturnType<typeof createInitialState>;
};

type Command = { type: string; lines?: string[]; leadFrames?: number; timing?: { minimumFrames?: number } };
function endTurnCommands(lab: string): { tickLeads: Array<number | null>; itemHolds: number[] } {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), 1, "off", true);
  const seen: Command[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    for (const segment of resolution?.segments ?? []) for (const c of segment.commands as unknown as Command[]) if (!seen.includes(c)) seen.push(c);
  }
  const tickLeads = seen.filter((c) => c.type === "message" && (c.lines ?? []).join(" ").includes("hurt by poison")).map((c) => c.leadFrames ?? null);
  const itemHolds = seen.filter((c) => c.type === "move-animation" && (c.timing?.minimumFrames ?? 0) >= 40).map((c) => c.timing!.minimumFrames!);
  return { tickLeads, itemHolds };
}

describe("rcp4: Scene OFF end-turn item heals and the poison tick", () => {
  it("rcp4-2lefttox-off", () => {
    expect(endTurnCommands("rcp4-2lefttox-off")).toEqual({ tickLeads: [9, 9], itemHolds: [43, 43, 51, 44, 48, 43, 51, 44, 43, 51, 44] });
  }, 120000);
  it("rcp4-2leftrev-off", () => {
    expect(endTurnCommands("rcp4-2leftrev-off")).toEqual({ tickLeads: [null, 9, 9], itemHolds: [43, 48, 45, 43, 45, 45, 43, 45, 45] });
  }, 120000);
});
