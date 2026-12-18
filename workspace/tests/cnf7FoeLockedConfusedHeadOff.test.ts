// cnf7b: the FOE's locked two-turn second turn behind an unhurt confusion head, Scene OFF (the cnf6 shape): the used print takes a 5-row lead, 7 when the foe is underground / airborne (no confusion animation); ROM labs cnf7-{rw,dig,fly}-f1-s1-off (ROM seed 1, engine seed 1). The player's OFF turn is exact without a lead (cnf7-{rw,dig}-p1-s1-off, engine seeds 7 / 9, not pinned here).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandStarts(name: string, _seed: number, scene: "on" | "off", from: number, count: number): { type: string; start: number; lead: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const rows: { type: string; start: number; lead: number }[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command !== undefined && state.frame > from) rows.push({ type: command.type, start: state.frame, lead: command.leadFrames ?? 0 });
    }
    if (rows.length >= count) break;
  }
  return rows;
}

const cases = [
  // lab, ROM head glyph 1173, ROM used glyph, ROM first SE
  ["cnf7-rw-f1-s1-off", "used glyph ROM 1273 = start 1268 + 5, SE 13 ROM 1342", 5],
  ["cnf7-dig-f1-s1-off", "used glyph ROM 1275 = start 1268 + 7, SE 13 ROM 1337", 7],
  ["cnf7-fly-f1-s1-off", "used glyph ROM 1275 = start 1268 + 7", 7],
] as const;

describe("cnf7b: a confused FOE's locked two-turn second turn (Scene OFF)", () => {
  for (const [lab, rom, lead] of cases) {
    it(`${lab} (engine seed 1): ${rom}`, { timeout: 180_000 }, () => {
      expect(commandStarts(lab, 1, "off", 1172, 2)).toEqual([{ type: "message", start: 1173, lead: 0 }, { type: "message", start: 1268, lead }]);
    });
  }
});
