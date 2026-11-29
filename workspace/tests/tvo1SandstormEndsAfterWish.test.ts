// tvo1 (docs/aud251-s11-scoreboard-refresh.md "tvo1"): the Wish cast turn on which the Sandstorm ends. BattleScript_EffectWish's attackanimation takes Pausex20 (ofb1) before
// the end-turn weather print, and the ends print (BattleScript_SandStormHailEnds) is the same printfromtable + waitmessage shape as DamagingWeatherContinues: ROM tvo1-sept-off cast print 6010 ->
// ends print 6075 -> poison tick print 6167 -> faint SE 16 at 6358 (the engine was 47 rows early). Labs damage-match on ENGINE_RNG_SEED 0.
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

describe("Wish cast turn, then the Sandstorm-ends print and the poison tick (tvo1)", () => {
  it("tvo1-sept-off: the poison-tick faint SE 16 is on the ROM row 6358", { timeout: 180_000 }, () => {
    expect(seFrames("tvo1-sept-off", 16)).toContain(6358);
  });
});
