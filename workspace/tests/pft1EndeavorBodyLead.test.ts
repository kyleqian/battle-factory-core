// pft1 (t2k19 lead 7, ISSUES #219): Endeavor (move 283) is a shape-A body, its lead sits in the command. ROM rows (pft1-endeavor-o-on, labCompare exact 8 / mass 0): SE 167 75, SE 134 83, SE 167 99, SE 139 109, hit SE 13 138 (BattleScript_HitFromAtkAnimation+0x1 / +0x3); before the rule the chain ran 8 rows off.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function seRows(name: string): Map<number, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const rows = new Map<number, number[]>();
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const out = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = out.result;
    for (const e of out.events) if (e.kind === "se" && e.id !== null && e.frame !== null) rows.set(e.id, [...(rows.get(e.id) ?? []), e.frame]);
  }
  return rows;
}

describe("pft1: Endeavor joins the shape-A body lead (Scene ON)", () => {
  it("opponent Endeavor then Screech: SE 167 75 / 99, SE 134 83, SE 139 109, hit SE 13 138 (pft1-endeavor-o-on)", () => {
    const rows = seRows("pft1-endeavor-o-on");
    expect(rows.get(167)?.slice(0, 2)).toEqual([75, 99]);
    expect(rows.get(134)?.[0]).toBe(83);
    expect(rows.get(139)?.[0]).toBe(109);
    expect(rows.get(13)?.[0]).toBe(138);
  });
});
