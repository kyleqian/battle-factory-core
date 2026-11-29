// btn2 (ISSUES #219 / S11, t2k17 lead 7): T2 s6079 d0 / T2Y s4287 d23 read Ice Beam -4 / -3 after an Earthquake. The window is a critical Earthquake with no effectiveness print: the hit-all loop's crit wait ends,
// then resultmessage / waitmessage / printstring rows precede the empty box's wait (4 rows the engine did not spend). Labs: tools/integration/btn2/makeLabs.py eq-ice-crit-{pl,fo} (Scope Lens Dugtrio Earthquake vs Snorlax Ice Beam; ROM crit seeds 15 / 5).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { ACTION_TRANSITION_NEXT_PRINTS } from "../src/engine/battleResolutionPresentation.ts";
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
// [lab, engine seed matching the ROM's crit damage, ROM crit print, ROM Ice Beam print, ROM Ice Beam first SE (183 Scene ON, 14 Scene OFF)] per scene.
const LABS: ReadonlyArray<readonly [string, number, "on" | "off", number, number, number]> = [
  ["btn2-eq-ice-crit-pl-s15-on", 1988, "on", 458, 559, 618],
  ["btn2-eq-ice-crit-pl-s15-off", 1988, "off", 281, 382, 448],
  ["btn2-eq-ice-crit-fo-s5-on", 2286, "on", 464, 565, 620],
  ["btn2-eq-ice-crit-fo-s5-off", 2286, "off", 287, 388, 450],
];
describe("btn2: Earthquake's critical hit (no effectiveness print) then the other side's Ice Beam", () => {
  for (const [lab, seed, scene, crit, ice, se] of LABS) {
    it(`${lab}: crit print ${crit}, Ice Beam print ${ice}, first SE ${se} (hit-all crit -> empty box handoff 4 rows)`, () => {
      const { se: ses, prints } = run(lab, seed, scene);
      expect(prints).toContain(crit);
      expect(prints).toContain(ice);
      expect(ses[scene === "on" ? 183 : 14]![0]).toBe(se);
    }, 240000);
  }
});
