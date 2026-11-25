// t13b (docs/aud251-s11-scoreboard-refresh.md "t13b", T2 s8108 d6 / d14 / d19 / d22 `gen:219` -8): the FOE's first charging turn (Dig) after another action prints its "dug a hole" message 8 rows after the
// engine's old start, like the player's (CHARGE_TURN_PLAYER_AFTER_ACTION_LEAD_ROWS), so the end-of-turn weather print / animation after it is exact.
// ROM rows (labCompare t13b-dig-foe-sand-on, seed 1, Scene ON): Sandstorm, then the foe's Dig charge: SE 175 x5 362 .. 498, SE 219 (sandstorm continues) 734, SE 13 (weather damage) 1006.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off") => any;
};

function soundFrames(name: string, scene: "on" | "off", seed: number, ids: readonly number[]): Array<[number, number]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene);
  const out: Array<[number, number]> = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if ((e.kind === "se" || e.kind === "cry") && e.id !== null && ids.includes(e.id)) out.push([e.frame, e.kind === "cry" ? -e.id : e.id]);
  }
  return out;
}

describe("t13b: foe charge turn after another action, then the end-turn weather", () => {
  it("t13b-dig-foe-sand-on: Sandstorm SE 219 at 62, the weather-continues SE 219 at 734, SE 13 at 1006 (were 726 / 998)", () => {
    expect(soundFrames("t13b-dig-foe-sand-on", "on", 1, [219, 13])).toEqual([[62, 219], [734, 219], [1006, 13]]);
  }, 120000);
});
