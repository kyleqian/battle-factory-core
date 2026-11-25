// (see the Return case at the end: ROM rows of aud242m-return-player-on, 216 joins 218 in the shape-A class)
// t13c (docs/aud251-s11-scoreboard-refresh.md "t13c", T2 s6079 d6): Frustration (218) is a shape-A body: its hit-animation command starts on the ROM's animation end (A + 1), so the hit SE and the
// hp bar start (ROM `HitFromAtkAnimation+0x8` datahpupdate, 6 rows after the old start) and the faint chain behind it sit on the ROM rows.
// ROM rows (labCompare aud242m-frustration-player-on, Scene ON): SE 171 75, SE 194 136 / 154, SE 139 x7 191 .. 226, SE 13 296, faint SE 16 456 (the engine had SE 13 297 / SE 16 457).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { bodyHitTailRuleApplies } from "../src/engine/battleResolutionPresentation.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off") => any;
};

function soundFrames(name: string, scene: "on" | "off", ids: readonly number[]): Array<[number, number]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), lab.seed, scene);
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

describe("t13c: Frustration hit chain", () => {
  it("Frustration is a shape-A body", () => {
    expect(bodyHitTailRuleApplies(218)).toBe(true);
  });
  it("aud242m-frustration-player-on: hit SE 13 at 296, faint SE 16 at 456", () => {
    expect(soundFrames("aud242m-frustration-player-on", "on", [13, 16])).toEqual([[296, 13], [456, 16]]);
  }, 120000);
  it("216 Return (weak branch) is shape A too: aud242m-return-player-on hit SE 13 at 150, Quick Attack's SE 238 / 214 / 131 / 13 at 281 / 401 / 419 / 472", () => {
    expect(bodyHitTailRuleApplies(216)).toBe(true);
    expect(soundFrames("aud242m-return-player-on", "on", [13, 238, 214, 131])).toEqual([[150, 13], [281, 238], [401, 214], [419, 131], [472, 13]]);
  }, 120000);
  it("340 Bounce strike is shape A (labCompare chg2-bounce-opponent-on: hit SE 13 / faint SE 16 +0 on the ROM rows, SE 193 / 141 +1)", () => {
    expect(bodyHitTailRuleApplies(340)).toBe(true);
  });
});
