// oxr1 (docs/aud251-s11-scoreboard-refresh.md "oxr1", mhc1 Left 1): Scene OFF Shell Bell heal chain inside a multi-hit loop (Omastar Spike Cannon vs Ninjask, tools/battle-lab/mhc1-sc-*-off.json).
// ROM rows (labCompare --match-damage, ENGINE_RNG_SEED picks the engine damage roll equal to the ROM's): mhc1-sc-player-s1-off (seed 41) SE 12 / 13 / 13 at 96 / 321 / 581; the held-item prints
// (BattleScript_ItemHealHP_Ret+0xa) at 416 / 677 and the loop's HITXTIMES print at 802 are the first-glyph rows; the 2nd hit's SE 13 is the one the box / hold counted from the wrong rows.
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
    for (const e of result.events) if (e.kind === "se" && (e.id === 12 || e.id === 13)) out.push([e.frame, e.id]);
  }
  return out;
}

describe("oxr1: Scene OFF Shell Bell heal inside a multi-hit loop", () => {
  it("mhc1-sc-player-s1-off (seed 41): hit SEs 12 / 13 / 13 at 96 / 321 / 581", () => {
    expect(hitSounds("mhc1-sc-player-s1-off", 41)).toEqual([[96, 12], [321, 13], [581, 13]]);
  }, 120000);
});
