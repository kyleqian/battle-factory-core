// syn1 (docs/aud251-s11-scoreboard-refresh.md, section "syn1"): the Synchronize-reflected status (BattleScript_SynchronizeActivates -> MoveEffectParalysis/Poison/Burn) played its status SE 6-8 rows early in Scene ON.
// ROM SE rows from labs tools/battle-lab/syn1-{synchronize-thunderwave,toxic-s1,willowisp-s1}-on.json (Snorlax with Thick Fat / Thunder Wave onto a Synchronize holder; Immunity/Flash Fire would prevent the reflection).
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

describe("syn1: Synchronize-reflected status SE timing (Scene ON)", () => {
  it("Thunder Wave: reflected paralysis SE 119 at 211 and 373 (ROM)", () => {
    expect(sounds("syn1-synchronize-thunderwave-on", "on", [119]).filter(([f]) => f > 200)).toEqual([[211, 119], [373, 119]]);
  }, 120000);

  it("Toxic: reflected poison SE 148 at 629..699 (ROM)", () => {
    expect(sounds("syn1-toxic-s1-on", "on", [148]).filter(([f]) => f >= 600 && f < 800)).toEqual([[629, 148], [643, 148], [657, 148], [671, 148], [685, 148], [699, 148]]);
  }, 120000);

  it("Will-O-Wisp: reflected burn SE 144 at 442 and 578 (ROM)", () => {
    expect(sounds("syn1-willowisp-s1-on", "on", [144]).filter(([f]) => f >= 400 && f < 700)).toEqual([[442, 144], [578, 144]]);
  }, 120000);
});
