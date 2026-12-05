// ibl1 (docs/aud251-s11-scoreboard-refresh.md "ibl1"): the player's locked Ice Ball turns after the turn-end rain tick (BattleScript_RainContinuesOrEnds). ROM rows of labs ibl1-ib-{a,c}-rain-{on,off}
// (Rattata Ice Ball into a Rain Dance foe): the used print of each locked turn repeats every 557 rows (locker first, Scene ON) / 558 (foe first, Rain Dance's print first) / 424 / 425 (Scene OFF);
// the engine's fixed handoff made every gap 5 / 4 / 2 / 1 longer (sun tick: 10 / 9 ON, 2 / 1 OFF). Three locked turns each. No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { lockedHandoffAfterTurnEndScriptDelta } from "../src/engine/battleResolutionPresentation.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer?: boolean) => ReturnType<typeof createInitialState>;
};

function printStarts(lab: string, seed: number, scene: "on" | "off", label: string): number[] {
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
    if (event?.provenance?.sourceLabel === label && event.payload.kind === "message" && event.payload.messageId === "STRINGID_USEDMOVE") starts.push(frame);
  }
  return starts;
}

function gaps(starts: number[]): number[] {
  return starts.slice(1).map((start, index) => start - starts[index]!);
}

describe("ibl1: the locked turns after the turn-end rain tick", () => {
  it("Scene ON locker first (ibl1-ib-a-rain-on, ROM Ice Ball prints 30 / 749 / 1306 / 1863): the locked turns repeat every 557 rows", () => {
    expect(gaps(printStarts("ibl1-ib-a-rain-on", 0, "on", "BattleScript_EffectRollout")).slice(1)).toEqual([557, 557]);
  });
  it("Scene ON foe first (ibl1-ib-c-rain-on, ROM Rain Dance prints 30 / 750 / 1308 / 1866): the locked turns repeat every 558 rows", () => {
    expect(gaps(printStarts("ibl1-ib-c-rain-on", 0, "on", "BattleScript_EffectRainDance")).slice(1)).toEqual([558, 558]);
  });
  it("Scene OFF locker first (ibl1-ib-a-rain-off, ROM Ice Ball prints 30 / 460 / 884 / 1308 / 1732): the locked turns repeat every 424 rows", () => {
    expect(gaps(printStarts("ibl1-ib-a-rain-off", 0, "off", "BattleScript_EffectRollout")).slice(1)).toEqual([424, 424, 424]);
  });
  it("Scene OFF foe first (ibl1-ib-c-rain-off, ROM Rain Dance prints 30 / 461 / 886 / 1311 / 1736): the locked turns repeat every 425 rows", () => {
    expect(gaps(printStarts("ibl1-ib-c-rain-off", 0, "off", "BattleScript_EffectRainDance")).slice(1)).toEqual([425, 425, 425]);
  });
  it("Scene ON sun tick, locker first (ibl1-ib-a-sun-on, ROM Ice Ball prints 30 / 760 / 1352 / 1944): the locked turns repeat every 592 rows", () => {
    expect(gaps(printStarts("ibl1-ib-a-sun-on", 0, "on", "BattleScript_EffectRollout")).slice(1)).toEqual([592, 592]);
  });
  it("Scene ON sun tick, foe first (ibl1-ib-c-sun-on, ROM Sunny Day prints 30 / 761 / 1354 / 1947): the locked turns repeat every 593 rows", () => {
    expect(gaps(printStarts("ibl1-ib-c-sun-on", 0, "on", "BattleScript_EffectSunnyDay")).slice(1)).toEqual([593, 593]);
  });
  it("Scene OFF sun tick (ibl1-ib-a-sun-off, ROM Ice Ball prints 30 / 464 / 887 / 1310 / 1733): the locked turns repeat every 423 rows", () => {
    expect(gaps(printStarts("ibl1-ib-a-sun-off", 0, "off", "BattleScript_EffectRollout")).slice(1)).toEqual([423, 423, 423]);
  });
  it("Scene OFF foe first after a Wish heal (ibl1-ib-c-wish-off, ROM Ice Ball prints 99 / 382 / 816 / 1098 / 1532): the gaps are 283 / 434 / 282 / 434", () => {
    expect(gaps(printStarts("ibl1-ib-c-wish-off", 0, "off", "BattleScript_EffectRollout")).slice(0, 2)).toEqual([283, 434]);
  });
  it("Scene OFF locker first after the foe's Wish cast (ibl1-ib-a-wish-off, ROM Ice Ball prints 30 / 234): the second locked turn's command starts 213 rows after the first's (ROM first glyphs 204 apart + the first turn's 9-row print delay; 176 before the fix)", () => {
    expect(gaps(printStarts("ibl1-ib-a-wish-off", 0, "off", "BattleScript_EffectRollout")).slice(0, 1)).toEqual([213]);
  });
  it("lockedHandoffAfterTurnEndScriptDelta: 0 without a rain tick; -5 ON / -2 OFF after it", () => {
    expect(lockedHandoffAfterTurnEndScriptDelta(undefined, 0)).toBe(0);
    expect(lockedHandoffAfterTurnEndScriptDelta({ events: [{ provenance: { sourceLabel: "BattleScript_DamagingWeatherContinues" } }] } as never, 0)).toBe(0);
    const tick = { events: [{ provenance: { sourceLabel: "BattleScript_RainContinuesOrEnds" }, payload: { kind: "message", messageId: "STRINGID_RAINCONTINUES" } }, { provenance: {}, payload: { kind: "animation" } }] } as never;
    const stopped = { events: [{ provenance: { sourceLabel: "BattleScript_RainContinuesOrEnds" }, payload: { kind: "message", messageId: "STRINGID_RAINSTOPPED" } }] } as never;
    expect(lockedHandoffAfterTurnEndScriptDelta(stopped, 0)).toBe(0);
    expect(lockedHandoffAfterTurnEndScriptDelta(tick, 0)).toBe(-5);
    expect(lockedHandoffAfterTurnEndScriptDelta(tick, 1 << 7)).toBe(-2);
    expect(lockedHandoffAfterTurnEndScriptDelta({ events: [{ provenance: { sourceLabel: "BattleScript_WishComesTrue" } }] } as never, 0)).toBe(-6);
    const cast = { events: [{ provenance: { sourceLabel: "BattleScript_EffectWish" } }, { provenance: { sourceLabel: "BattleScript_MoveEnd" } }] } as never;
    expect(lockedHandoffAfterTurnEndScriptDelta(cast, 0)).toBe(0);
    expect(lockedHandoffAfterTurnEndScriptDelta(cast, 1 << 7)).toBe(37);
    const sun = { events: [{ provenance: { sourceLabel: "BattleScript_SunlightContinues" } }] } as never;
    expect(lockedHandoffAfterTurnEndScriptDelta(sun, 0)).toBe(-10);
    expect(lockedHandoffAfterTurnEndScriptDelta(sun, 1 << 7)).toBe(-2);
  });
});
