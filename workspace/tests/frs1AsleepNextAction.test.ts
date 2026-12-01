// frs1 (ISSUES #219 / S11; rst1 / rhp1 "Left"): the action after the foe's sleeping turn (BattleScript_MoveUsedIsAsleep's SLP status animation) sat 1 row early in Scene ON.
// ROM rows (rst1-fo-dig-s1-on): asleep print 1887, SE 197 1981, the player's Dig strike used print 2095, SE 141 2151, SE 13 2189 (base engine 2094 / 2150 / 2188).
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

describe("frs1: the action after the sleeping turn is on the ROM rows (Scene ON)", () => {
  it("foe Rest, player Dig strike behind the sleeping turn: SE 197 1981, SE 141 2151, SE 13 2189 (rst1-fo-dig-s1-on, not 2150 / 2188)", () => {
    const rows = seRows("rst1-fo-dig-s1-on");
    expect(rows.get(197)?.filter((f) => f > 1900)).toEqual([1981]);
    expect(rows.get(141)).toEqual([2151]);
    expect(rows.get(13)?.filter((f) => f > 2100)).toEqual([2189]);
  });
});
