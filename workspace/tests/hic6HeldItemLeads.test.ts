// hic6: the holder's heal item right after a screen's expiry print (BattleScript_SideStatusWoreOff) leads 5, not the 9-row continue lead (labs hic6-woreoff-{foe,plr}-on,
// T2M s4742 d6 / d34, T2O s5928 d50 / s8960 d13 / d39: SE 152 +3 / +4 late).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import { HELD_ITEM_EFFECT_AFTER_END2_PRINT_LEAD_FRAMES } from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandStarts(name: string, scene: "on" | "off"): Map<string, { type: string; start: number }> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const rows = new Map<string, { type: string; start: number }>();
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (command !== undefined && !rows.has(key)) rows.set(key, { type: command.type, start: state.frame });
  }
  return rows;
}

describe("hic6: heal item after SideStatusWoreOff", () => {
  it("the lead is the End2-print lead 5", () => {
    expect(HELD_ITEM_EFFECT_AFTER_END2_PRINT_LEAD_FRAMES).toBe(5);
  });
  it("hic6-woreoff-foe-on: the foe's Leftovers animation starts at 604 and its print at 828 (ROM 5345 = engine + 4517)", () => {
    const rows = commandStarts("hic6-woreoff-foe-on", "on");
    expect(rows.get("0.11")).toEqual({ type: "general-animation", start: 604 });
    expect(rows.get("0.12")).toEqual({ type: "message", start: 828 });
  });
  it("hic6-woreoff-plr-on: the player's Leftovers animation starts at 605 and its print at 829 (ROM 5346 = engine + 4517)", () => {
    const rows = commandStarts("hic6-woreoff-plr-on", "on");
    expect(rows.get("0.11")).toEqual({ type: "general-animation", start: 605 });
    expect(rows.get("0.12")).toEqual({ type: "message", start: 829 });
  });
});
