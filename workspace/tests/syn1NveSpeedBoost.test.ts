// syn1 (docs/aud251-s11-scoreboard-refresh.md, section "syn1"): Speed Boost after a NOT VERY EFFECTIVE hit on the holder (lab tools/battle-lab/syn1-nve-plr-ninjask-on.json, Karate Chop onto Ninjask; T2X s4037 d20).
// ROM: SE 239 at 584 (the engine was 575): the spk1 super-effective chain (pause 9 ON) also applies to the "not very effective" head.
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

function sounds(name: string, scene: "on" | "off", ids: readonly number[]): Array<[number, number]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene);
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

describe("syn1: Speed Boost after a not very effective head", () => {
  it("Scene ON: SE 239 (Speed Boost) at 584", () => {
    expect(sounds("syn1-nve-plr-ninjask-on", "on", [239]).slice(-1)).toEqual([[584, 239]]);
  }, 120000);
});
