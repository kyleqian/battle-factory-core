// cnf6a: a foe's two-turn move's second turn behind a confusion head (Scene ON, T2J 9065 d6 class): the used print sits 5 rows (hurt head) / 13 rows (unhurt head) behind the head's own chain (ROM labs cnf6-{rw,dig,fly}-s1-on, engine seed 1).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function messageStarts(name: string, _seed: number): { type: string; start: number; lead: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const rows: { type: string; start: number; lead: number }[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command !== undefined && state.frame > 1100) rows.push({ type: command.type, start: state.frame, lead: command.leadFrames ?? 0 });
    }
  }
  return rows;
}

describe("cnf6a: a confused foe's two-turn second turn", () => {
  it("cnf6-rw-s1-on (Razor Wind, hurt head): head glyph ROM 1173, SE 176 at 1265, used glyph ROM 1373 (the command starts 1368 with leadFrames 5)", { timeout: 180_000 }, () => {
    expect(messageStarts("cnf6-rw-s1-on", 124482551).slice(0, 3)).toEqual([
      { type: "message", start: 1163, lead: 10 },
      { type: "status-animation", start: 1262, lead: 0 },
      { type: "message", start: 1368, lead: 5 },
    ]);
  });
  for (const move of ["dig", "fly"]) {
    it(`cnf6-${move}-s1-on (unhurt head): head glyph ROM 1173, used glyph ROM 1275 (the command starts 1262 with leadFrames 13)`, { timeout: 180_000 }, () => {
      expect(messageStarts(`cnf6-${move}-s1-on`, 1).slice(0, 2)).toEqual([
        { type: "message", start: 1163, lead: 10 },
        { type: "message", start: 1262, lead: 13 },
      ]);
    });
  }
});
