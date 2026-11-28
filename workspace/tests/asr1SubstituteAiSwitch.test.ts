// asr1 (docs/aud251-s11-scoreboard-refresh.md "asr1"): the foe AI's voluntary switch-out behind its own Substitute waits B_ANIM_SUBSTITUTE_TO_MON (40 script rows,
// `battle_controller_opponent.c` DoSwitchOutAnimation, behindSubstitute) before the ball return. ROM lab asr1-sub-ai-switch-on (labCompare.sh --scene on): the foe's "Withdrew" print
// at 3253, ball-return SE 15 at 3336, SE 114 at 3367, send-in SE 15 at 3523. Without the 40 rows the engine plays them at 3296 / 3327 / 3482.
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

describe("foe AI switch-out behind its own Substitute (asr1)", () => {
  it("asr1-sub-ai-switch-on: the foe's ball-return SE 15 / SE 114 land on the ROM rows 3336 / 3367, the send-in SE 15 on 3522 (ROM 3523)", { timeout: 180_000 }, () => {
    const rows = seFrames("asr1-sub-ai-switch-on", "on", [15, 114]);
    expect(rows[15]!.slice(-2)).toEqual([3336, 3522]);
    expect(rows[114]).toEqual([3367]);
  });
});
