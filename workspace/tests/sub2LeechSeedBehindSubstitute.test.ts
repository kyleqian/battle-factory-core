// sub2 (docs/aud251-s11-scoreboard-refresh.md "sub2"): the Scene ON Leech Seed drain (B_ANIM_LEECH_SEED_DRAIN) of a battler behind its Substitute. TryHandleLaunchBattleTableAnimation
// (battle_gfx_sfx_util.c:458-520) skips every table animation outside ShouldAnimBeDoneRegardlessOfSubstitute behind a Substitute, so the ROM plays no drain SEs and the controller completes at once.
// ROM labs tools/integration/sub2/genLabs.py (labCompare.sh): sub2-seed-on = Double Team + Leech Seed (turn 1, drain SE 180 / 142 x8 / 179), then Substitute (turns 2-3: no drain SEs, the drain
// print on the ROM row). Before the edit the ON engine played 20 extra SEs and held the command ~207 rows (print +207 / +204).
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

describe("Leech Seed drain behind a Substitute (sub2)", () => {
  it("sub2-seed-on: only the unprotected turn-1 drain plays its SEs (180 x1, 142 x8, 179 x1)", { timeout: 180_000 }, () => {
    const counts = seCounts("sub2-seed-on", "on");
    expect(counts.get(180)).toBe(1);
    expect(counts.get(142)).toBe(8);
    expect(counts.get(179)).toBe(1);
  });
  it("sub2-seed-off: Scene OFF has no drain SEs at all", { timeout: 180_000 }, () => {
    const counts = seCounts("sub2-seed-off", "off");
    expect(counts.get(180)).toBeUndefined();
    expect(counts.get(142)).toBeUndefined();
  });
});
