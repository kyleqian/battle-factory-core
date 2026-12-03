// ptk1 (docs/aud251-s11-scoreboard-refresh.md, section "ptk1"): in Scene OFF the end-turn poison / burn tick's print right after the previous tick's hp bar (BattleScript_DoTurnDmg) opens 10 rows later than the
// engine's command end, as in Scene ON (ROM labs syn1-{toxic,willowisp}-s1-off: Synchronize makes both battlers tick; print -> print 110 / 118, the engine's 100 / 108). No emulator.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import type { BattleResolutionPresentationState } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (name: string, state: ReturnType<typeof createInitialState>, seed: number, scene: "on" | "off", flag: boolean) => ReturnType<typeof createInitialState>;
};

type Command = { type: string; lines?: string[]; leadFrames?: number };
function tickLeads(lab: string, scene: "on" | "off", pattern: string): Array<number | null> {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), 1, scene, true);
  let seen: Command[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation as BattleResolutionPresentationState | null | undefined;
    for (const segment of resolution?.segments ?? []) for (const c of segment.commands as unknown as Command[]) if (c.type === "message" && (c.lines ?? []).join(" ").includes(pattern) && !seen.includes(c)) seen.push(c);
  }
  return seen.map((c) => c.leadFrames ?? null);
}

describe("ptk1: Scene OFF end-turn tick after a tick's hp bar", () => {
  it("syn1-toxic-s1-off: the second tick of each end turn leads 10 rows more than the first", () => {
    expect(tickLeads("syn1-toxic-s1-off", "off", "hurt by poison")).toEqual([null, 10, null, 10, null, 10, null, 10]);
  }, 120000);
  it("syn1-willowisp-s1-off: the burn tick likewise", () => {
    expect(tickLeads("syn1-willowisp-s1-off", "off", "hurt by its burn")).toEqual([null, 10, null, 10, null, 10, null, 10]);
  }, 120000);
});
