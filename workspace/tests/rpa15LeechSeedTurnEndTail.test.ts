// rpa15: a turn that ends on BattleScript_LeechSeedTurnPrintAndUpdateHp's print (waitmessage; tryfaintmon x2; end2) reaches the next turn 3 rows sooner than the generic
// hp-tick turn end (ROM round replays 2179995 t1/t3, 2179919 t2, 2179924 t10, 2180104 t15 OFF; 2179608 t0, 2179987 t10 ON: wait end -> menuReady 10-11 rows, engine 14).
// The turn-end rows of the drain segment are pinned on the dig3 labs (the dig3 Dig-strike lock rule keeps only the part this does not explain: tests/dig3DigStrikeFoeFirstLead.test.ts).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function leechTurnEnds(name: string, scene: "on" | "off"): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const out: number[] = [];
  let lastSegment: unknown;
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const segment = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex] : undefined;
    if (segment === undefined || segment === lastSegment) continue;
    lastSegment = segment;
    let label: string | undefined;
    for (const event of segment.events) label = event.provenance?.sourceLabel ?? label;
    const end = segment.commands[segment.commands.length - 1];
    if (label === "BattleScript_LeechSeedTurnPrintAndUpdateHp" && end?.type === "turn-end") out.push(end.timing.minimumFrames);
  }
  return out;
}

describe("rpa15: the Leech Seed print's turn-end handoff", () => {
  // the generic hp-tick turn end is 8 rows (the engine's fit on DoTurnDmg-shaped scripts); the drain print's script has its last row 3 rows (OFF) / 2 rows (ON) earlier relative to that anchor
  it("dig3-leech-off: the turn-ending drain print's turn end is 8 - 3", { timeout: 240_000 }, () => {
    expect(leechTurnEnds("dig3-leech-off", "off")).toEqual([5, 5, 5]);
  });
  it("dig3-leech-on: the turn-ending drain print's turn end is 8 - 2", { timeout: 240_000 }, () => {
    expect(leechTurnEnds("dig3-leech-on", "on")).toEqual([6, 6, 6]);
  });
});
