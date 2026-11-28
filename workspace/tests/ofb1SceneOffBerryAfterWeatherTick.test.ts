// ofb1 (docs/aud251-s11-scoreboard-refresh.md "ofb1"): Scene OFF stat-raise berry taken to its pinch HP by the Sandstorm tick. BattleScript_BerryStatRaiseEnd2 waits a Pausex20 (33 rows)
// after the loop's ContinuesEnd: ROM labs tools/integration/ofb1/genLabs.py (labCompare.sh --scene off): SE 239 at 807 (player carrier, tick row 756 -> StatUp+0x7 803) / 2325 (foe carrier).
// Before the edit the raise was 44 rows early (763 / 2281). Shell Bell heal then the berry (ofb1-sb{p,f}-*): the heal's `datahpupdate` row 497 -> StatUp+0x7 542 (SE 546 foe carrier / 550 player carrier;
// the engine's raise was 43 rows early) and the print 620, one row after the command's hold as sse1's.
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

const se239 = (lab: string): number[] => seFrames(lab, 239);

describe("Scene OFF stat berry after a weather tick / Shell Bell heal (ofb1)", () => {
  for (const berry of ["liechi", "salac", "petaya"]) {
    it(`ofb1-swp-${berry}-off: SE 239 on the ROM row 807`, { timeout: 180_000 }, () => expect(se239(`ofb1-swp-${berry}-off`)).toEqual([807]));
    it(`ofb1-swf-${berry}-off: SE 239 on the ROM row 2325`, { timeout: 180_000 }, () => expect(se239(`ofb1-swf-${berry}-off`)).toEqual([2325]));
    it(`ofb1-sbf-${berry}-off: SE 239 on the ROM row 546 after the Shell Bell heal`, { timeout: 180_000 }, () => expect(se239(`ofb1-sbf-${berry}-off`)).toEqual([546]));
    it(`ofb1-sbp-${berry}-off: SE 239 on the ROM row 550 after the Shell Bell heal`, { timeout: 180_000 }, () => expect(se239(`ofb1-sbp-${berry}-off`)).toEqual([550]));
  }
});

// ofb1: the Wish cast turn's Pausex20 (EffectWish+0x9 attackanimation -> MoveEnd rows) delays the end-turn Sandstorm tick: ROM wsh4-s{20,50}-off, cast print 2142, tick print 2207 (the engine ran it 47 rows early); its hit SE 13 rows 2405 / 2562.
describe("Scene OFF Wish cast turn then the weather tick (ofb1)", () => {
  for (const lab of ["wsh4-s20-off", "wsh4-s50-off"]) {
    it(`${lab}: the cast turn's tick SE 13 on the ROM rows 2405 / 2562`, { timeout: 180_000 }, () => {
      const frames = seFrames(lab, 13);
      expect(frames).toContain(2405);
      expect(frames).toContain(2562);
    });
  }
});
