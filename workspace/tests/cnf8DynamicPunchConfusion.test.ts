// cnf8a: Dynamic Punch (Scene ON): the leadless body presents the 9-row hit tail (LIVE_MOVE_LEADLESS_TAIL_ROWS), so the hit is on the ROM `hitanimation` row (A end + 4) and the faint SE carries no controller lag; ROM labs cnf8-dyn-{se,nve}-s1-on (engine seed 51 reproduces the ROM damage), aud259-dynamicpunch-player-on
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandStarts(name: string, seed: number, scene: "on" | "off", from: number, count: number): { type: string; start: number; lead: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const rows: { type: string; start: number; lead: number }[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command !== undefined && state.frame > from) rows.push({ type: command.type, start: state.frame, lead: command.leadFrames ?? 0 });
    }
    if (rows.length >= count) break;
  }
  return rows;
}

const cases = [
  // lab, engine seed, ROM rows, first command frame - 1, expected starts
  ["cnf8-dyn-se-s1-on", 51, "hit ROM `+0x5` 621, SE 14 ROM 620, effectiveness print 733, SE 176 ROM 823 (= status-animation start + 3)", 487,
    [{ type: "move-animation", start: 489 }, { type: "hit-animation", start: 621 }, { type: "hp", start: 656 }, { type: "message", start: 733 }, { type: "status-animation", start: 818 }]],
  ["cnf8-dyn-nve-s1-on", 51, "hit ROM `+0x5` 620, SE 12 ROM 618, effectiveness print 668, SE 176 ROM 761", 485,
    [{ type: "move-animation", start: 487 }, { type: "hit-animation", start: 619 }, { type: "hp", start: 654 }, { type: "message", start: 668 }, { type: "status-animation", start: 756 }]],
] as const;

describe("cnf8: Dynamic Punch's hit and confusion secondary (Scene ON)", () => {
  for (const [lab, seed, rom, from, expected] of cases) {
    it(`${lab}: ${rom}`, { timeout: 180_000 }, () => {
      const starts = commandStarts(lab, seed, "on", from, expected.length).map(({ type, start }) => ({ type, start }));
      expect(starts).toEqual(expected);
    });
  }
});
