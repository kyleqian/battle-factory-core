import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { multiHitLoopCritBeforeBox } from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandRows(name: string, seed: number): Array<{ type: string; start: number }> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on", true);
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

describe("rcp2: multi-hit loop crit hand-off + Fury Swipes", () => {
  it("rcp2-fsp-on-s3 (ROM labs, matched damage ENGINE_RNG_SEED 2433557815): hit 2's attack animation and the post-loop move run on the ROM rows", () => {
    expect(starts(commandRows("rcp2-fsp-on-s3", 2433557815), "move-animation").slice(0, 3)).toEqual([58, 185, 397]);
  });
  it("rcp2-dkp-on-s3 (ROM lab, matched ENGINE_RNG_SEED 2433557815): the crit on hit 1 hands 2 rows to hit 2's box (the engine was 2 rows early)", () => {
    expect(starts(commandRows("rcp2-dkp-on-s3", 2433557815), "move-animation").slice(0, 3)).toEqual([58, 261, 618]);
  });
  it("hands the crit -> result-message rows to a non-final loop crit as well as the final one", () => {
    const label = "BattleScript_DoMultiHit";
    const events = [
      { sequence: 0, payload: { kind: "message", messageId: "STRINGID_CRITICALHIT" }, provenance: { sourceLabel: label, instructionExecution: 0 } },
      { sequence: 1, payload: { kind: "message", messageId: "STRINGID_EMPTYSTRING3" }, provenance: { sourceLabel: label, instructionExecution: 1 } },
      { sequence: 2, payload: { kind: "animation", animationId: "ANIM_X" }, provenance: { sourceLabel: label, instructionExecution: 2 } },
    ] as never;
    expect(multiHitLoopCritBeforeBox(events, 0)).toBe(true);
  });
});
