// slp3 (ISSUES #219, t2g1 lead 2; labs tools/battle-lab/slp3-ywx-{on,off}.json and slp3-ywy-{on,off}.json): ENDTURN_YAWN after the end-turn sandstorm tick.
// ROM (labCompare, lab seed): the tick's hit SE 13 plays 73 rows; the status controller polls IsBattleSEPlaying (battle_controller_player.c PlayerHandleStatusAnimation) from the row after
// the script's statusanimation row and launches the SLP animation when the SE ends, so SE 197 = SE 13 + 76 in both labs.
//   ywx (the yawned foe's tick is the loop's last): bar end -> statusanimation row 11 rows after the hp bar (hit 35 + bar 14 + tail 11 = ROM 2185 -> 2246), SE 197 ROM 2261, print ROM 2357.
//   ywy (a sand-immune Golem after the foe's tick: one undamaged iteration, +6): tail 17 (ROM 2020 -> 2087), SE 197 ROM 2096, print ROM 2192.
// Scene OFF has no animation: the print lead is 11 (+6 for the undamaged iteration: ROM ywy-off print 1764, ywx-off exact).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import {
  WEATHER_TICK_YAWN_TAIL_FRAMES,
  YAWN_SLEEP_OFF_PRINT_LEAD_FRAMES,
  YAWN_SLEEP_PRINT_EXTRA_ROWS,
} from "../src/engine/battleResolutionPresentation.ts";
import { SEG127_EFFECTIVENESS_SE_ROWS } from "../src/engine/seg127StatusSeGate.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed?: number, scene?: "on" | "off", generic?: boolean) => ReturnType<typeof createInitialState>;
};

type Cmd = { type: string; animation?: string; battler?: number; timing: { minimumFrames: number; tailFrames?: number; seGateFrames?: number } };

function yawnCommands(lab: string, scene: "on" | "off"): Cmd[] {
  const file = `${lab}-${scene === "on" ? "on" : "off"}.json`;
  const data = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${file}`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(file, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  let found: Cmd[] = [];
  for (const advance of traceAdvances(data.trace.segments)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const commands = (resolution?.segments[resolution.segmentIndex]?.commands ?? []) as Cmd[];
    if (commands.some((command) => command.type === "status-animation" && command.animation === "SLP") || (scene === "off" && commands.some((c) => c.type === "message" && JSON.stringify(c).includes("fell asleep")))) found = commands;
  }
  return found;
}

describe("Yawn sleep after the end-turn sandstorm tick (slp3)", () => {
  for (const [lab, undamagedAfter, rom] of [["slp3-ywx", 0, { se: 2261, print: 2357 }], ["slp3-ywy", 1, { se: 2096, print: 2192 }]] as const) {
    it(`${lab} Scene ON: tail ${WEATHER_TICK_YAWN_TAIL_FRAMES} + 6 per undamaged iteration, then the SLP animation waits out SE 13's 73 rows (ROM SE 197 ${rom.se}, print ${rom.print})`, () => {
      const commands = yawnCommands(lab, "on");
      const sleep = commands.findIndex((command) => command.type === "status-animation" && command.animation === "SLP");
      expect(sleep).toBeGreaterThan(2);
      const hp = commands[sleep - 1]!;
      const hit = commands[sleep - 2]!;
      expect(hp.type).toBe("hp");
      expect(hit.type).toBe("hit-animation");
      expect(hp.timing.tailFrames).toBe(WEATHER_TICK_YAWN_TAIL_FRAMES + 6 * undamagedAfter);
      const bar = 14;
      const age = hit.timing.minimumFrames + bar + hp.timing.tailFrames! + 1;
      const gate = SEG127_EFFECTIVENESS_SE_ROWS[13]! - age;
      expect(gate).toBe(12 - 6 * undamagedAfter);
      expect(commands[sleep]!.timing.seGateFrames).toBe(gate);
      expect(commands[sleep]!.timing.minimumFrames).toBe(gate + 97 + YAWN_SLEEP_PRINT_EXTRA_ROWS);
    });
  }
  it("Scene OFF: the sleep print's lead is 11, +6 for the undamaged iteration after a first-in-loop tick (ROM ywy-off 1764 vs 1758)", () => {
    const lead = (lab: string) => {
      const commands = yawnCommands(lab, "off");
      const print = commands.findIndex((c) => c.type === "message" && JSON.stringify(c).includes("fell asleep"));
      expect(commands[print - 1]!.type).toBe("move-animation");
      return commands[print - 1]!.timing.minimumFrames;
    };
    expect(lead("slp3-ywx")).toBe(YAWN_SLEEP_OFF_PRINT_LEAD_FRAMES);
    expect(lead("slp3-ywy")).toBe(YAWN_SLEEP_OFF_PRINT_LEAD_FRAMES + 6);
  });
});
