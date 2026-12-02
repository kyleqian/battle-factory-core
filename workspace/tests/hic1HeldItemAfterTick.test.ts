// hic1 (t2k23 lead 1; ROM probes T2S s372 d5 / d13 / d17 / d21 / d22, T2V s5090 d7; lab tools/battle-lab/hic1-brn-tick-leftovers-on.json): the held-item chain after a burn / poison tick,
// a FaintAttacker print and a rain-stop print starts earlier than the 15-row hit-tail restart lead (the first SE 152 was +5 / +3 / +3 late).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import {
  HELD_ITEM_EFFECT_AFTER_FAINT_ATTACKER_PRINT_LEAD_FRAMES,
  HELD_ITEM_EFFECT_AFTER_RAIN_STOP_PRINT_LEAD_FRAMES,
  HELD_ITEM_EFFECT_AFTER_TURN_DMG_LEAD_FRAMES,
  HELD_ITEM_EFFECT_COMMAND_FRAMES,
  HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES,
} from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed?: number, scene?: "on" | "off", generic?: boolean) => ReturnType<typeof createInitialState>;
};

function heldItemRows(file: string): Array<{ minimumFrames: number; previous: string }> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${file}`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(file, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const out: Array<{ minimumFrames: number; previous: string }> = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const commands = resolution?.segments[resolution.segmentIndex]?.commands ?? [];
    commands.forEach((command, index) => {
      if (command.type !== "general-animation" || command.animation !== "HELD_ITEM_EFFECT" || index === 0) return;
      const row = { minimumFrames: (command.timing as { minimumFrames: number }).minimumFrames, previous: commands[index - 1]!.type };
      if (!out.some((seen) => seen.minimumFrames === row.minimumFrames && seen.previous === row.previous)) out.push(row);
    });
  }
  return out;
}

describe("held-item chain after end-turn tails (hic1)", () => {
  it("Scene ON: the Leftovers command after a burn tick's hp bar is the 10-row lead, 5 rows earlier than the restart lead (s372 d13 / d17 / d21 / d22)", () => {
    const rows = heldItemRows("hic1-brn-tick-leftovers-on.json").filter((row) => row.previous === "hp");
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(row.minimumFrames).toBe(HELD_ITEM_EFFECT_COMMAND_FRAMES + HELD_ITEM_EFFECT_AFTER_TURN_DMG_LEAD_FRAMES);
    expect(HELD_ITEM_EFFECT_RESTART_LEAD_FRAMES - HELD_ITEM_EFFECT_AFTER_TURN_DMG_LEAD_FRAMES).toBe(5);
  });

  it("measured leads for the FaintAttacker print (s372 d5: first SE 152 at start + 8 + 12) and the rain-stop print (s5090 d7: start + 8 + 6)", () => {
    expect(HELD_ITEM_EFFECT_AFTER_FAINT_ATTACKER_PRINT_LEAD_FRAMES).toBe(12);
    expect(HELD_ITEM_EFFECT_AFTER_RAIN_STOP_PRINT_LEAD_FRAMES).toBe(6);
  });
});
