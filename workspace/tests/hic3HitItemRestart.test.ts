// hic3 (ROM labs hic2-bsfoe-sitrus-s2 / s6 / s7 / s8, hic3-stq-liechi-on): the held-item chain after an ordinary hit's short hp bar starts at the real bar's end, not the 28-row floor (Scene ON).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import { HIT_ITEM_RESTART_SCRIPTS } from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed?: number, scene?: "on" | "off", generic?: boolean) => ReturnType<typeof createInitialState>;
};

function hpBeforeItem(file: string): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${file}`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(file, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const out: number[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const commands = resolution?.segments[resolution.segmentIndex]?.commands ?? [];
    commands.forEach((command, index) => {
      if (command.type !== "hp" || index + 3 >= commands.length || commands[index + 3]!.type !== "general-animation") return;
      const timing = command.timing as { minimumFrames: number };
      const key = timing.minimumFrames;
      if (!out.includes(key)) out.push(key);
    });
  }
  return out;
}

describe("hit followed by a restarting item script (hic3)", () => {
  it("names the two scripts", () => {
    expect([...HIT_ITEM_RESTART_SCRIPTS].sort()).toEqual(["BattleScript_BerryStatRaiseEnd2", "BattleScript_ItemHealHP_RemoveItem"]);
  });

  it("a Sitrus holder's own hit and a Liechi target's hit have no 28-row hp floor before the item chain", () => {
    for (const file of ["hic2-bsfoe-sitrus-s2-on.json", "hic3-stq-liechi-on.json"]) {
      const floors = hpBeforeItem(file);
      expect(floors.length).toBeGreaterThan(0);
      for (const rows of floors) expect(rows).toBe(0);
    }
  });
});
