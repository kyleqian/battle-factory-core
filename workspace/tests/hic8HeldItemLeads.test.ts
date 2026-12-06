// hic8: held-item heal leads (Scene ON): after a StatDown print 5 not 9 (lab bsr3-sbell-on), after a Baton Pass send-in -4 not 15 (lab hic8-bpass-on).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";
import {
  HELD_ITEM_EFFECT_AFTER_BATON_PASS_LEAD_FRAMES, HELD_ITEM_EFFECT_AFTER_STAT_DOWN_PRINT_LEAD_FRAMES,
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

describe("hic8: heal item after a StatDown print", () => {
  it("the lead is 5", () => expect(HELD_ITEM_EFFECT_AFTER_STAT_DOWN_PRINT_LEAD_FRAMES).toBe(5));
  it("bsr3-sbell-on: Shell Bell animation starts at 969 (ROM SE 152 982) and its print at 1188", { timeout: 180_000 }, () => {
    const rows = [...commandStarts("bsr3-sbell-on", "on")].filter(([, row]) => row.start === 969 || row.start === 1188);
    expect(rows.map(([, row]) => row)).toEqual([{ type: "general-animation", start: 969 }, { type: "message", start: 1188 }]);
  });
});

describe("hic8: heal item after a Baton Pass send-in", () => {
  it("the lead is -4", () => expect(HELD_ITEM_EFFECT_AFTER_BATON_PASS_LEAD_FRAMES).toBe(-4));
  it("hic8-bpass-on: the foe's Leftovers animation starts at 2121 (ROM SE 152 2125) and its print at 2331", { timeout: 180_000 }, () => {
    const rows = [...commandStarts("hic8-bpass-on", "on")].filter(([, row]) => row.start === 2121 || row.start === 2331);
    expect(rows.map(([, row]) => row)).toEqual([{ type: "general-animation", start: 2121 }, { type: "message", start: 2331 }]);
  });
});
