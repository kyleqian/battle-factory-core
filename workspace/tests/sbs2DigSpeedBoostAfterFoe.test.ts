// sbs2 (docs/aud251-s11-scoreboard-refresh.md "sbs2", score9 T2J ON seeds 4456 res19 / 3431 res1): the player's Dig charge turn after the faster Speed Boost foe's Slash, then the foe's
// end-of-turn Speed Boost (BattleScript_SpeedBoostActivates). ROM rows of the lab sbs2-digfoefirst-speedboost-on (labCompare, ENGINE_RNG_SEED 21 reproduces the ROM's damage):
// SE 175 x5 260 .. 396, "dug a hole" glyph 444, Speed Boost SE 239 543 and its print 617. sbs1's Skull Bash stat chain (stat row 3, stats-change hold 4, SE lead 0) leaked onto this
// STATS_CHANGE (the Speed Boost print landed on 621); before sbs1 the charge print's 3 hold rows put SE 239 / the print on 546 / 620.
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

function run(name: string, seed: number, upTo: number): { se: Array<[number, number]>; messages: number[] } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on");
  const se: Array<[number, number]> = [];
  const messages: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > upTo) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null) se.push([e.frame, e.id]);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = command === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last && key !== "" && command?.type === "message") messages.push(state.frame);
    last = key;
  }
  return { se, messages };
}

describe("sbs2: Dig charge turn after the foe's action, then Speed Boost (Scene ON)", () => {
  it("sbs2-digfoefirst-speedboost-on: the Dig SEs, Speed Boost SE 239 on ROM 543 and its print on ROM 617", () => {
    const { se, messages } = run("sbs2-digfoefirst-speedboost-on", 21, 740);
    expect(se.filter(([, id]) => id === 175).map(([f]) => f)).toEqual([260, 294, 328, 362, 396]);
    expect(se.filter(([, id]) => id === 239).map(([f]) => f)).toEqual([543]);
    expect(messages).toContain(617);
  }, 120000);
});
