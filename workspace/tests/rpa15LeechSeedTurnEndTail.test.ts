// rpa15: a turn that ends on BattleScript_LeechSeedTurnPrintAndUpdateHp's print (waitmessage; tryfaintmon x2; end2) reaches the next turn 3 rows sooner than the generic
// hp-tick turn end (ROM round replays 2179995 t1/t3, 2179919 t2, 2179924 t10, 2180104 t15 OFF; 2179608 t0, 2179987 t10 ON: wait end -> menuReady 10-11 rows, engine 14).
// The Leech Seed print -> next turn's first print gap of the ROM-backed labs is pinned (engine values; ROM labs: dig3-leech-*, dgh1-leechseed-plr-*, etk1-leech-*).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function leechTails(name: string, scene: "on" | "off"): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const rows: { text: string; start: number }[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command?.type === "message" && command.lines.some((line: string) => line.trim() !== "")) rows.push({ text: command.lines.join(" "), start: state.frame + (command.leadFrames ?? 0) });
    }
  }
  const out: number[] = [];
  rows.forEach((row, i) => {
    if (/leech seed/i.test(row.text) && i + 1 < rows.length && !/leech seed/i.test(rows[i + 1]!.text)) out.push(rows[i + 1]!.start - row.start);
  });
  return out;
}

describe("rpa15: the Leech Seed print's turn-end handoff", () => {
  // dig3-leech: turn 4 ends on the Leech Seed print (the other gaps are the print's own box pair or a mid-turn hit); the engine's turn end after it was 131 / 129 before the 3 (OFF) / 2 (ON) row trim
  it("dig3-leech-off: the turn-ending drain print -> next turn's first print is 128", { timeout: 240_000 }, () => {
    expect(leechTails("dig3-leech-off", "off")).toEqual([100, 675, 100, 128, 100]);
  });
  it("dig3-leech-on: the turn-ending drain print -> next turn's first print is 127", { timeout: 240_000 }, () => {
    expect(leechTails("dig3-leech-on", "on")).toEqual([210, 484, 100, 127, 100]);
  });
});
