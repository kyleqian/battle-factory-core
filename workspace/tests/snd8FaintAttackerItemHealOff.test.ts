// snd8 (ROM labs snd8-pl-q0-s1 / snd8-wl-q0-s1, Scene OFF): the player's Leftovers after the foe's poison / burn tick faint (foe first in the turn order) prints 44 rows after the
// faint print's SE; the 15-row restart lead made it 51 (every row behind it, the replacement tray included, +7). The same chain in Scene ON stays on its own lead.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import {
  HELD_ITEM_EFFECT_AFTER_FAINT_ATTACKER_PRINT_OFF_LEAD_FRAMES,
  HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES,
} from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed?: number, scene?: "on" | "off", generic?: boolean) => ReturnType<typeof createInitialState>;
};

/** The held-item hold (the command after the "fainted!" message's) of the tick faint's segment. */
function itemHoldAfterFaintPrint(file: string, scene: "on" | "off"): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${file}`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(file, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const holds: number[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const commands = resolution?.segments[resolution.segmentIndex]?.commands ?? [];
    commands.forEach((command, index) => {
      if (index < 3 || commands[index - 1]!.type !== "message" || commands[index - 2]!.type !== "status" || commands[index - 3]!.type !== "faint") return;
      if (command.type !== "move-animation" && command.type !== "general-animation") return;
      const frames = (command.timing as { minimumFrames: number }).minimumFrames;
      if (!holds.includes(frames)) holds.push(frames);
    });
  }
  return holds;
}

describe("held-item heal after a tick faint's print (snd8)", () => {
  it("the lead is 7 rows shorter than the restart lead", () => {
    expect(HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES - HELD_ITEM_EFFECT_AFTER_FAINT_ATTACKER_PRINT_OFF_LEAD_FRAMES).toBe(7);
  });

  it.each(["snd8-pl-q0-s1.json", "snd8-wl-q0-s1.json"])("Scene OFF %s: the Pausex20 hold behind the faint print is 44 rows (ROM heal print +44 after the SE), not 51", (file) => {
    expect(itemHoldAfterFaintPrint(file, "off")).toEqual([44]);
  });

  it("Scene ON keeps its hold (the rule is Scene OFF only)", () => {
    const holds = itemHoldAfterFaintPrint("snd8-pl-q0-s1.json", "on");
    expect(holds.length).toBeGreaterThan(0);
    expect(holds).not.toContain(44);
  });
});
