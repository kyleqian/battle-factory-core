// wtk1: Water Absorb's MoveHPDrain pause (34 rows before the bar) and a faint replacement's Spikes hit (no 28-row floor, glyph bar + 12) and the damaging-weather line 16 rows behind its print (Scene ON labs exact; OFF +1).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function messageStarts(name: string, scene: "on" | "off", frames: readonly number[]): { type: string; start: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const rows: { type: string; start: number }[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command !== undefined && frames.includes(state.frame)) rows.push({ type: command.type, start: state.frame });
    }
  }
  return rows;
}

describe("wtk1: Spikes on a faint replacement, then the damaging-weather line", () => {
  it("wtk1-spikeshail-on: PrintHurtBySpikes glyph 4411, DamagingWeatherContinues glyph 4520 (ROM rows; the command starts at 4504 and leads its glyph by the 16 rows)", { timeout: 180_000 }, () => {
    expect(messageStarts("wtk1-spikeshail-on", "on", [4411, 4504])).toEqual([{ type: "message", start: 4411 }, { type: "message", start: 4504 }]);
  });
  it("wtk1-spikessand-on: the same two glyphs (ROM 4411 / 4520, the weather command at 4504)", { timeout: 180_000 }, () => {
    expect(messageStarts("wtk1-spikessand-on", "on", [4411, 4504])).toEqual([{ type: "message", start: 4411 }, { type: "message", start: 4504 }]);
  });
  it("wtk1-spikeshail-off: Spikes glyph ROM 4202 (engine +1), the weather command at 4296, its glyph 16 rows later = ROM 4311 + 1", { timeout: 180_000 }, () => {
    expect(messageStarts("wtk1-spikeshail-off", "off", [4203, 4296])).toEqual([{ type: "message", start: 4203 }, { type: "message", start: 4296 }]);
  });
  it("wtk1-absorbrain-{on,off}: MoveHPDrain's attack print 3573 and restored-HP glyph 3683 (ROM rows, both scenes)", { timeout: 180_000 }, () => {
    for (const [name, scene] of [["wtk1-absorbrain-on", "on"], ["wtk1-absorbrain-off", "off"]] as const) {
      expect(messageStarts(name, scene, [3573, 3683])).toEqual([{ type: "message", start: 3573 }, { type: "message", start: 3683 }]);
    }
  });
});
