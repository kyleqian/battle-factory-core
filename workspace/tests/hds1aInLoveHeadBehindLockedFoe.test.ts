// hds1 (a): the PLAYER's BattleScript_MoveUsedIsInLove head as the first action behind a retained locked FOE action (Scene ON) takes the confirm walk (+9..+10 rows), like the plain used print.
// ROM labs hds1-icc-{3,6}-on (a Cute Charm infatuated Snorlax vs a Clefable on Solar Beam): head print 3469, SE 212 3573 = ENG (before: 3459 / 3563).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function continuationHeads(name: string): { print: number[]; animation: number[] } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const print: number[] = [];
  const animation: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    if (res?.lifecycle?.phase !== "presenting" || res.segmentIndex !== 1) { last = ""; continue; }
    const command = res.segments[1]?.commands[res.commandIndex];
    const key = `${res.commandIndex}:${command?.type}`;
    if (key === last) continue;
    last = key;
    if (key === "0:message") print.push(state.frame);
    if (key === "1:status-animation") animation.push(state.frame);
  }
  return { print, animation };
}

describe("hds1 (a): the in-love head behind a retained locked foe action", () => {
  for (const name of ["hds1-icc-3-on", "hds1-icc-6-on"]) {
    it(`${name}: head print at 3469 (ROM 3469), infatuation animation 3570`, { timeout: 180_000 }, () => {
      const rows = continuationHeads(name);
      expect(rows.print.at(-1)).toBe(3469);
      expect(rows.animation.at(-1)).toBe(3570);
    });
  }
});
