// tbd6 (docs/tbd1-trap-residual-after-charge.md "tbd6"): the Ingrain heal print behind a non-hit move's last print + MoveEnd, both scenes.
// Scene ON: hic9-ingr-plr-on / tbd5-ingrain-psn-s1-on ROM print -> heal print 291 / 290 / 279 and 279 / 279; the heal's SEs (142 x7, 179) move with it.
// ROM labs hic9-ingr-plr-off (planted roots 135, Focus Energy 134, ButItFailed 123 rows to the heal print), tbd5-ingrain-psn-s1-off (ButItFailed 123), tbd5-ingrain-psn2-s1-off (AlreadyPoisoned 137).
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

/** [previous print, rows to the heal print] for every Ingrain heal print that directly follows another print. */
function healGaps(name: string, scene: "on" | "off"): [string, number][] {
  const rows = messageStarts(name, scene);
  const gaps: [string, number][] = [];
  rows.forEach((row, i) => {
    if (i > 0 && /nutrients/i.test(row.text)) gaps.push([rows[i - 1]!.text, row.start - rows[i - 1]!.start]);
  });
  return gaps;
}

describe("tbd6: Ingrain heal print behind a non-hit move's print (Scene OFF)", () => {
  it("hic9-ingr-plr-off: planted roots 135, Focus Energy 134, ButItFailed 123", { timeout: 240_000 }, () => {
    const gaps = healGaps("hic9-ingr-plr-off", "off");
    expect(gaps.map(([, rows]) => rows)).toEqual([135, 134, 123]);
    expect(gaps[0]![0]).toMatch(/planted/i);
    expect(gaps[2]![0]).toMatch(/failed/i);
  });

  it("tbd5-ingrain-psn-s1-off: ButItFailed -> heal print 123 (both turns)", { timeout: 240_000 }, () => {
    expect(healGaps("tbd5-ingrain-psn-s1-off", "off").map(([, rows]) => rows)).toEqual([123, 123]);
  });

  it("tbd5-ingrain-psn2-s1-off: AlreadyPoisoned -> heal print 137", { timeout: 240_000 }, () => {
    const gaps = healGaps("tbd5-ingrain-psn2-s1-off", "off");
    expect(gaps[0]![0]).toMatch(/poisoned/i);
    expect(gaps[0]![1]).toBe(137);
  });

  it("control ing1-player-off: the heal behind a damaging move keeps its place (ROM print 191 -> 363)", { timeout: 240_000 }, () => {
    const rows = messageStarts("ing1-player-off", "off");
    const heal = rows.find((row) => /nutrients/i.test(row.text))!;
    expect(heal.start).toBe(363);
  });
});

describe("tbd6: Ingrain heal print behind a non-hit move's print (Scene ON)", () => {
  it("hic9-ingr-plr-on: planted roots 291, Focus Energy 290, ButItFailed 279", { timeout: 240_000 }, () => {
    expect(healGaps("hic9-ingr-plr-on", "on").map(([, rows]) => rows)).toEqual([291, 290, 279]);
  });

  it("tbd5-ingrain-psn-s1-on: ButItFailed -> heal print 279 (both turns)", { timeout: 240_000 }, () => {
    expect(healGaps("tbd5-ingrain-psn-s1-on", "on").map(([, rows]) => rows)).toEqual([279, 279]);
  });

  it("control ing1-player-on: the heal behind a damaging move keeps its place (ROM heal print 849)", { timeout: 240_000 }, () => {
    const heal = messageStarts("ing1-player-on", "on").find((row) => /nutrients/i.test(row.text))!;
    expect(heal.start).toBe(849);
  });
});
