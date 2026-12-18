// ctr1 (docs/aud251-s11-scoreboard-refresh.md "ctr1", dbk1 "Left"): Mirror Coat's ON hit SE 13 and its one body SE 207.
// ROM: `BattleScript_EffectMirrorCoat` -> `BattleScript_HitFromAtkAnimation`: `attackanimation; waitanimation; effectivenesssound` (SE 13) runs 2 rows before the presented hit command
// (labCompare rows of dbk1-mc-{foe,plr}-on: SE 207 371 / 379, SE 13 440 / 448), so the SE is scheduled from the body command. Both were +1 / +2 late.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, rngSeed: number | undefined, scene: "on" | "off", romTrainer?: boolean) => any;
};

function seFrames(name: string, scene: "on" | "off", seed: number, ids: readonly number[]): [number, number][] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const out: [number, number][] = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && ids.includes(e.id) && e.frame !== null) out.push([e.id, e.frame]);
  }
  return out;
}

describe("ctr1: Mirror Coat hit SE 13 and body SE 207 (Scene ON)", () => {
  it.each([
    ["dbk1-mc-foe-on", 124482551, 371, 440],
    ["dbk1-mc-plr-on", 4, 379, 448],
  ] as const)("%s: SE 207 / SE 13 equal the ROM's", (name, seed, se207, se13) => {
    const rows = seFrames(name, "on", seed, [207, 13]).filter(([, frame]) => frame > 300 && frame < 500);
    expect(rows).toEqual([[207, se207], [13, se13]]);
  }, 120000);
});
