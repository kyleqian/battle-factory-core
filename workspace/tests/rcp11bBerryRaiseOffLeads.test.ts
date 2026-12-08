// rcp11b (docs/aud251-s11-scoreboard-refresh.md "rcp11"): Scene OFF stat-raise berry right after a Sunny Day tick's print or a fainted slot's replacement. BattleScript_BerryStatRaiseEnd2's held-item
// `playanimation` is a 33-row Pausex20 the engine did not hold after these predecessors (bsr1 owns the Rain tick, bsr3 the Wish / White Herb prints). ROM labs tools/integration/rcp11/mklabsb.py (labCompare.sh --scene off):
// Sunny Day then the berry holder's Liechi SE 239 at 536 (player) / 2054 (foe); the player's Liechi Rattata after the foe lead's replacement SE 239 at 998.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, rngSeed?: number, scene?: "on" | "off", romTrainer?: boolean) => Engine };

function seFrames(lab: string, id: number, seed?: number): number[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), seed, "off", true);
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

describe("Scene OFF stat berry after a Sunlight tick / a faint replacement (rcp11b)", () => {
  it("rcp11-bsr-sun-plr-off: Sunny Day tick, then the player's Liechi: SE 239 on the ROM row 536 (was 43 early)", { timeout: 180_000 }, () => expect(seFrames("rcp11-bsr-sun-plr-off", 239)).toEqual([536]));
  it("rcp11-bsr-sun-foe-off: the foe's Liechi: SE 239 on the ROM row 2054", { timeout: 180_000 }, () => expect(seFrames("rcp11-bsr-sun-foe-off", 239)).toEqual([2054]));
  it("rcp11-bsr-fnt-plr-off: the foe lead's replacement, then the player's Liechi: SE 239 on the ROM row 998 (was 34 early)", { timeout: 180_000 }, () => expect(seFrames("rcp11-bsr-fnt-plr-off", 239)).toEqual([998]));
});
