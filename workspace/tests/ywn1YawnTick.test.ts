// ywn1: the poison / burn tick of the next battler after the end-turn BattleScript_YawnMakesAsleep opens 7 rows later than the engine's Yawn commands end, both scenes
// (ROM labs ywn1-{ko-fp,psn-pf,brn-pf}-{on,off}: Yawn print -> tick print ROM 92 / 96 / 96 rows; T2R s2540 d25). The gap is measured Yawn print start -> the command after the tick print,
// which starts the 7 rows later with the print.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function yawnToTickGap(name: string, scene: "on" | "off"): number {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const rows: Array<{ type: string; start: number }> = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (command !== undefined) rows.push({ type: command.type, start: state.frame });
  }
  const icon = rows.findIndex((r, i) => r.type === "status-icon" && rows[i + 1]?.type === "sprite-visibility" && rows[i + 2]?.type === "message");
  expect(icon).toBeGreaterThan(1);
  expect(rows[icon - 1]!.type).toBe("message");
  return rows[icon + 3]!.start - rows[icon - 1]!.start;
}

describe("ywn1: Yawn sleep onset -> next battler's poison / burn tick print (ROM labs)", () => {
  it.each([
    ["ywn1-ko-fp-on", "on", 186],
    ["ywn1-psn-pf-on", "on", 186],
    ["ywn1-brn-pf-on", "on", 189],
    ["ywn1-ko-fp-off", "off", 186],
    ["ywn1-psn-pf-off", "off", 186],
    ["ywn1-brn-pf-off", "off", 189],
  ] as const)("%s: Yawn print -> tick print gap", (name, scene, expected) => {
    expect(yawnToTickGap(name, scene)).toBe(expected);
  });
});
