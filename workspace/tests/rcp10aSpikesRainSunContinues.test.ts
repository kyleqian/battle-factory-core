// rcp10a: the Rain / Sun "continues" line after a faint replacement's Spikes print sits 16 rows behind it (wtk1's damaging-weather chain; ROM labs rcp10-spikes{rain,sun}-{on,off}).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function messageStarts(name: string, scene: "on" | "off", frames: readonly number[]): { type: string; start: number; lead: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const rows: { type: string; start: number; lead: number }[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command !== undefined && frames.includes(state.frame)) rows.push({ type: command.type, start: state.frame, lead: command.leadFrames ?? 0 });
    }
  }
  return rows;
}

describe("rcp10a: Spikes on a faint replacement, then the Rain / Sun continues line", () => {
  for (const weather of ["rain", "sun"]) {
    it(`rcp10-spikes${weather}-on: PrintHurtBySpikes glyph 4411, the continues glyph ROM 4520 (the command starts 4504 with leadFrames 16)`, { timeout: 180_000 }, () => {
      expect(messageStarts(`rcp10-spikes${weather}-on`, "on", [4411, 4504])).toEqual([{ type: "message", start: 4411, lead: 0 }, { type: "message", start: 4504, lead: 16 }]);
    });
    it(`rcp10-spikes${weather}-off: Spikes glyph ROM 4202 (engine +1), the continues command at 4296, ROM glyph 4311 (engine +1)`, { timeout: 180_000 }, () => {
      expect(messageStarts(`rcp10-spikes${weather}-off`, "off", [4203, 4296])).toEqual([{ type: "message", start: 4203, lead: 0 }, { type: "message", start: 4296, lead: 16 }]);
    });
  }
});
