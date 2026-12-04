// lvd1 (docs/aud251-s11-scoreboard-refresh.md "lvd1"): after a hit, the Color Change print (BattleScript_ColorChangeActivates) holds the hp -> print rows like the other hit-effect prints.
// Before: the print came right after the hp bar, 11 rows early, and every later row of the action (the Kecleon's Seismic Toss / Tackle SE) carried the -11 (ROM SE 13 385 / 379, ENG 374 / 368).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick, type SoundEvent } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: undefined, scene: "on" | "off") => any;
};

function effectiveSeFrames(labName: string): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${labName}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${labName}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), undefined, "off");
  const events: SoundEvent[] = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    events.push(...result.events);
  }
  return events.filter((e) => e.id === 13).map((e) => e.frame);
}

describe("lvd1: Color Change print after a hit (Scene OFF, Dragon Rage into a Kecleon, then the Kecleon's move)", () => {
  it("lvd1-cc-seismic-off: the Seismic Toss hit SE is the ROM's frame (100, 385)", () => {
    expect(effectiveSeFrames("lvd1-cc-seismic-off")).toEqual([100, 385]);
  });
  it("lvd1-cc-tackle-off: the Tackle hit SE is the ROM's frame (100, 379)", () => {
    expect(effectiveSeFrames("lvd1-cc-tackle-off")).toEqual([100, 379]);
  });
  it("lvd1-cc-nightshade-off: the Night Shade lab keeps the ROM's single hit SE (100)", () => {
    expect(effectiveSeFrames("lvd1-cc-nightshade-off")).toEqual([100]);
  });
});
