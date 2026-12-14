// tbd2: the trap residual (WrapTurnDmg) behind the end-turn damaging-weather loop. ROM labs tbd2-sand-bind-{ty,imm}-{on,off} (both scenes, hand-written 3-mon parties): weather print -> residual print (docs/tbd1-trap-residual-after-charge.md "tbd2").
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

/** Start-frame gap between two message commands named by "segment.command" (turn 2 repeats the keys: the last match). */
function gap(name: string, scene: "on" | "off", from: string, to: string, turn: 1 | 2): number {
  const rows = commandStarts(name, scene, 90).filter((r) => r.type === "message");
  const find = (key: string) => (turn === 1 ? rows.find((r) => `${r.seg}.${r.cmd}` === key) : [...rows].reverse().find((r) => `${r.seg}.${r.cmd}` === key))!.start;
  return find(to) - find(from);
}

// [lab, scene, weather print command, residual print command, ROM gap, turn]. imm: both battlers immune (no hit; the loop's two undamaged iterations); ty: the foe is hit, the player immune (the order's loop tail, OFF only); ty-on is a control.
const CASES: [string, "on" | "off", string, string, number, 1 | 2][] = [
  ["imm", "off", "0.14", "0.16", 138, 1],
  ["imm", "off", "0.13", "0.15", 138, 2],
  ["imm", "on", "0.14", "0.17", 338, 1],
  ["imm", "on", "0.12", "0.15", 338, 2],
  ["ty", "off", "0.14", "0.19", 297, 1],
  ["ty", "off", "0.13", "0.18", 297, 2],
  ["ty", "on", "0.14", "0.20", 508, 1],
];

describe("tbd2: trap residual behind the damaging-weather loop", () => {
  for (const [lab, scene, from, to, rom, turn] of CASES) {
    it(`tbd2-sand-bind-${lab}-${scene}: turn ${turn} ${from} -> ${to} ${rom} frames`, { timeout: 180_000 }, () => {
      expect(gap(`tbd2-sand-bind-${lab}-${scene}`, scene, from, to, turn)).toBe(rom);
    });
  }
});
