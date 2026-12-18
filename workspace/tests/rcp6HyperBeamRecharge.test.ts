// rcp6a: Hyper Beam's body leads like a plain hit (shape A, 5 script rows), and the Scene ON recharge turn runs the continuation confirm walk,
// so the HB hit animation, the recharge print (ROM 1152) and the next Earthquake print (ROM 1253) sit on the ROM rows (lab rcp6-eqrecharge-on, T2O s7803 d4/d5).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandRows(name: string, seed: number, scene: "on" | "off"): Array<{ key: string; type: string; start: number; bodyLeadFrames: number | undefined }> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const rows: Array<{ key: string; type: string; start: number; bodyLeadFrames: number | undefined }> = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (command !== undefined) rows.push({ key, type: command.type, start: state.frame, bodyLeadFrames: command.timing?.bodyLeadFrames });
  }
  return rows;
}

describe("rcp6a: Hyper Beam body lead and the Scene ON recharge walk (ROM lab)", () => {
  it("rcp6-eqrecharge-on: HB body lead 5, recharge print 1152, Earthquake print 1253", () => {
    const rows = commandRows("rcp6-eqrecharge-on", 124482551, "on");
    const hb = rows.find((r) => r.type === "move-animation" && r.key === "0.1");
    expect(hb!.bodyLeadFrames).toBe(5);
    expect(rows.find((r) => r.key === "1.0")!.start).toBe(1152);
    expect(rows.find((r) => r.key === "1.4")!.start).toBe(1253);
  });
});
