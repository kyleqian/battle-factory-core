// fsk1 (ISSUES #219 / S11, T2X s7778 d4): a foe fainted by the delayed Future Sight hit runs BattleScript_DoFutureAttackHit+0x13 / FutureAttackEnd (10 rows to GiveExp) where a move hit runs MoveEnd (7 rows
// plus two presented receipts), so the faint summary's SE 114 is the faint box's press + 28 (a damage KO: + 25) and the engine's lead was 5 rows short. ROM SE rows: labs tools/integration/fsk1/mklabs.py
// -> tools/battle-lab/fsk1-fs-{on,off}.json, labCompare.sh --match-damage (ENGINE_RNG_SEED 0 matches the ROM's two hits), both scenes.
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



const SUMMARY_SE: ReadonlyArray<readonly [string, "on" | "off", number, number]> = [
  ["fsk1-fs-on", "on", 2120, 2277], // SE 114 (the foe's replacement summary) and SE 15 (the ball open) after the Future Sight KO
  ["fsk1-fs-off", "off", 1763, 1920],
];

describe("fsk1: the faint summary after a Future Sight KO sits on the ROM's SE 114 / SE 15 rows", () => {
  for (const [lab, scene, se114, se15] of SUMMARY_SE) {
    it(`${lab}: SE 114 ${se114}, SE 15 ${se15}`, () => {
      const { se } = run(lab, 0, scene);
      expect(se[114]).toContain(se114);
      expect(se[15]).toContain(se15);
    }, 240000);
  }
});
