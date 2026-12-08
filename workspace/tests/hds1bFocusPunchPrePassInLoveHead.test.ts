// hds1 (b): the Focus Punch pre-pass lead before an in-love head is `5 + u` (u = the head print's instructionExecution), like the used print and rcp12 b1's paralysis head.
// ROM labs hds1-ilf-{1,3}-on (the player's Focus Punch behind a foe in love): head print 1417 / SE 212 1520 = ENG (before: 1415 / 1518, -2); T2Q 7170 d9 (-3).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function prePassHead(name: string): { printStarts: number[]; animationStarts: number[] } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const printStarts: number[] = [];
  const animationStarts: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    if (res?.lifecycle?.phase !== "presenting") { last = ""; continue; }
    const commands = res.segments[res.segmentIndex]?.commands ?? [];
    const key = `${res.segmentIndex}:${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    const command = commands[res.commandIndex];
    const previous = commands[res.commandIndex - 1];
    if (command?.type === "message" && previous?.type === "message") printStarts.push(state.frame);
    if (command?.type === "status-animation" && previous?.type === "message") animationStarts.push(state.frame);
  }
  return { printStarts, animationStarts };
}

describe("hds1 (b): the in-love head after the Focus Punch pre-pass", () => {
  it("hds1-ilf-3-on: head print 1417 and 2575 (ROM), infatuation animation 1517 / 2675", { timeout: 180_000 }, () => {
    const rows = prePassHead("hds1-ilf-3-on");
    expect(rows.printStarts).toContain(1417);
    expect(rows.printStarts).toContain(2575);
    expect(rows.animationStarts).toContain(1517);
    expect(rows.animationStarts).toContain(2675);
  });
  it("hds1-ilf-1-on: head print 1417 (ROM)", { timeout: 180_000 }, () => {
    expect(prePassHead("hds1-ilf-1-on").printStarts).toContain(1417);
  });
});
