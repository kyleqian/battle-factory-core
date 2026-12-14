// tbd4: (1) the wrap tick behind a poison / Toxic / burn tick's DoTurnDmg bar (ROM labs tbd4-wt-{toxic,psn,brn}-{on,off}): tick print -> the Wrap print gap.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function messageStarts(name: string, scene: "on" | "off"): { text: string; start: number; glyph: number }[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), 1, scene, true);
  const rows: { text: string; start: number; glyph: number }[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (command?.type === "message" && command.lines.some((line: string) => line.trim() !== "")) rows.push({ text: command.lines.join(" "), start: state.frame, glyph: state.frame + (command.leadFrames ?? 0) });
    }
    if (rows.length >= 40) break;
  }
  return rows;
}

/** Each status-tick print -> the next Wrap tick print, in start frames. */
function tickToWrapGaps(name: string, scene: "on" | "off"): number[] {
  const rows = messageStarts(name, scene);
  const gaps: number[] = [];
  rows.forEach((row, i) => {
    if (!/hurt by (poison|its burn)/.test(row.text)) return;
    const wrap = rows.findIndex((next, j) => j > i && /hurt by WRAP/.test(next.text));
    if (wrap > i) gaps.push(rows[wrap]!.start - row.start);
  });
  return gaps;
}

// ROM glyph-row gaps (labCompare tbd4-wt-*): the Toxic counter-1 bar is the small 1/16 one (Scene ON lead = max(9, 25 - bar rows))
const CASES: [string, "on" | "off", number[]][] = [
  ["tbd4-wt-psn-on", "on", [272, 272]],
  ["tbd4-wt-brn-on", "on", [243, 243]],
  ["tbd4-wt-toxic-on", "on", [258, 271]],
  ["tbd4-wt-psn-off", "off", [168, 168]],
  ["tbd4-wt-toxic-off", "off", [153, 167]],
];

describe("tbd4: Wrap tick behind a poison / Toxic / burn tick", () => {
  for (const [lab, scene, expected] of CASES) {
    it(`${lab}: tick print -> Wrap print ${expected.join(", ")}`, { timeout: 180_000 }, () => {
      expect(tickToWrapGaps(lab, scene)).toEqual(expected);
    });
  }
});

// (2) Scene ON: a Rest turn's Chesto Berry cure, then the foe's locked Dive strike's used print: ROM berry message glyph -> used print glyph 130 rows (lab tbd4-sand-rest-dive-on, 1738 -> 1868; the engine's was 147)
describe("tbd4: locked strike print after a Rest turn's Chesto Berry cure (Scene ON)", () => {
  it("tbd4-sand-rest-dive-on: berry message -> the strike's used print 130", { timeout: 180_000 }, () => {
    const rows = messageStarts("tbd4-sand-rest-dive-on", "on");
    const berry = rows.findIndex((row) => /woke it from its sleep/.test(row.text));
    const used = rows.findIndex((row, i) => i > berry && /used DIVE/.test(row.text));
    expect(rows[used]!.glyph - rows[berry]!.glyph).toBe(130);
  });
});
