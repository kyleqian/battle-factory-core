// rcp7a (docs/aud251-s11-scoreboard-refresh.md "rcp7"): BattleScript_WishComesTrue directly after a failed Wish cast ("But it failed!", MoveEnd, no hit between)
// starts its heal 4 rows (Scene ON) / 14 rows (Scene OFF) later than the engine had it. ROM first glyphs (labs ibl1-ib-a-wish-{on,off}, locker first):
// ON "But it failed!" 744 -> "Wish came true" 1027 (283; the lab's first locked turn is one row early, so the engine reads 284), OFF 414 -> 538 (124). No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer?: boolean) => ReturnType<typeof createInitialState>;
};

function messageStarts(lab: string, scene: "on" | "off"): Array<{ frame: number; label: string; id: string }> {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), 0, scene, true);
  const seen = new Set<unknown>();
  let frame = 0;
  const starts: Array<{ frame: number; label: string; id: string }> = [];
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
    if (event?.payload.kind === "message") starts.push({ frame, label: event.provenance?.sourceLabel ?? "", id: event.payload.messageId });
  }
  return starts;
}

function failedToHeal(lab: string, scene: "on" | "off"): number[] {
  const starts = messageStarts(lab, scene);
  const gapsOut: number[] = [];
  starts.forEach((start, at) => {
    if (start.label !== "BattleScript_ButItFailed") return;
    const heal = starts.slice(at + 1).find((next) => next.id === "STRINGID_PKMNWISHCAMETRUE");
    if (heal !== undefined) gapsOut.push(heal.frame - start.frame);
  });
  return gapsOut;
}

describe("rcp7a: the Wish heal after a failed Wish cast", () => {
  it("Scene ON locker first (ibl1-ib-a-wish-on): the heal print is 284 rows after the failed print (was 280)", () => {
    expect(failedToHeal("ibl1-ib-a-wish-on", "on")).toEqual([284]);
  });
  it("Scene OFF locker first (ibl1-ib-a-wish-off): 124 rows, both cycles (was 110)", () => {
    expect(failedToHeal("ibl1-ib-a-wish-off", "off")).toEqual([124, 124]);
  });
  it("a hit between the failed print and the heal keeps its tail (ibl1-ib-c-wish-on ROM 578 -> 1045 = 467; -off 293 -> 539 = 246)", () => {
    expect(failedToHeal("ibl1-ib-c-wish-on", "on")[0]).toBe(467);
    expect(failedToHeal("ibl1-ib-c-wish-off", "off")[0]).toBe(246);
  });
});
