// rsk1 (ISSUES #219 / S11): "X is hurt by Y's Rough Skin!" (BattleScript_RoughSkinActivates+0x10) right after the hit's own hp bar (no effectiveness / crit print between)
// follows the Rough Skin bar by E + 3 rows from the hp command: the hit's tail already ends on RoughSkinActivates+0xb, so the psm1 7-row lead (a faint print before the command) is spent.
// Without it the print was +7 (flc1-hb-rough-pl-s1) / +9..+10 rows late in both scenes. ROM first-glyph rows from labCompare (labs tools/integration/rsk1/makeLabs.py -> tools/battle-lab/rsk1-*).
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
function run(name: string, _seed: number, scene: "on" | "off") {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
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

// [lab, engine seed matching the ROM's damage, ROM Rough Skin print row Scene ON, Scene OFF, recoil hp tail: 3 right after the hit's bar, 10 after an effectiveness print (psm1)]
const AFTER_HIT_BAR: ReadonlyArray<readonly [string, number, number, number, number]> = [
  ["flc1-hb-rough-pl-s1", 0, 225, 208, 3], // Headbutt (flinch seed) into a Sharpedo, neutral
  ["rsk1-hb-pl-s3", 1, 226, 209, 3],
  ["rsk1-bite-pl-s1", 1, 258, 248, 10], // very not effective: the effectiveness print precedes the hit's bar, none follows it
];

describe("rsk1: the Rough Skin recoil print after the hit's own bar (ROM rows)", () => {
  for (const [lab, seed, on, off, tail] of AFTER_HIT_BAR) {
    it(`${lab}: Rough Skin print ${on} (Scene ON) / ${off} (Scene OFF), recoil hp tail ${tail}`, () => {
      for (const [scene, row] of [["on", on], ["off", off]] as const) {
        const { prints, hp } = run(`${lab}-${scene}`, seed, scene);
        expect(prints).toContain(row);
        expect(hp.at(-1)!.timing).toEqual({ minimumFrames: 0, tailFrames: tail });
      }
    });
  }
});
