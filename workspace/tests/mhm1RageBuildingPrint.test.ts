// mhm1: Rage's MoveEnd print follows the hit's bar like the crit / result prints: bar rows + script rows (no 28-row floor). ROM lab mtr12-rage-next-opp-on: the 11 hp bar starts 341, the print's first glyph is 364 (23 rows).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function hpToRagePrint(name: string, scene: "on" | "off"): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  let key = "";
  let hpStart = -1;
  const gaps: number[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    state = tick(state, advance.buttons);
    const res: any = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const next = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (next === key) continue;
    key = next;
    if (cmd === undefined) continue;
    if (cmd.type === "hp") hpStart = state.frame;
    if (cmd.type === "message" && /rage is building/i.test(cmd.lines.join(" ")) && hpStart >= 0) gaps.push(state.frame - hpStart);
  }
  return gaps;
}

describe("mhm1: Rage is building print", () => {
  it("lands 23 rows after the hit's bar starts (ROM), Scene ON", () => {
    expect(hpToRagePrint("mtr12-rage-next-opp-on", "on")).toEqual([23]);
  });
});
