// wsh4 (docs/wsh4-wish-heal-chain.md): a Wish heal that follows a hit on the Wisher (hp bar, HitFromAtkAnimation, two MoveEnd, BattleScript_WishComesTrue) starts its heal animation on the ROM row.
// ROM labs (labCompare.sh --scene on --match-damage): wsh4-p28-on SE 140 / 179 at 1275 / 1350 (exact); wsh4-x40-on 1486 / 1561 (the engine's hit SE 13 is 2 rows late, 1358 vs 1356, and the heal chain stays 130 / 205 rows after it as in the ROM).
// Before the edit the heal SE rows were 10 rows early after a long bar (x40: 1478 / 1553).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, rngSeed?: number, scene?: "on" | "off", romTrainer?: boolean) => Engine };

function seFrames(lab: string, scene: "on" | "off", ids: readonly number[]): Record<number, number[]> {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  const frames: Record<number, number[]> = Object.fromEntries(ids.map((id) => [id, []]));
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && ids.includes(e.id)) frames[e.id]!.push(e.frame);
  }
  return frames;
}

describe("Wish heal after a hit on the Wisher (wsh4)", () => {
  it("wsh4-p28-on: SE 140 / 179 on the ROM rows 1275 / 1350", { timeout: 180_000 }, () => {
    const rows = seFrames("wsh4-p28-on", "on", [140, 179]);
    expect([rows[140], rows[179]]).toEqual([[1275], [1350]]);
  });

  it("wsh4-x40-on: SE 140 / 179 sit 130 / 205 rows after the hit's SE 13 (ROM 1486 / 1561 after 1356)", { timeout: 180_000 }, () => {
    const rows = seFrames("wsh4-x40-on", "on", [13, 140, 179]);
    const hit = rows[13]!.at(-1)!;
    expect([rows[140]![0]! - hit, rows[179]![0]! - hit]).toEqual([130, 205]);
  });
});
