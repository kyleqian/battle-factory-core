// cnf7a: the PLAYER's locked two-turn second turn behind a confusion head (Scene ON): the used print after the head carries the same 5 / 13-row lead as the foe's (cnf6a); ROM labs cnf7-{rw,dig,fly,solar}-p1-on (ROM seed 1, engine seed 10).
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
  // lab, first command frame - 1, head ROM glyph / used ROM glyph, expected [head, (status-animation), used]
  ["cnf7-rw-p1-on", 1599, "head 1602, used glyph ROM 1797 (ENG 1795, the head's own -2), SE 160 ROM 1838 = ENG 1838", [{ type: "message", start: 1600, lead: 0 }, { type: "status-animation", start: 1684, lead: 0 }, { type: "message", start: 1790, lead: 5 }]],
  ["cnf7-dig-p1-on", 1736, "head 1743, used glyph ROM 1840 (ENG 1834, the charge turn's -6 carry)", [{ type: "message", start: 1737, lead: 0 }, { type: "message", start: 1821, lead: 13 }]],
  ["cnf7-fly-p1-on", 1582, "head 1589, used glyph ROM 1686 (ENG 1680, the charge turn's -6 carry)", [{ type: "message", start: 1583, lead: 0 }, { type: "message", start: 1667, lead: 13 }]],
  ["cnf7-solar-p1-on", 1654, "head 1664, used glyph ROM 1859 (ENG 1850, the charge turn's -9 carry)", [{ type: "message", start: 1655, lead: 0 }, { type: "status-animation", start: 1739, lead: 0 }, { type: "message", start: 1845, lead: 5 }]],
] as const;

describe("cnf7a: a confused PLAYER's locked two-turn second turn", () => {
  for (const [lab, from, rom, expected] of cases) {
    it(`${lab} (engine seed 10): ${rom}`, { timeout: 180_000 }, () => {
      expect(commandStarts(lab, 10, "on", from, expected.length)).toEqual(expected);
    });
  }
});
