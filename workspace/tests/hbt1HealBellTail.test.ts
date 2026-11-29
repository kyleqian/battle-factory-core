// hbt1 (docs/aud251-s11-scoreboard-refresh.md "hbt1"; dig1 "Left", T2W s2299 d17 / d21 / d25, T2Z s5877 d12): the action after a Heal Bell starts 4 rows later (3 / 1 for Scene ON's "is in love" / charge opener / "fast asleep" pre-move prints)
// than the generic action-transition rule counted. ROM rows (labCompare --match-damage, Scene ON and OFF labs tools/battle-lab/{dig1,hbt1}-*.json): the Dig charge SE 175 451 .. 587 / 2695 .. 2831, the strike SE 141 1200 / SE 13 1238
// (dig1-player-bell-on), Harden after Heal Bell SE 120 449 / 1571 / 2693 and stat print SE 239 557 / 1679 / 2801 (dig1-foe-bellctl-on), Scene OFF SE 239 256 / 1378 / 2500 (dig1-player-bellctl-off) and SE 13 578 / 1700 / 2822
// (dig1-player-bell-off), the sleep status animation SE 197 1645 / 2779 (hbt1-asleep-foe-on; the Rest SE 197 at 347 is a separate -21), the in-love SE 212 1656 / 1673 / 1690 / 2790 / 2807 / 2824 (hbt1-inlove-foe-on, rec2's ROM lab for the +3 row).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: undefined, scene: "on" | "off") => any;
};

function seFrames(name: string, scene: "on" | "off", id: number): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), undefined, scene);
  const out: number[] = [];
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === id) out.push(e.frame);
  }
  return out;
}

describe("hbt1: the action after a Heal Bell", () => {
  it("Scene ON: the Dig charge opener and the strike are on the ROM rows", () => {
    expect(seFrames("dig1-player-bell-on", "on", 175)).toEqual([451, 485, 519, 553, 587, 2695, 2729, 2763, 2797, 2831]);
    expect(seFrames("dig1-player-bell-on", "on", 141)).toEqual([1200]);
    expect(seFrames("dig1-player-bell-on", "on", 13)).toEqual([1238]);
  }, 120000);
  it("Scene ON: a plain Harden after Heal Bell is on the ROM rows (the second SE 120 is a separate -2)", () => {
    expect(seFrames("dig1-foe-bellctl-on", "on", 120).filter((_, i) => i % 2 === 0)).toEqual([449, 1571, 2693]);
    expect(seFrames("dig1-foe-bellctl-on", "on", 239)).toEqual([557, 1679, 2801]);
  }, 120000);
  it("Scene ON: a sleeping foe's sleep animation after Heal Bell is on the ROM rows", () => {
    expect(seFrames("hbt1-asleep-foe-on", "on", 197).filter(f => f > 1000)).toEqual([1645, 2779]);
  }, 120000);
  it("Scene ON: an infatuated foe's in-love animation after Heal Bell is on the ROM rows (ROM lab hbt1-inlove-foe-on, SE 212 after the Heal Bell tail)", () => {
    expect(seFrames("hbt1-inlove-foe-on", "on", 212).filter(f => f > 1000)).toEqual([1656, 1673, 1690, 2790, 2807, 2824]);
  }, 120000);
  it("Scene OFF: the Harden stat SE and the Dig strike hit SE are on the ROM rows", () => {
    expect(seFrames("dig1-player-bellctl-off", "off", 239)).toEqual([256, 1378, 2500]);
    expect(seFrames("dig1-player-bell-off", "off", 13)).toEqual([578, 1700, 2822]);
  }, 120000);
});
