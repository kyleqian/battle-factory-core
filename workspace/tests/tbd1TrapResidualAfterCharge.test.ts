// tbd1: trap residual (WrapTurnDmg) after a message print. ROM labs tbd1-* (both scenes, hand-written 3-mon parties): the charge print -> residual print gap and the hit-turn result print -> residual print gap (docs/tbd1-trap-residual-after-charge.md)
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
function gap(name: string, scene: "on" | "off", from: string, to: string): number {
  const rows = commandStarts(name, scene, 40);
  const find = (key: string) => rows.find((r) => `${r.seg}.${r.cmd}` === key && r.type === "message")!.start;
  return find(to) - find(from);
}

// [lab, scene, charge/print command, residual command, ROM gap]. ON gaps are command starts: the ON charge print starts 8 frames before ROM's print row (ROM print-to-print 95 / 98)
const CASES: [string, "on" | "off", string, string, number][] = [
  ["bind-dig", "off", "0.11", "0.15", 129],
  ["bind-dig", "on", "0.11", "0.14", 103],
  ["wrap-dig", "off", "0.11", "0.15", 129],
  ["wrap-dig", "on", "0.11", "0.14", 103],
  ["firespin-dig", "off", "0.11", "0.15", 129],
  ["firespin-dig", "on", "0.11", "0.14", 103],
  ["bind-fly", "off", "0.10", "0.14", 132],
  ["bind-fly", "on", "0.10", "0.13", 106],
  ["bind-digneu", "off", "0.10", "0.14", 130],
  ["bind-digneu", "on", "0.10", "0.13", 104],
  // Dig hit turn: result message -> residual (ROM print rows 132 OFF / 165 ON)
  ["bind-digneu", "off", "1.9", "1.13", 132],
  ["bind-digneu", "on", "1.8", "1.12", 165],
  // wrap-apply print -> residual on the same turn
  ["bind-afterprint", "off", "0.11", "0.15", 153],
  // controls: a plain move turn (Tackle) keeps its gap
  ["bind-tackle", "off", "0.9", "0.16", 170],
  ["bind-tackle", "on", "0.9", "0.16", 214],
];

describe("tbd1: trap residual after a message print", () => {
  for (const [lab, scene, from, to, rom] of CASES) {
    it(`tbd1-${lab}-${scene}: ${from} -> ${to} ${rom} frames`, { timeout: 180_000 }, () => {
      expect(gap(`tbd1-${lab}-${scene}`, scene, from, to)).toBe(rom);
    });
  }
});
