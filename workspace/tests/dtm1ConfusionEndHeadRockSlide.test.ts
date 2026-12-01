// dtm1: Scene ON `usedMoveBodySoundLeadOf` keeps Rock Slide's plain 7 - L body clock (lead 2) when the turn's first action opens with BattleScript_MoveUsedIsConfusedNoMore
// (no used-print sound lead: `usedMovePrintU` unset). ROM lab dtm1-rockslide-confendfirst-s3-on: the 21 body SE 131 rows were ENG +2 without it (T2S s9289 d13). No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { usedMoveBodySoundLeadOf, type BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, frame: number, scene: "on" | "off") => ReturnType<typeof createInitialState>;
};

function rockSlideLeads(lab: string, seed: number): readonly { head: string; bodyLead: number; lead: number }[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on");
  const seen = new Set<unknown>();
  const out: { head: string; bodyLead: number; lead: number }[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    if (resolution === undefined || resolution === null) continue;
    const segment = resolution.segments[resolution.segmentIndex];
    const command = segment?.commands[resolution.commandIndex] as { type: string; animation?: { moveId: number }; timing: { bodyLeadFrames?: number } } | undefined;
    if (segment === undefined || command?.type !== "move-animation" || command.animation?.moveId !== 157 || seen.has(command)) continue;
    seen.add(command);
    const first = segment.events.find((event) => event.payload.kind !== "set-battler-pp-data");
    out.push({ head: first?.provenance?.sourceLabel ?? "", bodyLead: command.timing.bodyLeadFrames ?? 0, lead: usedMoveBodySoundLeadOf(resolution) });
  }
  return out;
}

describe("dtm1: Rock Slide after a first-action confusion-end head keeps the 7 - L body clock (Scene ON, ROM lab)", () => {
  it("dtm1-rockslide-confendfirst-s3: the head's Rock Slide body has lead 2, plain turns' lead is unchanged", () => {
    const leads = rockSlideLeads("dtm1-rockslide-confendfirst-s3-on", 0);
    const afterHead = leads.filter((l) => l.head === "BattleScript_MoveUsedIsConfusedNoMore");
    expect(afterHead.map((l) => [l.bodyLead, l.lead])).toEqual([[5, 2]]);
    for (const l of leads.filter((x) => x.head !== "BattleScript_MoveUsedIsConfusedNoMore")) expect(l.lead).toBe(2);
  });
});
