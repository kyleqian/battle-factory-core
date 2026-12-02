// lkr1 (docs/aud251-s11-scoreboard-refresh.md "lkr1"): the player's locked Rollout / Ice Ball turn right after the foe's faint-replacement send-in. The handoff after the send-in's menu-fitted
// turn-end hold is 3 rows shorter in Scene ON (ROM used print 902 / 782, engine 905 before) and 8 rows longer in Scene OFF (ROM 673 / 782, engine 665). No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer?: boolean) => ReturnType<typeof createInitialState>;
};

function secondUsedPrintStart(lab: string, seed: number, scene: "on" | "off"): number {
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
  return starts[1]!;
}

describe("lkr1: the locked turn after the foe's faint replacement", () => {
  it("Scene ON (lab lkr1-rollout-a, ROM used print 902): starts 3 rows earlier than the menu-fitted handoff", () => {
    expect(secondUsedPrintStart("lkr1-rollout-a-on", 116, "on")).toBe(902);
  });
  it("Scene OFF (lab lkr1-rollout-a, ROM used print 673): starts 8 rows later", () => {
    expect(secondUsedPrintStart("lkr1-rollout-a-off", 116, "off")).toBe(673);
  });
});
