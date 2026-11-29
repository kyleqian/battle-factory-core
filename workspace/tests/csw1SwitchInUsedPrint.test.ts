// csw1: the first move body after a switch-in. The ROM prints the used-move line u rows after the script entry (Earthquake u=2, Body Slam / Sludge Bomb u=6),
// so the switch-in's hold before that message grows by u-2 (labs csw1-aif-bs-off / csw1-aif-sb-off for the AI send-in, csw1-pvs-bs-off for the player's own switch).
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { OPPONENT_SEND_IN_NEXT_PRINT_FRAMES, SWITCH_IN_WAITSTATE_HOLD_FRAMES } from "../src/engine/battleResolutionPresentation.ts";
import { readFileSync } from "node:fs";

const appTracePath = "../tools/compare/appTrace.ts";
const { applyTraceStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  applyTraceStage: (trace: unknown, state: ReturnType<typeof createInitialState>) => ReturnType<typeof createInitialState>;
};

function switchInHold(labName: string, battler: number, scene: "on" | "off"): { hold: number; nextMessage: boolean } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${labName}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  const trace = {
    route: "generated-orchestrator", appRoute: "generated-orchestrator", battleScene: scene, oracleProfile: `battle-scene-${scene}`,
    segments: lab.trace.segments, captureFrames: [0],
    appStage: { id: "lab", frame: 0 }, oracleBattleLab: { scenario: `../../battle-lab/${labName}.json` },
  };
  let state = applyTraceStage(trace, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }));
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const segment = resolution?.segments[resolution.segmentIndex];
    const index = segment?.commands.findIndex((command) => command.type === "switch-in" && command.battler === battler) ?? -1;
    if (segment !== undefined && index >= 0) {
      const command = segment.commands[index] as { settleHoldFrames?: number };
      return { hold: command.settleHoldFrames ?? 0, nextMessage: segment.commands[index + 1]?.type === "message" };
    }
  }
  throw new Error(`${labName}: no switch-in for battler ${battler}`);
}

describe("switch-in hold before the used-move print (csw1)", () => {
  it("AI send-in: Body Slam / Sludge Bomb (u=6) hold 4 rows more than Earthquake (u=2)", () => {
    const base = SWITCH_IN_WAITSTATE_HOLD_FRAMES + OPPONENT_SEND_IN_NEXT_PRINT_FRAMES;
    expect(switchInHold("csw1-aif-off", 1, "off")).toEqual({ hold: base, nextMessage: true });
    expect(switchInHold("csw1-aif-bs-off", 1, "off")).toEqual({ hold: base + 4, nextMessage: true });
    expect(switchInHold("csw1-aif-sb-off", 1, "off")).toEqual({ hold: base + 4, nextMessage: true });
  });
  it("player voluntary switch: Body Slam (u=6) holds 4 rows more than Earthquake", () => {
    const earthquake = switchInHold("csw1-pvs-off", 0, "off");
    const bodySlam = switchInHold("csw1-pvs-bs-off", 0, "off");
    expect(bodySlam.hold - earthquake.hold).toBe(4);
  });
});
