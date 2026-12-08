// rcp12a: the PLAYER's Dig / Fly first charging turn appended behind a retained locked FOE action (Scene ON) takes the same 9-row confirm walk as a fresh resolution; ROM labs rcp12-{dig-pd,fly-pd,dig-th}-on (SE 175 / 158 ROM 1092 / 1078 = ENG).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function chargeAnimationStart(name: string): number {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" && res.segmentIndex === 1 && res.commandIndex === 2 ? res.segments[1]?.commands[2] : undefined;
    if (command?.type === "move-animation") return state.frame;
  }
  return -1;
}

describe("rcp12a: a player charge-turn opener behind a retained locked foe action", () => {
  it("rcp12-dig-pd-on: Dig charge animation at 1078 (ROM SE 175 1092)", { timeout: 180_000 }, () => {
    expect(chargeAnimationStart("rcp12-dig-pd-on")).toBe(1078);
  });
  it("rcp12-fly-pd-on: Fly charge animation at 1075 (ROM SE 158 1078)", { timeout: 180_000 }, () => {
    expect(chargeAnimationStart("rcp12-fly-pd-on")).toBe(1075);
  });
  it("rcp12-dig-th-on: Dig charge animation at 1078 behind a locked Thrash foe (ROM SE 175 1092)", { timeout: 180_000 }, () => {
    expect(chargeAnimationStart("rcp12-dig-th-on")).toBe(1078);
  });
});
