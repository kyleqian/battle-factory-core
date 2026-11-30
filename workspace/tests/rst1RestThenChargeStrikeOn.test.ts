// rst1 (ISSUES #219 / S11; Scene ON labs tools/battle-lab/rst1-pl-{dig,sb,rw}-s*-on.json from tools/integration/rst1/makeLabs.py): the foe's Dig / Solar Beam / Razor Wind strike turn right after the
// player's Rest (BattleScript_PresentHealTarget -> MoveEnd -> the effect script's second-turn rows -> HitFromAtkString) took the two-turn "press + 6 + u" lead on top of the action transition, so the strike's used
// print and every SE of it were 17 (Dig 11 + 6) / 18 (Solar Beam 12 + 6) / 15 (Razor Wind 9 + 6) rows late. Rest is a modelled body (bdt1: heal print tail to MoveEnd), not a placeholder. ROM rows from labCompare (rst1 labs).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: number | undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function seFramesAfter(name: string, from: number, ids: readonly number[]): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const out: number[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const tickOut = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = tickOut.result;
    for (const e of tickOut.events) if (e.kind === "se" && e.id !== null && ids.includes(e.id) && e.frame >= from) out.push(e.frame);
  }
  return out;
}

describe("rst1: a two-turn move's strike turn after the player's Rest (ROM rows, Scene ON)", () => {
  it("Dig strike: SE 141 1712 and SE 13 1750 (rst1-pl-dig-s1-on, not 1729 / 1767)", () => {
    expect(seFramesAfter("rst1-pl-dig-s1-on", 1500, [141, 13])).toEqual([1712, 1750]);
  });
  it("Dig strike, second seed: SE 141 / 13 at the same rows (rst1-pl-dig-s3-on)", () => {
    expect(seFramesAfter("rst1-pl-dig-s3-on", 1500, [141, 13])).toEqual([1712, 1750]);
  });
  it("Solar Beam strike: SE 13 at 1927 (rst1-pl-sb-s1-on, not 1945)", () => {
    expect(seFramesAfter("rst1-pl-sb-s1-on", 1500, [13])).toEqual([1927]);
  });
  it("Razor Wind strike: SE 160 x3 at 1695 / 1699 / 1703 and SE 13 at 1760 (rst1-pl-rw-s1-on)", () => {
    expect(seFramesAfter("rst1-pl-rw-s1-on", 1500, [160, 13])).toEqual([1695, 1699, 1703, 1760]);
  });
});
