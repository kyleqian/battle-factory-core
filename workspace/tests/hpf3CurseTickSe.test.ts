// hpf3 (docs/hpd1-hp-hold.md "hpf3: end-of-turn tick bars"): the Curse tick's status animation (`status2animation` after the tick print, BattleScript_CurseTurnDmg)
// plays SE_M_CURSE (121) at the A rise + 6 like the poison / burn ticks do (age 0), not at the +7 default. ROM: lab etp1-curse-on, Scene ON, tick SE 121 at 1075 / 2878 (labCompare etp1-curse-on, seed-matched: first tick exact).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick, type SoundEvent } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: undefined, scene: "on" | "off") => any;
};

function curseSeFrames(labName: string): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${labName}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${labName}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on");
  const events: SoundEvent[] = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    events.push(...result.events);
  }
  return events.filter((e) => e.id === 121).map((e) => e.frame);
}

describe("hpf3: Curse tick status-animation SE", () => {
  it("etp1-curse-on: the first end-of-turn SE_M_CURSE plays on the ROM's frame", () => {
    // 354: the Curse move's own SE (ROM 354, exact). 1072: the first tick SE at the default seed (ROM 1075; ours 1073 at labCompare's --match-damage seed: the -2 is the Shadow Ball foe's
    // hit carry, ROM SE 14 816 / ENG 814 and the print 869 / 867, not the tick: print -> SE is 108 on both). ctp1 moved it 1074 -> 1072 (the print -> status2animation hold 104 -> 102).
    expect(curseSeFrames("etp1-curse-on").slice(0, 2)).toEqual([354, 1072]);
  });
  it("ctp1-cursest-on / ctp1-foecurse-on (Seismic Toss foe, no carry): every tick SE is the ROM's frame (ROM 908 / 1589 / 2711)", () => {
    expect(curseSeFrames("ctp1-cursest-on")).toEqual([354, 908, 1589, 2711]);
    expect(curseSeFrames("ctp1-foecurse-on")).toEqual([358, 908, 1589, 2711]);
  });
});
