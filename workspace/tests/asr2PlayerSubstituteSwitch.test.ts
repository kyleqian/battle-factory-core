// asr2 (docs/aud251-s11-scoreboard-refresh.md "asr2"): the PLAYER's voluntary switch-out behind its own Substitute waits B_ANIM_SUBSTITUTE_TO_MON (42 script rows,
// `battle_controller_player.c` DoSwitchOutAnimation, behindSubstitute) before the ball return, in both scenes. ROM labs asr2-psub-switch-{on,off} (labCompare.sh): the switch print at 1444,
// ball-return SE 15 at 1528, send-in SE 15 at 1627; the control without the Substitute (asr2-pnosub-switch-*) plays 1486 / 1585. Without the 42 rows the engine plays the Substitute lab at 1486 / 1585.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, rngSeed?: number, scene?: "on" | "off", romTrainer?: boolean) => Engine };

function seFrames(lab: string, scene: "on" | "off", id: number): number[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = request.trace.segments.reduce((n, s) => n + s.frames, 0);
  const frames: number[] = [];
  for (const advance of traceAdvances(request.trace.segments as never)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === id) frames.push(e.frame);
  }
  return frames;
}

describe("player switch-out behind its own Substitute (asr2)", () => {
  for (const scene of ["on", "off"] as const) {
    it(`asr2-psub-switch-${scene}: SE 15 on the ROM rows 1528 / 1627; the no-Substitute control stays on 1486 / 1585`, { timeout: 180_000 }, () => {
      expect(seFrames(`asr2-psub-switch-${scene}`, scene, 15)).toEqual([1528, 1627]);
      expect(seFrames(`asr2-pnosub-switch-${scene}`, scene, 15)).toEqual([1486, 1585]);
    });
  }
});
