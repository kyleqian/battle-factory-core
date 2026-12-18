// tsb1 (ISSUES #219 / S11; lab tools/battle-lab/tsb1-lpt-s8-on.json from tools/integration/tsb1/makeLabs.py, T2V s5090 d9): a cure berry called from a move's MoveEnd
// returns into MoveEnd (+0x6, +0x9 x5) before End2, so the next item heal's ItemHealHP_Ret+0x7 is 12 rows after the icon row (not 8): the chain after the Lum cure and the next hit's print were -4 rows early.
// ROM first-glyph rows from labCompare (Scene ON, engine seed 61 reproduces the ROM's damage and the foe's AI picks).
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

/** Every message command's first-glyph frame (start + leadFrames) and every hp command's start frame + timing. */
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


// [print rows after the cure berry's own print (BerryCureChosenStatusRet+0xc 2350): the Leftovers heal's print (ItemHealHP_Ret+0xa), the next hit's print (HitFromAtkString+0x1)]
describe("tsb1: the item heal after a MoveEnd cure berry (ROM rows, Scene ON)", () => {
  it("Leftovers heal print 2684 and the Solar Beam hit's print 2833 after the Lum cure (not 2680 / 2829)", () => {
    const { prints } = run("tsb1-lpt-s8-on", 1699966054, "on");
    expect(prints).toContain(2350);
    expect(prints).toContain(2684);
    expect(prints).toContain(2833);
  });
});
