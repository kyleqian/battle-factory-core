// eti1: the poison tick after a Leech Seed drain print starts END_TURN_PRINT_AFTER_PRINT_ROWS + 2 rows after the print (ROM labs eti1-dt-pf-on: BattleScript_LeechSeedTurnPrintAndUpdateHp ends printfromtable; waitmessage LONG;
// tryfaintmon x2; end2 -- the tick print, its SE 148 x6 and hp row were 7 rows early); and the drain after a poison tick waits for the tick's SE track (eti1-td-pf-on: the drain's SE 180 / 179 were 9 / 3 rows early after
// the short bars). ROM SE rows; ENGINE_RNG_SEED 2 picks the engine damage rolls equal to the ROM lab's.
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

function seFrames(name: string, seed: number, ids: readonly number[]): Record<number, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const out: Record<number, number[]> = Object.fromEntries(ids.map((id) => [id, []]));
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && ids.includes(e.id)) out[e.id]!.push(e.frame);
  }
  return out;
}

describe("eti1: the poison tick after a Leech Seed drain print (Scene ON)", () => {
  it("eti1-dt-pf-on (seed 2, the faster foe is seeded, the player poisoned): SE 148 ticks on the ROM rows", () => {
    const frames = seFrames("eti1-dt-pf-on", 2, [148, 180, 179]);
    const ticks = frames[148]!.filter((f) => f > 1000);
    expect(ticks).toEqual([1225, 1239, 1253, 1267, 1281, 1295, 2467, 2481, 2495, 2509, 2523, 2537, 3957, 3971, 3985, 3999, 4013, 4027, 5442, 5456, 5470, 5484, 5498, 5512]);
    expect(frames[180]).toEqual([812, 2048, 3532, 5016]);
    expect(frames[179]).toEqual([925, 2161, 3645, 5129]);
  }, 180000);
});

describe("eti1: the Leech Seed drain after a poison tick (Scene ON)", () => {
  it("eti1-td-pf-on (seed 124482551, the faster player is poisoned, the foe's drain follows): SE 180 / 179 on the ROM rows", () => {
    const frames = seFrames("eti1-td-pf-on", 124482551, [180, 179]);
    expect(frames[180]).toEqual([999, 2231, 3718, 5208]);
    expect(frames[179]).toEqual([1112, 2344, 3831, 5321]);
  }, 180000);
});
