// hih1 (ISSUES #219, t2k12 class 2; labs tools/battle-lab/hih1-{chesto,leech}-on.json, T2 ON s1415 d1 / s648 d6): the held-item heal command starts per predecessor.
// After a berry-cure status icon the first SE 152 is 8 rows after the icon's ROM row (BattleScript_BerryCureSlpRet -> ItemHealHP_Ret+0x7); after an end2-ended end-turn print
// (LeechSeedTurnPrintAndUpdateHp+0x12, waitmessage, end2) ItemHealHP_End2 runs 5 rows after the wait ends, so the lead is 5 (s1415 d1 min 210 / SE 1395, s648 d6 min 219 / SE 836).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import {
  HELD_ITEM_EFFECT_AFTER_BERRY_CURE_ICON_ROWS,
  HELD_ITEM_EFFECT_AFTER_END2_PRINT_LEAD_FRAMES,
  HELD_ITEM_EFFECT_COMMAND_FRAMES,
} from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed?: number, scene?: "on" | "off", generic?: boolean) => ReturnType<typeof createInitialState>;
};

function heldItemCommands(file: string): Array<{ minimumFrames: number; previous: string; previousFrames: number }> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${file}`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(file, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const out: Array<{ minimumFrames: number; previous: string; previousFrames: number }> = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const commands = resolution?.segments[resolution.segmentIndex]?.commands ?? [];
    commands.forEach((command, index) => {
      if (command.type !== "general-animation" || command.animation !== "HELD_ITEM_EFFECT" || index === 0) return;
      const previous = commands[index - 1]!;
      const row = { minimumFrames: (command.timing as { minimumFrames: number }).minimumFrames, previous: previous.type, previousFrames: (previous.timing as { minimumFrames: number }).minimumFrames };
      if (!out.some((seen) => seen.minimumFrames === row.minimumFrames && seen.previous === row.previous && seen.previousFrames === row.previousFrames)) out.push(row);
    });
  }
  return out;
}

describe("held-item heal start per predecessor (hih1)", () => {
  it("Scene ON: after a berry-cure status icon the Leftovers/berry command starts 8 rows after the icon's ROM row", () => {
    const rows = heldItemCommands("hih1-chesto-on.json").filter((row) => row.previous === "status-icon");
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(row.minimumFrames).toBe(HELD_ITEM_EFFECT_COMMAND_FRAMES + HELD_ITEM_EFFECT_AFTER_BERRY_CURE_ICON_ROWS - row.previousFrames);
  });

  it("Scene ON: after the Leech Seed end-turn print (end2) the Leftovers command is the 5-row lead (min 219, the s648 d6 shape)", () => {
    const rows = heldItemCommands("hih1-leech-on.json").filter((row) => row.previous === "message");
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(row.minimumFrames).toBe(HELD_ITEM_EFFECT_COMMAND_FRAMES + HELD_ITEM_EFFECT_AFTER_END2_PRINT_LEAD_FRAMES);
  });
});
