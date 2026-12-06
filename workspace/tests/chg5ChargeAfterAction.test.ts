// chg5 (docs/aud251-s11-scoreboard-refresh.md "chg5", t2k28 lead 4): a first charging turn that follows the foe's action in the same turn (Scene ON).
// The opener's box sits 2 - E rows from the transition anchor (was -8 for every mover; Dig E 10 keeps -8), and the charge's `attackanimation` waits in IsBattleSEPlaying while
// the foe's hit SE 13 (73 rows) still plays. ROM rows (labCompare, damage-matched ENGINE_RNG_SEED): the charge SEs 132 / 133 (Razor Wind) and 140 (Solar Beam) were 11 / 11 / 4 rows early.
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

function soundFrames(name: string, seed: number, ids: readonly number[]): Array<[number, number]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on");
  const out: Array<[number, number]> = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && ids.includes(e.id)) out.push([e.frame, e.id]);
  }
  return out;
}

describe("chg5: a first charging turn after the foe's action", () => {
  it("Razor Wind after Water Gun (chg5-razorwind-foefirst-wg-on): SE 132 / 133 at 274 / 315 (were 263 / 304)", () => {
    expect(soundFrames("chg5-razorwind-foefirst-wg-on", 29, [132, 133]).slice(0, 2)).toEqual([[274, 132], [315, 133]]);
  }, 120000);
  it("Razor Wind after Growl (chg5-razorwind-foefirst-growl-on): SE 132 / 133 at 305 / 346 (were 301 / 342)", () => {
    expect(soundFrames("chg5-razorwind-foefirst-growl-on", 5, [132, 133]).slice(0, 2)).toEqual([[305, 132], [346, 133]]);
  }, 120000);
  it("Solar Beam after Water Gun (chg5-solarbeam-foefirst-wg-on): SE 140 at 277 (was 273)", () => {
    expect(soundFrames("chg5-solarbeam-foefirst-wg-on", 29, [140]).slice(0, 1)).toEqual([[277, 140]]);
  }, 120000);
});
