// ofh1 (docs/aud251-s11-scoreboard-refresh.md "ofh1"): an Encore press (FIGHT confirms the encored move, no move menu) walks the ordinary confirm stages, and the ROM
// prints its used move on the same `printstring` row as a plain turn's, commit + 6 + u, so the turn takes hcr1's u - 2 hold and the plain turn's sound leads. Before,
// a forced handoff skipped both, and every Encore turn whose used print is a later script row printed u - 2 rows early (T2O s9106 d7 / d9 Spark / Mud-Slap, u = 6:
// -4 print, -3 hit SE in Scene OFF, -4 / -2 in Scene ON). ROM first-glyph rows from labCompare (labs ofh1-encore-*, tools/integration/ofh1/mklab.py). No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer?: boolean) => ReturnType<typeof createInitialState>;
};

function usedMovePrints(lab: string, scene: "on" | "off", seed: number): number[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const seen = new Set<unknown>();
  let frame = 0;
  const starts: number[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    frame += 1;
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    if (resolution === undefined || resolution === null || resolution.lifecycle.phase !== "presenting") continue;
    const segment = resolution.segments[resolution.segmentIndex];
    const command = segment?.commands[resolution.commandIndex] as { type: string; eventSequence: number } | undefined;
    if (segment === undefined || command?.type !== "message" || seen.has(command)) continue;
    seen.add(command);
    const event = segment.events.find((candidate) => candidate.sequence === command.eventSequence);
    if (event?.payload.kind === "message" && event.payload.messageId === "STRINGID_USEDMOVE" && event.payload.actionSnapshot?.attacker === 0) starts.push(frame);
  }
  return starts;
}

/** Rows from the turn-1 used print (a plain menu turn) to each later one (Encore presses); the ROM rows are first glyphs, the engine's command starts sit a fixed distance before them. */
function gaps(lab: string, scene: "on" | "off", seed: number): number[] {
  const prints = usedMovePrints(lab, scene, seed);
  return prints.slice(1).map((frame, at) => frame - prints[at]!);
}

describe("ofh1: an Encore press prints its used move on the plain turn's row (u - 2 hold)", () => {
  it("Scene OFF Harden (u = 4; lab ofh1-encore-harden-off): ROM glyphs 38 / 532 / 1012 -> 494, 480 (was 492, 480)", () => {
    expect(gaps("ofh1-encore-harden-off", "off", 0)).toEqual([494, 480]);
  });
  it("Scene ON Harden (lab ofh1-encore-harden-on): ROM 38 / 772 -> 734 (was 732)", () => {
    expect(gaps("ofh1-encore-harden-on", "on", 0)).toEqual([734]);
  });
  it("Scene OFF Icy Wind (u = 6, the T2O s9106 hit shape; lab ofh1-encore-icywind-off, engine seed 39 = the ROM's damage): ROM 40 / 534 -> 494 (was 490 on its first gap)", () => {
    expect(gaps("ofh1-encore-icywind-off", "off", 39)).toEqual([494]);
  });
  it("Scene ON Icy Wind (lab ofh1-encore-icywind-on): ROM 40 / 1014 -> 974 (was 970)", () => {
    expect(gaps("ofh1-encore-icywind-on", "on", 0)).toEqual([974]);
  });
});
