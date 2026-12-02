// dit1 (ISSUES #219 / S11): a Disabled-blocked move prints BattleScript_MoveUsedIsDisabled's `printstring STRINGID_PKMNMOVEISDISABLED` (battle_scripts_1.s:3354, attackcanceler jumps there like MoveUsedIsTaunted), a next-action
// transition print. Without the id in ACTION_TRANSITION_NEXT_PRINTS the box opened 11 rows before the ROM's first glyph (lab tools/integration/dit1/mklabs.py -> tools/battle-lab/dit1-dis-plr-{on,off}, seed 3, both scenes).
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


const BLOCKED_PRINT: ReadonlyArray<readonly [string, "on" | "off", number]> = [
  ["dit1-dis-plr-on", "on", 1804], // the faster foe Disables the player's Tackle after it was selected, Scene ON
  ["dit1-dis-plr-off", "off", 1722],
];

describe("dit1: the Disabled-blocked move's print is an action-transition print (ROM first-glyph rows)", () => {
  it("STRINGID_PKMNMOVEISDISABLED is in ACTION_TRANSITION_NEXT_PRINTS", () => {
    expect(ACTION_TRANSITION_NEXT_PRINTS.has("STRINGID_PKMNMOVEISDISABLED")).toBe(true);
  });
  for (const [lab, scene, row] of BLOCKED_PRINT) {
    it(`${lab}: the blocked-move print opens on the ROM's row ${row}`, () => {
      expect(run(lab, 0, scene).prints).toContain(row);
    }, 240000);
  }
});
