// sbs1 (docs/aud251-s11-scoreboard-refresh.md "sbs1", ISSUES #219): Move_GROWL ends with SoundTask_WaitForCry after SoundTask_PlayDoubleCry, so the
// stat-down SE 245 after Growl (BattleScript_StatDownDoAnim's STATS_CHANGE playanimation) follows the attacker's cry: ROM labs, first action, Scene ON.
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

function firstSe(name: string, id: number): number | undefined {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on");
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === id) return e.frame ?? undefined;
  }
  return undefined;
}

describe("sbs1: Growl waits for the attacker's cry, Scene ON", () => {
  // [lab, attacker species (cry frames), ROM SE 245 frame]
  it.each([
    ["sbs1-growl-s215-on", 215, 122],
    ["sbs1-growl-s200-on", 200, 129],
    ["sbs1-growl-s25-on", 25, 140],
    ["sbs1-growl-s6-on", 6, 149],
    ["pml1-sb-pstat-on", 169, 158],
    ["pml1-sb-ostat-on", 169, 154],
    ["sbs1-growl-s65-on", 65, 184],
    ["sbs1-growl-s124-on", 124, 189],
  ])("%s (species %i): SE 245 on ROM frame %i (within 1 row)", (name, _species, rom) => {
    const frame = firstSe(name, 245);
    expect(frame).toBeDefined();
    expect(Math.abs(frame! - rom)).toBeLessThanOrEqual(1);
  }, 60000);
});
