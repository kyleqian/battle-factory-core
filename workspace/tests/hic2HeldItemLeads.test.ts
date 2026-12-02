// hic2 (ROM probes t2k4 / labs hic2-{brn,psn,tox}-tick-leftovers-sb-on): the held-item chain after a poison / Toxic tick starts 25 - (hp bar rows) rows after the engine's hp command ends (floor 10); a burn tick stays the flat 10.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createInitialState, tick } from "../src/engine/core.ts";
import {
  HELD_ITEM_EFFECT_AFTER_PARALYSIS_REMOVE_ITEM_LEAD_FRAMES,
  HELD_ITEM_EFFECT_AFTER_THRASH_CONFUSES_LEAD_FRAMES,
  HELD_ITEM_EFFECT_AFTER_END2_PRINT_LEAD_FRAMES,
  HELD_ITEM_EFFECT_AFTER_TURN_DMG_BAR_FLOOR_ROWS,
  HELD_ITEM_EFFECT_AFTER_TURN_DMG_LEAD_FRAMES,
  HELD_ITEM_EFFECT_COMMAND_FRAMES,
  WEATHER_END_PRINT_SCRIPTS,
} from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed?: number, scene?: "on" | "off", generic?: boolean) => ReturnType<typeof createInitialState>;
};

function heldItemRows(file: string, seed?: number, anyPrevious = false): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${file}`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number; buttons?: string[] }> } };
  let state = labBackedStage(file, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on", true);
  const out: number[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const resolution = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const commands = resolution?.segments[resolution.segmentIndex]?.commands ?? [];
    commands.forEach((command, index) => {
      if (command.type !== "general-animation" || command.animation !== "HELD_ITEM_EFFECT" || index === 0 || (!anyPrevious && commands[index - 1]!.type !== "hp")) return;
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

describe("held-item chain after a weather-end print (hic2)", () => {
  it("Sunlight-faded / sandstorm- or hail-ends prints take the End2-shape lead 5 (ROM T2W s1397 d10, T2V s2746 d5: the generic continue lead 9 was 4 rows late)", () => {
    expect([...WEATHER_END_PRINT_SCRIPTS].sort()).toEqual(["BattleScript_SandStormHailEnds", "BattleScript_SunlightFaded"]);
    expect(HELD_ITEM_EFFECT_AFTER_END2_PRINT_LEAD_FRAMES).toBe(5);
  });
});

describe("held-item chain after a Thrash confusion print and a paralysis print (hic2)", () => {
  it("a Thrash holder's Persim Berry after BattleScript_ThrashConfuses: lead 6, 4 rows sooner than the generic after-print lead (ROM lab print 1976 -> SE 152 2095)", () => {
    for (const file of ["hic2-thrash-persim-s1-on.json", "hic2-thrash-persim-s2-on.json", "hic2-thrash-persim-s3-on.json"]) {
      const rows = heldItemRows(file, undefined, true);
      expect(rows.length).toBeGreaterThan(0);
      for (const frames of rows) expect(frames).toBe(HELD_ITEM_EFFECT_COMMAND_FRAMES + HELD_ITEM_EFFECT_AFTER_THRASH_CONFUSES_LEAD_FRAMES);
    }
    expect(HELD_ITEM_EFFECT_AFTER_THRASH_CONFUSES_LEAD_FRAMES).toBe(6);
  });

  it("a Sitrus Berry holder's own Body Slam paralysing: lead 11 (ROM lab hic2-bsfoe-sitrus-s5-on, command 781 -> SE 152 800)", () => {
    expect(heldItemRows("hic2-bsfoe-sitrus-s5-on.json", undefined, true)).toEqual([HELD_ITEM_EFFECT_COMMAND_FRAMES + HELD_ITEM_EFFECT_AFTER_PARALYSIS_REMOVE_ITEM_LEAD_FRAMES]);
    expect(HELD_ITEM_EFFECT_AFTER_PARALYSIS_REMOVE_ITEM_LEAD_FRAMES).toBe(11);
  });
});
