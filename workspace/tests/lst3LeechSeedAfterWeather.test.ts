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

function messageStarts(name: string, seed: number | undefined): number[] {
  const lab = JSON.parse(readFileSync(new URL(`../tools/battle-lab/${name}.json`, import.meta.url), "utf8"));
  let state = labBackedStage(`${name}.json`, createInitialState({ appRoute: "generated-orchestrator", battleScene: "off" }), seed, "off", true);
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
