// lfo1 (ISSUES #219 / S11; Scene OFF labs tools/battle-lab/lfo1-fo-s{1,3}-off.json from tools/integration/lfo1/makeLabs.py and tsb1-lpt-s8-off.json): the end-turn Leftovers heal print after a recoil move
// (BattleScript_DoRecoil -> MoveEnd -> ItemHealHP_End2 -> ItemHealHP_Ret+0xa) was +4 rows late; ROM first-glyph rows from labCompare (engine seeds from --match-damage: 66 / 171; tsb1 s8 seed 61).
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

/** Every message command's first-glyph frame (start + leadFrames). */
function run(name: string, seed: number, scene: "on" | "off") {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const prints: number[] = [];
  const hp: Array<{ frame: number; timing: unknown }> = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    state = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons)).result;
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const cmd = res?.segments?.[res.segmentIndex]?.commands?.[res.commandIndex];
    const key = cmd === undefined || res.lifecycle?.phase !== "presenting" ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (key === "") continue;
    if (cmd.type === "message") prints.push(state.frame + (cmd.leadFrames ?? 0));
    if (cmd.type === "hp") hp.push({ frame: state.frame, timing: cmd.timing });
  }
  return { prints, hp };
}



describe("lfo1: the end-turn Leftovers heal print after a recoil move (ROM rows, Scene OFF)", () => {
  it("Leftovers print 600 after the foe's Double-Edge recoil (lfo1-fo-s1-off, not 604)", () => {
    expect(run("lfo1-fo-s1-off", 124482551, "off").prints).toContain(600);
  });
  it("Leftovers prints 600 and 2010 after two Double-Edge recoils (lfo1-fo-s3-off, not 604 / 2014)", () => {
    const { prints } = run("lfo1-fo-s3-off", 2433557815, "off");
    expect(prints).toContain(600);
    expect(prints).toContain(2010);
  });
  it("Leftovers print 596 after the recoil chain in the tsb1 Lum / Solar Beam lab (not 600)", () => {
    expect(run("tsb1-lpt-s8-off", 1699966054, "off").prints).toContain(596);
  });
});
