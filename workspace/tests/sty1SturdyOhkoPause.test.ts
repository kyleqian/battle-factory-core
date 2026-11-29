// sty1 (docs/aud251-s11-scoreboard-refresh.md "sty1"): BattleScript_SturdyPreventsOHKO / DampStopsExplosion end in `printstring; pause B_WAIT_TIME_LONG`; the pause holds like waitmessage LONG
// and the next action's transition rows follow it (before: the next action started 76 rows early). ROM rows (labCompare --match-damage, tools/battle-lab/sty1-*.json; ENGINE_RNG_SEED picks the engine
// damage rolls equal to the ROM's): Fissure vs Sturdy -> Brick Break SE 122 / 123 / 13 of both turns, Damp (re-timed lab, page 2 pressed at frame ~700) -> the next turn's Brick Break SEs.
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

function seFrames(name: string, seed: number, scene: "on" | "off", ids: readonly number[]): Record<number, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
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

describe("sty1: the pause after a Sturdy / Damp print holds like waitmessage LONG", () => {
  it("sty1-fis-player-on (seed 34): the next action's Brick Break SEs are on the ROM rows in both turns", () => {
    const frames = seFrames("sty1-fis-player-on", 34, "on", [122, 123, 13]);
    expect(frames[122]).toEqual([263, 292, 1385, 1414]);
    expect(frames[123]).toEqual([353, 1475]);
    expect(frames[13]).toEqual([393, 1515]);
  }, 120000);
  it("sty1-fis-foe-off (seed 53): Scene OFF's Brick Break hit SE is on the ROM rows in both turns", () => {
    expect(seFrames("sty1-fis-foe-off", 53, "off", [13])[13]).toEqual([269, 1391]);
  }, 120000);
  it("sty1-damp-player-on (seed 19, button-aligned 2-page print): the second turn's Brick Break SEs are on the ROM rows (also true on the base: the A press re-syncs the turn, so this one does not discriminate)", () => {
    const frames = seFrames("sty1-damp-player-on", 19, "on", [122, 123, 13]);
    expect(frames[122]).toEqual([94, 123, 1096, 1125]);
    expect(frames[123]).toEqual([184, 1186]);
    expect(frames[13]).toEqual([224, 1226]);
  }, 120000);
});
