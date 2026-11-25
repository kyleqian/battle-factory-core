// cbf1 (docs/aud251-s11-scoreboard-refresh.md "cbf1", t2k11 class 8): the hit-all loop's EMPTYSTRING3 box (`printstring; waitmessage 1; tryfaintmon`) before a KO opens the faint cry one row earlier
// than the generic print anchor (BattleScript_DoHitAllWithUndergroundBonus, Earthquake / Magnitude); eqh1 folded the result-message case into the same +1 (the result print's handoff to the box moved 2 rows later, tests/eqh1HitAllResultHandoff.test.ts).
// ROM (labCompare): cbf1-eqko-on cry 377 / SE 16 443, cbf1-eqko-off 200 / 266 (foe Earthquake KOs a level-12 Rattata, neutral hit: engine was +1), issue129-kingsrock-eq-ko-off cry 82 at 369 / SE 16 435
// (super effective result message first: engine was -1).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: undefined, scene: "on" | "off") => any;
};

function soundFrames(name: string, scene: "on" | "off", ids: readonly number[]): Array<[number, number]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene);
  const out: Array<[number, number]> = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if ((e.kind === "se" || e.kind === "cry") && e.id !== null && ids.includes(e.id)) out.push([e.frame, e.kind === "cry" ? -e.id : e.id]);
  }
  return out;
}

describe("cbf1: the hit-all KO box opens the faint cry on the ROM rows", () => {
  it("cbf1-eqko-on: cry 19 at 377, SE 16 at 443", () => {
    expect(soundFrames("cbf1-eqko-on", "on", [19, 16]).filter(([, id]) => id === -19 || id === 16)).toEqual([[377, -19], [443, 16]]);
  }, 120000);
  it("cbf1-eqko-off: cry 19 at 200, SE 16 at 266", () => {
    expect(soundFrames("cbf1-eqko-off", "off", [19, 16])).toEqual([[200, -19], [266, 16]]);
  }, 120000);
  it("issue129-kingsrock-eq-ko-off: cry 82 at 369, SE 16 at 435 (after a result message)", () => {
    expect(soundFrames("issue129-kingsrock-eq-ko-off", "off", [82, 16]).slice(0, 2)).toEqual([[369, -82], [435, 16]]);
  }, 120000);
});
