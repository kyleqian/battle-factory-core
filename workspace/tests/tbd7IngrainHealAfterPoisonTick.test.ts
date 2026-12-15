// tbd7 (docs/tbd1-trap-residual-after-charge.md "tbd7"): the Ingrain heal print right after the other battler's poison tick ("X is hurt by poison! | Foe Y absorbed nutrients with its roots!").
// ROM lab tbd7-psn-ingrain-s2 (Machamp Mach Punch vs a rooted Qwilfish, Poison Point; engine seed 5 reproduces the ROM's hp changes): tick print -> heal print 144 rows (OFF), 377 (ON).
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
    if (rows.length >= 60) break;
  }
  return rows;
}


function tickToHealGaps(name: string, scene: "on" | "off"): number[] {
  const rows = messageStarts(name, scene, 5);
  const gaps: number[] = [];
  rows.forEach((row, i) => {
    if (i > 0 && /nutrients/i.test(row.text) && /poison/i.test(rows[i - 1]!.text)) gaps.push(row.start - rows[i - 1]!.start);
  });
  return gaps;
}

describe("tbd7: Ingrain heal print behind a poison tick", () => {
  it("tbd7-psn-ingrain-s2-off: tick print -> heal print is 144 rows (135 without the rule), three turns", { timeout: 240_000 }, () => {
    expect(tickToHealGaps("tbd7-psn-ingrain-s2-off", "off")).toEqual([144, 144, 144]);
  });

  it("tbd7-psn-ingrain-s2-on: tick print -> heal print is 377 rows (369 without the rule), two turns", { timeout: 240_000 }, () => {
    expect(tickToHealGaps("tbd7-psn-ingrain-s2-on", "on")).toEqual([377, 377]);
  });

  it("control: the heal behind no tick keeps its place (turn 1, ROM OFF 531 / ON 900)", { timeout: 240_000 }, () => {
    expect(messageStarts("tbd7-psn-ingrain-s2-off", "off", 5).find((row) => /nutrients/i.test(row.text))!.start).toBe(531);
    expect(messageStarts("tbd7-psn-ingrain-s2-on", "on", 5).find((row) => /nutrients/i.test(row.text))!.start).toBe(899);
  });
});
