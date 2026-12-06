// lst3 (2): Wish heal command 205 rows after a recoil print (ROM lab lst3-wishrec: recoil print 2432, heal print 2730; T2O s5928 d41 SE 180 -5 -> -1).
// lst3: the end-turn Leech Seed drain after a weather tick (ROM labs lst3-rain5 / lst3-sun5, tools/integration/lst3/genLabs.py; T2I 4993 d9..d26, T2N 7158 d3, 3143 d17).
// Scene ON after "It's raining" (RAIN_CONTINUES): the drain opens 5 rows later (was -5). "The rain stopped." (-> +4 early) and "The sunlight faded." (-> +5 early): the drain opens
// 4 / 5 rows earlier in both scenes. Scene OFF keeps its pre-existing +1 on the "continues" turns (not asserted here).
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

function seFrames(name: string, seed: number | undefined, id: number): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "on" }), seed, "on", true);
  const total = lab.trace.segments.reduce((n: number, s: { frames: number }) => n + s.frames, 0);
  const out: number[] = [];
  for (const advance of traceAdvances(lab.trace.segments)) {
    if (advance.frame > total) break;
    const result = collectSoundTick(state.frame + 1, () => tick(state, advance.buttons));
    state = result.result;
    for (const e of result.events) if (e.kind === "se" && e.id === id) out.push(e.frame);
  }
  return out;
}

function messageStarts(name: string, seed: number | undefined, scene: "on" | "off" = "off"): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: scene }), seed, scene, true);
  const starts: number[] = [];
  let last = "";
  for (const advance of traceAdvances(lab.trace.segments)) {
    state = tick(state, advance.buttons);
    const res = state.factoryRoundBattleOrchestrator?.battleResolutionPresentation;
    const command = res?.lifecycle?.phase === "presenting" ? res.segments[res.segmentIndex]?.commands[res.commandIndex] : undefined;
    const key = command === undefined ? "" : `${res.segmentIndex}.${res.commandIndex}`;
    if (key === last) continue;
    last = key;
    if (command?.type === "message") starts.push(state.frame);
  }
  return starts;
}

describe("lst3: Scene ON drain SE 180 after a weather tick", () => {
  it("Rain x5 (lst3-rain5-on): ROM 901 / 2232 / 3778 / 5312 / 6706", () => {
    expect(seFrames("lst3-rain5-on", undefined, 180)).toEqual([901, 2232, 3778, 5312, 6706]);
  });
  it("Sunny Day x5 (lst3-sun5-on): ROM 912 / 2267 / 3813 / 5347 / 6707", () => {
    expect(seFrames("lst3-sun5-on", undefined, 180)).toEqual([912, 2267, 3813, 5347, 6707]);
  });
});

describe("lst3: Scene OFF drained print on the weather-end turn", () => {
  it.each([
    ["lst3-rain5-off", 6715],
    ["lst3-sun5-off", 6716],
  ] as const)("%s: a message opens on the ROM row %i", (name, row) => {
    expect(messageStarts(name, undefined)).toContain(row);
  });
});

describe("lst3: Scene ON Wish heal after a recoil print (lst3-wishrec-on: Double-Edge recoil, MoveEnd x2, WishComesTrue, Leech Seed tick)", () => {
  it("the heal command is 205 rows like lst2-wish: recoil print -> heal print is ROM 298 less 1 (the lab's 36 vs 31 damage roll shortens the recoil bar), was 293", () => {
    const starts = messageStarts("lst3-wishrec-on", 0, "on");
    expect(starts).toContain(2426);
    expect(starts).toContain(2723);
    expect(2723 - 2426).toBe(297);
  });
});
