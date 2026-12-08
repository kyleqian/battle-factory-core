// hds1 (d): the asleep head after the Focus Punch pre-pass opens `2 + u` rows after the pre-pass print (u = the effect script's rows before the attackcanceler), not the used print's 5 + u.
// ROM labs hds1-sef-1-on (Earthquake, u 2) SE 197 1509 / 2667 and hds1-slf-3-on (Harden, u 4) SE 197 1511 (the status animation starts 3 rows before the SE: 1506 / 2664, 1508); engine before: +3 / +3 / +1; T2M 2653 d13, T2L 8070 d10 (+3).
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

describe("hds1 (d): the asleep head after the Focus Punch pre-pass", () => {
  it("hds1-sef-1-on (Earthquake): SLP status animation 1506 / 2664 (SE 197 at +3 = ROM 1509 / 2667)", { timeout: 180_000 }, () => {
    const rows = prePassHead("hds1-sef-1-on");
    expect(rows.animationStarts).toContain(1506);
    expect(rows.animationStarts).toContain(2664);
  });
  it("hds1-slf-3-on (Harden): SLP status animation 1508 (SE 197 at +3 = ROM 1511)", { timeout: 180_000 }, () => {
    expect(prePassHead("hds1-slf-3-on").animationStarts).toContain(1508);
  });
});
