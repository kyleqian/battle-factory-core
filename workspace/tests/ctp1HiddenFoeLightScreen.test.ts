// ctp1 (fix74; docs/aud251-s11-scoreboard-refresh.md "ctp1"): the player's Light Screen at a semi-invulnerable foe ends its Scene ON body 2 rows sooner on the ROM (the age-68 / 69 lag frames drop),
// so every later row of the turn moved 2 earlier. ROM labs sdt1-foedig-on / sdt1-foefly-on (Scene ON): Light Screen SE 207, then the foe's strike-turn SEs.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick, type SoundEvent } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, seed: number | undefined, scene: "on" | "off", extra?: boolean) => any;
};

function seRows(labName: string, seed: number, ids: readonly number[]): Array<[number, number]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${labName}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${labName}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on", true);
  const events: SoundEvent[] = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    events.push(...result.events);
  }
  return events.filter((e) => e.id !== null && ids.includes(e.id)).map((e) => [e.id!, e.frame]);
}

describe("ctp1: player Light Screen at a hidden foe", () => {
  it("sdt1-foedig-on: the Light Screen SE and the strike-turn SEs after it are the ROM's frames (ROM 1819, 2062, 2100; labCompare --match-damage seed 2)", () => {
    expect(seRows("sdt1-foedig-on", 2, [207, 141, 13]).slice(0, 3)).toEqual([[207, 1819], [141, 2062], [13, 2100]]);
  });
});
