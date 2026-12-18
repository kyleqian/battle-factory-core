// eqd1 (ISSUES #219 / S11, t2k17 lead 7 follow-up; btn2 "Left"): a critical Earthquake with a super-effective result (Scope Lens Dugtrio vs Golem; the Earthquake KOs). The hit-all loop's
// `critmessage; waitmessage LONG; resultmessage; waitmessage LONG` spends the same 2 rows after the crit wait as `BattleScript_HitFromAtkAnimation` (CRIT_TO_RESULT_MESSAGE_HANDOFF_ROWS) before the
// result print's first glyph: the engine's result print and the faint cry after it ran 2 rows early. Labs: tools/integration/eqd1/makeLabs.py eq-ice-se-crit-{pl,fo} 15 (ROM crit seed 15; engine seed 18).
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
function run(name: string, seed: number, scene: "on" | "off"): { se: Record<number, number[]>; prints: number[] } {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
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
// [lab, engine seed matching the ROM's crit damage, scene, ROM crit print, ROM result (super effective) print, ROM faint cry SE 16].
const LABS: ReadonlyArray<readonly [string, number, "on" | "off", number, number, number]> = [
  ["eqd1-eq-ice-se-crit-pl-s15-on", 2480610143, "on", 472, 553, 709],
  ["eqd1-eq-ice-se-crit-pl-s15-off", 2480610143, "off", 295, 376, 532],
  ["eqd1-eq-ice-se-crit-fo-s15-on", 2480610143, "on", 476, 557, 713],
  ["eqd1-eq-ice-se-crit-fo-s15-off", 2480610143, "off", 299, 380, 536],
];
describe("eqd1: Earthquake's critical hit then its super-effective print (hit-all loop crit -> result handoff)", () => {
  for (const [lab, seed, scene, crit, result, faint] of LABS) {
    it(`${lab}: crit print ${crit}, result print ${result}, faint cry ${faint}`, () => {
      const { se: ses, prints } = run(lab, seed, scene);
      expect(prints).toContain(crit);
      expect(prints).toContain(result);
      expect(ses[16]![0]).toBe(faint);
    }, 240000);
  }
});
