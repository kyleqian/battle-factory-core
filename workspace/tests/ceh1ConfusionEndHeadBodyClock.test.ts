// ceh1: Scene ON `usedMoveBodySoundLeadOf` keeps a plain body's 7 - L sound clock (L = bodyLeadFrames >= 4) when the turn's first action opens with BattleScript_MoveUsedIsConfusedNoMore
// (no used-print sound lead: `usedMovePrintU` unset), for every plain body, not only Rock Slide. ROM labs ceh1-{eq,cr,ib,bs}-confendfirst-s*-on: the body SEs were Earthquake -3 / Crunch, Ice Beam, Body Slam +2
// without it, exact with it. No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { usedMoveBodySoundLeadOf, type BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, frame: number, scene: "on" | "off") => ReturnType<typeof createInitialState>;
};

function bodyLeads(lab: string, moveId: number): readonly { head: string; bodyLead: number; lead: number }[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), 0, "on");
  const seen = new Set<unknown>();
  const out: { head: string; bodyLead: number; lead: number }[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    if (resolution === undefined || resolution === null) continue;
    const segment = resolution.segments[resolution.segmentIndex];
    const command = segment?.commands[resolution.commandIndex] as { type: string; animation?: { moveId: number }; timing: { bodyLeadFrames?: number } } | undefined;
    if (segment === undefined || command?.type !== "move-animation" || command.animation?.moveId !== moveId || seen.has(command)) continue;
    seen.add(command);
    const first = segment.events.find((event) => event.payload.kind !== "set-battler-pp-data");
    out.push({ head: first?.provenance?.sourceLabel ?? "", bodyLead: command.timing.bodyLeadFrames ?? 0, lead: usedMoveBodySoundLeadOf(resolution) });
  }
  return out;
}

describe("ceh1: a plain body after a first-action confusion-end head keeps the 7 - L body clock (Scene ON, ROM labs)", () => {
  const head = "BattleScript_MoveUsedIsConfusedNoMore";
  for (const [lab, moveId, name] of [
    ["ceh1-eq-confendfirst-s1-on", 89, "Earthquake"],
    ["ceh1-cr-confendfirst-s10-on", 242, "Crunch"],
    ["ceh1-ib-confendfirst-s10-on", 58, "Ice Beam"],
    ["ceh1-bs-confendfirst-s11-on", 34, "Body Slam"],
  ] as const) {
    it(`${lab}: ${name} (head turn lead = 7 - L like every other turn)`, () => {
      const leads = bodyLeads(lab, moveId);
      const afterHead = leads.filter((l) => l.head === head);
      expect(afterHead.length).toBeGreaterThan(0);
      for (const l of afterHead) {
        expect(l.bodyLead).toBeGreaterThanOrEqual(4);
        expect(l.lead).toBe(7 - l.bodyLead);
      }
    });
  }
});
