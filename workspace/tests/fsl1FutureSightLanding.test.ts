// fsl1: the delayed Future Sight landing's two end-turn shapes against the ROM (labs tools/integration/fsl1/makeLabs.py -> tools/battle-lab/fsl1-*.json, eti2-fs-psn-{pl,fo}-*; ROM rows from labCompare, engine seeds matched to the ROM's accuracy roll):
// (1) the landing print (`BattleScript_MonTookFutureAttack`) right after a poison tick's DoTurnDmg bar opens 10 rows later (the hit's SE 189 / 184 / 13 follow it), both scenes;
// (2) a missing landing (`BattleScript_FutureAttackMiss`: `pause B_WAIT_TIME_SHORT; ... resultmessage`) prints "But it failed!" 38 rows after the took-attack print's first glyph, both scenes.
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

/** SE frames by id and every message command's first-glyph frame (start + leadFrames) of the lab's engine run. */
function run(name: string, _seed: number, scene: "on" | "off"): { se: Record<number, number[]>; prints: number[] } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const se: Record<number, number[]> = {};
  const prints: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null) (se[e.id] ??= []).push(e.frame);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key !== last) {
      last = key;
      if (key !== "" && cmd.type === "message") prints.push(state.frame + (cmd.leadFrames ?? 0));
    }
  }
  return { se, prints };
}

describe("fsl1: the Future Sight landing after a poison tick and a missed landing", () => {
  it("eti2-fs-psn-pl-on (ROM miss): took-attack print 3692, 'But it failed!' 3834", () => {
    expect(run("eti2-fs-psn-pl-on", 124482551, "on").prints.filter((f) => f > 3600 && f < 3900)).toEqual([3692, 3834]);
  }, 240000);
  it("eti2-fs-psn-pl-off (ROM miss): took-attack print 3550, 'But it failed!' 3692", () => {
    expect(run("eti2-fs-psn-pl-off", 124482551, "off").prints.filter((f) => f > 3500 && f < 3800)).toEqual([3550, 3692]);
  }, 240000);
  it("fsl1-fs-psn-fo-s2-on (the foe's landing, ROM miss): took-attack print 3655, 'But it failed!' 3793", () => {
    expect(run("fsl1-fs-psn-fo-s2-on", 653785646, "on").prints.filter((f) => f > 3600 && f < 3900)).toEqual([3655, 3793]);
  }, 240000);
  it("fsl1-fs-psn-pl-s3-on (ROM hit after the tick): SE 189 / 184 / 13 at 3805 / 3843, 3852 / 3967", () => {
    const { se } = run("fsl1-fs-psn-pl-s3-on", 2433557815, "on");
    expect([se[189]!.filter((f) => f > 3500), se[184]!.filter((f) => f > 3500), se[13]!.filter((f) => f > 3500)]).toEqual([[3805], [3843, 3852], [3967]]);
  }, 240000);
  it("fsl1-fs-nop-pl-s4-on (ROM miss, no tick in front): only the miss's pause is added (print 3620 -> 3762)", () => {
    expect(run("fsl1-fs-nop-pl-s4-on", 1, "on").prints.filter((f) => f > 3600 && f < 3900)).toEqual([3620, 3762]);
  }, 240000);
});

// fsl1 (b): a ROM lab starts a fresh battle, so both staged battlers carry isFirstTurn 1 (labBackedStageOptions `firstTurn`): the first Fake Out hits (SE 229 / 205 / 13, flinch) and only the later ones fail.
// Without it the lab engine failed the first Fake Out too ("But it failed!" on turn 1, no SE 229 / 205, the Harden after it one turn early).
describe("fsl1: a lab's first Fake Out hits and the later ones fail (ROM lab fsl1-fo-pl-s1-on)", () => {
  it("turn 1 hit: SE 229 / 205 at 66 / 82; turn 2 failure: used print 1503, 'But it failed!' 1560, Harden SE 120 at 1682", () => {
    const { se, prints } = run("fsl1-fo-pl-s1-on", 1, "on");
    expect([se[229], se[205]]).toEqual([[66], [82]]);
    expect(prints.filter((f) => f > 1400 && f < 1700)).toEqual([1503, 1560, 1652]);
    // Harden's second SE 120: ROM 1712 (labCompare fsl1-fo-pl-s1-on); fsw1's loopsewithpan +2 after a same-step MetallicShine moved it from 1710.
    expect(se[120]!.filter((f) => f > 1600 && f < 1800)).toEqual([1682, 1712]);
  }, 240000);
  it("fsl1-fo-pl-s1-off (Scene OFF): turn 1 hit SE 13 at 98 and no SE 229 / 205; failure prints 1503 / 1560", () => {
    const { se, prints } = run("fsl1-fo-pl-s1-off", 1, "off");
    expect([se[13]![0], se[229]]).toEqual([98, undefined]);
    expect(prints.filter((f) => f > 1400 && f < 1700).slice(0, 2)).toEqual([1503, 1560]);
  }, 240000);
});
