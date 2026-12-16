// tbd8 (c) (docs/tbd1-trap-residual-after-charge.md "tbd8"): a turn that ends on BattleScript_IngrainTurnHeal's hp bar hands over 3 (OFF) / 2 (ON) rows sooner than the generic turn end.
// ROM labs tbd8-ih-l{30,50,80,100}-s{1}-{on,off} (the player's Tackle on a Lileep with only Ingrain, 1-frame A pulses): heal print -> next turn's first print.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function messageStarts(name: string, scene: "on" | "off", seed: number): { text: string; start: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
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
    if (rows.length >= 80) break;
  }
  return rows;
}

function healTails(name: string, scene: "on" | "off"): number[] {
  const rows = messageStarts(name, scene, 1);
  const out: number[] = [];
  rows.forEach((row, i) => {
    if (/nutrients/i.test(row.text) && i + 1 < rows.length && !/nutrients/i.test(rows[i + 1]!.text)) out.push(rows[i + 1]!.start - row.start);
  });
  return out;
}

describe("tbd8 (c): the Ingrain heal print's turn-end handoff", () => {
  // [lab, scene, ROM gap per turn]: the engine's gap was +1 .. +4 over the ROM's before the trim, within -1 .. +1 after
  it.each([
    ["tbd8-ih-l30-s1", "off", [144, 143, 144, 144, 143]],
    ["tbd8-ih-l50-s1", "off", [148, 147, 146, 146, 146]],
    ["tbd8-ih-l80-s1", "off", [146, 145, 146, 145, 145]],
    ["tbd8-ih-l100-s1", "off", [143, 142, 143, 142]],
    ["tbd8-ih-l50-s1", "on", [146, 146, 147, 147]],
    ["tbd8-ih-l80-s1", "on", [146, 146, 147, 146]],
  ] as const)("%s-%s: heal print -> next turn's first print", { timeout: 240_000 }, (name, scene, rom) => {
    const gaps = healTails(`${name}-${scene}`, scene).slice(0, rom.length);
    expect(gaps.length).toBe(rom.length);
    gaps.forEach((gap, i) => {
      expect(gap - rom[i]!).toBeGreaterThanOrEqual(-1);
      expect(gap - rom[i]!).toBeLessThanOrEqual(1);
    });
  });
});
