// fsk1 lead B (tnt1 Left 1): after the Taunt-blocked print's press the ROM's printer releases 2 rows later than the engine's trailing `\p` hold, so the weather tick (print ROM 3142, SE 219 3230,
// both scenes; labs tnt1-taunt-sand-foe-{on,off}, labCompare.sh --match-damage, DAMAGE same) sat 2 rows early (ENG 3140 / 3228).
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

/** Every message command's first-glyph frame (start + leadFrames) of the lab's engine run. */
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




const TICKS: ReadonlyArray<readonly [string, "on" | "off", number]> = [
  ["tnt1-taunt-sand-foe-on", "on", 3230],
  ["tnt1-taunt-sand-foe-off", "off", 3230],
];

describe("fsk1: the weather tick after a Taunt-blocked print's press is on the ROM's rows", () => {
  for (const [lab, scene, se219] of TICKS) {
    it(`${lab}: tick print 3142, SE 219 ${se219}`, () => {
      const { se, prints } = run(lab, 0, scene);
      expect(prints).toContain(3142);
      if (scene === "on") expect(se[219]).toContain(se219);
    }, 240000);
  }
});
