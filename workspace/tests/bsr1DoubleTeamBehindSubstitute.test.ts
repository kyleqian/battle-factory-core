// bsr1 (docs/aud251-s11-scoreboard-refresh.md "bsr1"): Double Team's STATS_CHANGE SE 239 (Scene ON live move window). Behind a Substitute the ROM skips the stats table animation
// (TryHandleLaunchBattleTableAnimation, battle_gfx_sfx_util.c:468), so no SE 239; without one it plays every turn. ROM labs tools/integration/bsr1/genLabs.py (labCompare.sh):
// bsr1-dts-on ROM 21 SEs = Substitute + 2 x Double Team (9 x SE 135 each), no 239; bsr1-dt5-on / -off ROM 239 every turn. Before the edit the ON engine played 2 extra 239 (T2N s3143 d11 / d15 / d19 / d23).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, rngSeed?: number, scene?: "on" | "off", romTrainer?: boolean) => Engine };

function seCounts(lab: string, scene: "on" | "off"): Map<number, number> {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  const counts = new Map<number, number>();
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null) counts.set(e.id, (counts.get(e.id) ?? 0) + 1);
  }
  return counts;
}

describe("Double Team stat SE behind a Substitute (bsr1)", () => {
  it("bsr1-dts-on: two Double Teams behind a Substitute play SE 135 x18 and no SE 239", { timeout: 180_000 }, () => {
    const counts = seCounts("bsr1-dts-on", "on");
    expect(counts.get(135)).toBe(18);
    expect(counts.get(239)).toBeUndefined();
  });
  it("bsr1-dts-off: Scene OFF plays no SE 239 behind a Substitute", { timeout: 180_000 }, () => expect(seCounts("bsr1-dts-off", "off").get(239)).toBeUndefined());
  it("bsr1-dt5-on: five Double Teams without a Substitute keep SE 239 every turn", { timeout: 180_000 }, () => expect(seCounts("bsr1-dt5-on", "on").get(239)).toBe(5));
  it("bsr1-dt5-off: Scene OFF keeps SE 239 every turn", { timeout: 180_000 }, () => expect(seCounts("bsr1-dt5-off", "off").get(239)).toBe(5));
});
