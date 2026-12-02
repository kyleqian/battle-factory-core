// hic2 (ROM probes t2k4 / labs hic2-{brn,psn,tox}-tick-leftovers-sb-on): the held-item chain after a poison / Toxic tick starts 25 - (hp bar rows) rows after the engine's hp command ends (floor 10); a burn tick stays the flat 10.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import {
  HELD_ITEM_EFFECT_AFTER_TURN_DMG_BAR_FLOOR_ROWS,
  HELD_ITEM_EFFECT_AFTER_TURN_DMG_LEAD_FRAMES,
  HELD_ITEM_EFFECT_COMMAND_FRAMES,
} from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed?: number, scene?: "on" | "off", generic?: boolean) => ReturnType<typeof createInitialState>;
};

function heldItemRows(file: string, seed?: number): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${file}`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(file, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on", true);
  const out: number[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const commands = resolution?.segments[resolution.segmentIndex]?.commands ?? [];
    commands.forEach((command, index) => {
      if (command.type !== "general-animation" || command.animation !== "HELD_ITEM_EFFECT" || index === 0 || commands[index - 1]!.type !== "hp") return;
      const frames = (command.timing as { minimumFrames: number }).minimumFrames;
      if (!out.includes(frames)) out.push(frames);
    });
  }
  return out;
}

describe("held-item chain after a poison / Toxic tick (hic2)", () => {
  it("Toxic ticks of 6 / 12 / 18 hp (7 / 13 / 19 bar rows): lead 18 / 12 / 10 (ROM lab, first SE 152 per tick)", () => {
    const rows = heldItemRows("hic2-tox-tick-leftovers-sb-on.json");
    expect(rows).toEqual([HELD_ITEM_EFFECT_COMMAND_FRAMES + 18, HELD_ITEM_EFFECT_COMMAND_FRAMES + 12, HELD_ITEM_EFFECT_COMMAND_FRAMES + 10]);
    expect(HELD_ITEM_EFFECT_AFTER_TURN_DMG_BAR_FLOOR_ROWS - 7).toBe(18);
  });

  it("poison ticks of 13 hp (14 bar rows): lead 11; a burn tick of the same size keeps the flat 10", () => {
    const poison = heldItemRows("hic2-psn-tick-leftovers-sb-on.json");
    expect(poison.length).toBeGreaterThan(0);
    for (const frames of poison) expect(frames).toBe(HELD_ITEM_EFFECT_COMMAND_FRAMES + 11);
    const burn = heldItemRows("hic2-brn-tick-leftovers-sb-on.json");
    expect(burn.length).toBeGreaterThan(0);
    for (const frames of burn) expect(frames).toBe(HELD_ITEM_EFFECT_COMMAND_FRAMES + HELD_ITEM_EFFECT_AFTER_TURN_DMG_LEAD_FRAMES);
  });
});
