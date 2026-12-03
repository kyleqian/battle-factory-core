// lkr2 (docs/aud251-s11-scoreboard-refresh.md "lkr2"): the player's locked Ice Ball turn right after BattleScript_WishButFullHp. Engine rows of the ROM labs lkr2-wish-iceball-{on,off}. No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { lockedHandoffAfterWishButFullHpDelta } from "../src/engine/battleResolutionPresentation.ts";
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

describe("lkr2: the locked turn after BattleScript_WishButFullHp", () => {
  it("Scene ON (lab lkr2-wish-iceball-on, ROM locked used print row 2143)", () => {
    expect(usedPrintStarts("lkr2-wish-iceball-on", 10, "on")[1]).toBe(2143);
  });
  it("Scene OFF (lab lkr2-wish-iceball-off, ROM locked used print row 2034)", () => {
    expect(usedPrintStarts("lkr2-wish-iceball-off", 8, "off")[1]).toBe(2034);
  });
  it("lockedHandoffAfterWishButFullHpDelta is 0 without a previous segment or a Wish last print", () => {
    expect(lockedHandoffAfterWishButFullHpDelta(undefined)).toBe(0);
    expect(lockedHandoffAfterWishButFullHpDelta({ events: [{ provenance: { sourceLabel: "BattleScript_SandStormHailEnds" } }] } as never)).toBe(0);
    expect(lockedHandoffAfterWishButFullHpDelta({ events: [{ provenance: { sourceLabel: "BattleScript_WishButFullHp" } }, { provenance: {} }] } as never)).toBe(4);
  });
});
