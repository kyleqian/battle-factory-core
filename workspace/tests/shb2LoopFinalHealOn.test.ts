// shb2 (docs/aud251-s11-scoreboard-refresh.md "shb2", t2k27 lead 1): Scene ON Shell Bell heal of a multi-hit loop's LAST hit -> BattleScript_MultiHitPrintStrings HITXTIMES print.
// ROM rows (labCompare --match-damage, ENGINE_RNG_SEED 41; mhc1-sc-player-s1-on): last Shell Bell chain SE 102 at 1139, HITXTIMES print (MultiHitPrintStrings+0x1c) 1302, Speed Boost SE 239 at 1398.
// The engine opened the print 11 rows early (the heal's hp command used the non-loop tail); the oxr1 tail (Scene OFF) now also runs in Scene ON.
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

describe("shb2: Scene ON loop-final Shell Bell heal -> HITXTIMES print", () => {
  // ROM gap 259 / 263 (opponent: SE 102 at 1143, SE 239 at 1406); the engine was 238 / 242, then 249 / 253 with the print fixed alone; the last 10 is the Speed Boost entry after the print (shb2 1b).
  it.each([["mhc1-sc-player-s1-on", 259], ["mhc1-sc-opponent-s1-on", 263]] as const)("%s (seed 41): last Shell Bell chain SE 102 -> Speed Boost SE 239 gap %i", (name, gap) => {
    const rows = sounds(name, 41, [102, 239]);
    const lastItem = rows.filter(([, id]) => id === 102).pop()!;
    const boost = rows.find(([, id]) => id === 239)!;
    expect(boost[0] - lastItem[0]).toBe(gap);
  }, 120000);
});
