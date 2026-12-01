// lfl1 (ISSUES #219; ROM labs nve2-fwlo-{nve,neu,se}-off, labCompare --match-damage -> ENGINE_RNG_SEED 3 / 6 / 15): Scene OFF, the end-turn Leftovers print after a hit's effectiveness message.
// ROM rows: the print BattleScript_ItemHealHP_Ret+0xa at 513 (not very effective) / 454 (neutral, no message) / 543 (super effective); the engine's was 517 / 454 / 548.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off") => any;
};

function lastMessageStart(name: string, seed: number): number {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), seed, "off");
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  let last = "";
  let start = -1;
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    state = tick(state, advance.buttons);
    const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (key !== "" && cmd.type === "message") start = state.frame;
    }
  }
  return start;
}

describe("lfl1: Scene OFF end-turn Leftovers print after a hit's effectiveness message", () => {
  it("super effective (seed 15): print at 543 (was 548)", () => {
    expect(lastMessageStart("nve2-fwlo-se-off", 15)).toBe(543);
  }, 120000);
  it("not very effective (seed 3): print at 512, ROM 513 (was 517; the single-hit NVE -1 stays)", () => {
    expect(lastMessageStart("nve2-fwlo-nve-off", 3)).toBe(512);
  }, 120000);
  it("neutral control, no effectiveness message (seed 6): print at 454, ROM 454", () => {
    expect(lastMessageStart("nve2-fwlo-neu-off", 6)).toBe(454);
  }, 120000);
});
