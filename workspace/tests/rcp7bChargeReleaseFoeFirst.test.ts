// rcp7b (docs/aud251-s11-scoreboard-refresh.md "rcp7", chg5 "Left" 1): the player's release turn of a two-turn move whose charge turn followed the foe's action (Scene ON, the foe also moves first
// in the release turn) starts 9 rows later than the engine had it. ROM rows (labCompare, damage-matched ENGINE_RNG_SEED): the release turn's first foe SE 124 (Water Gun) at 497 (Razor Wind) /
// 553 (Sky Attack) / 553 (Solar Beam), Growl's stat SE 245 at 566. A charge turn with the foe SECOND keeps its rows (chg4 / dgs1 labs stay exact: tests/chg4ChargeTurnOpener.test.ts).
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

describe("rcp7b: the release turn after a foe-first charge turn", () => {
  it("Razor Wind after Water Gun (chg5-razorwind-foefirst-wg-on): the release turn's foe SE 124 at 494 (ROM 497; was 485)", () => {
    expect(soundFrames("chg5-razorwind-foefirst-wg-on", 29, [124]).map((row) => row[0])).toEqual([76, 494]);
  }, 120000);
  it("Razor Wind after Growl (chg5-razorwind-foefirst-growl-on): the release turn's Growl SE 245 at 569 (ROM 566; was 560)", () => {
    expect(soundFrames("chg5-razorwind-foefirst-growl-on", 5, [245]).slice(0, 2).map((row) => row[0])).toEqual([122, 569]);
  }, 120000);
  it("Solar Beam after Water Gun (chg5-solarbeam-foefirst-wg-on): the release turn's foe SE 124 at 550 (ROM 553; was 541)", () => {
    expect(soundFrames("chg5-solarbeam-foefirst-wg-on", 29, [124]).map((row) => row[0])).toEqual([76, 550]);
  }, 120000);
});
