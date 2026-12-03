// dvd1: a charge turn whose target is itself semi-invulnerable (Dig vs Dig) emits no MoveEnd receipt, so the next action's `PrintMoveMissed` used print takes a 30-row lead
// and no chb3 carry hold (ROM labs dvd1-dig2-on / dvd1-dig2slow-on: used -> miss gap 52, glyph 30 rows after the charge script resumes). Scene ON only (OFF has a separate constant -9 on the same print, not fitted). No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, frame: number, scene: "on" | "off") => ReturnType<typeof createInitialState>;
};

type Timed = { type: string; leadFrames?: number; timing?: { holdFrames?: number } };

function leadMessages(lab: string, scene: "on" | "off", minLead: number): readonly { lead: number; hold: number }[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), 0, scene);
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    const commands = (resolution?.segments[0]?.commands ?? []) as unknown as Timed[];
    const leads = commands.filter((c) => c.type === "message" && (c.leadFrames ?? 0) >= minLead);
    if (leads.length > 0) return leads.map((c) => ({ lead: c.leadFrames!, hold: c.timing?.holdFrames ?? 0 }));
  }
  throw new Error("no lead message");
}

describe("dvd1: the PrintMoveMissed used print after a charge turn whose target is semi-invulnerable (ROM labs)", () => {
  it.each(["dvd1-dig2-on", "dvd1-dig2slow-on"])("%s: Scene ON, a 30-row lead and the 36-row hold (was lead 0 and hold 44)", (lab) => {
    expect(leadMessages(lab, "on", 30)).toEqual([{ lead: 30, hold: 36 }]);
  });
});
