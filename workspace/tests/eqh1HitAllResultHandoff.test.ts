// eqh1 (docs/aud251-s11-scoreboard-refresh.md "eqh1", fpi1 item 6 / cbf1 §3): the hit-all loop's result message (BattleScript_DoHitAllWithUndergroundBonus+0x1a) -> EMPTYSTRING3 box handoff takes 2 rows
// more than the print's own length + hold (ROM `+0x1a` ex1 339 -> `+0x20` ex1 429 = 90 rows; the engine had 88), and the KO faint cry after that box is therefore +1 (not -1) from the generic print anchor.
// ROM rows (labCompare, ENGINE_RNG_SEED picks the engine damage roll equal to the ROM's):
//   eqh1-res-pl-off (seed 6) SE 13 at 339, eqh1-res-foe-off (seed 4) SE 13 at 342; ON SE 171 at 493 / 496 (the second action's first row after the box).
//   eqh1-ko-sef-on (seed 1) cry 25 / SE 16: ON 462 / 528, OFF 285 / 351; eqh1-ko-sef-pl-on (seed 1) cry 59 / SE 16: ON 458 / 524, OFF 281 / 347.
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

describe("eqh1: hit-all result message -> box handoff", () => {
  it("eqh1-res-pl-off: SE 13 of the second action at 339", () => {
    expect(soundFrames("eqh1-res-pl-off", "off", 6, [13])).toEqual([[339, 13]]);
  }, 120000);
  it("eqh1-res-foe-off: SE 13 of the second action at 342", () => {
    expect(soundFrames("eqh1-res-foe-off", "off", 4, [13])).toEqual([[342, 13]]);
  }, 120000);
  it("eqh1-res-pl-on / eqh1-res-foe-on: SE 171 of the second action at 493 / 496", () => {
    expect(soundFrames("eqh1-res-pl-on", "on", 6, [171])).toEqual([[493, 171]]);
    expect(soundFrames("eqh1-res-foe-on", "on", 4, [171])).toEqual([[496, 171]]);
  }, 120000);
});

describe("eqh1: the hit-all KO faint cry after a result message", () => {
  it("eqh1-ko-sef-on: cry 25 / SE 16 (ON 462 / 528, OFF 285 / 351)", () => {
    expect(soundFrames("eqh1-ko-sef-on", "on", 1, [25, 16]).filter(([, id]) => id === -25 || id === 16)).toEqual([[462, -25], [528, 16]]);
    expect(soundFrames("eqh1-ko-sef-on", "off", 1, [25, 16])).toEqual([[285, -25], [351, 16]]);
  }, 120000);
  it("eqh1-ko-sef-pl-on: cry 59 / SE 16 (ON 458 / 524, OFF 281 / 347)", () => {
    expect(soundFrames("eqh1-ko-sef-pl-on", "on", 1, [59, 16]).filter(([, id]) => id === -59 || id === 16)).toEqual([[458, -59], [524, 16]]);
    expect(soundFrames("eqh1-ko-sef-pl-on", "off", 1, [59, 16])).toEqual([[281, -59], [347, 16]]);
  }, 120000);
});
