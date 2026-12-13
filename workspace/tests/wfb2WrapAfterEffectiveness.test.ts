// wfb2: a trapping move's wrap print after the hit's effectiveness line holds 3 rows more (RESULT_MESSAGE_TO_WRAP_SECONDARY_ROWS): ROM labs wfb2-* (both scenes, hand-written 3-mon parties), effectiveness print -> wrap print ROM 91 (NVE) / 88 (SE); a neutral hit's hp row -> wrap print is unchanged
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function commandStarts(name: string, scene: "on" | "off", count: number): { type: string; start: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), 1, scene, true);
  const rows: { type: string; start: number }[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command !== undefined) rows.push({ type: command.type, start: state.frame });
    }
    if (rows.length >= count) break;
  }
  return rows;
}

/** Start frames of the two message commands that follow the first hp command (effectiveness print, wrap print). */
function printGap(name: string, scene: "on" | "off"): number {
  const rows = commandStarts(name, scene, 12);
  const hp = rows.findIndex((row) => row.type === "hp");
  const messages = rows.slice(hp + 1).filter((row) => row.type === "message");
  return messages[1]!.start - messages[0]!.start;
}

function hpToFirstPrint(name: string, scene: "on" | "off"): number {
  const rows = commandStarts(name, scene, 12);
  const hp = rows.findIndex((row) => row.type === "hp");
  return rows.slice(hp + 1).find((row) => row.type === "message")!.start - rows[hp]!.start;
}

describe("wfb2: trapping move wrap print after an effectiveness print", () => {
  for (const scene of ["on", "off"] as const) {
    for (const [lab, rom] of [["firespin-nve", 91], ["firespin-se", 88], ["wrap-nve", 91], ["whirlpool-nve", 91]] as const) {
      it(`wfb2-${lab}-${scene}: effectiveness print -> wrap print ${rom} rows (ROM)`, { timeout: 180_000 }, () => {
        expect(printGap(`wfb2-${lab}-${scene}`, scene)).toBe(rom);
      });
    }
  }
  for (const scene of ["on", "off"] as const) {
    it(`wfb2-firespin-neutral-${scene}: hp row -> wrap print is unchanged (no effectiveness line)`, { timeout: 180_000 }, () => {
      expect(hpToFirstPrint(`wfb2-firespin-neutral-${scene}`, scene)).toBe(25);
    });
  }
});
