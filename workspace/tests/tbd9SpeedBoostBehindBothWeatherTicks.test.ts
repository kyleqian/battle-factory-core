// tbd9 (a) (docs/tbd1-trap-residual-after-charge.md "tbd9"): the Speed Boost print behind BOTH battlers' hail / sandstorm ticks ("X is pelted by HAIL! | Foe Y is pelted by HAIL! | X's Speed Boost raised its Speed!").
// tbd8's 153-row rule only applied when the Speed Boost holder's own tick was the last one; with the other battler's tick last the engine was 24 rows early in both scenes (fcs10 t18452 st93 / st99).
// ROM labs tbd9-{hl-both,hl-foe,sd-both}-s1-{on,off}: last tick's print -> Speed Boost print 246 (hail, player Yanma first) / 242 (hail, foe Yanma) / 257 (sandstorm) rows in both scenes.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function messageStarts(name: string, scene: "on" | "off"): { text: string; start: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), 1, scene, true);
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
    if (rows.length >= 60) break;
  }
  return rows;
}

function gaps(name: string, scene: "on" | "off"): number[] {
  const rows = messageStarts(name, scene);
  const out: number[] = [];
  rows.forEach((row, i) => {
    if (i > 0 && /Speed Boost/i.test(row.text) && /pelted|buffeted/i.test(rows[i - 1]!.text)) out.push(row.start - rows[i - 1]!.start);
  });
  return out;
}

describe("tbd9 (a): Speed Boost print behind both battlers' weather ticks", () => {
  it.each([
    ["tbd9-hl-both-s1", "on", 246],
    ["tbd9-hl-both-s1", "off", 246],
    ["tbd9-hl-foe-s1", "on", 242],
    ["tbd9-hl-foe-s1", "off", 242],
    ["tbd9-sd-both-s1", "on", 257],
    ["tbd9-sd-both-s1", "off", 257],
    ["tbd9-hl-one-s1", "on", 240],
    ["tbd9-hl-one-s1", "off", 240],
  ] as const)("%s-%s: last tick's print -> Speed Boost print is %i rows every turn", { timeout: 240_000 }, (name, scene, rows) => {
    const g = gaps(`${name}-${scene}`, scene);
    expect(g.length).toBeGreaterThan(1);
    expect(new Set(g)).toEqual(new Set([rows]));
  });
});
