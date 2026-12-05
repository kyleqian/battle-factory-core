// rcp6b: the player's heal item (Leftovers) behind a foe's Intimidate send-in print launches on the script's exec row (Scene ON lead 0, Scene OFF lead -1),
// not the restart lead 15 a foe holder uses (lab rcp6-intimplr-on, T2O s7803 d4).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import {
  HELD_ITEM_EFFECT_AFTER_INTIMIDATE_HEAL_LEAD_FRAMES,
  HELD_ITEM_EFFECT_AFTER_INTIMIDATE_PLAYER_HEAL_LEAD_FRAMES,
  HELD_ITEM_EFFECT_AFTER_INTIMIDATE_PLAYER_HEAL_OFF_LEAD_FRAMES,
} from "../src/engine/battleResolutionPresentation.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandStarts(name: string, seed: number, scene: "on" | "off"): Map<string, { type: string; start: number }> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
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

describe("rcp6b: player heal item after a foe Intimidate send-in", () => {
  it("lead constants: the foe holder keeps 1, the player holder is 0 (ON) / -1 (OFF)", () => {
    expect(HELD_ITEM_EFFECT_AFTER_INTIMIDATE_HEAL_LEAD_FRAMES).toBe(1);
    expect(HELD_ITEM_EFFECT_AFTER_INTIMIDATE_PLAYER_HEAL_LEAD_FRAMES).toBe(0);
    expect(HELD_ITEM_EFFECT_AFTER_INTIMIDATE_PLAYER_HEAL_OFF_LEAD_FRAMES).toBe(-1);
  });
  it("rcp6-intimplr-on, Scene ON: the heal animation starts at 1205 (ROM heal SE rows, the carried Intimidate print +2)", () => {
    const rows = commandStarts("rcp6-intimplr-on", 62, "on");
    expect(rows.get("0.23")).toEqual({ type: "general-animation", start: 1205 });
  });
  it("rcp6-intimplr-on, Scene OFF: the heal animation starts at 1184 and its print at 1219 (ROM 1217, the carried +2)", () => {
    const rows = commandStarts("rcp6-intimplr-on", 62, "off");
    expect(rows.get("0.23")).toEqual({ type: "move-animation", start: 1184 });
    expect(rows.get("0.24")).toEqual({ type: "message", start: 1219 });
  });
});
