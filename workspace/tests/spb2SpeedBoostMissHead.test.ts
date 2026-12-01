// spb2 (docs/aud251-s11-scoreboard-refresh.md, section "spb2"): the Speed Boost end-of-turn chain after a MISSED head (BattleScript_PrintMoveMissed -> BattleScript_MoveEnd ->
// BattleScript_SpeedBoostActivates), labs tools/battle-lab/spb2-kc-{player,opponent}-{on,off}.json (Ninjask digs, Primeape's Karate Chop misses the digger).
// ROM rows (spb2-kc-player-on): MoveEnd+0 at M = 500, SpeedBoostActivates+0 at M+8, its playanimation M+9, SE 239 at 513 (the engine was 507). The boundary after the print follows the T2X seed 4037 corpus probes
// (Scene ON: next SE rows -3 -> exact net of the +6 SE move; Scene OFF: the next turn's first hit was +5..+7); the Dig labs' own boundary is 3 rows longer and keeps that residual (ROM Dig strike SE 141 at 772, SE 13 at 610 OFF).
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

function sounds(name: string, scene: "on" | "off", ids: readonly number[]): Array<[number, number]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene);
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

describe("spb2: Speed Boost after a missed head", () => {
  it("Scene ON: SE 239 at 513 (ROM MoveEnd+0 500 -> SpeedBoostActivates+0 508 -> playanimation 509 -> SE 513), the Dig strike's SE 141 follows 3 rows (not 6) early", () => {
    expect(sounds("spb2-kc-player-on", "on", [239, 141]).slice(0, 2)).toEqual([[513, 239], [769, 141]]);
  }, 120000);

  it("Scene OFF: SE 239 at 349 (ROM 350), the next turn's first hit SE 13 at 606 (ROM 610; the 6-row boundary trim is the T2X corpus fit)", () => {
    expect(sounds("spb2-kc-player-off", "off", [239, 13]).slice(0, 2)).toEqual([[349, 239], [606, 13]]);
  }, 120000);
});
