// ofb2 (docs/aud251-s11-scoreboard-refresh.md "ofb2"): the Wish HEAL turn's weather tick. BattleScript_WishComesTrue ends `printstring REGAINEDHEALTH; waitmessage 64; end2` like the other end-turn prints,
// so the Sandstorm print (DamagingWeatherContinues+0x5) starts 5 rows after the engine's hold: ROM wsh4-s20-off 3957 / 4048 / SE 13 4155 / 4312, wsh4-s50-off SE 13 4185 / 4342 (the engine was 5 rows early).
// The labs damage-match (labCompare --match-damage) on ENGINE_RNG_SEED 0, so the stage is built with rngSeed 0.
// Scene ON (wsh4-s20-on): Wish heal SE 179 ROM 3947 -> first tick SE 13 ROM 4699, 752 rows (the engine's own +2 of the Sonic Boom hit cancels in the difference).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, rngSeed?: number, scene?: "on" | "off", romTrainer?: boolean) => Engine };

function seFrames(lab: string, id: number): number[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  const scene = lab.endsWith("-on") ? "on" : "off";
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), 0, scene, true);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  const frames: number[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === id) frames.push(e.frame);
  }
  return frames;
}

describe("Wish heal turn then the weather tick (ofb2)", () => {
  it("wsh4-s20-off: tick SE 13 on the ROM rows 4155 / 4312", { timeout: 180_000 }, () => {
    const frames = seFrames("wsh4-s20-off", 13);
    expect(frames).toContain(4155);
    expect(frames).toContain(4312);
  });
  it("wsh4-s50-off: tick SE 13 on the ROM rows 4185 / 4342", { timeout: 180_000 }, () => {
    const frames = seFrames("wsh4-s50-off", 13);
    expect(frames).toContain(4185);
    expect(frames).toContain(4342);
  });
  it("wsh4-s20-on: the first tick SE 13 is 752 rows after the Wish heal SE 179 (ROM 3947 -> 4699)", { timeout: 180_000 }, () => {
    const heal = seFrames("wsh4-s20-on", 179).at(-1)!;
    const tick = seFrames("wsh4-s20-on", 13).find((f) => f > heal)!;
    expect(tick - heal).toBe(752);
  });
});
