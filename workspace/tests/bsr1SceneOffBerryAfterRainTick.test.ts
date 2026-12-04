// bsr1 (docs/aud251-s11-scoreboard-refresh.md "bsr1"): Scene OFF stat-raise berry right after a Rain tick's print (no hp bar). BattleScript_BerryStatRaiseEnd2's held-item
// `playanimation` is a 33-row Pausex20, so the raise starts 41 rows after RainContinuesOrEndsEnd. ROM labs tools/integration/bsr1/genLabs.py (labCompare.sh --scene off):
// rain continues, foe carrier SE 239 at 2055 / player carrier 532; rain stopped (turn 5) 5352. Before the edit the engine's raise was 43 / 43 / 40 rows early (T2N s7298 d7 -52, s7158 d6 -40).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

type Engine = ReturnType<typeof createInitialState>;
const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as { labBackedStage: (file: string, state: Engine, rngSeed?: number, scene?: "on" | "off", romTrainer?: boolean) => Engine };

function seFrames(lab: string, id: number): number[] {
  const request = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${lab}.json`, import.meta.url), "utf8")) as { trace: { segments: Array<{ frames: number }> } };
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), undefined, "off", true);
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

describe("Scene OFF stat berry after a Rain tick print (bsr1)", () => {
  for (const berry of ["liechi", "salac", "petaya"]) {
    it(`bsr1-rwf-${berry}-off: rain continues, foe carrier: SE 239 on the ROM row 2055`, { timeout: 180_000 }, () => expect(seFrames(`bsr1-rwf-${berry}-off`, 239)).toEqual([2055]));
    it(`bsr1-rwp-${berry}-off: rain continues, player carrier: SE 239 on the ROM row 532`, { timeout: 180_000 }, () => expect(seFrames(`bsr1-rwp-${berry}-off`, 239)).toEqual([532]));
    it(`bsr1-rwe-${berry}-off: the rain stops on the berry's turn: SE 239 on the ROM row 5352`, { timeout: 180_000 }, () => expect(seFrames(`bsr1-rwe-${berry}-off`, 239)).toEqual([5352]));
  }
});
