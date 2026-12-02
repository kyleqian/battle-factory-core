// dgs1: Scene ON `usedMoveBodySoundLeadOf` gives a charge turn's body (the foe's Dig after the player's first action) no tick lead from the first action's used-print wait u: the body clock is
// its own opener's (`chargeTurnSoundLead`). ROM labs dgs1-{harden,leer}-dig-on: SE 175 ENG -2 with the u 4 / u 6 lead of 2, exact without it; dgs1-sandstorm-dig-on (u 2) was exact already. No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { usedMoveBodySoundLeadOf, type BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, frame: number, scene: "on" | "off") => ReturnType<typeof createInitialState>;
};

function digChargeLeads(lab: string): readonly { u: number | undefined; lead: number }[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), 0, "on");
  const seen = new Set<unknown>();
  const out: { u: number | undefined; lead: number }[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    if (resolution === undefined || resolution === null) continue;
    const command = resolution.segments[resolution.segmentIndex]?.commands[resolution.commandIndex] as { type: string; animation?: { moveId: number } } | undefined;
    if (command?.type !== "move-animation" || command.animation?.moveId !== 91 || seen.has(command)) continue;
    seen.add(command);
    out.push({ u: resolution.usedMovePrintU, lead: usedMoveBodySoundLeadOf(resolution) });
  }
  return out;
}

function digChargeRows(lab: string): { pause: number; soundLead: number | undefined } {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), 0, "on");
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    const commands = (resolution?.segments[0]?.commands ?? []) as Array<{ type: string; animation?: { moveId: number }; actionTransition?: boolean; timing: { minimumFrames: number; soundAgeLeadFrames?: number } }>;
    const dig = commands.findIndex((c) => c.type === "move-animation" && c.animation?.moveId === 91);
    if (dig < 0) continue;
    const pause = commands.slice(0, dig).reverse().find((c) => c.actionTransition === true);
    return { pause: pause?.timing.minimumFrames ?? 0, soundLead: commands[dig]!.timing.soundAgeLeadFrames };
  }
  throw new Error("no Dig body");
}

describe("dgs1: the Dig charge body keeps no used-print tick lead (Scene ON, ROM labs)", () => {
  it.each([["dgs1-harden-dig-on", 4], ["dgs1-leer-dig-on", 6], ["dgs1-sandstorm-dig-on", 2]])("%s: first action's u %i, the charge body's tick lead is 0", (lab, u) => {
    expect(digChargeLeads(lab)[0]).toEqual({ u, lead: 0 });
  });

  it("dgs1-wish-dig-on: the next action's charge box follows Wish's print-less animation after an 11-row pause with the opener's 16 - E sound lead (ROM SE 175 exact; was no pause and no lead, -5)", () => {
    expect(digChargeRows("dgs1-wish-dig-on")).toEqual({ pause: 11, soundLead: 6 });
  });
});
