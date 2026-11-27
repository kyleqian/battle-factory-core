// ldl1: the Scene ON Leech Seed drain right after the victim's end-turn Leftovers heal starts one row sooner than after a print + MoveEnd rows (ROM: ItemHealHP_Ret `return`
// -> BattleScript_ItemHealHP_End2+0x5 `end2` -> LeechSeedTurnDrain+0x0 -> +0x7; labCompare t2k15-seedself-on / t2k15-seedfoe-on, T2Z s1571 d8 .. d18). Was +1 on every drain row.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import "../src/engine/monPicPixelsInstall.ts";
import { collectSoundTick } from "../src/audio/soundEvents.ts";
import { createInitialState, tick } from "../src/engine/core.ts";
import { traceAdvances } from "../tools/compare/traceReplay.ts";

const appTracePath = "../tools/compare/appTrace.ts";
const { labBackedStage } = (await import(/* @vite-ignore */ appTracePath)) as {
  labBackedStage: (file: string, state: ReturnType<typeof createInitialState>, frame: undefined, scene: "on" | "off", romTrainer: boolean) => any;
};

function seFrames(name: string, ids: readonly number[]): Record<number, number[]> {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), undefined, "on", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const out: Record<number, number[]> = Object.fromEntries(ids.map((id) => [id, []]));
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id !== null && ids.includes(e.id)) out[e.id]!.push(e.frame);
  }
  return out;
}

describe("ldl1: Leech Seed drain after the victim's Leftovers (Scene ON)", () => {
  it("player seeded and holding Leftovers (t2k15-seedself-on): SE 180 2024 / 179 2137 (ROM), the item-less turn 668 / 781 unchanged", () => {
    const frames = seFrames("t2k15-seedself-on", [180, 179]);
    expect(frames[180]).toEqual([668, 2024]);
    expect(frames[179]).toEqual([781, 2137]);
  });
  it("foe seeded and holding Leftovers (t2k15-seedfoe-on): SE 180 2036 / 179 2149 (ROM)", () => {
    const frames = seFrames("t2k15-seedfoe-on", [180, 179]);
    expect(frames[180]).toEqual([676, 2036]);
    expect(frames[179]).toEqual([789, 2149]);
  });
  it("the control without the item (t2k15-seednone-on) keeps the print + MoveEnd lag", () => {
    const frames = seFrames("t2k15-seednone-on", [180]);
    expect(frames[180]!.length).toBeGreaterThan(2);
    expect(frames[180]![0]).toBe(668);
  });
});
