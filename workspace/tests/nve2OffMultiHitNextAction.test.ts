// nve2 (ISSUES #219; ROM lab nve2-dk-nve-wg-off, labCompare --match-damage -> ENGINE_RNG_SEED 29; T2T s5779 d6 / s8651 d8): Scene OFF, a Double Kick loop followed by the other side's action.
// ROM rows: hit SEs 12 / 12 at 107 / 220, the next action's Water Gun hit SE 13 at 546 (BattleScript_HitFromAtkAnimation+0x3), print BattleScript_HitFromAtkString+0x1 at 478.
// The HITXTIMES hold gave 4 rows back for the end-turn tail only; before the next action the engine's SE 13 sat at 542.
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

function hitSounds(name: string, seed: number): Array<[number, number]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), seed, "off");
  const out: Array<[number, number]> = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && [12, 13, 14].includes(e.id)) out.push([e.frame, e.id]);
  }
  return out;
}

describe("nve2: Scene OFF multi-hit loop then the next action", () => {
  it("nve2-dk-nve-wg-off (seed 29): hit SEs 12 / 12 / 13 at 107 / 220 / 546", () => {
    expect(hitSounds("nve2-dk-nve-wg-off", 29)).toEqual([[107, 12], [220, 12], [546, 13]]);
  }, 120000);
});
