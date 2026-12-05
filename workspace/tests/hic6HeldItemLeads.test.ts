// hic6: held-item heal leads (Scene ON): after a screen's expiry print (BattleScript_SideStatusWoreOff) 5 not 9 (labs hic6-woreoff-*), after a burn / poison move's status icon 12 / 14 not 15 (labs hic6-{burn,psn}-*).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import {
  HELD_ITEM_EFFECT_AFTER_BURN_POISON_ICON_LEAD_FRAMES, HELD_ITEM_EFFECT_AFTER_END2_PRINT_LEAD_FRAMES, HELD_ITEM_EFFECT_AFTER_TOXIC_ICON_LEAD_FRAMES,
} from "../src/engine/battleResolutionPresentation.ts";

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

describe("hic6: heal item after a burn / poison move's status icon (Scene ON)", () => {
  it("leads: burn / poison 12, Toxic 14", () => {
    expect(HELD_ITEM_EFFECT_AFTER_BURN_POISON_ICON_LEAD_FRAMES).toBe(12);
    expect(HELD_ITEM_EFFECT_AFTER_TOXIC_ICON_LEAD_FRAMES).toBe(14);
  });
  it("hic6-burn-plr-on: Will-O-Wisp's icon 726, the heal animation 730, its print 956 (ROM 956, first SE 152 750)", () => {
    const rows = commandStarts("hic6-burn-plr-on", "on");
    expect(rows.get("0.14")).toEqual({ type: "general-animation", start: 730 });
    expect(rows.get("0.15")).toEqual({ type: "message", start: 956 });
  });
  it("hic6-psn-plr-on: Toxic's icon 778, the heal animation 782, its print 1010 (ROM Ret+0x7 796, first SE 152 804)", () => {
    const rows = commandStarts("hic6-psn-plr-on", "on");
    expect(rows.get("0.14")).toEqual({ type: "general-animation", start: 782 });
    expect(rows.get("0.15")).toEqual({ type: "message", start: 1010 });
  });
});
