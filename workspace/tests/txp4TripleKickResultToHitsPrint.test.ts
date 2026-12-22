// txp4: Triple Kick's `resultmessage; waitmessage` -> `printstring STRINGID_HITXTIMES` is 93 rows in Scene OFF as in Scene ON.
// ROM, seed 2180630 turn 0 text-hold-a (Scene OFF, .integration/evidence/txp4/t2): result print edge 372, HITXTIMES print edge 465 (BattleScript_TripleKickPrintStrings +1 / +39); the engine ran 88.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function messageStarts(name: string, scene: "on" | "off"): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const starts: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (command?.type === "message") starts.push(state.frame);
  }
  return starts;
}

describe("txp4: Triple Kick's result print -> HITXTIMES print", () => {
  it("rcp2-tkp-on-s6 played in Scene OFF: the 'Hit 3 time(s)!' print starts 93 rows after the result print (ROM seed 2180630), like Scene ON", () => {
    const off = messageStarts("rcp2-tkp-on-s6", "off");
    const on = messageStarts("rcp2-tkp-on-s6", "on");
    expect(off.slice(4, 6)).toEqual([371, 464]);
    expect(on.slice(4, 6)).toEqual([389, 482]);
    expect(off[5]! - off[4]!).toBe(93);
    expect(on[5]! - on[4]!).toBe(93);
  });
});
