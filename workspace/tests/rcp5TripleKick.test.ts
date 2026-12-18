import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandRows(name: string, _seed: number): Array<{ type: string; start: number }> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const rows: Array<{ type: string; start: number }> = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (command !== undefined) rows.push({ type: command.type, start: state.frame });
  }
  return rows;
}
const starts = (rows: Array<{ type: string; start: number }>, type: string) => rows.filter((row) => row.type === type).map((row) => row.start);

describe("rcp5: Triple Kick hits 2 / 3 (SE gate floor), the crit hand-off and the closing prints", () => {
  it("rcp2-tkp-on-s6 (ROM lab, matched ENGINE_RNG_SEED 3137174030, no crit, SE 12 hits): hits 2 / 3 launch 2 rows later each, the post-loop move on the ROM row", () => {
    expect(starts(commandRows("rcp2-tkp-on-s6", 3137174030), "move-animation").slice(0, 4)).toEqual([57, 167, 275, 600]);
  });
  it("rcp2-tkp-on-s3 (ROM lab, matched ENGINE_RNG_SEED 2433557815): the crit on hit 1 hands 2 more rows to hit 2's box", () => {
    expect(starts(commandRows("rcp2-tkp-on-s3", 2433557815), "move-animation").slice(0, 4)).toEqual([57, 251, 357, 682]);
  });
});
