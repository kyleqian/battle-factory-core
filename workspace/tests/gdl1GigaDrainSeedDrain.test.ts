// gdl1: the Scene ON Leech Seed drain after a Giga Drain heal print is 2 rows later than after a hit's print + MoveEnd rows (ROM labs gdl1-{plgd,fogd}-on: BattleScript_AbsorbTryFainting+0 -> MoveEnd+0 is 3 rows,
// -> LeechSeedTurnDrain+0x7 ex2 is 13 rows; the engine's drain command started at tryfaint+2 and exec'd at +11). ROM SE 180 / 179 rows, ENGINE_RNG_SEED picks the engine damage rolls equal to the ROM's.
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

describe("gdl1: Leech Seed drain after a Giga Drain heal print (Scene ON)", () => {
  it("gdl1-plgd-on (seed 124482551, player Giga Drain): SE 180 / 179 on the ROM rows", () => {
    const frames = seFrames("gdl1-plgd-on", 124482551, [180, 179]);
    expect(frames[180]).toEqual([104, 806, 2138, 2587, 2999]);
    expect(frames[179]).toEqual([217, 919, 2251, 2700, 3112]);
  }, 120000);
  it("gdl1-fogd-on (seed 124482551, foe Giga Drain): SE 180 / 179 on the ROM rows", () => {
    const frames = seFrames("gdl1-fogd-on", 124482551, [180, 179]);
    expect(frames[180]).toEqual([100, 806, 2122, 2583, 2988]);
    expect(frames[179]).toEqual([213, 919, 2235, 2696, 3101]);
  }, 120000);
});
