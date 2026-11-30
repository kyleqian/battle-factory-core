// btp3 (ISSUES #219 / S11): the Baton Pass send-in's SE_BALL_OPEN rows against the ROM (labCompare --rows, btn2 / btp3 labs).
// Foe, Scene OFF: SE 15 sat 3 rows early (print +0x30 gap 5 -> 6 and the +2 SWITCHINMON hold now apply in both scenes). Player party-menu pick, both scenes: SE 15 sat 3 rows late (T2X s4037 d22, s7778 d11 agree).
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

function se15(name: string, scene: "on" | "off"): number {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state: any = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene, true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  let row = -1;
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === 15 && row < 0) row = e.frame;
  }
  return row;
}

describe("btp3: Baton Pass send-in SE 15 on the ROM row", () => {
  // [lab, ROM Scene OFF SE 15 row] (the Scene ON rows are pinned by btn2BatonPassNextAction)
  for (const [lab, romOff] of [["p27-repl-golem", 171], ["p27-repl-shuckle", 173], ["s10a-onix-player-golbat", 169], ["p27-player-golem", 173]] as const) {
    it(`foe btn2-slam-${lab}-off: SE 15 ${romOff}`, () => {
      expect(se15(`btn2-slam-${lab}-off`, "off")).toBe(romOff);
    }, 240000);
  }
  for (const scene of ["on", "off"] as const) {
    it(`player btn2-bp-pl-slam-s1-${scene}: SE 15 549`, () => {
      expect(se15(`btn2-bp-pl-slam-s1-${scene}`, scene)).toBe(549);
    }, 240000);
  }
});
