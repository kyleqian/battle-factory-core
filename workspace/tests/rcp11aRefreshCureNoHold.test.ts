// rcp11a: Scene ON Refresh's cure writes the status without a hold: the move animation starts 1 row after the `status` command (ROM labs rcp11-refresh-par-{foe,plr}-on, aud261-refresh-*-on: used print -> SE 239 = 36 rows).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandStarts(name: string, from: number, to: number): { type: string; start: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const rows: { type: string; start: number }[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command !== undefined && state.frame >= from && state.frame <= to) rows.push({ type: command.type, start: state.frame });
    }
  }
  return rows;
}

describe("rcp11a: Refresh's cure status command holds no rows before the animation", () => {
  it("rcp11-refresh-par-foe-on: used print 1226, status 1250, animation 1251 (ROM SE 239 1262)", { timeout: 180_000 }, () => {
    expect(commandStarts("rcp11-refresh-par-foe-on", 1226, 1260).map((row) => `${row.type}@${row.start}`)).toEqual(["message@1226", "status@1250", "move-animation@1251"]);
  });
  it("rcp11-refresh-par-plr-on: the player's Refresh is the same shape", { timeout: 180_000 }, () => {
    expect(commandStarts("rcp11-refresh-par-plr-on", 1226, 1260).map((row) => `${row.type}@${row.start}`)).toEqual(["message@1226", "status@1246", "move-animation@1247"]);
  });
});
