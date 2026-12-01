// asl1 (ISSUES #219 / S11; frs1 "Left"): the hit SE 13 of the action after a turn-opening `BattleScript_MoveUsedIsAsleep` head is the engine's one-tick hit lead (hcr2b) away: start + 232 in the ROM, + 233 without it.
// ROM rows (bdt1-rest3-player-on, Seismic Toss after the foe's sleeping turn): SE 197 2164, SE 238 / 214 / 131 2340 / 2460 / 2478, SE 13 2531 (engine 2532 without the lead; frs1-fo3-ice-s1-on 2735, engine 2736).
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

describe("asl1: the hit SE of the action after the sleeping turn is on the ROM row (Scene ON)", () => {
  it("Seismic Toss behind the foe's sleeping turn: SE 197 2164, SE 13 2531 (bdt1-rest3-player-on, not 2532)", () => {
    const rows = seRows("bdt1-rest3-player-on");
    expect(rows.get(197)?.filter((f) => f > 2000)).toEqual([2164]);
    expect(rows.get(238)?.filter((f) => f > 2000)).toEqual([2340]);
    expect(rows.get(13)?.filter((f) => f > 2000)).toEqual([2531]);
  });
  it("Ice Beam behind the foe's sleeping turn: SE 13 2735 (frs1-fo3-ice-s1-on, not 2736)", () => {
    expect(seRows("frs1-fo3-ice-s1-on").get(13)?.filter((f) => f > 2600)).toEqual([2735]);
  });
});
