// frz1: BattleScript_MoveUsedIsFrozen (`printstring; waitmessage; statusanimation FRZ`) on real freezes staged by an Ice Beam hit (ROM labs frz1-{after,first}-s1-on, labCompare.sh, ENGINE_RNG_SEED = the seed below).
// (A) The frozen print joins ACTION_TRANSITION_NEXT_PRINTS: after the freezing body the head was 11-16 rows early; the head print is now within 4 / 1 rows of the ROM (1777 / 1152).
// (C) Scene OFF: see the last describe. (B) The print -> SE 137 (FRZ) gap is the ROM's 92 rows (the asleep head's fitted 93 was one row long; lead rows PRE_MOVE_FROZEN_STATUS_ANIMATION_LEAD_ROWS).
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

const CASES: ReadonlyArray<readonly [string, number, number, number, number]> = [
  // lab, engine seed, frozen head first glyph (ROM), SE 137 (ROM), engine head first glyph
  ["frz1-after-s1-on", 529, 1777, 1869, 1777],
  ["frz1-first-s1-on", 124482551, 1152, 1244, 1153],
];

describe("frz1: the frozen-solid head is on the ROM's rows", () => {
  for (const [lab, seed, romPrint, romSe, enginePrint] of CASES) {
    it(`${lab}: head print ${enginePrint} (ROM ${romPrint}), print -> SE 137 gap ${romSe - romPrint}`, () => {
      const result = run(lab, seed, "on");
      expect(result.prints).toContain(enginePrint);
      expect(result.se[137]).toContain(enginePrint + (romSe - romPrint));
    }, 240000);
  }
});

// Scene OFF skips the FRZ animation (HITMARKER_NO_ANIMATIONS): the head wait is the plain 64 rows, so the next action's print (ROM 1259) is ENG +1, the head's own offset (it was +4).
describe("frz1: Scene OFF frozen head", () => {
  it("frz1-first-s1-off: head print 1153 (ROM 1152), next action's print 1260 (ROM 1259)", () => {
    const result = run("frz1-first-s1-off", 124482551, "off");
    expect(result.prints).toContain(1153);
    expect(result.prints).toContain(1260);
  }, 240000);
});
