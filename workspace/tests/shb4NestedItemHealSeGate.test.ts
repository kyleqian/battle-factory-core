// shb4 (docs/aud251-s11-scoreboard-refresh.md "shb4", t2o1 lead 3): a Shell Bell heal (BattleScript_ItemHealHP_Ret) between two hits of a multi-hit loop, Scene ON.
// The controller holds the held-item animation request while the hit's effectiveness SE still plays (IsBattleSEPlaying), so the heal's first SE 152 is SE 13 + 81 (SE 14 + 96) in every ROM hit,
// whatever the hit's hp bar length (ROM labs shb4-sc-*-on / shb4-pm-player-s2-on, T2O s9106 d14: 81 / 81, bar 9 to 13 HP).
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

function sounds(name: string, seed: number, ids: readonly number[]): Array<[number, number]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on");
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

const CASES = [
  ["shb4-sc-opponent-s1-on", 46, 81],
  ["shb4-sc-opponent-s3-on", 40, 81],
  ["shb4-sc-player-s2-on", 41, 81],
  ["shb4-pm-player-s2-on", 41, 96],
] as const;

describe("shb4: Scene ON nested Shell Bell heal waits for the hit's effectiveness SE", () => {
  it.each(CASES)("%s (seed %i): every hit's first SE 152 follows its effectiveness SE by %i rows", (name, seed, gap) => {
    const rows = sounds(name, seed, [12, 13, 14, 152]);
    const gaps: number[] = [];
    let effectiveness: number | null = null;
    for (const [frame, id] of rows) {
      if (id === 152) {
        if (effectiveness !== null) gaps.push(frame - effectiveness);
        effectiveness = null;
      } else effectiveness = frame;
    }
    expect(gaps.length).toBeGreaterThanOrEqual(2);
    expect(gaps).toEqual(gaps.map(() => gap));
  }, 120000);
});
