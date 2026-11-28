// ofb2 (docs/aud251-s11-scoreboard-refresh.md "ofb2"): Scene ON stat-raise berry after a Sandstorm tick (ofb1-sw{p,f}-*-on, Seismic Toss foe so no Dragon Rage +2 is inherited).
// BattleScript_BerryStatRaiseEnd2 in ON: the held-item general-animation, then the `stat` / stats-change commands. ROM SE 239 rows 1507 (player carrier) / 3075 (foe carrier); the engine's raise was 3 rows late
// (nominal 47 rows after the last SE 152 against the ROM's 44) and its tick lead was the action's used-print lead instead of the held-item animation's script lead; the print follows the raise by 74 rows (ROM 1581 / 3149).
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
  let state: Engine = labBackedStage(`${lab}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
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

const se239 = (lab: string): number[] => seFrames(lab, 239);

describe("Scene ON stat berry after a weather tick (ofb2)", () => {
  for (const berry of ["liechi", "salac", "petaya"]) {
    it(`ofb1-swp-${berry}-on: SE 239 on the ROM row 1507`, { timeout: 180_000 }, () => expect(se239(`ofb1-swp-${berry}-on`)).toEqual([1507]));
    it(`ofb1-swf-${berry}-on: SE 239 on the ROM row 3075`, { timeout: 180_000 }, () => expect(se239(`ofb1-swf-${berry}-on`)).toEqual([3075]));
  }
});
