// rlc1 (docs/aud251-s11-scoreboard-refresh.md "rlc1"): a foe's locked Rollout continuation whose confusion ended in the same turn (T2P s7640 d27; the player's Confuse Ray finds the foe already confused,
// BattleScript_MoveUsedIsConfusedNoMore, then the locked EffectRollout) must not take lkc1's press lead: the head's hold already runs to the ROM's used print (ROM lab rlc1-rollout-sh-s9: head glyph 1260 ->
// used glyph 1364; the 76-row lead put the glyph and every later row 77 late). No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer?: boolean) => ReturnType<typeof createInitialState>;
};
const HEAD = "BattleScript_MoveUsedIsConfusedNoMore";

type Used = { head: boolean; leadFrames: number | undefined };
function rolloutUsedPrints(lab: string, seed: number, scene: "on" | "off"): Used[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const seen = new Set<unknown>();
  const out: Used[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    if (resolution === undefined || resolution === null) continue;
    const segment = resolution.segments[resolution.segmentIndex];
    const command = segment?.commands[resolution.commandIndex] as { type: string; eventSequence: number; leadFrames?: number } | undefined;
    if (segment === undefined || command?.type !== "message" || seen.has(command)) continue;
    seen.add(command);
    const index = segment.events.findIndex((event) => event.sequence === command.eventSequence);
    const event = segment.events[index];
    if (event?.provenance?.sourceLabel !== "BattleScript_EffectRollout" || event.payload.kind !== "message" || event.payload.messageId !== "STRINGID_USEDMOVE") continue;
    out.push({ head: segment.events[index - 1]?.provenance?.sourceLabel === HEAD, leadFrames: command.leadFrames });
  }
  return out;
}

describe("rlc1: the locked Rollout used print after the confusion-end head carries no press lead", () => {
  it("lab rlc1-rollout-sh-s9 (ENGINE seed 232) Scene ON: the used print after the head has no lead, the others keep theirs", () => {
    const prints = rolloutUsedPrints("rlc1-rollout-sh-s9-on", 417637978, "on");
    const afterHead = prints.filter((p) => p.head);
    expect(afterHead.length).toBeGreaterThan(0);
    for (const p of afterHead) expect(p.leadFrames).toBeUndefined();
  });
  it("Scene OFF never carries a lead", () => {
    const prints = rolloutUsedPrints("rlc1-rollout-sh-s9-off", 417637978, "off");
    expect(prints.filter((p) => p.head).length).toBeGreaterThan(0);
    for (const p of prints) expect(p.leadFrames).toBeUndefined();
  });
});
