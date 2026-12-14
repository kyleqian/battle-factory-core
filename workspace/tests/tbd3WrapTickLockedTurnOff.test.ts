// tbd3 (Scene OFF): the wrap tick's no-menu locked turn, foe-first (the Bind / Wrap that the Dig / Fly misses). ROM labs tbd1-{bind-dig,wrap-dig,bind-fly,bind-digneu}-off: wrap tick print -> the foe's first print (docs/tbd1-trap-residual-after-charge.md "tbd3").
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

type Row = { type: string; start: number; seg: number; cmd: number };

function commandStarts(name: string, scene: "on" | "off", count: number): Row[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), 1, scene, true);
  const rows: Row[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command !== undefined) rows.push({ type: command.type, start: state.frame, seg: res.segmentIndex, cmd: res.commandIndex });
    }
    if (rows.length >= count) break;
  }
  return rows;
}

/** Start-frame gap between two message commands named by "segment.command". */
function gap(name: string, from: string, to: string): number {
  const rows = commandStarts(name, "off", 40).filter((r) => r.type === "message");
  const find = (key: string) => rows.find((r) => `${r.seg}.${r.cmd}` === key)!.start;
  return find(to) - find(from);
}

// [lab, wrap tick print command, the foe's first print command, ROM print-to-print gap]
const CASES: [string, string, string, number][] = [
  ["bind-dig", "0.15", "1.1", 126],
  ["wrap-dig", "0.15", "1.1", 126],
  ["bind-fly", "0.14", "1.1", 128],
  ["bind-digneu", "0.14", "1.1", 123],
];

describe("tbd3: foe-first locked turn after the wrap tick (Scene OFF)", () => {
  for (const [lab, from, to, rom] of CASES) {
    it(`tbd1-${lab}-off: ${from} -> ${to} ${rom} frames`, { timeout: 180_000 }, () => {
      expect(gap(`tbd1-${lab}-off`, from, to)).toBe(rom);
    });
  }
});
