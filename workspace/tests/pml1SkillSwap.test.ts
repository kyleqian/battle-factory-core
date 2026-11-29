// pml1 (docs/aud251-s11-scoreboard-refresh.md "pml1", lead 5/c): Skill Swap (285) is an S-lead body (data/battle_anim_scripts.s Move_SKILL_SWAP: SE_M_SKILL_SWAP x3 after the leading wait rows).
// ROM labs: the three SE 217 fall 4 rows earlier than the old plain body put them, and the following message print (271 / 269) sits after the 3-row lead + 4-row script tail - 1 trail row.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: undefined, scene: "on" | "off") => any;
};

function seFrames(name: string): Map<number, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on");
  const out = new Map<number, number[]>();
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && e.frame !== null) out.set(e.id, [...(out.get(e.id) ?? []), e.frame]);
  }
  return out;
}

describe("pml1: Skill Swap, Scene ON", () => {
  it.each([
    ["prep22-skill-swap-alt-player-alakazam-golem", [114, 138, 163]],
    ["prep33-skill-swap-alt-player-espeon-weezing", [112, 136, 161]],
  ])("%s: the three SE 217 on the ROM's frames", (name, frames) => {
    expect(seFrames(name).get(217)).toEqual(frames);
  }, 60000);
});
