// lst1: (1) a Scene ON Leftovers holder behind its own Substitute skips the HELD_ITEM_EFFECT animation but the ROM still spends 12 rows before the heal print (ItemHealHP_Ret), so the print and the Leech Seed
// drain behind it (SE 180 / 179) were 12 rows early (lst1-sub-seeder-on, T2N s3143 d10 / d11 / d26 / d31). (2) a drained battler behind its Substitute launches no drain animation (lst1-sub-seedself-on).
// (3) the turn's first end-turn weather print (Rain / Sun / Sandstorm / Hail) after a Shell Bell heal of the last move opens 9 rows later (lst1-{rain,sun,sand,hail}-sbell-*).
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

describe("lst1: Leech Seed drain after a Leftovers heal behind a Substitute (Scene ON)", () => {
  it("seeder holds Leftovers behind its Substitute (lst1-sub-seeder-on): SE 180 / 179 on the ROM rows in both Substitute turns", () => {
    const frames = seFrames("lst1-sub-seeder-on", [180, 179]);
    expect(frames[180]).toEqual([676, 1877, 2917]);
    expect(frames[179]).toEqual([789, 1990, 3030]);
  });
  it("without a Substitute the drain stays on the ldl1 rows (t2k15-seedfoe-on)", () => {
    const frames = seFrames("t2k15-seedfoe-on", [180, 179]);
    expect(frames[180]).toEqual([676, 2036]);
    expect(frames[179]).toEqual([789, 2149]);
  });
  it("a drained battler behind its Substitute launches no drain animation (lst1-sub-seedself-on): only the item-less first turn's SE 180 / 179", () => {
    const frames = seFrames("lst1-sub-seedself-on", [180, 179]);
    expect(frames[180]).toEqual([668]);
    expect(frames[179]).toEqual([781]);
  });
});

describe("lst1: the end-turn weather print after a Shell Bell heal of the turn's last move", () => {
  it("Rain: SE 127 on the ROM rows with the player (lst1-rain-sbell-pl-on) or the foe (lst1-rain-sbell-fo-on) healing", () => {
    expect(seFrames("lst1-rain-sbell-pl-on", [127])[127]).toEqual([436, 817, 2632, 4054]);
    expect(seFrames("lst1-rain-sbell-fo-on", [127])[127]).toEqual([62, 817, 2636, 4058]);
  });
  it("Sun and Sandstorm take the same 9 rows (lst1-{sun,sand}-sbell-pl-on)", () => {
    expect(seFrames("lst1-sun-sbell-pl-on", [202])[202]).toEqual([452, 808, 2647, 4069]);
    expect(seFrames("lst1-sand-sbell-pl-on", [219])[219]).toEqual([436, 794, 2628]);
  });
  it("without the heal the tick keeps its rows (lst1-rain-hit-pl-on)", () => {
    expect(seFrames("lst1-rain-hit-pl-on", [127])[127]!.slice(0, 2)).toEqual([436, 817]);
  });
});
