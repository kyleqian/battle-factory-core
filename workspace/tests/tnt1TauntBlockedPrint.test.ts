// tnt1 (ISSUES #219 / S11, T2X s6687 d7): a Taunt-blocked status move prints BattleScript_MoveUsedIsTaunted's `printstring STRINGID_PKMNCANTUSEMOVETAUNT` (battle_scripts_1.s:3580, attackcanceler jumps
// there like MoveUsedIsConfused) instead of the used print, so it is a next-action transition print like the other pre-move prints. Without the id in ACTION_TRANSITION_NEXT_PRINTS the box opened
// 12 rows before the ROM's first glyph (labs tools/integration/tnt1/mklabs.py -> tools/battle-lab/tnt1-taunt-*, ROM first-glyph rows from labCompare --scene both, both scenes), and the `\p` press landed 17 frames early.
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
  ["tnt1-taunt-sand-foe-on", "on", 1842], // the foe's Harden blocked with the sandstorm ticking (the corpus shape), Scene ON
  ["tnt1-taunt-sand-foe-off", "off", 1738],
  ["tnt1-taunt-plr-on", "on", 300], // the faster foe Taunts, the player's Harden is blocked
  ["tnt1-taunt-plr-off", "off", 196],
];

describe("tnt1: the Taunt-blocked status move's print is an action-transition print (ROM first-glyph rows)", () => {
  it("STRINGID_PKMNCANTUSEMOVETAUNT is in ACTION_TRANSITION_NEXT_PRINTS", () => {
    expect(ACTION_TRANSITION_NEXT_PRINTS.has("STRINGID_PKMNCANTUSEMOVETAUNT")).toBe(true);
  });
  for (const [lab, scene, row] of BLOCKED_PRINT) {
    it(`${lab}: the blocked-move print opens on the ROM's row ${row}`, () => {
      expect(run(lab, 0, scene).prints).toContain(row);
    }, 240000);
  }
});
