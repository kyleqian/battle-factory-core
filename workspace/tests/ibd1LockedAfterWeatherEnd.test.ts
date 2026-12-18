// ibd1 (docs/aud251-s11-scoreboard-refresh.md "ibd1"): the player's locked Ice Ball turn right after the sandstorm-ends print (BattleScript_SandStormHailEnds). The ROM's gap between the fourth and fifth
// used print is 778 rows (Scene ON) / 596 (Scene OFF); the engine's fixed handoff made it 783 / 601 before. No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { lockedHandoffAfterWeatherEndDelta } from "../src/engine/battleResolutionPresentation.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer?: boolean) => ReturnType<typeof createInitialState>;
};

function usedPrintStarts(lab: string, seed: number, scene: "on" | "off"): number[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const seen = new Set<unknown>();
  let frame = 0;
  const starts: number[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    frame += 1;
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    if (resolution === undefined || resolution === null) continue;
    const segment = resolution.segments[resolution.segmentIndex];
    const command = segment?.commands[resolution.commandIndex] as { type: string; eventSequence: number } | undefined;
    if (segment === undefined || command?.type !== "message" || seen.has(command)) continue;
    seen.add(command);
    const event = segment.events.find((candidate) => candidate.sequence === command.eventSequence);
    if (event?.provenance?.sourceLabel === "BattleScript_EffectRollout" && event.payload.kind === "message" && event.payload.messageId === "STRINGID_USEDMOVE") starts.push(frame);
  }
  return starts;
}

describe("ibd1: the locked turn after the weather-end print", () => {
  it("Scene ON (lab ibd1-wend-iceball, ROM used prints 3880 -> 4658): the gap is 778 rows", () => {
    const starts = usedPrintStarts("ibd1-wend-iceball-on", 124482551, "on");
    expect(starts[4]! - starts[3]!).toBe(778);
  });
  it("Scene OFF (lab ibd1-wend-iceball, ROM used prints 3244 -> 3840): the gap is 596 rows", () => {
    const starts = usedPrintStarts("ibd1-wend-iceball-off", 124482551, "off");
    expect(starts[4]! - starts[3]!).toBe(596);
  });
  it("lockedHandoffAfterWeatherEndDelta is 0 without a previous segment or a weather-end last print", () => {
    expect(lockedHandoffAfterWeatherEndDelta(undefined)).toBe(0);
    expect(lockedHandoffAfterWeatherEndDelta({ events: [{ provenance: { sourceLabel: "BattleScript_DamagingWeatherContinues" } }] } as never)).toBe(0);
    expect(lockedHandoffAfterWeatherEndDelta({ events: [{ provenance: { sourceLabel: "BattleScript_SandStormHailEnds" } }, { provenance: {} }] } as never)).toBe(-5);
  });
});
